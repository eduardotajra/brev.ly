CREATE TABLE IF NOT EXISTS "links" (
	"short_url" text PRIMARY KEY NOT NULL,
	"original_url" text NOT NULL,
	"access_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
