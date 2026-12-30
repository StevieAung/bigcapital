import {
  fetchPurchaseReportCsv,
  fetchPurchaseReportPdf,
  fetchPurchaseReportTable,
  fetchPurchaseReportXlsx,
} from '@bigcapital/sdk-ts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import intl from 'react-intl-universal';
import { useApiFetcher } from '../../useRequest';
import { financialReportsKeys } from './query-keys';
import { useReportExport } from './use-report-export';
import type { PurchaseReportQuery } from '@bigcapital/sdk-ts';
import { useAppIntlContext } from '@/components/AppIntlProvider';

/** Fetches the Purchase Report (Purchase Register) table for the active locale and filters. */
export function usePurchaseReport(query: PurchaseReportQuery) {
  const { currentLocale: locale } = useAppIntlContext();
  const fetcher = useApiFetcher({ enableCamelCaseTransform: true, locale });

  return useQuery({
    queryKey: [
      ...financialReportsKeys.purchaseReport(
        query as unknown as Record<string, unknown>,
      ),
      locale,
    ],
    queryFn: () => fetchPurchaseReportTable(fetcher, query),
    placeholderData: keepPreviousData,
  });
}

/** Provides CSV, XLSX, and PDF export handlers for the Purchase Report. */
export function usePurchaseReportExport(query: PurchaseReportQuery) {
  return useReportExport(query, {
    filename: intl.get('report.purchase_report.filename'),
    errorMessage: intl.get('report.purchase_report.export_failed'),
    csv: fetchPurchaseReportCsv,
    xlsx: fetchPurchaseReportXlsx,
    pdf: fetchPurchaseReportPdf,
  });
}
