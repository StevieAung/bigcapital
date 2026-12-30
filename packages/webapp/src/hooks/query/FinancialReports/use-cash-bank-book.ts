import {
  fetchCashBankBookCsv,
  fetchCashBankBookPdf,
  fetchCashBankBookTable,
  fetchCashBankBookXlsx,
} from '@bigcapital/sdk-ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import intl from 'react-intl-universal';
import { useApiFetcher } from '../../useRequest';
import { financialReportsKeys } from './query-keys';
import { useReportExport } from './use-report-export';
import type { CashBankBookReportQuery } from '@bigcapital/sdk-ts';
import { useAppIntlContext } from '@/components/AppIntlProvider';

/** Fetches the Cash & Bank Book table report for the active locale and filters. */
export function useCashBankBook(query: CashBankBookReportQuery) {
  const { currentLocale: locale } = useAppIntlContext();
  const fetcher = useApiFetcher({ enableCamelCaseTransform: true, locale });

  return useQuery({
    queryKey: [
      ...financialReportsKeys.cashBankBook(
        query as unknown as Record<string, unknown>,
      ),
      locale,
    ],
    queryFn: () => fetchCashBankBookTable(fetcher, query),
    placeholderData: keepPreviousData,
  });
}

/** Provides CSV, XLSX, and PDF export handlers for the Cash & Bank Book report. */
export function useCashBankBookExport(query: CashBankBookReportQuery) {
  return useReportExport(query, {
    filename: intl.get('report.cash_bank_book.filename'),
    errorMessage: intl.get('report.cash_bank_book.export_failed'),
    csv: fetchCashBankBookCsv,
    xlsx: fetchCashBankBookXlsx,
    pdf: fetchCashBankBookPdf,
  });
}
