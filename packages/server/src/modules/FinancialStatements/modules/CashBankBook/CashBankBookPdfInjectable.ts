import { Injectable } from '@nestjs/common';
import { escape } from 'lodash';
import { TableSheetPdf } from '../../common/TableSheetPdf';
import { mapFlatTableCells } from '../../utils/Table.utils';
import { CashBankBookTableInjectable } from './CashBankBookTableInjectable';
import type { CashBankBookQueryDto } from './CashBankBookQuery.dto';
import { CASH_BANK_BOOK_PDF_CSS } from './_constants';

@Injectable()
export class CashBankBookPdfInjectable {
  /** Connect the Cash & Bank Book table to the financial PDF renderer. */
  constructor(
    private readonly report: CashBankBookTableInjectable,
    private readonly tableSheetPdf: TableSheetPdf,
  ) {}

  /** Render the Cash & Bank Book table and date range as a PDF. */
  public async pdf(query: CashBankBookQueryDto): Promise<Buffer> {
    const { table, meta } = await this.report.table(query);
    return this.tableSheetPdf.convertToPdf(
      mapFlatTableCells(table, ({ value }) => escape(value)),
      meta.organizationName,
      meta.sheetName,
      meta.formattedDateRange,
      CASH_BANK_BOOK_PDF_CSS,
    );
  }
}
