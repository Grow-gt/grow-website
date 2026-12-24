ALTER TABLE "donors" ADD COLUMN "recognition_consent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "donors" ADD COLUMN "language" text DEFAULT 'es' NOT NULL;