import { Module } from '@nestjs/common';
import { TenancyModule } from '@/modules/Tenancy/Tenancy.module';
import { FinancialSheetCommonModule } from '../../common/FinancialSheetCommon.module';
import { CashBankBookController } from './CashBankBook.controller';
import { CashBankBookService } from './CashBankBook.service';
import { CashBankBookRepository } from './CashBankBookRepository';
import { CashBankBookTableInjectable } from './CashBankBookTableInjectable';
import { CashBankBookCsvInjectable } from './CashBankBookCsvInjectable';
import { CashBankBookXlsxInjectable } from './CashBankBookXlsxInjectable';
import { CashBankBookPdfInjectable } from './CashBankBookPdfInjectable';

@Module({
  imports: [TenancyModule, FinancialSheetCommonModule],
  controllers: [CashBankBookController],
  providers: [
    CashBankBookRepository,
    CashBankBookService,
    CashBankBookTableInjectable,
    CashBankBookCsvInjectable,
    CashBankBookXlsxInjectable,
    CashBankBookPdfInjectable,
  ],
})
export class CashBankBookModule {}
