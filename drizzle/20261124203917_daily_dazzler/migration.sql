CREATE TYPE "seasonality" AS ENUM('spring', 'summer', 'autumn', 'winter');--> statement-breakpoint
CREATE TYPE "taste" AS ENUM('sweet', 'salty', 'bitter', 'sour', 'umami');--> statement-breakpoint
CREATE TYPE "volume" AS ENUM('low', 'low-moderate', 'moderate', 'moderate-heavy', 'heavy');--> statement-breakpoint
CREATE TYPE "weight" AS ENUM('light', 'light-medium', 'medium', 'medium-heavy', 'heavy');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingredient" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ingredient_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar NOT NULL,
	"volume" "volume" NOT NULL,
	"weight" "weight" NOT NULL,
	"region" varchar NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingredient_season" (
	"ingredient_id" integer,
	"season" "seasonality",
	CONSTRAINT "ingredient_season_pkey" PRIMARY KEY("ingredient_id","season")
);
--> statement-breakpoint
CREATE TABLE "ingredient_tastes" (
	"ingredient_id" integer,
	"taste" "taste",
	CONSTRAINT "ingredient_tastes_pkey" PRIMARY KEY("ingredient_id","taste")
);
--> statement-breakpoint
CREATE TABLE "reply" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"thread_id" uuid,
	"author_id" text,
	"publishedDate" timestamp DEFAULT now(),
	"content" text
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "thread" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"author_id" text,
	"publishedDate" timestamp DEFAULT now(),
	"content" text,
	"rating" integer
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ingredient_season" ADD CONSTRAINT "ingredient_season_ingredient_id_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ingredient_tastes" ADD CONSTRAINT "ingredient_tastes_ingredient_id_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reply" ADD CONSTRAINT "reply_thread_id_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "thread"("id");--> statement-breakpoint
ALTER TABLE "reply" ADD CONSTRAINT "reply_author_id_user_id_fkey" FOREIGN KEY ("author_id") REFERENCES "user"("id");--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "thread" ADD CONSTRAINT "thread_author_id_user_id_fkey" FOREIGN KEY ("author_id") REFERENCES "user"("id");