import { BadRequestException } from '@nestjs/common';
import { PurchaseReportService } from './PurchaseReport.service';
import { PurchaseReportTable } from './PurchaseReportTable';

describe('PurchaseReportService & PurchaseReportTable', () => {
  const i18n: any = { t: (key: string) => key };

  const makeService = () => {
    const repository: any = {
      getVendors: jest
        .fn()
        .mockResolvedValue([{ id: 2, displayName: 'Supplier Ltd' }]),
      getEntries: jest.fn().mockResolvedValue([
        {
          id: 'bill-1',
          date: '2026-01-05',
          referenceId: 10,
          referenceType: 'Bill',
          transactionNumber: 'BILL-001',
          vendorId: 2,
          vendorName: 'Supplier Ltd',
          statusKey: 'purchase_report.status_unpaid',
          subtotal: 800,
          tax: 40,
          total: 840,
          balanceDue: 840,
        },
        {
          id: 'vendor-credit-2',
          date: '2026-01-09',
          referenceId: 11,
          referenceType: 'VendorCredit',
          transactionNumber: 'VC-001',
          vendorId: 2,
          vendorName: 'Supplier Ltd',
          statusKey: 'purchase_report.status_open',
          subtotal: -100,
          tax: 0,
          total: -100,
          balanceDue: 0,
        },
        {
          id: 'expense-3',
          date: '2026-01-11',
          referenceId: 12,
          referenceType: 'Expense',
          transactionNumber: 'EXP-12',
          vendorId: null,
          vendorName: 'Internet Bill',
          statusKey: 'purchase_report.status_published',
          subtotal: 60,
          tax: 0,
          total: 60,
          balanceDue: 0,
        },
      ]),
    };
    const sheetMeta: any = {
      meta: jest.fn().mockResolvedValue({
        organizationName: 'SupaCart Finance',
        baseCurrency: 'USD',
        dateFormat: 'DD MMM YYYY',
        isCostComputeRunning: false,
      }),
    };
    return new PurchaseReportService(repository, sheetMeta, i18n);
  };

  it('computes net purchase totals across bills, vendor credits, and expenses', async () => {
    const service = makeService();
    const report = await service.getReport({
      fromDate: '2026-01-01',
      toDate: '2026-01-31',
    });

    expect(report.totals).toEqual({
      subtotal: 760,
      tax: 40,
      total: 800,
      balanceDue: 840,
    });

    const table = new PurchaseReportTable(report, i18n);
    const rows = table.tableRows();
    expect(rows).toHaveLength(4);
    expect(rows[3].rowTypes).toEqual(['TOTAL']);
  });

  it('rejects inverted date ranges', async () => {
    const service = makeService();
    await expect(
      service.getReport({ fromDate: '2026-03-01', toDate: '2026-02-01' }),
    ).rejects.toThrow(BadRequestException);
  });
});
