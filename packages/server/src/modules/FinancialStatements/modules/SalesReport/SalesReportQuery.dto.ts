import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Matches } from 'class-validator';
import {
  SALES_TRANSACTION_TYPES,
  type SalesTransactionType,
} from './_constants';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Query parameters for the Sales Report (Sales Register). */
export class SalesReportQueryDto {
  @ApiPropertyOptional({ description: 'Start date (YYYY-MM-DD)' })
  @IsOptional()
  @Matches(ISO_DATE)
  fromDate?: string;

  @ApiPropertyOptional({ description: 'End date (YYYY-MM-DD)' })
  @IsOptional()
  @Matches(ISO_DATE)
  toDate?: string;

  @ApiPropertyOptional({
    description: 'Filter by sales transaction type',
    enum: SALES_TRANSACTION_TYPES,
  })
  @IsOptional()
  @IsIn(SALES_TRANSACTION_TYPES)
  transactionType?: SalesTransactionType;

  @ApiPropertyOptional({ description: 'Filter by customer ID' })
  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value == null ? undefined : Number(value),
  )
  @IsInt()
  customerId?: number;
}
