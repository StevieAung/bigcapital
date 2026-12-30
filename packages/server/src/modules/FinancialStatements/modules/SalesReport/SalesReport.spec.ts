import { BadRequestException } from '@nestjs/common';
import { SalesReportService } from './SalesReport.service';
import { SalesReportTable } from './SalesReportTable';

describe('SalesReportService & SalesReportTable', () => {
  const i18n: any = { t: (key: string) => key };

  const makeService = () => {
    const repository: any = {
      getCustomers: jest
        .fn()
        .mockResolvedValue([{ id: 1, displayName: 'Acme Co' }]),
      getEntries: jest.fn().mockResolvedValue([
        {
          id: 'invoice-1',
          date: '2026-01-10',
          referenceId: 1,
          referenceType: 'SaleInvoice',
          transactionNumber: 'INV-001',
          customerId: 1,
          customerName: 'Acme Co',
          statusKey: 'sales_report.status_partially_paid',
          subtotal: 1000,
          tax: 50,
          total: 1050,
          balanceDue: 450,
        },
        {
          id: 'credit-note-2',
          date: '2026-01-12',
          referenceId: 2,
          referenceType: 'CreditNote',
          transactionNumber: 'CN-001',
          customerId: 1,
          customerName: 'Acme Co',
          statusKey: 'sales_report.status_open',
          subtotal: -100,
          tax: 0,
          total: -100,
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
    return new SalesReportService(repository, sheetMeta, i18n);
  };

  it('computes net sales totals across invoices and credit notes', async () => {
    const service = makeService();
    const report = await service.getReport({
      fromDate: '2026-01-01',
      toDate: '2026-01-31',
    });

    expect(report.totals).toEqual({
      subtotal: 900,
      tax: 50,
      total: 950,
      balanceDue: 450,
    });

    const table = new SalesReportTable(report, i18n);
    const rows = table.tableRows();
    expect(rows).toHaveLength(3);
    expect(rows[2].rowTypes).toEqual(['TOTAL']);
  });

  it('rejects inverted date ranges', async () => {
    const service = makeService();
    await expect(
      service.getReport({ fromDate: '2026-03-01', toDate: '2026-02-01' }),
    ).rejects.toThrow(BadRequestException);
  });
});
