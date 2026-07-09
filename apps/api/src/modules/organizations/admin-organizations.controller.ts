import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { RolesGuard, Roles } from '../../auth/roles.guard';
import { getIpAndUa } from '../../common/utils/request';
import { paginationFromQuery } from '../../common/utils/paginated';
import { OrganizationsService } from './organizations.service';
import { AuthService } from '../../auth/auth.service';

@ApiTags('admin-organizations')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard)
@Roles('super_admin')
@Controller('api/admin/organizations')
export class AdminOrganizationsController {
  constructor(
    private readonly service: OrganizationsService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all organizations (super admin only)' })
  async list(
    @Query() q: { page?: string; page_size?: string; search?: string; status?: string; plan?: string },
  ) {
    const { page, perPage: page_size } = paginationFromQuery(
      Number(q.page) || 1,
      Number(q.page_size) || 25,
      { maxPerPage: 100 },
    );
    return this.service.listAllOrgs(page, page_size, q.search, q.status, q.plan);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get detailed organization profile (super admin only)' })
  async getDetails(@Param('id') id: string) {
    return this.service.getOrgDetails(id);
  }

  @Post(':id/suspend')
  @ApiOperation({ summary: 'Suspend organization' })
  async suspend(
    @Param('id') id: string,
    @Body() dto: { reason: string },
  ) {
    return this.service.suspendOrg(id, dto.reason);
  }

  @Post(':id/unsuspend')
  @ApiOperation({ summary: 'Unsuspend organization' })
  async unsuspend(@Param('id') id: string) {
    return this.service.unsuspendOrg(id);
  }

  @Patch(':id/plan')
  @ApiOperation({ summary: 'Override organization plan' })
  async updatePlan(
    @Param('id') id: string,
    @Body() dto: { plan: string },
  ) {
    return this.service.updateOrgPlan(id, dto.plan);
  }

  @Post(':id/impersonate')
  @ApiOperation({ summary: 'Login as organization admin (support impersonation)' })
  async impersonate(
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    const user = await this.service.getOrgAdminForImpersonation(id);
    const { ip, ua } = getIpAndUa(req);
    return this.authService.issueSession(user, false, ip, ua);
  }
}
