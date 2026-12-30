import { Injectable } from '@nestjs/common';
import { TableSheet } from '../../common/TableSheet';
import { escapeCsvText, mapFlatTableCells } from '../../utils/Table.utils';
import { PurchaseReportTableInjectable } from './PurchaseReportTableInjectable';
import type { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';

const NUMERIC_COLUMNS = new Set(['subtotal', 'tax', 'total', 'balanceDue']);

@Injectable()
export class PurchaseReportCsvInjectable {
  /** Use the Purchase Report table formatter for CSV output. */
  constructor(private readonly report: PurchaseReportTableInjectable) {}

  /** Escape spreadsheet formulas in text cells while preserving signed amounts. */
  public async csv(query: PurchaseReportQueryDto): Promise<string> {
    const { table } = await this.report.table(query);
    const csvTable = mapFlatTableCells(table, ({ key, value }) =>
      NUMERIC_COLUMNS.has(key) ? value : escapeCsvText(value),
    );
    return new TableSheet(csvTable).convertToCSV();
  }
}
