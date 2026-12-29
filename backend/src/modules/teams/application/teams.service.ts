import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { TeamsRepository } from '../infrastructure/teams.repository';
import { CreateTeamDto } from './dto/create-team.dto';

@Injectable()
export class TeamsService {
  constructor(private readonly teamsRepository: TeamsRepository) {}

  findMyTeams(userId: number) {
    return this.teamsRepository.findByCaptain(userId);
  }

  create(userId: number, dto: CreateTeamDto) {
    return this.teamsRepository.create(userId, dto.teamName.trim());
  }

  async remove(id: number, userId: number) {
    const team = await this.teamsRepository.findById(id);
    if (!team) {
      throw new NotFoundException(`Team with ID ${id} not found`);
    }
    if (team.captainUserId !== userId) {
      throw new ForbiddenException('You can only delete teams you created');
    }
    await this.teamsRepository.delete(id);
    return { message: 'Team deleted successfully' };
  }
}
