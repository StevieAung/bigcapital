import { Inject, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { Contact } from '@/modules/Contacts/models/Contact';
import { CreditNote } from '@/modules/CreditNotes/models/CreditNote';
import { SaleInvoice } from '@/modules/SaleInvoices/models/SaleInvoice';
import { SaleReceipt } from '@/modules/SaleReceipts/models/SaleReceipt';
import type { TenantModelProxy } from '@/modules/System/models/TenantBaseModel';
import type { SalesReportQueryDto } from './SalesReportQuery.dto';
import type { SalesContactOption, SalesReportEntry } from './SalesReport.types';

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
export class SalesReportRepository {
  /** Inject tenant-scoped sales and contact models. */
  constructor(
    @Inject(SaleInvoice.name)
    private readonly invoices: TenantModelProxy<typeof SaleInvoice>,
    @Inject(SaleReceipt.name)
    private readonly receipts: TenantModelProxy<typeof SaleReceipt>,
    @Inject(CreditNote.name)
    private readonly creditNotes: TenantModelProxy<typeof CreditNote>,
    @Inject(Contact.name)
    private readonly contacts: TenantModelProxy<typeof Contact>,
  ) {}

  /** List customers for the Sales Report filter dropdown. */
  public async getCustomers(): Promise<SalesContactOption[]> {
    const rows = await this.contacts()
      .query()
      .where('contactService', 'customer')
      .select('id', 'displayName')
      .orderBy('displayName', 'asc');

    return rows.map((row) => ({
      id: Number(row.id),
      displayName: row.displayName,
    }));
  }

  /** Fetch all matching sales transactions across invoices, receipts, and credit notes. */
  public async getEntries(
    query: SalesReportQueryDto,
  ): Promise<SalesReportEntry[]> {
    const { fromDate, toDate, transactionType, customerId } = query;
    const include = (type: string) =>
      !transactionType || transactionType === type;

    const [invoiceRows, receiptRows, creditRows] = await Promise.all([
      include('SaleInvoice')
        ? this.fetchInvoices(fromDate, toDate, customerId)
        : Promise.resolve([]),
      include('SaleReceipt')
        ? this.fetchReceipts(fromDate, toDate, customerId)
        : Promise.resolve([]),
      include('CreditNote')
        ? this.fetchCreditNotes(fromDate, toDate, customerId)
        : Promise.resolve([]),
    ]);

    return [...invoiceRows, ...receiptRows, ...creditRows].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.referenceId - b.referenceId;
    });
  }

  /** Fetch delivered sale invoices in local currency. */
  private async fetchInvoices(
    fromDate?: string,
    toDate?: string,
    customerId?: number,
  ): Promise<SalesReportEntry[]> {
    const q = this.invoices()
      .query()
      .whereNotNull('deliveredAt')
      .withGraphFetched('customer');

    if (fromDate) q.where('invoiceDate', '>=', fromDate);
    if (toDate) q.where('invoiceDate', '<=', toDate);
    if (customerId) q.where('customerId', customerId);

    const rows = await q;
    return rows.map((inv) => {
      const rate = Number(inv.exchangeRate || 1);
      const base = Number(inv.balance || 0);
      const discount = computeDiscount(
        base,
        Number(inv.discount || 0),
        inv.discountType,
      );
      const adjustment = Number(inv.adjustment || 0);
      const taxRaw = Number(inv.taxAmountWithheld || 0);
      const subtotal = (base - discount + adjustment) * rate;
      const tax = taxRaw * rate;
      const total =
        (base - discount + adjustment + (inv.isInclusiveTax ? 0 : taxRaw)) *
        rate;
      const settled =
        (Number(inv.paymentAmount || 0) +
          Number(inv.writtenoffAmount || 0) +
          Number(inv.creditedAmount || 0)) *
        rate;
      const balanceDue = Math.max(total - settled, 0);
      const statusKey =
        balanceDue <= 0.005
          ? 'sales_report.status_paid'
          : settled > 0
            ? 'sales_report.status_partially_paid'
            : 'sales_report.status_unpaid';

      return {
        id: `invoice-${inv.id}`,
        date: toIsoDate(inv.invoiceDate),
        referenceId: Number(inv.id),
        referenceType: 'SaleInvoice',
        transactionNumber: inv.invoiceNo || `#${inv.id}`,
        customerId: Number(inv.customerId),
        customerName: (inv as any).customer?.displayName ?? '',
        statusKey,
        subtotal,
        tax,
        total,
        balanceDue,
      };
    });
  }

  /** Fetch closed sale receipts in local currency. */
  private async fetchReceipts(
    fromDate?: string,
    toDate?: string,
    customerId?: number,
  ): Promise<SalesReportEntry[]> {
    const q = this.receipts()
      .query()
      .whereNotNull('closedAt')
      .withGraphFetched('customer');

    if (fromDate) q.where('receiptDate', '>=', fromDate);
    if (toDate) q.where('receiptDate', '<=', toDate);
    if (customerId) q.where('customerId', customerId);

    const rows = await q;
    return rows.map((rec) => {
      const rate = Number(rec.exchangeRate || 1);
      const base = Number(rec.amount || 0);
      const discount = computeDiscount(
        base,
        Number(rec.discount || 0),
        rec.discountType,
      );
      const adjustment = Number(rec.adjustment || 0);
      const total = (base - discount + adjustment) * rate;

      return {
        id: `receipt-${rec.id}`,
        date: toIsoDate(rec.receiptDate),
        referenceId: Number(rec.id),
        referenceType: 'SaleReceipt',
        transactionNumber: rec.receiptNumber || `#${rec.id}`,
        customerId: Number(rec.customerId),
        customerName: rec.customer?.displayName ?? '',
        statusKey: 'sales_report.status_closed',
        subtotal: total,
        tax: 0,
        total,
        balanceDue: 0,
      };
    });
  }

  /** Fetch opened credit notes as negative sales entries in local currency. */
  private async fetchCreditNotes(
    fromDate?: string,
    toDate?: string,
    customerId?: number,
  ): Promise<SalesReportEntry[]> {
    const q = this.creditNotes()
      .query()
      .whereNotNull('openedAt')
      .withGraphFetched('customer');

    if (fromDate) q.where('creditNoteDate', '>=', fromDate);
    if (toDate) q.where('creditNoteDate', '<=', toDate);
    if (customerId) q.where('customerId', customerId);

    const rows = await q;
    return rows.map((cn) => {
      const rate = Number(cn.exchangeRate || 1);
      const base = Number(cn.amount || 0);
      const discount = computeDiscount(
        base,
        Number(cn.discount || 0),
        cn.discountType,
      );
      const adjustment = Number(cn.adjustment || 0);
      const gross = (base - discount + adjustment) * rate;
      const used =
        (Number(cn.refundedAmount || 0) + Number(cn.invoicesAmount || 0)) *
        rate;
      const remaining = Math.max(gross - used, 0);

      return {
        id: `credit-note-${cn.id}`,
        date: toIsoDate(cn.creditNoteDate),
        referenceId: Number(cn.id),
        referenceType: 'CreditNote',
        transactionNumber: cn.creditNoteNumber || `#${cn.id}`,
        customerId: Number(cn.customerId),
        customerName: cn.customer?.displayName ?? '',
        statusKey:
          remaining <= 0.005
            ? 'sales_report.status_closed'
            : 'sales_report.status_open',
        subtotal: -gross,
        tax: 0,
        total: -gross,
        balanceDue: 0,
      };
    });
  }
}
