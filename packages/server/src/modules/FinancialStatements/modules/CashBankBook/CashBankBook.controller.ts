import { Controller, Get, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { I18nService } from 'nestjs-i18n';
import { CashBankBookService } from './CashBankBook.service';
import { CashBankBookQueryDto } from './CashBankBookQuery.dto';
import { CashBankBookTableInjectable } from './CashBankBookTableInjectable';
import { CashBankBookCsvInjectable } from './CashBankBookCsvInjectable';
import { CashBankBookXlsxInjectable } from './CashBankBookXlsxInjectable';
import { CashBankBookPdfInjectable } from './CashBankBookPdfInjectable';
import {
  CSV_CONTENT_TYPE,
  RESPONSE_TYPES,
  XLSX_CONTENT_TYPE,
} from './_constants';
import { ReportsAction } from '../../types/Report.types';
import { ApiCommonHeaders } from '@/common/decorators/ApiCommonHeaders';
import { AcceptType } from '@/constants/accept-type';
import { AuthorizationGuard } from '@/modules/Roles/Authorization.guard';
import { PermissionGuard } from '@/modules/Roles/Permission.guard';
import { RequirePermission } from '@/modules/Roles/RequirePermission.decorator';
import { AbilitySubject } from '@/modules/Roles/Roles.types';

@Controller('reports/cash-bank-book')
@ApiTags('Reports')
@ApiCommonHeaders()
@UseGuards(AuthorizationGuard, PermissionGuard)
export class CashBankBookController {
  /** Connect the Cash & Bank Book report and export services. */
  constructor(
    private readonly report: CashBankBookService,
    private readonly tableFormat: CashBankBookTableInjectable,
    private readonly csvFormat: CashBankBookCsvInjectable,
    private readonly xlsxFormat: CashBankBookXlsxInjectable,
    private readonly pdfFormat: CashBankBookPdfInjectable,
    private readonly i18n: I18nService,
  ) {}

  /** Return the Cash & Bank Book report in the format requested by Accept header. */
  @Get()
  @RequirePermission(ReportsAction.READ_GENERAL_LEDGET, AbilitySubject.Report)
  @ApiOperation({ summary: 'Get the Cash & Bank Book report' })
  @ApiProduces(...RESPONSE_TYPES)
  public async getCashBankBook(
    @Query() query: CashBankBookQueryDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    res.vary('Accept');
    res.vary('Accept-Language');

    switch (req.accepts(RESPONSE_TYPES)) {
      case AcceptType.ApplicationJsonTable: {
        const data = await this.tableFormat.table(query);
        res.type(AcceptType.ApplicationJsonTable);
        return data;
      }
      case AcceptType.ApplicationCsv:
      case CSV_CONTENT_TYPE: {
        const csv = await this.csvFormat.csv(query);
        res.attachment(this.exportFilename('csv')).send(csv);
        return;
      }
      case AcceptType.ApplicationXlsx:
      case XLSX_CONTENT_TYPE: {
        const xlsx = await this.xlsxFormat.xlsx(query);
        res.attachment(this.exportFilename('xlsx')).send(xlsx);
        return;
      }
      case AcceptType.ApplicationPdf: {
        const pdf = await this.pdfFormat.pdf(query);
        res.setHeader(
          'Content-Disposition',
          `inline; filename="cash-bank-book.pdf"; filename*=UTF-8''${encodeURIComponent(this.exportFilename('pdf'))}`,
        );
        res.type(AcceptType.ApplicationPdf).send(pdf);
        return;
      }
      default:
        return this.report.getReport(query);
    }
  }

  /** Build the localized download filename for the selected export format. */
  private exportFilename(format: 'csv' | 'xlsx' | 'pdf'): string {
    return `${this.i18n.t('cash_bank_book.filename')}.${format}`;
  }
}
