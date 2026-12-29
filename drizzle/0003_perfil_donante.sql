ALTER TABLE "donors" ALTER COLUMN "name" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "donors" ADD COLUMN "onboarded_at" timestamp with time zone;