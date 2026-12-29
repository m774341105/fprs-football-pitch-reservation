import { Module } from '@nestjs/common';
import { TeamsController } from './presentation/teams.controller';
import { TeamsService } from './application/teams.service';
import { TeamsRepository } from './infrastructure/teams.repository';

@Module({
  controllers: [TeamsController],
  providers: [TeamsService, TeamsRepository],
  exports: [TeamsService, TeamsRepository],
})
export class TeamsModule {}
