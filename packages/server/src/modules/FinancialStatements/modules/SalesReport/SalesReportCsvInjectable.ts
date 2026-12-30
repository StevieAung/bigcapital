import { Injectable } from '@nestjs/common';
import { TableSheet } from '../../common/TableSheet';
import { escapeCsvText, mapFlatTableCells } from '../../utils/Table.utils';
import { SalesReportTableInjectable } from './SalesReportTableInjectable';
import type { SalesReportQueryDto } from './SalesReportQuery.dto';

const NUMERIC_COLUMNS = new Set(['subtotal', 'tax', 'total', 'balanceDue']);

@Injectable()
export class SalesReportCsvInjectable {
  /** Use the Sales Report table formatter for CSV output. */
  constructor(private readonly report: SalesReportTableInjectable) {}

  /** Escape spreadsheet formulas in text cells while preserving signed amounts. */
  public async csv(query: SalesReportQueryDto): Promise<string> {
    const { table } = await this.report.table(query);
    const csvTable = mapFlatTableCells(table, ({ key, value }) =>
      NUMERIC_COLUMNS.has(key) ? value : escapeCsvText(value),
    );
    return new TableSheet(csvTable).convertToCSV();
  }
}
