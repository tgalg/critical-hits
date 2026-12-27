CREATE TABLE "wrapped_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"subject" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "wrapped_events_created_idx" ON "wrapped_events" USING btree ("created_at");