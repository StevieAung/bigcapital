import type { I18nService } from 'nestjs-i18n';
import { Currencies } from '@/utils/currencies';
import { FinancialSheet } from '../../common/FinancialSheet';
import { FinancialTable } from '../../common/FinancialTable';
import {
  PURCHASE_REPORT_COLUMN_KEYS,
  type PurchaseReportColumnKey,
} from './_constants';
import type {
  PurchaseReportResponse,
  PurchaseReportTableCell,
  PurchaseReportTableColumn,
  PurchaseReportTableRow,
} from './PurchaseReport.types';
import { formatPurchaseDate } from './PurchaseReport.service';

/** Map partial column values into an ordered Purchase Report row cell array. */
function purchaseCells(
  values: Partial<Record<PurchaseReportColumnKey, string>>,
): PurchaseReportTableCell[] {
  return PURCHASE_REPORT_COLUMN_KEYS.map((key) => ({
    key,
    value: values[key] ?? '',
  }));
}

export class PurchaseReportTable extends FinancialTable(FinancialSheet) {
  private readonly typeLabels: Map<string, string>;

  /** Initialize currency, date formatting, and transaction type labels. */
  constructor(
    private readonly report: PurchaseReportResponse,
    readonly i18n: I18nService,
  ) {
    super();
    this.baseCurrency = report.meta.baseCurrency;
    this.dateFormat = report.meta.dateFormat;
    this.typeLabels = new Map(
      report.transactionTypes.map(({ value, label }) => [value, label]),
    );
  }

  /** Build localized column definitions in display order. */
  public tableColumns(): PurchaseReportTableColumn[] {
    return PURCHASE_REPORT_COLUMN_KEYS.map((key, cellIndex) => ({
      key,
      cellIndex,
      label: this.i18n.t(`purchase_report.${key}`),
    }));
  }

  /** Format a numeric amount using base currency decimal precision. */
  private formatAmount(amount: number): string {
    return this.formatTotalNumber(amount, {
      precision: Currencies[this.baseCurrency]?.decimal_digits,
    });
  }

  /** Build chronological purchase rows followed by the net total row. */
  public tableRows(): PurchaseReportTableRow[] {
    if (this.report.data.length === 0) return [];

    const rows: PurchaseReportTableRow[] = this.report.data.map((entry) => ({
      id: entry.id,
      rowTypes: ['TRANSACTION'],
      meta: {
        referenceId: entry.referenceId,
        referenceType: entry.referenceType,
      },
      cells: purchaseCells({
        date: formatPurchaseDate(entry.date, this.dateFormat),
        transactionType:
          this.typeLabels.get(entry.referenceType) ?? entry.referenceType,
        transactionNumber: entry.transactionNumber,
        vendor: entry.vendorName,
        status: this.i18n.t(entry.statusKey),
        subtotal: this.formatAmount(entry.subtotal),
        tax: this.formatAmount(entry.tax),
        total: this.formatAmount(entry.total),
        balanceDue: this.formatAmount(entry.balanceDue),
      }),
    }));

    rows.push({
      id: 'total',
      rowTypes: ['TOTAL'],
      cells: purchaseCells({
        date: this.i18n.t('purchase_report.grand_total'),
        subtotal: this.formatAmount(this.report.totals.subtotal),
        tax: this.formatAmount(this.report.totals.tax),
        total: this.formatAmount(this.report.totals.total),
        balanceDue: this.formatAmount(this.report.totals.balanceDue),
      }),
    });

    return rows;
  }
}
