import { BadRequestException } from '@nestjs/common';
import { CashBankBookService } from './CashBankBook.service';
import { CashBankBookTable } from './CashBankBookTable';

describe('CashBankBookService & CashBankBookTable', () => {
  const i18n: any = { t: (key: string) => key };

  const makeService = (overrides?: Partial<Record<string, any>>) => {
    const repository: any = {
      getCashBankAccounts: jest.fn().mockResolvedValue([
        { id: 1, name: 'Main Cash', code: '1001', accountType: 'cash' },
        { id: 2, name: 'KBZ Bank', code: '1010', accountType: 'bank' },
      ]),
      getOpeningBalances: jest.fn().mockResolvedValue(new Map([[1, 1000]])),
      getEntries: jest.fn().mockResolvedValue([
        {
          id: 11,
          accountId: 1,
          date: '2026-01-05',
          referenceId: 50,
          referenceType: 'PaymentReceive',
          transactionNumber: 'PR-001',
          referenceNumber: 'REF-1',
          contactName: 'Acme Co',
          note: null,
          debit: 500,
          credit: 0,
        },
        {
          id: 12,
          accountId: 1,
          date: '2026-01-08',
          referenceId: 51,
          referenceType: 'Expense',
          transactionNumber: 'EXP-001',
          referenceNumber: null,
          contactName: null,
          note: 'Office rent',
          debit: 0,
          credit: 200,
        },
      ]),
      ...overrides,
    };
    const accountingBasis: any = {
      getOrganizationBasis: jest.fn().mockResolvedValue('accrual'),
    };
    const sheetMeta: any = {
      meta: jest.fn().mockResolvedValue({
        organizationName: 'SupaCart Finance',
        baseCurrency: 'USD',
        dateFormat: 'DD MMM YYYY',
        isCostComputeRunning: false,
      }),
    };
    return new CashBankBookService(
      repository,
      accountingBasis,
      sheetMeta,
      i18n,
    );
  };

  it('computes opening, running, closing, and grand totals accurately', async () => {
    const service = makeService();
    const report = await service.getReport({
      fromDate: '2026-01-01',
      toDate: '2026-01-31',
    });

    expect(report.data).toHaveLength(2);
    expect(report.data[0].openingBalance).toBe(1000);
    expect(report.data[0].entries[0].balance).toBe(1500);
    expect(report.data[0].entries[1].balance).toBe(1300);
    expect(report.data[0].closingBalance).toBe(1300);
    expect(report.totals).toEqual({
      openingBalance: 1000,
      totalReceipts: 500,
      totalPayments: 200,
      closingBalance: 1300,
    });

    const table = new CashBankBookTable(report, i18n);
    const rows = table.tableRows();
    // Active account 1 (header + opening + 2 entries + closing) + grand total = 6 rows (empty bank account skipped)
    expect(rows).toHaveLength(6);
    expect(rows[0].rowTypes).toEqual(['ACCOUNT_HEADER']);
    expect(rows[rows.length - 1].rowTypes).toEqual(['TOTAL']);
  });

  it('rejects inverted date ranges', async () => {
    const service = makeService();
    await expect(
      service.getReport({ fromDate: '2026-02-01', toDate: '2026-01-01' }),
    ).rejects.toThrow(BadRequestException);
  });
});
