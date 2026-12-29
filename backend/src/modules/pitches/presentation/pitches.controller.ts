import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtUser } from '../../auth/domain/jwt-payload.interface';
import { PitchesService } from '../application/pitches.service';
import {
  ApprovePitchDto,
  CreatePitchDto,
  GenerateSlotsDto,
  QueryPitchesDto,
  UpdatePitchDto,
} from '../application/dto/pitch.dto';

@ApiTags('Pitches & Availability')
@Controller('pitches')
export class PitchesController {
  constructor(private readonly pitchesService: PitchesService) {}

  @Get()
  @ApiOperation({ summary: 'Search and filter approved football pitches (FR-02)' })
  findPublic(@Query() query: QueryPitchesDto) {
    return this.pitchesService.findPublic(query);
  }

  @Get('owner/my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List pitches owned by the authenticated Pitch Owner' })
  findOwnerPitches(@CurrentUser() user: JwtUser) {
    return this.pitchesService.findByOwner(user.id);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all pitches including PENDING/REJECTED (Admin only)' })
  findAllForAdmin(@Query() query: QueryPitchesDto) {
    return this.pitchesService.findForAdmin(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pitch details and verified reviews' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pitchesService.findOne(id);
  }

  @Get(':id/slots')
  @ApiOperation({ summary: 'Real-time hourly slot availability grid for a date (FR-03)' })
  @ApiQuery({ name: 'date', example: '2026-12-30', required: false })
  getAvailability(@Param('id', ParseIntPipe) id: number, @Query('date') date?: string) {
    return this.pitchesService.getAvailability(id, date);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new pitch listing (Owner / Admin)' })
  create(@CurrentUser() user: JwtUser, @Body() dto: CreatePitchDto) {
    return this.pitchesService.create(user.id, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update pitch details (Owner of pitch or Admin)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePitchDto,
    @CurrentUser() user: JwtUser,
  ) {
    return this.pitchesService.update(id, dto, user);
  }

  @Patch(':id/approval')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or reject a pitch listing license (UC-10, Admin only)' })
  approve(@Param('id', ParseIntPipe) id: number, @Body() dto: ApprovePitchDto) {
    return this.pitchesService.approve(id, dto);
  }

  @Post(':id/slots/generate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate hourly time slots for a date range' })
  generateSlots(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: GenerateSlotsDto,
    @CurrentUser() user: JwtUser,
  ) {
    return this.pitchesService.generateSlots(id, dto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a pitch (Owner of pitch or Admin)' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtUser) {
    return this.pitchesService.remove(id, user);
  }
}
