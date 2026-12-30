import type { ApiFetcher } from '../fetch-utils';

export const CASH_BANK_BOOK_ROUTE = '/api/reports/cash-bank-book' as const;

export type CashBankBookColumnKey =
  | 'date'
  | 'transactionType'
  | 'transactionNumber'
  | 'referenceNumber'
  | 'contact'
  | 'receipt'
  | 'payment'
  | 'balance';

export interface CashBankBookReportQuery {
  fromDate?: string;
  toDate?: string;
  accountId?: number;
}

export interface CashBankBookAccountOption {
  id: number;
  name: string;
  code: string | null;
  accountType: string;
}

export interface CashBankBookTableResponse {
  query: CashBankBookReportQuery;
  meta: {
    organizationName: string;
    baseCurrency: string;
    dateFormat: string;
    isCostComputeRunning: boolean;
    sheetName: string;
    formattedDateRange: string;
  };
  accounts: CashBankBookAccountOption[];
  table: {
    columns: Array<{
      key: CashBankBookColumnKey;
      cellIndex: number;
      label: string;
    }>;
    rows: Array<{
      id: string;
      rowTypes: string[];
      meta?: {
        referenceId?: number;
        referenceType?: string;
        accountId?: number;
      };
      cells: Array<{
        key: CashBankBookColumnKey;
        value: string;
      }>;
    }>;
  };
}

/** Perform a Cash & Bank Book report request with the given Accept header. */
function requestReport(
  fetcher: ApiFetcher,
  query: CashBankBookReportQuery,
  accept: string,
) {
  const get = (fetcher.path as any)(CASH_BANK_BOOK_ROUTE).method('get').create();
  return get(query, { headers: { accept } });
}

/** Fetch the formatted Cash & Bank Book table response. */
export async function fetchCashBankBookTable(
  fetcher: ApiFetcher,
  query: CashBankBookReportQuery,
): Promise<CashBankBookTableResponse> {
  const { data } = await requestReport(fetcher, query, 'application/json+table');
  return data as unknown as CashBankBookTableResponse;
}

/** Export the Cash & Bank Book report as CSV text. */
export async function fetchCashBankBookCsv(
  fetcher: ApiFetcher,
  query: CashBankBookReportQuery,
): Promise<string> {
  const { data } = await requestReport(fetcher, query, 'application/csv');
  return data as unknown as string;
}

/** Export the Cash & Bank Book report as an XLSX blob. */
export async function fetchCashBankBookXlsx(
  fetcher: ApiFetcher,
  query: CashBankBookReportQuery,
): Promise<Blob> {
  const { data } = await requestReport(fetcher, query, 'application/xlsx');
  return data as unknown as Blob;
}

/** Export the Cash & Bank Book report as a PDF blob. */
export async function fetchCashBankBookPdf(
  fetcher: ApiFetcher,
  query: CashBankBookReportQuery,
): Promise<Blob> {
  const { data } = await requestReport(fetcher, query, 'application/pdf');
  return data as unknown as Blob;
}
