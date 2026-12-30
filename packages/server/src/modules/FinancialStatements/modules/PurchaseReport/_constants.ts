import { AcceptType } from '@/constants/accept-type';
import { statementSubtotalPdfCss } from '../../common/statementPdfStyles';

export const PURCHASE_REPORT_COLUMN_KEYS = [
  'date',
  'transactionType',
  'transactionNumber',
  'vendor',
  'status',
  'subtotal',
  'tax',
  'total',
  'balanceDue',
] as const;

export type PurchaseReportColumnKey =
  (typeof PURCHASE_REPORT_COLUMN_KEYS)[number];

export const PURCHASE_TRANSACTION_TYPES = [
  'Bill',
  'VendorCredit',
  'Expense',
] as const;

export type PurchaseTransactionType =
  (typeof PURCHASE_TRANSACTION_TYPES)[number];

export const PURCHASE_REPORT_PDF_CSS = `
${statementSubtotalPdfCss}
table tr.row-type--total td {
  font-weight: 700;
  border-bottom: 3px double #000;
}
table .column--subtotal,
table .cell--subtotal,
table .column--tax,
table .cell--tax,
table .column--total,
table .cell--total,
table .column--balanceDue,
table .cell--balanceDue {
  text-align: right;
  white-space: nowrap;
}
`;

export const CSV_CONTENT_TYPE = 'text/csv';
export const XLSX_CONTENT_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const RESPONSE_TYPES = [
  AcceptType.ApplicationJson,
  AcceptType.ApplicationJsonTable,
  AcceptType.ApplicationCsv,
  CSV_CONTENT_TYPE,
  AcceptType.ApplicationXlsx,
  XLSX_CONTENT_TYPE,
  AcceptType.ApplicationPdf,
];
