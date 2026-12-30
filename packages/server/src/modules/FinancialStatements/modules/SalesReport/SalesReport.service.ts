import { BadRequestException, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { I18nService } from 'nestjs-i18n';
import { FinancialSheetMeta } from '../../common/FinancialSheetMeta';
import { SalesReportRepository } from './SalesReportRepository';
import type { SalesReportQueryDto } from './SalesReportQuery.dto';
import type { SalesReportResponse, SalesTypeOption } from './SalesReport.types';

/** Format a date string using the organization's display format. */
export function formatSalesDate(value: Date | string, format: string): string {
  return moment(value).format(format);
}

@Injectable()
export class SalesReportService {
  /** Connect the Sales Report repository to reporting metadata and i18n. */
  constructor(
    private readonly repository: SalesReportRepository,
    private readonly sheetMeta: FinancialSheetMeta,
    private readonly i18n: I18nService,
  ) {}

  /** Build the Sales Report with net totals across invoices, receipts, and credit notes. */
  public async getReport(
    query: SalesReportQueryDto,
  ): Promise<SalesReportResponse> {
    const { fromDate, toDate } = query;
    if (fromDate && toDate && fromDate > toDate) {
      throw new BadRequestException(this.i18n.t('sales_report.invalid_range'));
    }

    const [entries, customers, meta] = await Promise.all([
      this.repository.getEntries(query),
      this.repository.getCustomers(),
      this.sheetMeta.meta(),
    ]);

    const totals = entries.reduce(
      (acc, entry) => ({
        subtotal: acc.subtotal + entry.subtotal,
        tax: acc.tax + entry.tax,
        total: acc.total + entry.total,
        balanceDue: acc.balanceDue + entry.balanceDue,
      }),
      { subtotal: 0, tax: 0, total: 0, balanceDue: 0 },
    );

    const transactionTypes: SalesTypeOption[] = [
      { value: 'SaleInvoice', label: this.i18n.t('sales_report.type_invoice') },
      { value: 'SaleReceipt', label: this.i18n.t('sales_report.type_receipt') },
      {
        value: 'CreditNote',
        label: this.i18n.t('sales_report.type_credit_note'),
      },
    ];

    const dateFormat = meta.dateFormat || 'DD MMM YYYY';

    return {
      query,
      data: entries,
      totals,
      transactionTypes,
      customers,
      meta: {
        ...meta,
        dateFormat,
        sheetName: this.i18n.t('sales_report.sheet_name'),
        formattedDateRange: this.formatDateRange(query, dateFormat),
      },
    };
  }

  /** Describe the selected date range for report headers and PDFs. */
  private formatDateRange(
    { fromDate, toDate }: SalesReportQueryDto,
    format: string,
  ): string {
    const args = {
      fromDate: fromDate && formatSalesDate(fromDate, format),
      toDate: toDate && formatSalesDate(toDate, format),
    };
    if (fromDate && toDate)
      return this.i18n.t('sales_report.date_range', { args });
    if (fromDate) return this.i18n.t('sales_report.from_date', { args });
    if (toDate) return this.i18n.t('sales_report.to_date', { args });
    return this.i18n.t('sales_report.all_dates');
  }
}
