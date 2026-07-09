import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { RolesGuard, Roles } from '../../auth/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/decorators/current-user.decorator';
import { getIpAndUa } from '../../common/utils/request';
import { SubscriptionsService } from './subscriptions.service';
import {
  CreatePlanDto,
  UpdatePlanDto,
  PurchaseLocationDto,
} from './dto/subscription.dto';
import {
  SubscriptionPlanEntity,
  OrgSubscriptionDetailEntity,
} from './entities/subscription.entity';

@ApiTags('subscriptions')
@Controller('api/subscriptions')
export class SubscriptionsController {
  constructor(private readonly service: SubscriptionsService) {}

  @Get('plans')
  @ApiOperation({ summary: 'List all available pricing plans' })
  @ApiOkResponse({ type: SubscriptionPlanEntity, isArray: true })
  async listPlans() {
    return this.service.listPlans();
  }

  @Post('plans')
  @ApiBearerAuth('access-token')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: 'Create new pricing plan' })
  @ApiCreatedResponse({ type: SubscriptionPlanEntity })
  async createPlan(@Body() dto: CreatePlanDto) {
    return this.service.createPlan(dto);
  }

  @Patch('plans/:id')
  @ApiBearerAuth('access-token')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: 'Update pricing plan' })
  @ApiOkResponse({ type: SubscriptionPlanEntity })
  async updatePlan(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.service.updatePlan(id, dto);
  }

  @Delete('plans/:id')
  @ApiBearerAuth('access-token')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: 'Delete pricing plan' })
  @ApiOkResponse({ type: SubscriptionPlanEntity })
  async deletePlan(@Param('id') id: string) {
    return this.service.deletePlan(id);
  }

  @Get('my')
  @ApiBearerAuth('access-token')
  @UseGuards(RolesGuard)
  @Roles('organization_admin', 'super_admin')
  @ApiOperation({ summary: 'Get current organization subscription & usage detail' })
  @ApiOkResponse({ type: OrgSubscriptionDetailEntity })
  async getMySubscription(@CurrentUser() user: AuthUser) {
    return this.service.getOrgSubscription(user.organization_id!);
  }

  @Post('purchase-location')
  @ApiBearerAuth('access-token')
  @UseGuards(RolesGuard)
  @Roles('organization_admin', 'super_admin')
  @ApiOperation({ summary: 'Purchase additional location slots' })
  async purchaseLocation(
    @CurrentUser() user: AuthUser,
    @Body() dto: PurchaseLocationDto,
  ) {
    return this.service.purchaseLocation(user.organization_id!, dto.quantity);
  }
}
