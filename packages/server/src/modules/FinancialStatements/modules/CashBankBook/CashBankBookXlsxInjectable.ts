import { Injectable } from '@nestjs/common';
import { TableSheet } from '../../common/TableSheet';
import { CashBankBookTableInjectable } from './CashBankBookTableInjectable';
import type { CashBankBookQueryDto } from './CashBankBookQuery.dto';

@Injectable()
export class CashBankBookXlsxInjectable {
  /** Use the Cash & Bank Book table formatter for Excel output. */
  constructor(private readonly report: CashBankBookTableInjectable) {}

  /** Generate an Excel workbook with the localized report title. */
  public async xlsx(query: CashBankBookQueryDto): Promise<Buffer> {
    const { table, meta } = await this.report.table(query);
    const sheet = new TableSheet(table);
    return sheet.convertToBuffer(sheet.convertToXLSX(meta.sheetName), 'xlsx');
  }
}
