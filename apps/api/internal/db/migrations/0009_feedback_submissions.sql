CREATE TABLE IF NOT EXISTS feedback_submissions (
  id BIGSERIAL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('bug_report', 'feature_request')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  submitter_name TEXT NOT NULL DEFAULT '',
  submitter_email TEXT NOT NULL DEFAULT '',
  page_url TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'web',
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_REVIEW', 'PLANNED', 'RESOLVED')),
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  email_error TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedback_submissions_created ON feedback_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_submissions_kind ON feedback_submissions (kind);
