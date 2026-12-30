import { Inject, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { Bill } from '@/modules/Bills/models/Bill';
import { Contact } from '@/modules/Contacts/models/Contact';
import { Expense } from '@/modules/Expenses/models/Expense.model';
import { VendorCredit } from '@/modules/VendorCredit/models/VendorCredit';
import type { TenantModelProxy } from '@/modules/System/models/TenantBaseModel';
import type { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';
import type {
  PurchaseReportEntry,
  PurchaseVendorOption,
} from './PurchaseReport.types';

/** Compute discount amount for a percentage or flat discount. */
function computeDiscount(
  base: number,
  discount: number,
  discountType?: string,
): number {
  if (!discount) return 0;
  return discountType === 'amount' ? discount : base * (discount / 100);
}

/** Normalize a date value into YYYY-MM-DD. */
function toIsoDate(value: Date | string): string {
  return moment(value).format('YYYY-MM-DD');
}

@Injectable()
export class PurchaseReportRepository {
  /** Inject tenant-scoped purchase and contact models. */
  constructor(
    @Inject(Bill.name)
    private readonly bills: TenantModelProxy<typeof Bill>,
    @Inject(VendorCredit.name)
    private readonly vendorCredits: TenantModelProxy<typeof VendorCredit>,
    @Inject(Expense.name)
    private readonly expenses: TenantModelProxy<typeof Expense>,
    @Inject(Contact.name)
    private readonly contacts: TenantModelProxy<typeof Contact>,
  ) {}

  /** List vendors for the Purchase Report filter dropdown. */
  public async getVendors(): Promise<PurchaseVendorOption[]> {
    const rows = await this.contacts()
      .query()
      .where('contactService', 'vendor')
      .select('id', 'displayName')
      .orderBy('displayName', 'asc');

    return rows.map((row) => ({
      id: Number(row.id),
      displayName: row.displayName,
    }));
  }

  /** Fetch all matching purchase transactions across bills, vendor credits, and expenses. */
  public async getEntries(
    query: PurchaseReportQueryDto,
  ): Promise<PurchaseReportEntry[]> {
    const { fromDate, toDate, transactionType, vendorId } = query;
    const include = (type: string) =>
      !transactionType || transactionType === type;

    const [billRows, creditRows, expenseRows] = await Promise.all([
      include('Bill')
        ? this.fetchBills(fromDate, toDate, vendorId)
        : Promise.resolve([]),
      include('VendorCredit')
        ? this.fetchVendorCredits(fromDate, toDate, vendorId)
        : Promise.resolve([]),
      include('Expense')
        ? this.fetchExpenses(fromDate, toDate, vendorId)
        : Promise.resolve([]),
    ]);

    return [...billRows, ...creditRows, ...expenseRows].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.referenceId - b.referenceId;
    });
  }

  /** Fetch opened bills in local currency. */
  private async fetchBills(
    fromDate?: string,
    toDate?: string,
    vendorId?: number,
  ): Promise<PurchaseReportEntry[]> {
    const q = this.bills()
      .query()
      .whereNotNull('openedAt')
      .withGraphFetched('vendor');

    if (fromDate) q.where('billDate', '>=', fromDate);
    if (toDate) q.where('billDate', '<=', toDate);
    if (vendorId) q.where('vendorId', vendorId);

    const rows = await q;
    return rows.map((bill) => {
      const rate = Number(bill.exchangeRate || 1);
      const base = Number(bill.amount || 0);
      const discount = computeDiscount(
        base,
        Number(bill.discount || 0),
        bill.discountType,
      );
      const adjustment = Number(bill.adjustment || 0);
      const taxRaw = Number(bill.taxAmountWithheld || 0);
      const subtotal = (base - discount + adjustment) * rate;
      const tax = taxRaw * rate;
      const total =
        (base - discount + adjustment + (bill.isInclusiveTax ? 0 : taxRaw)) *
        rate;
      const settled =
        (Number(bill.paymentAmount || 0) + Number(bill.creditedAmount || 0)) *
        rate;
      const balanceDue = Math.max(total - settled, 0);
      const statusKey =
        balanceDue <= 0.005
          ? 'purchase_report.status_paid'
          : settled > 0
            ? 'purchase_report.status_partially_paid'
            : 'purchase_report.status_unpaid';

      return {
        id: `bill-${bill.id}`,
        date: toIsoDate(bill.billDate),
        referenceId: Number(bill.id),
        referenceType: 'Bill',
        transactionNumber: bill.billNumber || `#${bill.id}`,
        vendorId: Number(bill.vendorId),
        vendorName: (bill as any).vendor?.displayName ?? '',
        statusKey,
        subtotal,
        tax,
        total,
        balanceDue,
      };
    });
  }

  /** Fetch opened vendor credits as negative purchase entries in local currency. */
  private async fetchVendorCredits(
    fromDate?: string,
    toDate?: string,
    vendorId?: number,
  ): Promise<PurchaseReportEntry[]> {
    const q = this.vendorCredits()
      .query()
      .whereNotNull('openedAt')
      .withGraphFetched('vendor');

    if (fromDate) q.where('vendorCreditDate', '>=', fromDate);
    if (toDate) q.where('vendorCreditDate', '<=', toDate);
    if (vendorId) q.where('vendorId', vendorId);

    const rows = await q;
    return rows.map((vc) => {
      const rate = Number(vc.exchangeRate || 1);
      const base = Number(vc.amount || 0);
      const discount = computeDiscount(
        base,
        Number(vc.discount || 0),
        vc.discountType,
      );
      const adjustment = Number(vc.adjustment || 0);
      const gross = (base - discount + adjustment) * rate;
      const used =
        (Number(vc.refundedAmount || 0) + Number(vc.invoicedAmount || 0)) *
        rate;
      const remaining = Math.max(gross - used, 0);

      return {
        id: `vendor-credit-${vc.id}`,
        date: toIsoDate(vc.vendorCreditDate),
        referenceId: Number(vc.id),
        referenceType: 'VendorCredit',
        transactionNumber: vc.vendorCreditNumber || `#${vc.id}`,
        vendorId: Number(vc.vendorId),
        vendorName: vc.vendor?.displayName ?? '',
        statusKey:
          remaining <= 0.005
            ? 'purchase_report.status_closed'
            : 'purchase_report.status_open',
        subtotal: -gross,
        tax: 0,
        total: -gross,
        balanceDue: 0,
      };
    });
  }

  /** Fetch published expenses in local currency. */
  private async fetchExpenses(
    fromDate?: string,
    toDate?: string,
    vendorId?: number,
  ): Promise<PurchaseReportEntry[]> {
    const q = this.expenses()
      .query()
      .alias('exp')
      .whereNotNull('exp.publishedAt')
      .leftJoin(`${Contact.tableName} as contact`, 'contact.id', 'exp.payeeId')
      .select(
        'exp.id',
        'exp.paymentDate',
        'exp.referenceNo',
        'exp.payeeId',
        'exp.totalAmount',
        'exp.exchangeRate',
        'exp.description',
        'contact.displayName as payeeName',
      );

    if (fromDate) q.where('exp.paymentDate', '>=', fromDate);
    if (toDate) q.where('exp.paymentDate', '<=', toDate);
    if (vendorId) q.where('exp.payeeId', vendorId);

    const rows = (await q) as unknown as Array<{
      id: number;
      paymentDate: Date | string;
      referenceNo: string | null;
      payeeId: number | null;
      totalAmount: number;
      exchangeRate: number;
      description: string | null;
      payeeName: string | null;
    }>;

    return rows.map((exp) => {
      const rate = Number(exp.exchangeRate || 1);
      const total = Number(exp.totalAmount || 0) * rate;
      return {
        id: `expense-${exp.id}`,
        date: toIsoDate(exp.paymentDate),
        referenceId: Number(exp.id),
        referenceType: 'Expense',
        transactionNumber: exp.referenceNo || `#${exp.id}`,
        vendorId: exp.payeeId ? Number(exp.payeeId) : null,
        vendorName: exp.payeeName || exp.description || '',
        statusKey: 'purchase_report.status_published',
        subtotal: total,
        tax: 0,
        total,
        balanceDue: 0,
      };
    });
  }
}
