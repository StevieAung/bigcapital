import { BadRequestException, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { I18nService } from 'nestjs-i18n';
import { getTransactionTypeLabel } from '@/modules/BankingTransactions/utils';
import { AccountingBasisService } from '../../common/AccountingBasisService';
import { FinancialSheetMeta } from '../../common/FinancialSheetMeta';
import { CashBankBookRepository } from './CashBankBookRepository';
import type { CashBankBookQueryDto } from './CashBankBookQuery.dto';
import type {
  CashBankBookAccountSection,
  CashBankBookEntry,
  CashBankBookResponse,
} from './CashBankBook.types';

/** Format an ISO or Date value with the organization's configured date format. */
export function formatBookDate(value: Date | string, format: string): string {
  return moment(value).format(format);
}

/** Normalize a Date or string to YYYY-MM-DD. */
function toIsoDate(value: Date | string): string {
  return moment(value).format('YYYY-MM-DD');
}

@Injectable()
export class CashBankBookService {
  /** Connect the Cash & Bank Book repository to reporting metadata and i18n. */
  constructor(
    private readonly repository: CashBankBookRepository,
    private readonly accountingBasis: AccountingBasisService,
    private readonly sheetMeta: FinancialSheetMeta,
    private readonly i18n: I18nService,
  ) {}

  /** Build the Cash & Bank Book report grouped by account with running balances. */
  public async getReport(
    query: CashBankBookQueryDto,
  ): Promise<CashBankBookResponse> {
    const { fromDate, toDate, accountId } = query;
    if (fromDate && toDate && fromDate > toDate) {
      throw new BadRequestException(
        this.i18n.t('cash_bank_book.invalid_range'),
      );
    }

    const [basis, allAccounts, meta] = await Promise.all([
      this.accountingBasis.getOrganizationBasis(),
      this.repository.getCashBankAccounts(),
      this.sheetMeta.meta(),
    ]);

    const selectedAccounts = accountId
      ? allAccounts.filter((acc) => acc.id === accountId)
      : allAccounts;
    const accountIds = selectedAccounts.map((acc) => acc.id);

    const [openingBalances, rawEntries] = await Promise.all([
      this.repository.getOpeningBalances(accountIds, basis, fromDate),
      this.repository.getEntries(accountIds, basis, fromDate, toDate),
    ]);

    const entriesByAccount = new Map<number, typeof rawEntries>();
    for (const entry of rawEntries) {
      const list = entriesByAccount.get(entry.accountId) ?? [];
      list.push(entry);
      entriesByAccount.set(entry.accountId, list);
    }

    let grandOpening = 0;
    let grandReceipts = 0;
    let grandPayments = 0;
    let grandClosing = 0;

    const sections: CashBankBookAccountSection[] = selectedAccounts.map(
      (account) => {
        const opening = openingBalances.get(account.id) ?? 0;
        let running = opening;
        let totalReceipts = 0;
        let totalPayments = 0;

        const entries: CashBankBookEntry[] = (
          entriesByAccount.get(account.id) ?? []
        ).map((raw) => {
          const receipt = raw.debit;
          const payment = raw.credit;
          running += receipt - payment;
          totalReceipts += receipt;
          totalPayments += payment;

          const labelKey = getTransactionTypeLabel(raw.referenceType);
          const transactionType = labelKey
            ? this.i18n.t(labelKey)
            : raw.referenceType;

          return {
            id: raw.id,
            date: toIsoDate(raw.date),
            referenceId: raw.referenceId,
            referenceType: raw.referenceType,
            transactionType,
            transactionNumber: raw.transactionNumber || `#${raw.referenceId}`,
            referenceNumber: raw.referenceNumber ?? '',
            contact: raw.contactName || raw.note || '',
            receipt,
            payment,
            balance: running,
          };
        });

        grandOpening += opening;
        grandReceipts += totalReceipts;
        grandPayments += totalPayments;
        grandClosing += running;

        return {
          accountId: account.id,
          accountName: account.name,
          accountCode: account.code ?? '',
          accountType: account.accountType,
          openingBalance: opening,
          totalReceipts,
          totalPayments,
          closingBalance: running,
          entries,
        };
      },
    );

    const dateFormat = meta.dateFormat || 'DD MMM YYYY';

    return {
      query,
      data: sections,
      totals: {
        openingBalance: grandOpening,
        totalReceipts: grandReceipts,
        totalPayments: grandPayments,
        closingBalance: grandClosing,
      },
      accounts: allAccounts,
      meta: {
        ...meta,
        dateFormat,
        sheetName: this.i18n.t('cash_bank_book.sheet_name'),
        formattedDateRange: this.formatDateRange(query, dateFormat),
      },
    };
  }

  /** Describe the selected period, including open-ended and unfiltered ranges. */
  private formatDateRange(
    { fromDate, toDate }: CashBankBookQueryDto,
    format: string,
  ): string {
    const args = {
      fromDate: fromDate && formatBookDate(fromDate, format),
      toDate: toDate && formatBookDate(toDate, format),
    };
    if (fromDate && toDate)
      return this.i18n.t('cash_bank_book.date_range', { args });
    if (fromDate) return this.i18n.t('cash_bank_book.from_date', { args });
    if (toDate) return this.i18n.t('cash_bank_book.to_date', { args });
    return this.i18n.t('cash_bank_book.all_dates');
  }
}
