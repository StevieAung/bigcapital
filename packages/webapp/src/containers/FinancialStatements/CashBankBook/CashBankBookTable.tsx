import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';
import { useMemo } from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import { getReportCellTestId, getReportRowTestId } from '../reportTestIds';
import {
  handleViewTransactionDetail,
  hasTransactionDrawer,
} from '../utils/transactionDrawer';
import type { DataTableColumn } from '@/components/Datatable/types';
import type {
  CashBankBookColumnKey,
  CashBankBookTableResponse,
} from '@bigcapital/sdk-ts';
import type { CellProps } from 'react-table';
import {
  ButtonLink,
  ReportDataTable,
  TableVirtualizedListRows,
} from '@/components';
import { Align, TableStyle } from '@/constants';
import { useDrawerActions } from '@/hooks/state/dashboard';
import { tableRowTypesToClassnames } from '@/utils';

type ReportTable = CashBankBookTableResponse['table'];
type BookRow = ReportTable['rows'][number];

const COLUMN_WIDTHS: Record<CashBankBookColumnKey, number> = {
  date: 150,
  transactionType: 150,
  transactionNumber: 145,
  referenceNumber: 120,
  contact: 185,
  receipt: 135,
  payment: 135,
  balance: 145,
};

const NUMERIC_COLUMNS = new Set<CashBankBookColumnKey>([
  'receipt',
  'payment',
  'balance',
]);

/** Renders clickable transaction reference cells that open the matching detail drawer. */
function TransactionCell({ row, value }: CellProps<BookRow, string>) {
  const { openDrawer } = useDrawerActions();
  const { meta } = row.original;
  if (
    !value ||
    value === '—' ||
    !meta?.referenceId ||
    !meta?.referenceType ||
    !hasTransactionDrawer(meta.referenceType)
  ) {
    return <>{value}</>;
  }
  const ref = {
    referenceId: meta.referenceId,
    referenceType: meta.referenceType,
  };
  return (
    <TransactionLink
      type="button"
      onClick={() => handleViewTransactionDetail(ref, openDrawer)}
    >
      {value}
    </TransactionLink>
  );
}

/** Renders the virtualized Cash & Bank Book report table grouped by account. */
export function CashBankBookTable({ table }: { table: ReportTable }) {
  const columns = useMemo(
    () =>
      pipe(
        table.columns,
        A.mapWithIndex((index, column): DataTableColumn<BookRow> => {
          const isNumeric = NUMERIC_COLUMNS.has(column.key);
          const isTransaction =
            column.key === 'transactionNumber' ||
            column.key === 'transactionType';
          return {
            id: column.key,
            Header: column.label,
            accessor: (row) => row.cells[column.cellIndex ?? index]?.value,
            width: COLUMN_WIDTHS[column.key],
            align: isNumeric ? Align.Right : undefined,
            money: isNumeric,
            textOverview: !isNumeric,
            ...(isTransaction ? { Cell: TransactionCell } : {}),
          };
        }),
      ),
    [table.columns],
  );

  return (
    <BookDataTable
      columns={columns}
      data={table.rows}
      rowClassNames={tableRowTypesToClassnames}
      rowTestId={getReportRowTestId('cash-bank-book')}
      cellTestId={getReportCellTestId('cash-bank-book')}
      noResults={intl.get('report.cash_bank_book.empty')}
      disableSortBy
      sticky
      virtualizedRows
      TableRowsRenderer={TableVirtualizedListRows}
      vListrowHeight={30}
      vListOverscanRowCount={2}
      styleName={TableStyle.Constrant}
    />
  );
}

const TransactionLink = styled(ButtonLink)`
  padding: 0;
  font: inherit;
  color: inherit;

  &:focus-visible {
    text-decoration: underline;
  }
`;

const BookDataTable = styled(ReportDataTable)`
  .table .tbody .tr:not(.no-results) .td {
    padding-block: 0.25rem;
  }

  .table .tbody .tr.row_type--ACCOUNT_HEADER .td {
    font-weight: 700;
    background: var(--color-datatable-head-background);
    border-top: 1px solid var(--color-datatable-constrant-cell-border);
  }

  .table .tbody .tr.row_type--OPENING_BALANCE .td {
    font-style: italic;
    color: var(--color-muted-text);
  }

  .table .tbody .tr.row_type--CLOSING_BALANCE .td {
    font-weight: 600;
    border-top: 1px solid var(--color-datatable-constrant-cell-border);
  }

  .table .tbody .tr.row_type--TOTAL .td {
    font-weight: 700;
    border-top: 1px solid var(--color-datatable-constrant-cell-border);
    border-bottom: 4px double var(--color-datatable-constrant-cell-border);
  }
`;
