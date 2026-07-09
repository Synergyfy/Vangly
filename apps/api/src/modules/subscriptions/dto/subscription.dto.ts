import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreatePlanDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Monthly price in Naira' })
  @IsInt()
  @Min(0)
  price!: number;

  @ApiProperty({ description: 'Newline separated list of features' })
  @IsString()
  features!: string;

  @ApiProperty({ description: 'Hex color or CSS variable name' })
  @IsString()
  color!: string;

  @ApiProperty({ description: 'Max number of locations allowed on this plan' })
  @IsInt()
  @Min(1)
  limit_loc!: number;
}

export class UpdatePlanDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  price?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  features?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  limit_loc?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  disabled?: boolean;
}

export class PurchaseLocationDto {
  @ApiProperty({ minimum: 1, default: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;
}
