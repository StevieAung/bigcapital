import { Module } from '@nestjs/common';
import { TenancyModule } from '@/modules/Tenancy/Tenancy.module';
import { FinancialSheetCommonModule } from '../../common/FinancialSheetCommon.module';
import { PurchaseReportController } from './PurchaseReport.controller';
import { PurchaseReportService } from './PurchaseReport.service';
import { PurchaseReportRepository } from './PurchaseReportRepository';
import { PurchaseReportTableInjectable } from './PurchaseReportTableInjectable';
import { PurchaseReportCsvInjectable } from './PurchaseReportCsvInjectable';
import { PurchaseReportXlsxInjectable } from './PurchaseReportXlsxInjectable';
import { PurchaseReportPdfInjectable } from './PurchaseReportPdfInjectable';

@Module({
  imports: [TenancyModule, FinancialSheetCommonModule],
  controllers: [PurchaseReportController],
  providers: [
    PurchaseReportRepository,
    PurchaseReportService,
    PurchaseReportTableInjectable,
    PurchaseReportCsvInjectable,
    PurchaseReportXlsxInjectable,
    PurchaseReportPdfInjectable,
  ],
})
export class PurchaseReportModule {}
