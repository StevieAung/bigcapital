import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { CashBankBookService } from './CashBankBook.service';
import { CashBankBookTable } from './CashBankBookTable';
import type { CashBankBookQueryDto } from './CashBankBookQuery.dto';
import type { CashBankBookTableResponse } from './CashBankBook.types';

@Injectable()
export class CashBankBookTableInjectable {
  /** Provide the Cash & Bank Book service and i18n translations. */
  constructor(
    private readonly report: CashBankBookService,
    private readonly i18n: I18nService,
  ) {}

  /** Assemble the localized table, available accounts, and metadata. */
  public async table(
    query: CashBankBookQueryDto,
  ): Promise<CashBankBookTableResponse> {
    const report = await this.report.getReport(query);
    const table = new CashBankBookTable(report, this.i18n);
    return {
      query,
      meta: report.meta,
      accounts: report.accounts,
      table: {
        columns: table.tableColumns(),
        rows: table.tableRows(),
      },
    };
  }
}
