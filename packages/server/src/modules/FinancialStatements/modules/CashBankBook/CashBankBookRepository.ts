import { Inject, Injectable } from '@nestjs/common';
import { raw } from 'objection';
import { Account } from '@/modules/Accounts/models/Account.model';
import { AccountTransaction } from '@/modules/Accounts/models/AccountTransaction.model';
import { Contact } from '@/modules/Contacts/models/Contact';
import type { TenantModelProxy } from '@/modules/System/models/TenantBaseModel';
import type { AccountingBasis } from '@/common/types/AccountingBasis';
import { CASH_BANK_ACCOUNT_TYPES } from './_constants';
import type {
  CashBankAccountOption,
  CashBankRawEntry,
} from './CashBankBook.types';

@Injectable()
export class CashBankBookRepository {
  /** Inject tenant-scoped Account and AccountTransaction models. */
  constructor(
    @Inject(Account.name)
    private readonly accounts: TenantModelProxy<typeof Account>,
    @Inject(AccountTransaction.name)
    private readonly transactions: TenantModelProxy<typeof AccountTransaction>,
  ) {}

  /** List all Cash and Bank accounts for the current organization. */
  public async getCashBankAccounts(): Promise<CashBankAccountOption[]> {
    const rows = await this.accounts()
      .query()
      .whereIn('accountType', [...CASH_BANK_ACCOUNT_TYPES])
      .select('id', 'name', 'code', 'accountType')
      .orderBy([
        { column: 'accountType', order: 'asc' },
        { column: 'name', order: 'asc' },
      ]);

    return rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      code: row.code ?? null,
      accountType: row.accountType,
    }));
  }

  /** Compute opening balance per Cash/Bank account strictly prior to fromDate. */
  public async getOpeningBalances(
    accountIds: number[],
    basis: AccountingBasis,
    fromDate?: string,
  ): Promise<Map<number, number>> {
    const map = new Map<number, number>();
    if (!fromDate || accountIds.length === 0) return map;

    const rows = await this.transactions()
      .query()
      .whereIn('accountId', accountIds)
      .modify('filterByBasis', basis)
      .where('date', '<', fromDate)
      .groupBy('accountId')
      .select(
        'accountId',
        raw('COALESCE(SUM(debit - credit), 0) as openingBalance'),
      );

    for (const row of rows as unknown as Array<{
      accountId: number;
      openingBalance: number;
    }>) {
      map.set(Number(row.accountId), Number(row.openingBalance || 0));
    }
    return map;
  }

  /** Fetch chronological ledger entries for the selected Cash/Bank accounts. */
  public async getEntries(
    accountIds: number[],
    basis: AccountingBasis,
    fromDate?: string,
    toDate?: string,
  ): Promise<CashBankRawEntry[]> {
    if (accountIds.length === 0) return [];

    const query = this.transactions()
      .query()
      .alias('entry')
      .whereIn('entry.accountId', accountIds)
      .modify('filterByBasis', basis)
      .modify('filterDateRange', fromDate, toDate)
      .leftJoin(
        `${Contact.tableName} as contact`,
        'contact.id',
        'entry.contactId',
      )
      .select(
        'entry.id',
        'entry.accountId',
        'entry.date',
        'entry.referenceId',
        'entry.referenceType',
        'entry.transactionNumber',
        'entry.referenceNumber',
        'entry.note',
        'entry.debit',
        'entry.credit',
        'contact.displayName as contactName',
      )
      .orderBy(['entry.accountId', 'entry.date', 'entry.id']);

    return (await query.castTo<CashBankRawEntry[]>()).map((row) => ({
      ...row,
      id: Number(row.id),
      accountId: Number(row.accountId),
      referenceId: Number(row.referenceId),
      debit: Number(row.debit || 0),
      credit: Number(row.credit || 0),
    }));
  }
}
