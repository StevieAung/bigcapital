import { Module } from '@nestjs/common';
import { TenancyModule } from '@/modules/Tenancy/Tenancy.module';
import { FinancialSheetCommonModule } from '../../common/FinancialSheetCommon.module';
import { SalesReportController } from './SalesReport.controller';
import { SalesReportService } from './SalesReport.service';
import { SalesReportRepository } from './SalesReportRepository';
import { SalesReportTableInjectable } from './SalesReportTableInjectable';
import { SalesReportCsvInjectable } from './SalesReportCsvInjectable';
import { SalesReportXlsxInjectable } from './SalesReportXlsxInjectable';
import { SalesReportPdfInjectable } from './SalesReportPdfInjectable';

@Module({
  imports: [TenancyModule, FinancialSheetCommonModule],
  controllers: [SalesReportController],
  providers: [
    SalesReportRepository,
    SalesReportService,
    SalesReportTableInjectable,
    SalesReportCsvInjectable,
    SalesReportXlsxInjectable,
    SalesReportPdfInjectable,
  ],
})
export class SalesReportModule {}
