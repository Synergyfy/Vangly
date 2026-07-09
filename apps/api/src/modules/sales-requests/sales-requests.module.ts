import { Module } from '@nestjs/common';
import { SalesRequestsController } from './sales-requests.controller';
import { SalesRequestsService } from './sales-requests.service';

@Module({
  controllers: [SalesRequestsController],
  providers: [SalesRequestsService],
  exports: [SalesRequestsService],
})
export class SalesRequestsModule {}
