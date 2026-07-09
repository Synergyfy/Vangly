import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

@Exclude()
export class SubscriptionPlanEntity {
  @Expose() @ApiProperty() id!: string;
  @Expose() @ApiProperty() name!: string;
  @Expose() @ApiProperty() price!: number;
  @Expose() @ApiProperty() features!: string;
  @Expose() @ApiProperty() color!: string;
  @Expose() @ApiProperty() limit_loc!: number;
  @Expose() @ApiProperty() disabled!: boolean;
  @Expose() @ApiProperty() created_at!: string;
}

@Exclude()
export class OrgSubscriptionDetailEntity {
  @Expose() @ApiProperty() plan_name!: string;
  @Expose() @ApiProperty() price!: number;
  @Expose() @ApiProperty() locations_used!: number;
  @Expose() @ApiProperty() locations_allowed!: number;
  @Expose() @ApiProperty() additional_purchased!: number;
  @Expose() @ApiProperty() additional_cost_per_location!: number;
  @Expose() @ApiProperty() total_monthly_cost!: number;
}
