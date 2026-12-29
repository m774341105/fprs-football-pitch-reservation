import { Module } from '@nestjs/common';
import { PitchesController } from './presentation/pitches.controller';
import { PitchesService } from './application/pitches.service';
import { PitchesRepository } from './infrastructure/pitches.repository';

@Module({
  controllers: [PitchesController],
  providers: [PitchesService, PitchesRepository],
  exports: [PitchesService, PitchesRepository],
})
export class PitchesModule {}
