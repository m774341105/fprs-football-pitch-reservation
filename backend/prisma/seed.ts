import {
  PrismaClient,
  Pitch,
  UserRole,
  SurfaceType,
  PitchSize,
  ApprovalStatus,
  SlotStatus,
  BookingType,
  BookingStatus,
  PaymentMethod,
  PaymentType,
  PaymentStatus,
  TicketStatus,
  CheckInStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

function signQrToken(bookingCode: string, secret: string): string {
  const payload = `${bookingCode}:${Date.now()}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `FPRS.${Buffer.from(payload).toString('base64url')}.${sig}`;
}

async function main() {
  console.log('Seeding FPRS database...');
  const passwordHash = await bcrypt.hash('Password@123', 12);
  const qrSecret = process.env.QR_HMAC_SECRET || 'fprs-dev-qr-secret';

  // 1. Seed Users (Admin, Owners, Players)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@fprs.sa' },
    update: {},
    create: {
      fullName: 'مهند الترجمي (مدير النظام)',
      phone: '0500000001',
      email: 'admin@fprs.sa',
      passwordHash,
      role: UserRole.ADMIN,
      isVerified: true,
      isActive: true,
    },
  });

  const owner1 = await prisma.user.upsert({
    where: { email: 'owner@fprs.sa' },
    update: {},
    create: {
      fullName: 'عمار المهلل (مالك ملاعب النخبة)',
      phone: '0500000002',
      email: 'owner@fprs.sa',
      passwordHash,
      role: UserRole.OWNER,
      isVerified: true,
      isActive: true,
    },
  });

  const owner2 = await prisma.user.upsert({
    where: { email: 'owner2@fprs.sa' },
    update: {},
    create: {
      fullName: 'خالد الدوسري (ملاعب الشرقية)',
      phone: '0500000003',
      email: 'owner2@fprs.sa',
      passwordHash,
      role: UserRole.OWNER,
      isVerified: true,
      isActive: true,
    },
  });

  const player1 = await prisma.user.upsert({
    where: { email: 'player@fprs.sa' },
    update: {},
    create: {
      fullName: 'حسين حبيب',
      phone: '0500000004',
      email: 'player@fprs.sa',
      passwordHash,
      role: UserRole.PLAYER,
      isVerified: true,
      isActive: true,
    },
  });

  const player2 = await prisma.user.upsert({
    where: { email: 'amjad@fprs.sa' },
    update: {},
    create: {
      fullName: 'أمجد القنوي',
      phone: '0500000005',
      email: 'amjad@fprs.sa',
      passwordHash,
      role: UserRole.PLAYER,
      isVerified: true,
      isActive: true,
    },
  });

  // 2. Seed Teams
  const existingTeam = await prisma.team.findFirst({
    where: { captainUserId: player1.id, teamName: 'فريق الصقور الرياضي' },
  });
  if (!existingTeam) {
    await prisma.team.create({
      data: {
        captainUserId: player1.id,
        teamName: 'فريق الصقور الرياضي',
      },
    });
  }

  // 3. Seed Pitches
  const pitchData = [
    {
      ownerUserId: owner1.id,
      name: 'ملعب النخبة الدولي - الملقا',
      city: 'الرياض',
      address: 'حي الملقا، طريق أنس بن مالك، الرياض',
      description: 'ملعب عشب صناعي معتمد FIFA Quality Pro مع إضاءة LED ليلية ومواقف خاصة وغرف تبديل مكيفة.',
      imageUrl: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80',
      amenities: ['إضاءة LED', 'غرف تبديل', 'مواقف مجانية', 'مياه مبردة', 'مقاعد جماهير'],
      surfaceType: SurfaceType.ARTIFICIAL,
      pitchSize: PitchSize.SEVEN_V_SEVEN,
      hourlyPrice: 220,
      multiSlotDisc: 10,
      monthlyDisc: 15,
      openTime: '16:00',
      closeTime: '23:00',
      licenseNumber: 'CR-RYD-2026-001',
      approvalStatus: ApprovalStatus.APPROVED,
    },
    {
      ownerUserId: owner1.id,
      name: 'ملعب الكلاسيكو الخماسي',
      city: 'الرياض',
      address: 'حي الياسمين، شمال الرياض',
      description: 'ملعب خماسي سريع مثالي لتمارين الأصدقاء والمباريات المسائية اليومية.',
      imageUrl: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=1200&q=80',
      amenities: ['إضاءة LED', 'كافيه رياضي', 'مواقف مجانية'],
      surfaceType: SurfaceType.ARTIFICIAL,
      pitchSize: PitchSize.FIVE_V_FIVE,
      hourlyPrice: 150,
      multiSlotDisc: 10,
      monthlyDisc: 15,
      openTime: '16:00',
      closeTime: '23:00',
      licenseNumber: 'CR-RYD-2026-002',
      approvalStatus: ApprovalStatus.APPROVED,
    },
    {
      ownerUserId: owner2.id,
      name: 'ستاد الشاطئ الأخضر 11×11',
      city: 'جدة',
      address: 'حي الشاطئ، طريق الكورنيش، جدة',
      description: 'ملعب عشب طبيعي بمقاسات كاملة 11 ضد 11 للمباريات التنافسية والفرق المنتظمة.',
      imageUrl: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=1200&q=80',
      amenities: ['عشب طبيعي', 'مدرجات', 'غرف تبديل', 'إسعافات أولية', 'مواقف واسعة'],
      surfaceType: SurfaceType.NATURAL,
      pitchSize: PitchSize.ELEVEN_V_ELEVEN,
      hourlyPrice: 450,
      multiSlotDisc: 12,
      monthlyDisc: 18,
      openTime: '16:00',
      closeTime: '23:00',
      licenseNumber: 'CR-JED-2026-014',
      approvalStatus: ApprovalStatus.APPROVED,
    },
    {
      ownerUserId: owner2.id,
      name: 'ملعب الساحل السباعي',
      city: 'الدمام',
      address: 'حي الفيصلية، الدمام',
      description: 'ملعب سباعي حديث بانتظار اعتماد إدارة النظام (مثال لاختبار اعتماد الملاعب).',
      imageUrl: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1200&q=80',
      amenities: ['إضاءة LED', 'مواقف مجانية'],
      surfaceType: SurfaceType.ARTIFICIAL,
      pitchSize: PitchSize.SEVEN_V_SEVEN,
      hourlyPrice: 190,
      multiSlotDisc: 10,
      monthlyDisc: 15,
      openTime: '16:00',
      closeTime: '23:00',
      licenseNumber: 'CR-DMM-2026-088',
      approvalStatus: ApprovalStatus.PENDING,
    },
  ];

  const createdPitches: Pitch[] = [];
  for (const data of pitchData) {
    let pitch = await prisma.pitch.findFirst({ where: { name: data.name } });
    if (!pitch) {
      pitch = await prisma.pitch.create({ data });
    }
    createdPitches.push(pitch);
  }

  // 4. Generate 35 days of TimeSlots (16:00 - 23:00) for all approved pitches
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (const pitch of createdPitches) {
    if (pitch.approvalStatus !== ApprovalStatus.APPROVED) continue;
    const slotsToCreate: {
      pitchId: number;
      slotDate: Date;
      startTime: string;
      endTime: string;
      status: SlotStatus;
    }[] = [];

    for (let dayOffset = 0; dayOffset < 35; dayOffset++) {
      const slotDate = new Date(today);
      slotDate.setUTCDate(today.getUTCDate() + dayOffset);
      for (let hour = 16; hour < 23; hour++) {
        const startTime = `${String(hour).padStart(2, '0')}:00`;
        const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
        slotsToCreate.push({
          pitchId: pitch.id,
          slotDate,
          startTime,
          endTime,
          status: SlotStatus.AVAILABLE,
        });
      }
    }

    await prisma.timeSlot.createMany({
      data: slotsToCreate,
      skipDuplicates: true,
    });
  }

  // 5. Seed a confirmed sample booking with Payment & QR Match Pass (if none exist)
  const bookingCount = await prisma.booking.count();
  if (bookingCount === 0 && createdPitches[0]) {
    const tomorrow = new Date(today);
    tomorrow.setUTCDate(today.getUTCDate() + 1);

    const sampleSlot = await prisma.timeSlot.findFirst({
      where: {
        pitchId: createdPitches[0].id,
        slotDate: tomorrow,
        startTime: '20:00',
        status: SlotStatus.AVAILABLE,
      },
    });

    if (sampleSlot) {
      const code = 'FPRS-2026-DEMO01';
      await prisma.$transaction(async (tx) => {
        await tx.timeSlot.update({
          where: { id: sampleSlot.id },
          data: { status: SlotStatus.BOOKED },
        });
        const booking = await tx.booking.create({
          data: {
            bookingCode: code,
            userId: player1.id,
            pitchId: createdPitches[0].id,
            bookingType: BookingType.ONLINE,
            totalAmount: 220,
            paidAmount: 220,
            remainingAmount: 0,
            bookingStatus: BookingStatus.CONFIRMED,
            bookingSlots: {
              create: [{ slotId: sampleSlot.id, slotPriceApplied: 220 }],
            },
            payments: {
              create: [
                {
                  paymentMethod: PaymentMethod.MADA,
                  amount: 220,
                  paymentType: PaymentType.FULL,
                  providerReference: 'MADA-SEED-001',
                  transactionReference: `TXN-${code}`,
                  status: PaymentStatus.PAID,
                  paidAt: new Date(),
                },
              ],
            },
            matchPass: {
              create: {
                qrTokenEncrypted: signQrToken(code, qrSecret),
                status: TicketStatus.ACTIVE,
                checkInStatus: CheckInStatus.PENDING,
              },
            },
          },
        });

        // Also seed a completed booking + review for real ratings
        const pastDate = new Date(today);
        pastDate.setUTCDate(today.getUTCDate() - 2);
        const pastSlot = await tx.timeSlot.create({
          data: {
            pitchId: createdPitches[0].id,
            slotDate: pastDate,
            startTime: '19:00',
            endTime: '20:00',
            status: SlotStatus.BOOKED,
          },
        });
        const pastBooking = await tx.booking.create({
          data: {
            bookingCode: 'FPRS-2026-PAST01',
            userId: player2.id,
            pitchId: createdPitches[0].id,
            bookingType: BookingType.ONLINE,
            totalAmount: 220,
            paidAmount: 220,
            remainingAmount: 0,
            bookingStatus: BookingStatus.COMPLETED,
            isArchived: true,
            archivedAt: new Date(),
            bookingSlots: {
              create: [{ slotId: pastSlot.id, slotPriceApplied: 220 }],
            },
            payments: {
              create: [
                {
                  paymentMethod: PaymentMethod.CARD,
                  amount: 220,
                  paymentType: PaymentType.FULL,
                  providerReference: 'CARD-SEED-002',
                  transactionReference: 'TXN-FPRS-2026-PAST01',
                  status: PaymentStatus.PAID,
                  paidAt: pastDate,
                },
              ],
            },
          },
        });
        await tx.review.create({
          data: {
            bookingId: pastBooking.id,
            playerUserId: player2.id,
            pitchId: createdPitches[0].id,
            rating: 5,
            comment: 'ملعب ممتاز جداً والإضاءة رائعة والتنظيم عبر تذكرة QR سريع.',
          },
        });

        console.log(`Seeded sample booking ${booking.bookingCode} and completed review.`);
      });
    }
  }

  console.log('Seed completed successfully!', {
    admin: admin.email,
    owners: [owner1.email, owner2.email],
    players: [player1.email, player2.email],
    defaultPassword: 'Password@123',
  });
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
