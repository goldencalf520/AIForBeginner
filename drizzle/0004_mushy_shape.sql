ALTER TABLE "courses" ADD COLUMN "attachments_json" jsonb DEFAULT '[]'::jsonb NOT NULL;
