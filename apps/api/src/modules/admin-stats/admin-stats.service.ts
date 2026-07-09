import { Injectable } from '@nestjs/common';
import { DatabaseService as PrismaService } from '../../database/database.service';

@Injectable()
export class AdminStatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const totalOrgs = await this.prisma.organization.count();
    const totalLocations = await this.prisma.location.count();
    const totalUsers = await this.prisma.user.count();
    const totalResponses = await this.prisma.formResponse.count();

    return {
      totalOrganizations: totalOrgs,
      totalLocations,
      totalUsers,
      totalResponses,
    };
  }

  async getRevenue() {
    const orgs = await this.prisma.organization.findMany({
      select: { plan_type: true, location_limit_override: true },
    });

    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { disabled: false },
    });
    const planMap = new Map(plans.map((p) => [p.name.toLowerCase(), p]));

    let mrr = 0;
    let additionalLocRev = 0;
    let whiteLabelRev = 0;

    for (const org of orgs) {
      const planName = org.plan_type.toLowerCase();
      const plan = planMap.get(planName);
      if (plan) {
        mrr += plan.price;
        if (planName.includes('white-label')) {
          whiteLabelRev += plan.price;
        }
      }
      additionalLocRev += org.location_limit_override * 2000; // ₦2,000 per extra location
    }

    // SMS Revenue: sum of all topup delta * 10 (₦10 per credit unit)
    const smsTxns = await this.prisma.walletTransaction.findMany({
      where: { kind: 'topup', owner_type: 'user' },
      select: { delta: true },
    });
    const totalSmsCredits = smsTxns.reduce((sum, tx) => sum + tx.delta, 0);
    const smsRev = totalSmsCredits * 10;

    return {
      mrr,
      arr: (mrr + additionalLocRev + whiteLabelRev) * 12,
      additionalLocRev,
      whiteLabelRev,
      smsRev,
    };
  }

  async getPlanDistribution() {
    const orgs = await this.prisma.organization.findMany({
      select: { plan_type: true },
    });

    const distributionMap: Record<string, number> = {};
    for (const org of orgs) {
      const plan = org.plan_type || 'Free';
      distributionMap[plan] = (distributionMap[plan] || 0) + 1;
    }

    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { disabled: false },
    });
    const planColorMap = new Map(plans.map((p) => [p.name, p.color]));

    return Object.entries(distributionMap).map(([name, count]) => ({
      name,
      count,
      color: planColorMap.get(name) || 'var(--text-tertiary)',
    }));
  }

  async getNearLimits() {
    const orgs = await this.prisma.organization.findMany({
      select: {
        id: true,
        name: true,
        plan_type: true,
        location_limit_override: true,
        _count: { select: { locations: true } },
      },
    });

    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { disabled: false },
    });
    const planLimitMap = new Map(plans.map((p) => [p.name.toLowerCase(), p.limit_loc]));

    const nearLimits: { name: string; used: number; limit: number; plan: string }[] = [];
    for (const org of orgs) {
      const baseLimit = planLimitMap.get((org.plan_type || 'Free').toLowerCase()) || 1;
      const totalAllowed = baseLimit + org.location_limit_override;
      const used = org._count.locations;

      // Near limit if used >= totalAllowed - 1
      if (used >= totalAllowed - 1) {
        nearLimits.push({
          name: org.name,
          used,
          limit: totalAllowed,
          plan: org.plan_type,
        });
      }
    }

    return nearLimits.slice(0, 5);
  }

  async getTopOrganizations() {
    const orgs = await this.prisma.organization.findMany({
      select: {
        id: true,
        name: true,
        plan_type: true,
        _count: { select: { locations: true } },
      },
    });

    return orgs
      .map((org) => ({
        name: org.name,
        locations: org._count.locations,
        plan: org.plan_type,
      }))
      .sort((a, b) => b.locations - a.locations)
      .slice(0, 5);
  }

  async getRecentTransactions() {
    const txns = await this.prisma.walletTransaction.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        organization: { select: { name: true } },
      },
    });

    return txns.map((tx) => ({
      id: tx.id,
      orgName: tx.organization.name,
      kind: tx.kind,
      delta: tx.delta,
      createdAt: tx.createdAt.toISOString(),
      description: tx.description || `${tx.kind.replace('_', ' ')} transaction`,
    }));
  }

  async listAuditLogs(page: number, pageSize: number) {
    const [total, data] = await this.prisma.$transaction([
      this.prisma.orgAuditLog.count(),
      this.prisma.orgAuditLog.findMany({
        orderBy: { at: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          organization: { select: { name: true } },
        },
      }),
    ]);

    return {
      data: data.map((log) => ({
        id: log.id,
        admin: log.actor_id || 'System',
        action: `${log.action} ${log.entity}`,
        timestamp: log.at.toISOString(),
        ip: log.ip,
        orgName: log.organization.name,
      })),
      total,
      page,
      page_size: pageSize,
      total_pages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }
}
