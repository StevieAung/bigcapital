import { Injectable } from '@nestjs/common';
import { escape } from 'lodash';
import { TableSheetPdf } from '../../common/TableSheetPdf';
import { mapFlatTableCells } from '../../utils/Table.utils';
import { SalesReportTableInjectable } from './SalesReportTableInjectable';
import type { SalesReportQueryDto } from './SalesReportQuery.dto';
import { SALES_REPORT_PDF_CSS } from './_constants';

@Injectable()
export class SalesReportPdfInjectable {
  /** Connect the Sales Report table to the financial PDF renderer. */
  constructor(
    private readonly report: SalesReportTableInjectable,
    private readonly tableSheetPdf: TableSheetPdf,
  ) {}

  /** Render the Sales Report table and selected date range as a PDF. */
  public async pdf(query: SalesReportQueryDto): Promise<Buffer> {
    const { table, meta } = await this.report.table(query);
    return this.tableSheetPdf.convertToPdf(
      mapFlatTableCells(table, ({ value }) => escape(value)),
      meta.organizationName,
      meta.sheetName,
      meta.formattedDateRange,
      SALES_REPORT_PDF_CSS,
    );
  }
}
