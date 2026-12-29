import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/common/infrastructure/prisma.service';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('FPRS API Integration Tests (Auth, RBAC, Validation, Error Handling)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  const mockUsers = new Map<number, any>([
    [
      1,
      {
        id: 1,
        fullName: 'Admin User',
        phone: '0500000001',
        email: 'admin@fprs.sa',
        role: UserRole.ADMIN,
        isVerified: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    [
      2,
      {
        id: 2,
        fullName: 'Player User',
        phone: '0500000002',
        email: 'player@fprs.sa',
        role: UserRole.PLAYER,
        isVerified: true,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  ]);

  const mockPrismaService = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    user: {
      findUnique: jest.fn(({ where }) => Promise.resolve(mockUsers.get(where.id) ?? null)),
      findMany: jest.fn(() => Promise.resolve(Array.from(mockUsers.values()))),
    },
    pitch: {
      findMany: jest.fn(() => Promise.resolve([])),
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    await app.init();

    jwtService = moduleRef.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('POST /api/auth/register fails validation (400) on empty/invalid input', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: '123' })
      .expect(400);
    expect(res.body.statusCode).toBe(400);
  });

  it('GET /api/users fails with 401 when JWT token is missing', async () => {
    await request(app.getHttpServer()).get('/api/users').expect(401);
  });

  it('GET /api/users fails with 401 when JWT token is invalid', async () => {
    await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', 'Bearer invalid.token.here')
      .expect(401);
  });

  it('GET /api/users fails with 403 Forbidden when authenticated as PLAYER (RBAC)', async () => {
    const playerToken = jwtService.sign({ sub: 2, email: 'player@fprs.sa', role: UserRole.PLAYER });
    await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${playerToken}`)
      .expect(403);
  });

  it('GET /api/users succeeds (200) when authenticated as ADMIN without leaking passwordHash', async () => {
    const adminToken = jwtService.sign({ sub: 1, email: 'admin@fprs.sa', role: UserRole.ADMIN });
    const res = await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    expect(res.body[0].passwordHash).toBeUndefined();
  });

  it('POST /api/pitches fails with 403 when PLAYER attempts owner-only operation', async () => {
    const playerToken = jwtService.sign({ sub: 2, email: 'player@fprs.sa', role: UserRole.PLAYER });
    await request(app.getHttpServer())
      .post('/api/pitches')
      .set('Authorization', `Bearer ${playerToken}`)
      .send({
        name: 'Unauthorized Pitch',
        city: 'الرياض',
        address: 'Test',
        surfaceType: 'ARTIFICIAL',
        pitchSize: 'FIVE_V_FIVE',
        hourlyPrice: 150,
        openTime: '16:00',
        closeTime: '23:00',
      })
      .expect(403);
  });
});
