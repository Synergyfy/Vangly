import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService as PrismaService } from '../../database/database.service';
import { CreatePlanDto, UpdatePlanDto } from './dto/subscription.dto';
import { newId } from '../../common/utils/hash';

@Injectable()
export class SubscriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async listPlans() {
    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { disabled: false },
      orderBy: { price: 'asc' },
    });
    return plans;
  }

  async getPlan(id: string) {
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: { id, disabled: false },
    });
    if (!plan) {
      throw new NotFoundException('Subscription plan not found');
    }
    return plan;
  }

  async createPlan(dto: CreatePlanDto) {
    const exists = await this.prisma.subscriptionPlan.findUnique({
      where: { name: dto.name },
    });
    if (exists) {
      throw new ConflictException('Plan with this name already exists');
    }

    return this.prisma.subscriptionPlan.create({
      data: {
        id: newId('plan'),
        name: dto.name,
        price: dto.price,
        features: dto.features,
        color: dto.color,
        limit_loc: dto.limit_loc,
      },
    });
  }

  async updatePlan(id: string, dto: UpdatePlanDto) {
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: { id },
    });
    if (!plan) {
      throw new NotFoundException('Subscription plan not found');
    }

    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: {
        name: dto.name ?? undefined,
        price: dto.price ?? undefined,
        features: dto.features ?? undefined,
        color: dto.color ?? undefined,
        limit_loc: dto.limit_loc ?? undefined,
        disabled: dto.disabled ?? undefined,
      },
    });
  }

  async deletePlan(id: string) {
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: { id },
    });
    if (!plan) {
      throw new NotFoundException('Subscription plan not found');
    }

    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: { disabled: true },
    });
  }

  async getOrgSubscription(orgId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: orgId },
      select: {
        id: true,
        name: true,
        plan_type: true,
        location_limit_override: true,
      },
    });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    // Look up plan details
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: {
        name: {
          equals: org.plan_type,
          mode: 'insensitive',
        },
        disabled: false,
      },
    });

    const planPrice = plan ? plan.price : 0;
    const baseLimit = plan ? plan.limit_loc : 1;
    const planName = plan ? plan.name : org.plan_type;
    const planColor = plan ? plan.color : 'var(--text-tertiary)';

    const locationsUsed = await this.prisma.location.count({
      where: { organization_id: orgId },
    });

    const additionalPurchased = org.location_limit_override;
    const locationsAllowed = baseLimit + additionalPurchased;
    const additionalCostPerLocation = 2000; // Naira

    return {
      plan_name: planName,
      price: planPrice,
      color: planColor,
      locations_used: locationsUsed,
      locations_allowed: locationsAllowed,
      additional_purchased: additionalPurchased,
      additional_cost_per_location: additionalCostPerLocation,
      total_monthly_cost: planPrice + (additionalPurchased * additionalCostPerLocation),
    };
  }

  async purchaseLocation(orgId: string, quantity: number) {
    const org = await this.prisma.organization.findUnique({
      where: { id: orgId },
    });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    return this.prisma.organization.update({
      where: { id: orgId },
      data: {
        location_limit_override: {
          increment: quantity,
        },
      },
    });
  }
}
