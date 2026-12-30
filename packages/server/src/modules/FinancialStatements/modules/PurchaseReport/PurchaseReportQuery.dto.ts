import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Matches } from 'class-validator';
import {
  PURCHASE_TRANSACTION_TYPES,
  type PurchaseTransactionType,
} from './_constants';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Query parameters for the Purchase Report (Purchase Register). */
export class PurchaseReportQueryDto {
  @ApiPropertyOptional({ description: 'Start date (YYYY-MM-DD)' })
  @IsOptional()
  @Matches(ISO_DATE)
  fromDate?: string;

  @ApiPropertyOptional({ description: 'End date (YYYY-MM-DD)' })
  @IsOptional()
  @Matches(ISO_DATE)
  toDate?: string;

  @ApiPropertyOptional({
    description: 'Filter by purchase transaction type',
    enum: PURCHASE_TRANSACTION_TYPES,
  })
  @IsOptional()
  @IsIn(PURCHASE_TRANSACTION_TYPES)
  transactionType?: PurchaseTransactionType;

  @ApiPropertyOptional({ description: 'Filter by vendor ID' })
  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value == null ? undefined : Number(value),
  )
  @IsInt()
  vendorId?: number;
}
