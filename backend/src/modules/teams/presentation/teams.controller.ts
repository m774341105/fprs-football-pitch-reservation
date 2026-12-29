import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';
import { TeamsService } from '../application/teams.service';
import { CreateTeamDto } from '../application/dto/create-team.dto';

@ApiTags('Teams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get('my')
  @Roles(UserRole.PLAYER, UserRole.ADMIN)
  @ApiOperation({ summary: 'List teams managed by current player/captain' })
  findMyTeams(@CurrentUser() user: JwtUser) {
    return this.teamsService.findMyTeams(user.id);
  }

  @Post()
  @Roles(UserRole.PLAYER)
  @ApiOperation({ summary: 'Create a football team for recurring subscriptions' })
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateTeamDto) {
    return this.teamsService.create(user.id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.PLAYER)
  @ApiOperation({ summary: 'Delete own team' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtUser) {
    return this.teamsService.remove(id, user.id);
  }
}
