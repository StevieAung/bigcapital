import { BadRequestException, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { I18nService } from 'nestjs-i18n';
import { FinancialSheetMeta } from '../../common/FinancialSheetMeta';
import { PurchaseReportRepository } from './PurchaseReportRepository';
import type { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';
import type {
  PurchaseReportResponse,
  PurchaseTypeOption,
} from './PurchaseReport.types';

/** Format a date string using the organization's display format. */
export function formatPurchaseDate(
  value: Date | string,
  format: string,
): string {
  return moment(value).format(format);
}

@Injectable()
export class PurchaseReportService {
  /** Connect the Purchase Report repository to reporting metadata and i18n. */
  constructor(
    private readonly repository: PurchaseReportRepository,
    private readonly sheetMeta: FinancialSheetMeta,
    private readonly i18n: I18nService,
  ) {}

  /** Build the Purchase Report with net totals across bills, vendor credits, and expenses. */
  public async getReport(
    query: PurchaseReportQueryDto,
  ): Promise<PurchaseReportResponse> {
    const { fromDate, toDate } = query;
    if (fromDate && toDate && fromDate > toDate) {
      throw new BadRequestException(
        this.i18n.t('purchase_report.invalid_range'),
      );
    }

    const [entries, vendors, meta] = await Promise.all([
      this.repository.getEntries(query),
      this.repository.getVendors(),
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

    const transactionTypes: PurchaseTypeOption[] = [
      { value: 'Bill', label: this.i18n.t('purchase_report.type_bill') },
      {
        value: 'VendorCredit',
        label: this.i18n.t('purchase_report.type_vendor_credit'),
      },
      { value: 'Expense', label: this.i18n.t('purchase_report.type_expense') },
    ];

    const dateFormat = meta.dateFormat || 'DD MMM YYYY';

    return {
      query,
      data: entries,
      totals,
      transactionTypes,
      vendors,
      meta: {
        ...meta,
        dateFormat,
        sheetName: this.i18n.t('purchase_report.sheet_name'),
        formattedDateRange: this.formatDateRange(query, dateFormat),
      },
    };
  }

  /** Describe the selected date range for report headers and PDFs. */
  private formatDateRange(
    { fromDate, toDate }: PurchaseReportQueryDto,
    format: string,
  ): string {
    const args = {
      fromDate: fromDate && formatPurchaseDate(fromDate, format),
      toDate: toDate && formatPurchaseDate(toDate, format),
    };
    if (fromDate && toDate)
      return this.i18n.t('purchase_report.date_range', { args });
    if (fromDate) return this.i18n.t('purchase_report.from_date', { args });
    if (toDate) return this.i18n.t('purchase_report.to_date', { args });
    return this.i18n.t('purchase_report.all_dates');
  }
}
