import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/infrastructure/prisma.service';

@Injectable()
export class TeamsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByCaptain(captainUserId: number) {
    return this.prisma.team.findMany({
      where: { captainUserId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findById(id: number) {
    return this.prisma.team.findUnique({ where: { id } });
  }

  create(captainUserId: number, teamName: string) {
    return this.prisma.team.create({
      data: { captainUserId, teamName },
    });
  }

  delete(id: number) {
    return this.prisma.team.delete({ where: { id } });
  }
}
