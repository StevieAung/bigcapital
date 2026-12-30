import type { CashBankBookColumnKey } from './_constants';
import type { CashBankBookQueryDto } from './CashBankBookQuery.dto';

export interface CashBankAccountOption {
  id: number;
  name: string;
  code: string | null;
  accountType: string;
}

export interface CashBankRawEntry {
  id: number;
  accountId: number;
  date: Date | string;
  referenceId: number;
  referenceType: string;
  transactionNumber: string | null;
  referenceNumber: string | null;
  contactName: string | null;
  note: string | null;
  debit: number;
  credit: number;
}

export interface CashBankBookEntry {
  id: number;
  date: string;
  referenceId: number;
  referenceType: string;
  transactionType: string;
  transactionNumber: string;
  referenceNumber: string;
  contact: string;
  receipt: number;
  payment: number;
  balance: number;
}

export interface CashBankBookAccountSection {
  accountId: number;
  accountName: string;
  accountCode: string;
  accountType: string;
  openingBalance: number;
  totalReceipts: number;
  totalPayments: number;
  closingBalance: number;
  entries: CashBankBookEntry[];
}

export interface CashBankBookMeta {
  organizationName: string;
  baseCurrency: string;
  dateFormat: string;
  isCostComputeRunning: boolean;
  sheetName: string;
  formattedDateRange: string;
}

export interface CashBankBookResponse {
  query: CashBankBookQueryDto;
  data: CashBankBookAccountSection[];
  totals: {
    openingBalance: number;
    totalReceipts: number;
    totalPayments: number;
    closingBalance: number;
  };
  accounts: CashBankAccountOption[];
  meta: CashBankBookMeta;
}

export interface CashBankBookTableColumn {
  key: CashBankBookColumnKey;
  cellIndex: number;
  label: string;
}

export interface CashBankBookTableCell {
  key: CashBankBookColumnKey;
  value: string;
}

export interface CashBankBookTableRow {
  id: string;
  rowTypes: string[];
  meta?: {
    referenceId?: number;
    referenceType?: string;
    accountId?: number;
  };
  cells: CashBankBookTableCell[];
}

export interface CashBankBookTableResponse {
  query: CashBankBookQueryDto;
  meta: CashBankBookMeta;
  accounts: CashBankAccountOption[];
  table: {
    columns: CashBankBookTableColumn[];
    rows: CashBankBookTableRow[];
  };
}
