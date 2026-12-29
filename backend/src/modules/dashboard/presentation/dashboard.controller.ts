import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';
import { DashboardService } from '../application/dashboard.service';

@ApiTags('Dashboard & Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Real-time database-driven KPIs and recent activities for current user role' })
  getSummary(@CurrentUser() user: JwtUser) {
    return this.dashboardService.getSummary(user);
  }
}
