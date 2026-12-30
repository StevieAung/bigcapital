import type { ApiFetcher } from '../fetch-utils';

export const PURCHASE_REPORT_ROUTE = '/api/reports/purchase-report' as const;

export type PurchaseReportColumnKey =
  | 'date'
  | 'transactionType'
  | 'transactionNumber'
  | 'vendor'
  | 'status'
  | 'subtotal'
  | 'tax'
  | 'total'
  | 'balanceDue';

export type PurchaseReportTransactionType = 'Bill' | 'VendorCredit' | 'Expense';

export interface PurchaseReportQuery {
  fromDate?: string;
  toDate?: string;
  transactionType?: PurchaseReportTransactionType;
  vendorId?: number;
}

export interface PurchaseReportTableResponse {
  query: PurchaseReportQuery;
  meta: {
    organizationName: string;
    baseCurrency: string;
    dateFormat: string;
    isCostComputeRunning: boolean;
    sheetName: string;
    formattedDateRange: string;
  };
  transactionTypes: Array<{
    value: PurchaseReportTransactionType;
    label: string;
  }>;
  vendors: Array<{ id: number; displayName: string }>;
  table: {
    columns: Array<{
      key: PurchaseReportColumnKey;
      cellIndex: number;
      label: string;
    }>;
    rows: Array<{
      id: string;
      rowTypes: string[];
      meta?: {
        referenceId?: number;
        referenceType?: string;
      };
      cells: Array<{
        key: PurchaseReportColumnKey;
        value: string;
      }>;
    }>;
  };
}

/** Perform a Purchase Report request with the given Accept header. */
function requestReport(
  fetcher: ApiFetcher,
  query: PurchaseReportQuery,
  accept: string,
) {
  const get = (fetcher.path as any)(PURCHASE_REPORT_ROUTE)
    .method('get')
    .create();
  return get(query, { headers: { accept } });
}

/** Fetch the formatted Purchase Report table response. */
export async function fetchPurchaseReportTable(
  fetcher: ApiFetcher,
  query: PurchaseReportQuery,
): Promise<PurchaseReportTableResponse> {
  const { data } = await requestReport(fetcher, query, 'application/json+table');
  return data as unknown as PurchaseReportTableResponse;
}

/** Export the Purchase Report as CSV text. */
export async function fetchPurchaseReportCsv(
  fetcher: ApiFetcher,
  query: PurchaseReportQuery,
): Promise<string> {
  const { data } = await requestReport(fetcher, query, 'application/csv');
  return data as unknown as string;
}

/** Export the Purchase Report as an XLSX blob. */
export async function fetchPurchaseReportXlsx(
  fetcher: ApiFetcher,
  query: PurchaseReportQuery,
): Promise<Blob> {
  const { data } = await requestReport(fetcher, query, 'application/xlsx');
  return data as unknown as Blob;
}

/** Export the Purchase Report as a PDF blob. */
export async function fetchPurchaseReportPdf(
  fetcher: ApiFetcher,
  query: PurchaseReportQuery,
): Promise<Blob> {
  const { data } = await requestReport(fetcher, query, 'application/pdf');
  return data as unknown as Blob;
}
