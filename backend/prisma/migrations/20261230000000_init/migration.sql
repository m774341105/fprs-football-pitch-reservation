-- FPRS Initial PostgreSQL Migration
-- Generated from schema.prisma matching ER1.svg & FPRS_Transactions_Specification.docx

CREATE TYPE "UserRole" AS ENUM ('PLAYER', 'OWNER', 'ADMIN');
CREATE TYPE "SurfaceType" AS ENUM ('NATURAL', 'ARTIFICIAL');
CREATE TYPE "PitchSize" AS ENUM ('FIVE_V_FIVE', 'SEVEN_V_SEVEN', 'ELEVEN_V_ELEVEN');
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "SlotStatus" AS ENUM ('AVAILABLE', 'LOCKED', 'BOOKED', 'SUBSCRIPTION', 'OFFLINE_BOOKED', 'MAINTENANCE');
CREATE TYPE "BookingType" AS ENUM ('ONLINE', 'OFFLINE', 'RECURRING');
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'IN_PLAY', 'COMPLETED', 'CANCELLED');
CREATE TYPE "PaymentMethod" AS ENUM ('MADA', 'CARD', 'QR_PAY', 'CASH');
CREATE TYPE "PaymentType" AS ENUM ('FULL', 'DEPOSIT');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED');
CREATE TYPE "TicketStatus" AS ENUM ('ACTIVE', 'USED', 'CANCELLED');
CREATE TYPE "CheckInStatus" AS ENUM ('PENDING', 'ARRIVED', 'NO_SHOW');
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED');
CREATE TYPE "MaintenanceStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

