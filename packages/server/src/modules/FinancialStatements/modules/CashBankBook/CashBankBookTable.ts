import type { I18nService } from 'nestjs-i18n';
import { Currencies } from '@/utils/currencies';
import { FinancialSheet } from '../../common/FinancialSheet';
import { FinancialTable } from '../../common/FinancialTable';
import {
  CASH_BANK_BOOK_COLUMN_KEYS,
  type CashBankBookColumnKey,
} from './_constants';
import type {
  CashBankBookResponse,
  CashBankBookTableCell,
  CashBankBookTableColumn,
  CashBankBookTableRow,
} from './CashBankBook.types';
import { formatBookDate } from './CashBankBook.service';

/** Map partial column values into an ordered Cash & Bank Book row cell array. */
function bookCells(
  values: Partial<Record<CashBankBookColumnKey, string>>,
): CashBankBookTableCell[] {
  return CASH_BANK_BOOK_COLUMN_KEYS.map((key) => ({
    key,
    value: values[key] ?? '',
  }));
}

export class CashBankBookTable extends FinancialTable(FinancialSheet) {
  /** Initialize currency and date formatting from the report metadata. */
  constructor(
    private readonly report: CashBankBookResponse,
    readonly i18n: I18nService,
  ) {
    super();
    this.baseCurrency = report.meta.baseCurrency;
    this.dateFormat = report.meta.dateFormat;
  }

  /** Build localized column definitions in display order. */
  public tableColumns(): CashBankBookTableColumn[] {
    return CASH_BANK_BOOK_COLUMN_KEYS.map((key, cellIndex) => ({
      key,
      cellIndex,
      label: this.i18n.t(`cash_bank_book.${key}`),
    }));
  }

  /** Format a numeric amount using base currency precision. */
  private formatAmount(amount: number): string {
    return this.formatTotalNumber(amount, {
      precision: Currencies[this.baseCurrency]?.decimal_digits,
    });
  }

  /** Build grouped account sections with opening, entries, closing, and grand total rows. */
  public tableRows(): CashBankBookTableRow[] {
    const activeSections = this.report.data.filter(
      (section) =>
        section.entries.length > 0 ||
        section.openingBalance !== 0 ||
        section.closingBalance !== 0,
    );
    if (activeSections.length === 0) return [];

    const rows: CashBankBookTableRow[] = [];

    for (const section of activeSections) {
      const accountTitle = section.accountCode
        ? `${section.accountCode} — ${section.accountName}`
        : section.accountName;

      rows.push({
        id: `account-${section.accountId}`,
        rowTypes: ['ACCOUNT_HEADER'],
        meta: { accountId: section.accountId },
        cells: bookCells({ date: accountTitle }),
      });

      rows.push({
        id: `opening-${section.accountId}`,
        rowTypes: ['OPENING_BALANCE'],
        cells: bookCells({
          date: this.i18n.t('cash_bank_book.opening_balance'),
          balance: this.formatAmount(section.openingBalance),
        }),
      });

      for (const entry of section.entries) {
        rows.push({
          id: `entry-${entry.id}`,
          rowTypes: ['TRANSACTION'],
          meta: {
            referenceId: entry.referenceId,
            referenceType: entry.referenceType,
          },
          cells: bookCells({
            date: formatBookDate(entry.date, this.dateFormat),
            transactionType: entry.transactionType,
            transactionNumber: entry.transactionNumber,
            referenceNumber: entry.referenceNumber,
            contact: entry.contact,
            receipt: entry.receipt > 0 ? this.formatAmount(entry.receipt) : '',
            payment: entry.payment > 0 ? this.formatAmount(entry.payment) : '',
            balance: this.formatAmount(entry.balance),
          }),
        });
      }

      rows.push({
        id: `closing-${section.accountId}`,
        rowTypes: ['CLOSING_BALANCE'],
        cells: bookCells({
          date: this.i18n.t('cash_bank_book.closing_balance'),
          receipt: this.formatAmount(section.totalReceipts),
          payment: this.formatAmount(section.totalPayments),
          balance: this.formatAmount(section.closingBalance),
        }),
      });
    }

    rows.push({
      id: 'total',
      rowTypes: ['TOTAL'],
      cells: bookCells({
        date: this.i18n.t('cash_bank_book.total'),
        receipt: this.formatAmount(this.report.totals.totalReceipts),
        payment: this.formatAmount(this.report.totals.totalPayments),
        balance: this.formatAmount(this.report.totals.closingBalance),
      }),
    });

    return rows;
  }
}
