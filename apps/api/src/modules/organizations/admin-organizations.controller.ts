import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { RolesGuard, Roles } from '../../auth/roles.guard';
import { ConfigService } from '@nestjs/config';
import { getIpAndUa } from '../../common/utils/request';
import { paginationFromQuery } from '../../common/utils/paginated';
import { OrganizationsService } from './organizations.service';
import { AuthService } from '../../auth/auth.service';
import { UserEntity } from '../../auth/entities/user.entity';

@ApiTags('admin-organizations')
@ApiBearerAuth('access-token')
@UseGuards(RolesGuard)
@Roles('super_admin')
@Controller('api/admin/organizations')
export class AdminOrganizationsController {
  constructor(
    private readonly service: OrganizationsService,
    private readonly authService: AuthService,
    private readonly config: ConfigService,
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
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login as organization admin (support impersonation)' })
  async impersonate(
    @Param('id') id: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.service.getOrgAdminForImpersonation(id);
    const { ip, ua } = getIpAndUa(req);
    const result = await this.authService.issueSession(user, false, ip, ua);

    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    const refreshTtlSec = (this.config.get<number>('JWT_REFRESH_TTL_DAYS') ?? 7) * 86400;
    const cookieDomain = (this.config.get<string>('COOKIE_DOMAIN') ?? '').trim();
    // Sibling-subdomain auth (ev.qrthrive.com ↔ ev-api.qrthrive.com) needs
    // SameSite=None + Secure + shared Domain in prod; host-only Lax in dev.
    const base = isProd
      ? {
          httpOnly: true,
          sameSite: 'none' as const,
          secure: true,
          path: '/',
          ...(cookieDomain ? { domain: cookieDomain } : {}),
        }
      : { httpOnly: true, sameSite: 'lax' as const, secure: false, path: '/' };
    res.cookie('harvite_access', result.access_token, { ...base, maxAge: 900 * 1000 });
    res.cookie('harvite_refresh', result.refresh_token, { ...base, maxAge: refreshTtlSec * 1000 });

    return {
      user: UserEntity.fromUser(result.user),
    };
  }
}
