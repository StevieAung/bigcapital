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
  SalesReportColumnKey,
  SalesReportTableResponse,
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

type ReportTable = SalesReportTableResponse['table'];
type SalesRow = ReportTable['rows'][number];

const COLUMN_WIDTHS: Record<SalesReportColumnKey, number> = {
  date: 120,
  transactionType: 125,
  transactionNumber: 135,
  customer: 185,
  status: 115,
  subtotal: 125,
  tax: 105,
  total: 130,
  balanceDue: 130,
};

const NUMERIC_COLUMNS = new Set<SalesReportColumnKey>([
  'subtotal',
  'tax',
  'total',
  'balanceDue',
]);

/** Renders clickable sales transaction links that open the detail drawer. */
function TransactionCell({ row, value }: CellProps<SalesRow, string>) {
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

/** Renders the virtualized Sales Report register table. */
export function SalesReportTable({ table }: { table: ReportTable }) {
  const columns = useMemo(
    () =>
      pipe(
        table.columns,
        A.mapWithIndex((index, column): DataTableColumn<SalesRow> => {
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
    <SalesDataTable
      columns={columns}
      data={table.rows}
      rowClassNames={tableRowTypesToClassnames}
      rowTestId={getReportRowTestId('sales-report')}
      cellTestId={getReportCellTestId('sales-report')}
      noResults={intl.get('report.sales_report.empty')}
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

const SalesDataTable = styled(ReportDataTable)`
  .table .tbody .tr:not(.no-results) .td {
    padding-block: 0.25rem;
  }

  .table .tbody .tr.row_type--TOTAL .td {
    font-weight: 700;
    border-top: 1px solid var(--color-datatable-constrant-cell-border);
    border-bottom: 4px double var(--color-datatable-constrant-cell-border);
  }
`;
