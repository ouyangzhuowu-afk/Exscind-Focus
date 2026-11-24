-- Anonymous temp-pause guards and the unbind quota trigger.
-- voter_hash / ip_hash are SHA-256 digests. Raw IPs are not stored.
-- unbound_at_ms is copied into unbind_events by the trigger below and is
-- never returned by the API.

ALTER TABLE devices ADD COLUMN unbound_at_ms INTEGER;

CREATE TRIGGER IF NOT EXISTS devices_record_unbind
AFTER UPDATE OF active ON devices
FOR EACH ROW
WHEN OLD.active = 1 AND NEW.active = 0
BEGIN
  INSERT INTO unbind_events (license_key, device_id, at_ms)
  VALUES (NEW.license_key, NEW.device_id, NEW.unbound_at_ms);
END;

CREATE TABLE IF NOT EXISTS feedback_votes (
  voter_hash TEXT PRIMARY KEY,
  recorded_at_ms INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS feedback_ip_windows (
  ip_hash TEXT PRIMARY KEY,
  window_started_at_ms INTEGER NOT NULL
);
