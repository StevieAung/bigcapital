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
import { SalesReportFilters } from './SalesReportFilters';
import { SalesReportTable } from './SalesReportTable';
import type {
  SalesReportQuery,
  SalesReportTransactionType,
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
  useSalesReport,
  useSalesReportExport,
} from '@/hooks/query/FinancialReports/use-sales-report';

/** Entry point for the Sales Report guarded by sales report permissions. */
export function SalesReport() {
  const ability = useAbilityContext();
  if (!ability.can(ReportsAction.READ_SALES_BY_ITEMS, AbilitySubject.Report)) {
    return (
      <DashboardPageContent>
        <NonIdealState title={intl.get('report.sales_report.no_access')} />
      </DashboardPageContent>
    );
  }
  return <SalesReportView />;
}

/** Renders the Sales Report (Sales Register) page with filters, table, and exports. */
function SalesReportView() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const { search } = useLocation();
  const history = useHistory();
  const params = new URLSearchParams(search);
  const customerIdParam = params.get('customerId');
  const query: SalesReportQuery = {
    fromDate: params.get('fromDate') || undefined,
    toDate: params.get('toDate') || undefined,
    transactionType:
      (params.get('transactionType') as SalesReportTransactionType) ||
      undefined,
    customerId: customerIdParam ? Number(customerIdParam) : undefined,
  };

  const { data, isFetching, isPending, isPlaceholderData, isError, refetch } =
    useSalesReport(query);
  const exportActions = useSalesReportExport(query);

  const typeLabel = data?.transactionTypes.find(
    ({ value }) => value === query.transactionType,
  )?.label;
  const customerLabel = data?.customers.find(
    ({ id }) => id === query.customerId,
  )?.displayName;
  const dateText = [data?.meta.formattedDateRange, typeLabel, customerLabel]
    .filter(Boolean)
    .join(' · ');

  /** Synchronizes selected filter values into URL search parameters. */
  const applyFilters = (filters: SalesReportQuery) => {
    const next = new URLSearchParams();
    if (filters.fromDate) next.set('fromDate', filters.fromDate);
    if (filters.toDate) next.set('toDate', filters.toDate);
    if (filters.transactionType)
      next.set('transactionType', filters.transactionType);
    if (filters.customerId) next.set('customerId', String(filters.customerId));
    if (next.toString() === params.toString()) {
      void refetch();
    } else {
      history.push({ search: next.toString() });
    }
    setIsFilterOpen(false);
  };

  return (
    <FinancialReportPage name="sales-report">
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
          <SalesReportFilters
            query={query}
            transactionTypes={data?.transactionTypes ?? []}
            customers={data?.customers ?? []}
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
                  data?.meta.sheetName ?? intl.get('report.sales_report.title')
                }
                dateText={dateText}
                fullWidth
              >
                {isError ? (
                  <NonIdealState
                    title={intl.get('report.sales_report.load_error')}
                    action={
                      <Button onClick={() => refetch()}>
                        <T id="report.retry" />
                      </Button>
                    }
                  />
                ) : (
                  <SalesReportTable table={data.table} />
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
