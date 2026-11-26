-- User-submitted UX / badcase feedback reports (no raw IPs, no full URLs/cookies).
CREATE TABLE IF NOT EXISTS user_feedback_reports (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  site TEXT NOT NULL,
  route TEXT NOT NULL,
  message TEXT NOT NULL,
  extension_version TEXT NOT NULL,
  client_surface TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at_ms INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_feedback_ip_time
  ON user_feedback_reports (ip_hash, created_at_ms);
