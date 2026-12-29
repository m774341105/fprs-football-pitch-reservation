import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';
import { MaintenanceService } from '../application/maintenance.service';
import { CreateMaintenanceDto } from '../application/dto/create-maintenance.dto';

@ApiTags('Maintenance & Blackout Scheduling')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN)
@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get('pitch/:pitchId')
  @ApiOperation({ summary: 'List scheduled maintenance records for a pitch' })
  findByPitch(@Param('pitchId', ParseIntPipe) pitchId: number, @CurrentUser() user: JwtUser) {
    return this.maintenanceService.findByPitch(pitchId, user);
  }

  @Post()
  @ApiOperation({ summary: 'Schedule pitch maintenance blackout window (FR-11 / UC-08)' })
  schedule(@Body() dto: CreateMaintenanceDto, @CurrentUser() user: JwtUser) {
    return this.maintenanceService.schedule(dto, user);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel maintenance window and release slots back to AVAILABLE' })
  cancel(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtUser) {
    return this.maintenanceService.cancel(id, user);
  }
}
