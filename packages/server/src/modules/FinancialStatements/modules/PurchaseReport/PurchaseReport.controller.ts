import { Controller, Get, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { I18nService } from 'nestjs-i18n';
import { PurchaseReportService } from './PurchaseReport.service';
import { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';
import { PurchaseReportTableInjectable } from './PurchaseReportTableInjectable';
import { PurchaseReportCsvInjectable } from './PurchaseReportCsvInjectable';
import { PurchaseReportXlsxInjectable } from './PurchaseReportXlsxInjectable';
import { PurchaseReportPdfInjectable } from './PurchaseReportPdfInjectable';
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

@Controller('reports/purchase-report')
@ApiTags('Reports')
@ApiCommonHeaders()
@UseGuards(AuthorizationGuard, PermissionGuard)
export class PurchaseReportController {
  /** Connect the Purchase Report and export services. */
  constructor(
    private readonly report: PurchaseReportService,
    private readonly tableFormat: PurchaseReportTableInjectable,
    private readonly csvFormat: PurchaseReportCsvInjectable,
    private readonly xlsxFormat: PurchaseReportXlsxInjectable,
    private readonly pdfFormat: PurchaseReportPdfInjectable,
    private readonly i18n: I18nService,
  ) {}

  /** Return the Purchase Report in the format requested by the Accept header. */
  @Get()
  @RequirePermission(
    ReportsAction.READ_PURCHASES_BY_ITEMS,
    AbilitySubject.Report,
  )
  @ApiOperation({ summary: 'Get the Purchase Report (Purchase Register)' })
  @ApiProduces(...RESPONSE_TYPES)
  public async getPurchaseReport(
    @Query() query: PurchaseReportQueryDto,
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
          `inline; filename="purchase-report.pdf"; filename*=UTF-8''${encodeURIComponent(this.exportFilename('pdf'))}`,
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
    return `${this.i18n.t('purchase_report.filename')}.${format}`;
  }
}
