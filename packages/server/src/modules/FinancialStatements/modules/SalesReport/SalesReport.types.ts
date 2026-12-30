import type { SalesReportColumnKey, SalesTransactionType } from './_constants';
import type { SalesReportQueryDto } from './SalesReportQuery.dto';

export interface SalesContactOption {
  id: number;
  displayName: string;
}

export interface SalesTypeOption {
  value: SalesTransactionType;
  label: string;
}

export interface SalesReportEntry {
  id: string;
  date: string;
  referenceId: number;
  referenceType: SalesTransactionType;
  transactionNumber: string;
  customerId: number;
  customerName: string;
  statusKey: string;
  subtotal: number;
  tax: number;
  total: number;
  balanceDue: number;
}

export interface SalesReportMeta {
  organizationName: string;
  baseCurrency: string;
  dateFormat: string;
  isCostComputeRunning: boolean;
  sheetName: string;
  formattedDateRange: string;
}

export interface SalesReportResponse {
  query: SalesReportQueryDto;
  data: SalesReportEntry[];
  totals: {
    subtotal: number;
    tax: number;
    total: number;
    balanceDue: number;
  };
  transactionTypes: SalesTypeOption[];
  customers: SalesContactOption[];
  meta: SalesReportMeta;
}

export interface SalesReportTableColumn {
  key: SalesReportColumnKey;
  cellIndex: number;
  label: string;
}

export interface SalesReportTableCell {
  key: SalesReportColumnKey;
  value: string;
}

export interface SalesReportTableRow {
  id: string;
  rowTypes: string[];
  meta?: {
    referenceId?: number;
    referenceType?: string;
  };
  cells: SalesReportTableCell[];
}

export interface SalesReportTableResponse {
  query: SalesReportQueryDto;
  meta: SalesReportMeta;
  transactionTypes: SalesTypeOption[];
  customers: SalesContactOption[];
  table: {
    columns: SalesReportTableColumn[];
    rows: SalesReportTableRow[];
  };
}
