import { Injectable } from '@nestjs/common';
import { escape } from 'lodash';
import { TableSheetPdf } from '../../common/TableSheetPdf';
import { mapFlatTableCells } from '../../utils/Table.utils';
import { PurchaseReportTableInjectable } from './PurchaseReportTableInjectable';
import type { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';
import { PURCHASE_REPORT_PDF_CSS } from './_constants';

@Injectable()
export class PurchaseReportPdfInjectable {
  /** Connect the Purchase Report table to the financial PDF renderer. */
  constructor(
    private readonly report: PurchaseReportTableInjectable,
    private readonly tableSheetPdf: TableSheetPdf,
  ) {}

  /** Render the Purchase Report table and selected date range as a PDF. */
  public async pdf(query: PurchaseReportQueryDto): Promise<Buffer> {
    const { table, meta } = await this.report.table(query);
    return this.tableSheetPdf.convertToPdf(
      mapFlatTableCells(table, ({ value }) => escape(value)),
      meta.organizationName,
      meta.sheetName,
      meta.formattedDateRange,
      PURCHASE_REPORT_PDF_CSS,
    );
  }
}
