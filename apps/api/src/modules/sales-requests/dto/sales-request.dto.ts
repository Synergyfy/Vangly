import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateSalesRequestDto {
  @ApiProperty()
  @IsString()
  plan!: string;

  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsString()
  phone!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  org_size?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  needs?: string;

  @ApiProperty()
  @IsString()
  org_name!: string;
}

export class UpdateSalesRequestStatusDto {
  @ApiProperty({ enum: ['Pending', 'Contacted', 'Approved', 'Rejected'] })
  @IsIn(['Pending', 'Contacted', 'Approved', 'Rejected'])
  status!: string;
}
