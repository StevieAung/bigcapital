import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { PurchaseReportService } from './PurchaseReport.service';
import { PurchaseReportTable } from './PurchaseReportTable';
import type { PurchaseReportQueryDto } from './PurchaseReportQuery.dto';
import type { PurchaseReportTableResponse } from './PurchaseReport.types';

@Injectable()
export class PurchaseReportTableInjectable {
  /** Provide the Purchase Report service and i18n translations. */
  constructor(
    private readonly report: PurchaseReportService,
    private readonly i18n: I18nService,
  ) {}

  /** Assemble the localized table, filter options, and metadata. */
  public async table(
    query: PurchaseReportQueryDto,
  ): Promise<PurchaseReportTableResponse> {
    const report = await this.report.getReport(query);
    const table = new PurchaseReportTable(report, this.i18n);
    return {
      query,
      meta: report.meta,
      transactionTypes: report.transactionTypes,
      vendors: report.vendors,
      table: {
        columns: table.tableColumns(),
        rows: table.tableRows(),
      },
    };
  }
}
