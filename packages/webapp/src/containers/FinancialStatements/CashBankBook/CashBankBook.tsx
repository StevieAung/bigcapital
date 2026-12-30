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
import { CashBankBookFilters } from './CashBankBookFilters';
import { CashBankBookTable } from './CashBankBookTable';
import type { CashBankBookReportQuery } from '@bigcapital/sdk-ts';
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
  useCashBankBook,
  useCashBankBookExport,
} from '@/hooks/query/FinancialReports/use-cash-bank-book';

/** Entry point for the Cash & Bank Book report guarded by report permissions. */
export function CashBankBook() {
  const ability = useAbilityContext();
  if (!ability.can(ReportsAction.READ_GENERAL_LEDGET, AbilitySubject.Report)) {
    return (
      <DashboardPageContent>
        <NonIdealState title={intl.get('report.cash_bank_book.no_access')} />
      </DashboardPageContent>
    );
  }
  return <CashBankBookReport />;
}

/** Renders the Cash & Bank Book report page with filters, table, and exports. */
function CashBankBookReport() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const { search } = useLocation();
  const history = useHistory();
  const params = new URLSearchParams(search);
  const accountIdParam = params.get('accountId');
  const query: CashBankBookReportQuery = {
    fromDate: params.get('fromDate') || undefined,
    toDate: params.get('toDate') || undefined,
    accountId: accountIdParam ? Number(accountIdParam) : undefined,
  };

  const { data, isFetching, isPending, isPlaceholderData, isError, refetch } =
    useCashBankBook(query);
  const exportActions = useCashBankBookExport(query);

  const selectedAccount = data?.accounts.find((a) => a.id === query.accountId);
  const dateText = [data?.meta.formattedDateRange, selectedAccount?.name]
    .filter(Boolean)
    .join(' · ');

  /** Synchronizes selected filter values into URL search parameters. */
  const applyFilters = (filters: CashBankBookReportQuery) => {
    const next = new URLSearchParams();
    if (filters.fromDate) next.set('fromDate', filters.fromDate);
    if (filters.toDate) next.set('toDate', filters.toDate);
    if (filters.accountId) next.set('accountId', String(filters.accountId));
    if (next.toString() === params.toString()) {
      void refetch();
    } else {
      history.push({ search: next.toString() });
    }
    setIsFilterOpen(false);
  };

  return (
    <FinancialReportPage name="cash-bank-book">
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
          <CashBankBookFilters
            query={query}
            accounts={data?.accounts ?? []}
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
                  intl.get('report.cash_bank_book.title')
                }
                dateText={dateText}
                fullWidth
              >
                {isError ? (
                  <NonIdealState
                    title={intl.get('report.cash_bank_book.load_error')}
                    action={
                      <Button onClick={() => refetch()}>
                        <T id="report.retry" />
                      </Button>
                    }
                  />
                ) : (
                  <CashBankBookTable table={data.table} />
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
  min-width: 960px;
`;
