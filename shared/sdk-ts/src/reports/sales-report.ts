import type { ApiFetcher } from '../fetch-utils';

export const SALES_REPORT_ROUTE = '/api/reports/sales-report' as const;

export type SalesReportColumnKey =
  | 'date'
  | 'transactionType'
  | 'transactionNumber'
  | 'customer'
  | 'status'
  | 'subtotal'
  | 'tax'
  | 'total'
  | 'balanceDue';

export type SalesReportTransactionType =
  | 'SaleInvoice'
  | 'SaleReceipt'
  | 'CreditNote';

export interface SalesReportQuery {
  fromDate?: string;
  toDate?: string;
  transactionType?: SalesReportTransactionType;
  customerId?: number;
}

export interface SalesReportTableResponse {
  query: SalesReportQuery;
  meta: {
    organizationName: string;
    baseCurrency: string;
    dateFormat: string;
    isCostComputeRunning: boolean;
    sheetName: string;
    formattedDateRange: string;
  };
  transactionTypes: Array<{ value: SalesReportTransactionType; label: string }>;
  customers: Array<{ id: number; displayName: string }>;
  table: {
    columns: Array<{
      key: SalesReportColumnKey;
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
        key: SalesReportColumnKey;
        value: string;
      }>;
    }>;
  };
}

/** Perform a Sales Report request with the given Accept header. */
function requestReport(
  fetcher: ApiFetcher,
  query: SalesReportQuery,
  accept: string,
) {
  const get = (fetcher.path as any)(SALES_REPORT_ROUTE).method('get').create();
  return get(query, { headers: { accept } });
}

/** Fetch the formatted Sales Report table response. */
export async function fetchSalesReportTable(
  fetcher: ApiFetcher,
  query: SalesReportQuery,
): Promise<SalesReportTableResponse> {
  const { data } = await requestReport(fetcher, query, 'application/json+table');
  return data as unknown as SalesReportTableResponse;
}

/** Export the Sales Report as CSV text. */
export async function fetchSalesReportCsv(
  fetcher: ApiFetcher,
  query: SalesReportQuery,
): Promise<string> {
  const { data } = await requestReport(fetcher, query, 'application/csv');
  return data as unknown as string;
}

/** Export the Sales Report as an XLSX blob. */
export async function fetchSalesReportXlsx(
  fetcher: ApiFetcher,
  query: SalesReportQuery,
): Promise<Blob> {
  const { data } = await requestReport(fetcher, query, 'application/xlsx');
  return data as unknown as Blob;
}

/** Export the Sales Report as a PDF blob. */
export async function fetchSalesReportPdf(
  fetcher: ApiFetcher,
  query: SalesReportQuery,
): Promise<Blob> {
  const { data } = await requestReport(fetcher, query, 'application/pdf');
  return data as unknown as Blob;
}