CREATE TABLE "users" (
    "user_id" SERIAL NOT NULL,
    "full_name" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "email" VARCHAR(120) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'PLAYER',
    "is_verified" BOOLEAN NOT NULL DEFAULT true,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

CREATE TABLE "teams" (
    "team_id" SERIAL NOT NULL,
    "captain_user_id" INTEGER NOT NULL,
    "team_name" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "teams_pkey" PRIMARY KEY ("team_id")
);

CREATE TABLE "pitches" (
    "pitch_id" SERIAL NOT NULL,
    "owner_user_id" INTEGER NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "city" VARCHAR(80) NOT NULL,
    "address" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "image_url" VARCHAR(500),
    "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "surface_type" "SurfaceType" NOT NULL,
    "pitch_size" "PitchSize" NOT NULL,
    "hourly_price" DECIMAL(10,2) NOT NULL,
    "multi_slot_discount_pct" DECIMAL(5,2) NOT NULL DEFAULT 10,
    "monthly_discount_pct" DECIMAL(5,2) NOT NULL DEFAULT 15,
    "open_time" VARCHAR(5) NOT NULL,
    "close_time" VARCHAR(5) NOT NULL,
    "license_number" VARCHAR(60),
    "approval_status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "pitches_pkey" PRIMARY KEY ("pitch_id")
);

CREATE TABLE "time_slots" (
    "slot_id" SERIAL NOT NULL,
    "pitch_id" INTEGER NOT NULL,
    "slot_date" DATE NOT NULL,
    "start_time" VARCHAR(5) NOT NULL,
    "end_time" VARCHAR(5) NOT NULL,
    "status" "SlotStatus" NOT NULL DEFAULT 'AVAILABLE',
    "lock_expires_at" TIMESTAMP(3),
    "locked_by_user_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "time_slots_pkey" PRIMARY KEY ("slot_id")
);

CREATE TABLE "recurring_subs" (
    "subscription_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "team_id" INTEGER,
    "pitch_id" INTEGER NOT NULL,
    "day_of_week" VARCHAR(15) NOT NULL,
    "start_time" VARCHAR(5) NOT NULL,
    "end_time" VARCHAR(5) NOT NULL,
    "start_date" DATE NOT NULL,
    "weeks_count" INTEGER NOT NULL DEFAULT 4,
    "discount_percentage" DECIMAL(5,2) NOT NULL DEFAULT 15,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "recurring_subs_pkey" PRIMARY KEY ("subscription_id")
);

CREATE TABLE "bookings" (
    "booking_id" SERIAL NOT NULL,
    "booking_code" VARCHAR(30) NOT NULL,
    "user_id" INTEGER,
    "pitch_id" INTEGER NOT NULL,
    "subscription_id" INTEGER,
    "booking_type" "BookingType" NOT NULL DEFAULT 'ONLINE',
    "total_amount" DECIMAL(10,2) NOT NULL,
    "paid_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "remaining_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "booking_status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "cancellation_reason" TEXT,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "archived_at" TIMESTAMP(3),
    "offline_customer_name" VARCHAR(100),
    "offline_customer_phone" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "bookings_pkey" PRIMARY KEY ("booking_id")
);

CREATE TABLE "booking_slots" (
    "booking_slot_id" SERIAL NOT NULL,
    "booking_id" INTEGER NOT NULL,
    "slot_id" INTEGER NOT NULL,
    "slot_price_applied" DECIMAL(10,2) NOT NULL,
    CONSTRAINT "booking_slots_pkey" PRIMARY KEY ("booking_slot_id")
);

CREATE TABLE "payments" (
    "payment_id" SERIAL NOT NULL,
    "booking_id" INTEGER NOT NULL,
    "payment_method" "PaymentMethod" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "payment_type" "PaymentType" NOT NULL DEFAULT 'FULL',
    "provider_reference" VARCHAR(100),
    "transaction_reference" VARCHAR(100) NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paid_at" TIMESTAMP(3),
    "refund_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "refunded_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "payments_pkey" PRIMARY KEY ("payment_id")
);

CREATE TABLE "match_passes" (
    "pass_id" SERIAL NOT NULL,
    "booking_id" INTEGER NOT NULL,
    "qr_token_encrypted" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'ACTIVE',
    "check_in_status" "CheckInStatus" NOT NULL DEFAULT 'PENDING',
    "checked_in_at" TIMESTAMP(3),
    "scanned_by_user_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "match_passes_pkey" PRIMARY KEY ("pass_id")
);

CREATE TABLE "reviews" (
    "review_id" SERIAL NOT NULL,
    "booking_id" INTEGER NOT NULL,
    "player_user_id" INTEGER NOT NULL,
    "pitch_id" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reviews_pkey" PRIMARY KEY ("review_id")
);

CREATE TABLE "maintenance" (
    "maintenance_id" SERIAL NOT NULL,
    "pitch_id" INTEGER NOT NULL,
    "created_by_user_id" INTEGER NOT NULL,
    "start_datetime" TIMESTAMP(3) NOT NULL,
    "end_datetime" TIMESTAMP(3) NOT NULL,
    "maintenance_reason" TEXT NOT NULL,
    "status" "MaintenanceStatus" NOT NULL DEFAULT 'SCHEDULED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "maintenance_pkey" PRIMARY KEY ("maintenance_id")
);

-- Unique Constraints & Indexes
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "teams_captain_user_id_idx" ON "teams"("captain_user_id");
CREATE INDEX "pitches_city_approval_status_is_active_idx" ON "pitches"("city", "approval_status", "is_active");
CREATE INDEX "pitches_owner_user_id_idx" ON "pitches"("owner_user_id");
CREATE UNIQUE INDEX "time_slots_pitch_id_slot_date_start_time_key" ON "time_slots"("pitch_id", "slot_date", "start_time");
CREATE INDEX "time_slots_pitch_id_slot_date_status_idx" ON "time_slots"("pitch_id", "slot_date", "status");
CREATE INDEX "recurring_subs_user_id_pitch_id_idx" ON "recurring_subs"("user_id", "pitch_id");
CREATE UNIQUE INDEX "bookings_booking_code_key" ON "bookings"("booking_code");
CREATE INDEX "bookings_user_id_booking_status_idx" ON "bookings"("user_id", "booking_status");
CREATE INDEX "bookings_pitch_id_booking_status_idx" ON "bookings"("pitch_id", "booking_status");
CREATE UNIQUE INDEX "booking_slots_booking_id_slot_id_key" ON "booking_slots"("booking_id", "slot_id");
CREATE INDEX "booking_slots_slot_id_idx" ON "booking_slots"("slot_id");
CREATE UNIQUE INDEX "payments_transaction_reference_key" ON "payments"("transaction_reference");
CREATE INDEX "payments_booking_id_status_idx" ON "payments"("booking_id", "status");
CREATE UNIQUE INDEX "match_passes_booking_id_key" ON "match_passes"("booking_id");
CREATE UNIQUE INDEX "match_passes_qr_token_encrypted_key" ON "match_passes"("qr_token_encrypted");
CREATE UNIQUE INDEX "reviews_booking_id_key" ON "reviews"("booking_id");
CREATE INDEX "reviews_pitch_id_idx" ON "reviews"("pitch_id");
CREATE INDEX "maintenance_pitch_id_start_datetime_end_datetime_idx" ON "maintenance"("pitch_id", "start_datetime", "end_datetime");

-- Foreign Keys
ALTER TABLE "teams" ADD CONSTRAINT "teams_captain_user_id_fkey" FOREIGN KEY ("captain_user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "pitches" ADD CONSTRAINT "pitches_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "time_slots" ADD CONSTRAINT "time_slots_pitch_id_fkey" FOREIGN KEY ("pitch_id") REFERENCES "pitches"("pitch_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "time_slots" ADD CONSTRAINT "time_slots_locked_by_user_id_fkey" FOREIGN KEY ("locked_by_user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "recurring_subs" ADD CONSTRAINT "recurring_subs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "recurring_subs" ADD CONSTRAINT "recurring_subs_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("team_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "recurring_subs" ADD CONSTRAINT "recurring_subs_pitch_id_fkey" FOREIGN KEY ("pitch_id") REFERENCES "pitches"("pitch_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_pitch_id_fkey" FOREIGN KEY ("pitch_id") REFERENCES "pitches"("pitch_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "recurring_subs"("subscription_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "booking_slots" ADD CONSTRAINT "booking_slots_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "booking_slots" ADD CONSTRAINT "booking_slots_slot_id_fkey" FOREIGN KEY ("slot_id") REFERENCES "time_slots"("slot_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "match_passes" ADD CONSTRAINT "match_passes_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "match_passes" ADD CONSTRAINT "match_passes_scanned_by_user_id_fkey" FOREIGN KEY ("scanned_by_user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("booking_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_player_user_id_fkey" FOREIGN KEY ("player_user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_pitch_id_fkey" FOREIGN KEY ("pitch_id") REFERENCES "pitches"("pitch_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "maintenance" ADD CONSTRAINT "maintenance_pitch_id_fkey" FOREIGN KEY ("pitch_id") REFERENCES "pitches"("pitch_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "maintenance" ADD CONSTRAINT "maintenance_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
