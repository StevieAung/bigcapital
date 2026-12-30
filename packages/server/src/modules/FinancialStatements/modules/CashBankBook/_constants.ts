import { AcceptType } from '@/constants/accept-type';
import { ACCOUNT_TYPE } from '@/constants/accounts';
import { statementSubtotalPdfCss } from '../../common/statementPdfStyles';

export const CASH_BANK_ACCOUNT_TYPES = [
  ACCOUNT_TYPE.CASH,
  ACCOUNT_TYPE.BANK,
] as const;

export const CASH_BANK_BOOK_COLUMN_KEYS = [
  'date',
  'transactionType',
  'transactionNumber',
  'referenceNumber',
  'contact',
  'receipt',
  'payment',
  'balance',
] as const;

export type CashBankBookColumnKey = (typeof CASH_BANK_BOOK_COLUMN_KEYS)[number];

export const CASH_BANK_BOOK_PDF_CSS = `
${statementSubtotalPdfCss}
table tr.row-type--account_header td {
  font-weight: 700;
  background-color: #f7f7f2;
  border-top: 1px solid #d0d3cc;
}
table tr.row-type--closing_balance td {
  font-weight: 600;
  border-top: 1px solid #d0d3cc;
}
table tr.row-type--total td {
  font-weight: 700;
  border-bottom: 3px double #000;
}
table .column--receipt,
table .cell--receipt,
table .column--payment,
table .cell--payment,
table .column--balance,
table .cell--balance {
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
