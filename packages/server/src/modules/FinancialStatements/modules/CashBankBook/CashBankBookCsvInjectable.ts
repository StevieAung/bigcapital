import { Injectable } from '@nestjs/common';
import { TableSheet } from '../../common/TableSheet';
import { escapeCsvText, mapFlatTableCells } from '../../utils/Table.utils';
import { CashBankBookTableInjectable } from './CashBankBookTableInjectable';
import type { CashBankBookQueryDto } from './CashBankBookQuery.dto';

const NUMERIC_COLUMNS = new Set(['receipt', 'payment', 'balance']);

@Injectable()
export class CashBankBookCsvInjectable {
  /** Use the Cash & Bank Book table formatter for CSV output. */
  constructor(private readonly report: CashBankBookTableInjectable) {}

  /** Escape text cells for spreadsheet safety while preserving numeric amounts. */
  public async csv(query: CashBankBookQueryDto): Promise<string> {
    const { table } = await this.report.table(query);
    const csvTable = mapFlatTableCells(table, ({ key, value }) =>
      NUMERIC_COLUMNS.has(key) ? value : escapeCsvText(value),
    );
    return new TableSheet(csvTable).convertToCSV();
  }
}
