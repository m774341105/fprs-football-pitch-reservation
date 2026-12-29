import { Module } from '@nestjs/common';
import { MaintenanceController } from './presentation/maintenance.controller';
import { MaintenanceService } from './application/maintenance.service';

@Module({
  controllers: [MaintenanceController],
  providers: [MaintenanceService],
  exports: [MaintenanceService],
})
export class MaintenanceModule {}
