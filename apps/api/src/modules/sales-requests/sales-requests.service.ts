import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService as PrismaService } from '../../database/database.service';
import { CreateSalesRequestDto } from './dto/sales-request.dto';
import { newId } from '../../common/utils/hash';

@Injectable()
export class SalesRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async createRequest(dto: CreateSalesRequestDto) {
    return this.prisma.salesRequest.create({
      data: {
        id: newId('sreq'),
        plan: dto.plan,
        name: dto.name,
        phone: dto.phone,
        address: dto.address ?? null,
        org_size: dto.org_size ?? null,
        needs: dto.needs ?? null,
        org_name: dto.org_name,
        status: 'Pending',
      },
    });
  }

  async listRequests() {
    return this.prisma.salesRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: string) {
    const req = await this.prisma.salesRequest.findUnique({
      where: { id },
    });
    if (!req) {
      throw new NotFoundException('Sales request not found');
    }

    return this.prisma.salesRequest.update({
      where: { id },
      data: { status },
    });
  }
}
