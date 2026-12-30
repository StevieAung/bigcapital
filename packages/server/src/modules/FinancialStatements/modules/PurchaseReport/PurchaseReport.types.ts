import type {
  PurchaseReportColumnKey,
  PurchaseTransactionType,
} from './_constants';
import type { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';

export interface PurchaseVendorOption {
  id: number;
  displayName: string;
}

export interface PurchaseTypeOption {
  value: PurchaseTransactionType;
  label: string;
}

export interface PurchaseReportEntry {
  id: string;
  date: string;
  referenceId: number;
  referenceType: PurchaseTransactionType;
  transactionNumber: string;
  vendorId: number | null;
  vendorName: string;
  statusKey: string;
  subtotal: number;
  tax: number;
  total: number;
  balanceDue: number;
}

export interface PurchaseReportMeta {
  organizationName: string;
  baseCurrency: string;
  dateFormat: string;
  isCostComputeRunning: boolean;
  sheetName: string;
  formattedDateRange: string;
}

export interface PurchaseReportResponse {
  query: PurchaseReportQueryDto;
  data: PurchaseReportEntry[];
  totals: {
    subtotal: number;
    tax: number;
    total: number;
    balanceDue: number;
  };
  transactionTypes: PurchaseTypeOption[];
  vendors: PurchaseVendorOption[];
  meta: PurchaseReportMeta;
}

export interface PurchaseReportTableColumn {
  key: PurchaseReportColumnKey;
  cellIndex: number;
  label: string;
}

export interface PurchaseReportTableCell {
  key: PurchaseReportColumnKey;
  value: string;
}

export interface PurchaseReportTableRow {
  id: string;
  rowTypes: string[];
  meta?: {
    referenceId?: number;
    referenceType?: string;
  };
  cells: PurchaseReportTableCell[];
}

export interface PurchaseReportTableResponse {
  query: PurchaseReportQueryDto;
  meta: PurchaseReportMeta;
  transactionTypes: PurchaseTypeOption[];
  vendors: PurchaseVendorOption[];
  table: {
    columns: PurchaseReportTableColumn[];
    rows: PurchaseReportTableRow[];
  };
}
