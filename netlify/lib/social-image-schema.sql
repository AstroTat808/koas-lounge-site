-- Apply only to a dedicated Social Hub PostgreSQL database.
-- No API requests or external billing are triggered by this migration.
CREATE TABLE IF NOT EXISTS social_image_months (
  month_key text PRIMARY KEY CHECK (month_key ~ '^[0-9]{4}-[0-9]{2}$'),
  reserved_cents bigint NOT NULL DEFAULT 0 CHECK (reserved_cents >= 0)
);
CREATE TABLE IF NOT EXISTS social_image_jobs (
  id uuid PRIMARY KEY,
  month_key text NOT NULL REFERENCES social_image_months(month_key),
  prompt text NOT NULL CHECK (length(prompt) BETWEEN 1 AND 2500),
  title text NOT NULL,
  size text NOT NULL CHECK (size IN ('1024x1536','1024x1024','1536x1024')),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','review')),
  reserved_cents bigint NOT NULL CHECK (reserved_cents > 0),
  estimated_cents bigint CHECK (estimated_cents >= 0),
  asset_id uuid,
  usage jsonb,
  request_id text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_image_jobs_month_date ON social_image_jobs(month_key, created_at DESC);
