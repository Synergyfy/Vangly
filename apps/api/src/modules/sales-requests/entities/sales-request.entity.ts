import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class SalesRequestEntity {
  @Expose() @ApiProperty() id!: string;
  @Expose() @ApiProperty() plan!: string;
  @Expose() @ApiProperty() name!: string;
  @Expose() @ApiProperty() phone!: string;
  @Expose() @ApiPropertyOptional({ nullable: true }) address?: string;
  @Expose() @ApiPropertyOptional({ nullable: true }) org_size?: string;
  @Expose() @ApiPropertyOptional({ nullable: true }) needs?: string;
  @Expose() @ApiProperty() org_name!: string;
  @Expose() @ApiProperty() status!: string;
  @Expose({ name: 'createdAt' }) @ApiProperty() created_at!: string;
}
