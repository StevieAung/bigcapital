import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { SalesReportService } from './SalesReport.service';
import { SalesReportTable } from './SalesReportTable';
import type { SalesReportQueryDto } from './SalesReportQuery.dto';
import type { SalesReportTableResponse } from './SalesReport.types';

@Injectable()
export class SalesReportTableInjectable {
  /** Provide the Sales Report service and i18n translations. */
  constructor(
    private readonly report: SalesReportService,
    private readonly i18n: I18nService,
  ) {}

  /** Assemble the localized table, filter options, and metadata. */
  public async table(
    query: SalesReportQueryDto,
  ): Promise<SalesReportTableResponse> {
    const report = await this.report.getReport(query);
    const table = new SalesReportTable(report, this.i18n);
    return {
      query,
      meta: report.meta,
      transactionTypes: report.transactionTypes,
      customers: report.customers,
      table: {
        columns: table.tableColumns(),
        rows: table.tableRows(),
      },
    };
  }
}
