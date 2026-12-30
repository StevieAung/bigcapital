import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Matches } from 'class-validator';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Query parameters for the Cash & Bank Book report. */
export class CashBankBookQueryDto {
  @ApiPropertyOptional({
    description: 'Start date (YYYY-MM-DD)',
    example: '2026-01-01',
  })
  @IsOptional()
  @Matches(ISO_DATE)
  fromDate?: string;

  @ApiPropertyOptional({
    description: 'End date (YYYY-MM-DD)',
    example: '2026-12-31',
  })
  @IsOptional()
  @Matches(ISO_DATE)
  toDate?: string;

  @ApiPropertyOptional({
    description: 'Filter to a specific Cash or Bank account ID',
    example: 1,
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value == null ? undefined : Number(value),
  )
  @IsInt()
  accountId?: number;
}
