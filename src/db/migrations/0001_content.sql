CREATE TABLE "content_documents" (
	"type" text NOT NULL,
	"id" text NOT NULL,
	"data" jsonb NOT NULL,
	"lifecycle" text DEFAULT 'draft' NOT NULL,
	"provenance" text DEFAULT 'demo' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"slug_vi" text,
	"slug_en" text,
	"search_text" text DEFAULT '' NOT NULL,
	"published_at" timestamp with time zone,
	"scheduled_for" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	CONSTRAINT "content_documents_type_id_pk" PRIMARY KEY("type","id"),
	CONSTRAINT "content_documents_lifecycle_check" CHECK ("lifecycle" in ('draft', 'scheduled', 'published', 'archived')),
	CONSTRAINT "content_documents_provenance_check" CHECK ("provenance" in ('demo', 'draft', 'verified')),
	CONSTRAINT "content_documents_type_check" CHECK ("type" in ('area', 'program', 'course', 'pathway', 'destination', 'teacher', 'article', 'testimonial', 'faq')),
	CONSTRAINT "content_documents_scheduled_needs_date" CHECK (("lifecycle" <> 'scheduled') or ("scheduled_for" is not null))
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"url" text NOT NULL,
	"alt" jsonb NOT NULL,
	"kind" text DEFAULT 'general' NOT NULL,
	"width" integer,
	"height" integer,
	"byte_size" integer,
	"mime_type" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"uploaded_by_id" uuid,
	"uploaded_by_name" text
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" text PRIMARY KEY DEFAULT 'site' NOT NULL,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text
);
--> statement-breakpoint
ALTER TABLE "content_documents" ADD CONSTRAINT "content_documents_updated_by_id_admin_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploaded_by_id_admin_users_id_fk" FOREIGN KEY ("uploaded_by_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_updated_by_id_admin_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "content_documents_type_lifecycle_idx" ON "content_documents" USING btree ("type","lifecycle");--> statement-breakpoint
CREATE INDEX "content_documents_type_order_idx" ON "content_documents" USING btree ("type","sort_order");--> statement-breakpoint
CREATE INDEX "content_documents_search_text_idx" ON "content_documents" USING gin ("search_text" gin_trgm_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "content_documents_slug_vi_idx" ON "content_documents" USING btree ("type","slug_vi");--> statement-breakpoint
CREATE UNIQUE INDEX "content_documents_slug_en_idx" ON "content_documents" USING btree ("type","slug_en");--> statement-breakpoint
CREATE INDEX "media_assets_kind_idx" ON "media_assets" USING btree ("kind","created_at" DESC NULLS LAST);