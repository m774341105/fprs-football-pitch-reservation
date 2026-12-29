import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './common/infrastructure/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TeamsModule } from './modules/teams/teams.module';
import { PitchesModule } from './modules/pitches/pitches.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'FPRS Backend API',
      timestamp: new Date().toISOString(),
    };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    TeamsModule,
    PitchesModule,
    BookingsModule,
    MaintenanceModule,
    ReviewsModule,
    DashboardModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
