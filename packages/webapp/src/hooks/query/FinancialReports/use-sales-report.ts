import {
  fetchSalesReportCsv,
  fetchSalesReportPdf,
  fetchSalesReportTable,
  fetchSalesReportXlsx,
} from '@bigcapital/sdk-ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import intl from 'react-intl-universal';
import { useApiFetcher } from '../../useRequest';
import { financialReportsKeys } from './query-keys';
import { useReportExport } from './use-report-export';
import type { SalesReportQuery } from '@bigcapital/sdk-ts';
import { useAppIntlContext } from '@/components/AppIntlProvider';

/** Fetches the Sales Report (Sales Register) table for the active locale and filters. */
export function useSalesReport(query: SalesReportQuery) {
  const { currentLocale: locale } = useAppIntlContext();
  const fetcher = useApiFetcher({ enableCamelCaseTransform: true, locale });

  return useQuery({
    queryKey: [
      ...financialReportsKeys.salesReport(
        query as unknown as Record<string, unknown>,
      ),
      locale,
    ],
    queryFn: () => fetchSalesReportTable(fetcher, query),
    placeholderData: keepPreviousData,
  });
}

/** Provides CSV, XLSX, and PDF export handlers for the Sales Report. */
export function useSalesReportExport(query: SalesReportQuery) {
  return useReportExport(query, {
    filename: intl.get('report.sales_report.filename'),
    errorMessage: intl.get('report.sales_report.export_failed'),
    csv: fetchSalesReportCsv,
    xlsx: fetchSalesReportXlsx,
    pdf: fetchSalesReportPdf,
  });
}
