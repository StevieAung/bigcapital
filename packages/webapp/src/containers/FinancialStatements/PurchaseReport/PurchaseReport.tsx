import { Button, NonIdealState } from '@blueprintjs/core';
import { useState } from 'react';
import intl from 'react-intl-universal';
import { useHistory, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { FinancialLoadingBar } from '../FinancialLoadingBar';
import {
  FinancialReportBody,
  FinancialReportPage,
} from '../FinancialReportPage';
import { ReportActions } from '../ReportActions';
import { TransactionDetailDrawers } from '../TransactionDetailDrawers';
import { PurchaseReportFilters } from './PurchaseReportFilters';
import { PurchaseReportTable } from './PurchaseReportTable';
import type {
  PurchaseReportQuery,
  PurchaseReportTransactionType,
} from '@bigcapital/sdk-ts';
import {
  DashboardActionsBar,
  DashboardPageContent,
  FinancialSheet,
  FinancialSheetSkeleton,
  FinancialStatement,
  FormattedMessage as T,
} from '@/components';
import { AbilitySubject, ReportsAction } from '@/constants/abilityOption';
import { useAbilityContext } from '@/hooks';
import {
  usePurchaseReport,
  usePurchaseReportExport,
} from '@/hooks/query/FinancialReports/use-purchase-report';

/** Entry point for the Purchase Report guarded by purchase report permissions. */
export function PurchaseReport() {
  const ability = useAbilityContext();
  if (
    !ability.can(ReportsAction.READ_PURCHASES_BY_ITEMS, AbilitySubject.Report)
  ) {
    return (
      <DashboardPageContent>
        <NonIdealState title={intl.get('report.purchase_report.no_access')} />
      </DashboardPageContent>
    );
  }
  return <PurchaseReportView />;
}

/** Renders the Purchase Report (Purchase Register) page with filters, table, and exports. */
function PurchaseReportView() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const { search } = useLocation();
  const history = useHistory();
  const params = new URLSearchParams(search);
  const vendorIdParam = params.get('vendorId');
  const query: PurchaseReportQuery = {
    fromDate: params.get('fromDate') || undefined,
    toDate: params.get('toDate') || undefined,
    transactionType:
      (params.get('transactionType') as PurchaseReportTransactionType) ||
      undefined,
    vendorId: vendorIdParam ? Number(vendorIdParam) : undefined,
  };

  const { data, isFetching, isPending, isPlaceholderData, isError, refetch } =
    usePurchaseReport(query);
  const exportActions = usePurchaseReportExport(query);

  const typeLabel = data?.transactionTypes.find(
    ({ value }) => value === query.transactionType,
  )?.label;
  const vendorLabel = data?.vendors.find(
    ({ id }) => id === query.vendorId,
  )?.displayName;
  const dateText = [data?.meta.formattedDateRange, typeLabel, vendorLabel]
    .filter(Boolean)
    .join(' · ');

  /** Synchronizes selected filter values into URL search parameters. */
  const applyFilters = (filters: PurchaseReportQuery) => {
    const next = new URLSearchParams();
    if (filters.fromDate) next.set('fromDate', filters.fromDate);
    if (filters.toDate) next.set('toDate', filters.toDate);
    if (filters.transactionType)
      next.set('transactionType', filters.transactionType);
    if (filters.vendorId) next.set('vendorId', String(filters.vendorId));
    if (next.toString() === params.toString()) {
      void refetch();
    } else {
      history.push({ search: next.toString() });
    }
    setIsFilterOpen(false);
  };

  return (
    <FinancialReportPage name="purchase-report">
      <DashboardActionsBar>
        <ReportActions
          isFilterOpen={isFilterOpen}
          onToggleFilter={() => setIsFilterOpen((open) => !open)}
          onRecalculate={() => refetch()}
          exportActions={exportActions}
          disableExport={!data || isPlaceholderData || isError}
        />
      </DashboardActionsBar>
      <DashboardPageContent>
        <FinancialStatement>
          <PurchaseReportFilters
            query={query}
            transactionTypes={data?.transactionTypes ?? []}
            vendors={data?.vendors ?? []}
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            onApply={applyFilters}
          />
          {isFetching && <FinancialLoadingBar />}
          <FinancialReportBody>
            {isPending || isPlaceholderData ? (
              <FinancialSheetSkeleton fullWidth />
            ) : (
              <ReportSheet
                companyName={data?.meta.organizationName}
                sheetType={
                  data?.meta.sheetName ??
                  intl.get('report.purchase_report.title')
                }
                dateText={dateText}
                fullWidth
              >
                {isError ? (
                  <NonIdealState
                    title={intl.get('report.purchase_report.load_error')}
                    action={
                      <Button onClick={() => refetch()}>
                        <T id="report.retry" />
                      </Button>
                    }
                  />
                ) : (
                  <PurchaseReportTable table={data.table} />
                )}
              </ReportSheet>
            )}
          </FinancialReportBody>
        </FinancialStatement>
      </DashboardPageContent>
      <TransactionDetailDrawers />
    </FinancialReportPage>
  );
}

const ReportSheet = styled(FinancialSheet)`
  min-width: 1020px;
`;
