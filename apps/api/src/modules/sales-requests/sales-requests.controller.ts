import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RolesGuard, Roles } from '../../auth/roles.guard';
import { SalesRequestsService } from './sales-requests.service';
import {
  CreateSalesRequestDto,
  UpdateSalesRequestStatusDto,
} from './dto/sales-request.dto';
import { SalesRequestEntity } from './entities/sales-request.entity';

@ApiTags('sales-requests')
@Controller('api/sales-requests')
export class SalesRequestsController {
  constructor(private readonly service: SalesRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a new Enterprise/White-label sales request' })
  @ApiCreatedResponse({ type: SalesRequestEntity })
  async createRequest(@Body() dto: CreateSalesRequestDto) {
    return this.service.createRequest(dto);
  }

  @Get()
  @ApiBearerAuth('access-token')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: 'List all sales requests (super admin only)' })
  @ApiOkResponse({ type: SalesRequestEntity, isArray: true })
  async listRequests() {
    return this.service.listRequests();
  }

  @Patch(':id/status')
  @ApiBearerAuth('access-token')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  @ApiOperation({ summary: 'Update sales request status (super admin only)' })
  @ApiOkResponse({ type: SalesRequestEntity })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateSalesRequestStatusDto,
  ) {
    return this.service.updateStatus(id, dto.status);
  }
}
