import { Injectable } from '@nestjs/common';
import { TableSheet } from '../../common/TableSheet';
import { PurchaseReportTableInjectable } from './PurchaseReportTableInjectable';
import type { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';

@Injectable()
export class PurchaseReportXlsxInjectable {
  /** Use the Purchase Report table formatter for Excel output. */
  constructor(private readonly report: PurchaseReportTableInjectable) {}

  /** Generate an Excel workbook with the localized report title. */
  public async xlsx(query: PurchaseReportQueryDto): Promise<Buffer> {
    const { table, meta } = await this.report.table(query);
    const sheet = new TableSheet(table);
    return sheet.convertToBuffer(sheet.convertToXLSX(meta.sheetName), 'xlsx');
  }
}
