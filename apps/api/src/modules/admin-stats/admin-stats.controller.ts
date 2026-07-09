import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RolesGuard, Roles } from '../../auth/roles.guard';
import { AdminStatsService } from './admin-stats.service';
import { paginationFromQuery } from '../../common/utils/paginated';

@ApiTags('admin-stats')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard)
@Roles('super_admin')
@Controller('api/admin')
export class AdminStatsController {
  constructor(private readonly service: AdminStatsService) {}

  @Get('stats/overview')
  @ApiOperation({ summary: 'Platform-wide counts overview' })
  async getOverview() {
    return this.service.getOverview();
  }

  @Get('stats/revenue')
  @ApiOperation({ summary: 'Platform-wide revenue metrics' })
  async getRevenue() {
    return this.service.getRevenue();
  }

  @Get('stats/plan-distribution')
  @ApiOperation({ summary: 'Get counts of orgs per plan' })
  async getPlanDistribution() {
    return this.service.getPlanDistribution();
  }

  @Get('stats/near-limits')
  @ApiOperation({ summary: 'Get organizations near location limits' })
  async getNearLimits() {
    return this.service.getNearLimits();
  }

  @Get('stats/top-orgs')
  @ApiOperation({ summary: 'Get top organizations by location count' })
  async getTopOrganizations() {
    return this.service.getTopOrganizations();
  }

  @Get('stats/transactions')
  @ApiOperation({ summary: 'Get recent transactions on the platform' })
  async getRecentTransactions() {
    return this.service.getRecentTransactions();
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Get system-wide audit logs' })
  async getAuditLogs(
    @Query() q: { page?: string; page_size?: string },
  ) {
    const { page, perPage: page_size } = paginationFromQuery(
      Number(q.page) || 1,
      Number(q.page_size) || 50,
      { maxPerPage: 100 },
    );
    return this.service.listAuditLogs(page, page_size);
  }
}
