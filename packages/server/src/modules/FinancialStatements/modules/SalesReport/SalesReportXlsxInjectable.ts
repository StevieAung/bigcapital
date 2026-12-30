import { Injectable } from '@nestjs/common';
import { TableSheet } from '../../common/TableSheet';
import { SalesReportTableInjectable } from './SalesReportTableInjectable';
import type { SalesReportQueryDto } from './SalesReportQuery.dto';

@Injectable()
export class SalesReportXlsxInjectable {
  /** Use the Sales Report table formatter for Excel output. */
  constructor(private readonly report: SalesReportTableInjectable) {}

  /** Generate an Excel workbook with the localized report title. */
  public async xlsx(query: SalesReportQueryDto): Promise<Buffer> {
    const { table, meta } = await this.report.table(query);
    const sheet = new TableSheet(table);
    return sheet.convertToBuffer(sheet.convertToXLSX(meta.sheetName), 'xlsx');
  }
}
