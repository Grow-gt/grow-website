CREATE TABLE "surveys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"skipped" boolean DEFAULT false NOT NULL,
	"participation" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"pillars" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"referral_name" text,
	"referral_contact" text,
	"referral_consent" boolean DEFAULT false NOT NULL,
	"wants_contact" boolean,
	"suggestions" text,
	"recognition_consent" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "surveys_email_unique" UNIQUE("email")
);
