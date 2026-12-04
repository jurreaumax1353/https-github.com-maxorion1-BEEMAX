CREATE TABLE staff_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('Governor','Admin','Operator','Read Only')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER,
  revoked_reason TEXT
);
CREATE INDEX idx_staff_sessions_user ON staff_sessions(user_id);
CREATE TABLE staff_refresh_tokens (
  token_hash TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES staff_sessions(id),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);
CREATE INDEX idx_staff_refresh_session ON staff_refresh_tokens(session_id);
CREATE TABLE staff_refresh_rotations (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES staff_sessions(id),
  token_hash TEXT NOT NULL UNIQUE REFERENCES staff_refresh_tokens(token_hash),
  next_hash TEXT NOT NULL UNIQUE,
  request_key TEXT NOT NULL,
  encrypted_response TEXT NOT NULL,
  correlation_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  next_expires_at INTEGER NOT NULL,
  UNIQUE(session_id,request_key)
);
CREATE TRIGGER staff_refresh_rotation_guard BEFORE INSERT ON staff_refresh_rotations
WHEN NOT EXISTS (SELECT 1 FROM staff_refresh_tokens t JOIN staff_sessions s ON s.id=t.session_id
  WHERE t.token_hash=NEW.token_hash AND t.session_id=NEW.session_id AND t.used_at IS NULL AND t.expires_at>NEW.created_at
    AND s.revoked_at IS NULL AND s.expires_at>NEW.created_at AND NEW.next_expires_at<=s.expires_at)
BEGIN SELECT RAISE(ABORT,'refresh token is not active'); END;
CREATE TRIGGER staff_refresh_rotation_apply AFTER INSERT ON staff_refresh_rotations BEGIN
  UPDATE staff_refresh_tokens SET used_at=NEW.created_at WHERE token_hash=NEW.token_hash;
  INSERT INTO staff_refresh_tokens(token_hash,session_id,created_at,expires_at) VALUES(NEW.next_hash,NEW.session_id,NEW.created_at,NEW.next_expires_at);
  INSERT INTO security_audit(id,event_type,actor,role,resource,details,created_at)
    VALUES(lower(hex(randomblob(16))),'staff_refresh_rotated',(SELECT user_id FROM staff_sessions WHERE id=NEW.session_id),NULL,
      'staff.session',json_object('correlationId',NEW.correlation_id),strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at/1000,'unixepoch'));
END;
CREATE TABLE staff_refresh_replays (
  token_hash TEXT PRIMARY KEY REFERENCES staff_refresh_tokens(token_hash),
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  correlation_id TEXT NOT NULL
);
CREATE TRIGGER staff_refresh_reuse AFTER INSERT ON staff_refresh_replays BEGIN
  UPDATE staff_sessions SET revoked_at=COALESCE(revoked_at,NEW.created_at),revoked_reason=COALESCE(revoked_reason,'refresh_reuse') WHERE user_id=NEW.user_id;
  INSERT INTO security_audit(id,event_type,actor,role,resource,details,created_at)
    VALUES(lower(hex(randomblob(16))),'refresh_reuse',NEW.user_id,NULL,'staff.session',json_object('correlationId',NEW.correlation_id),strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at/1000,'unixepoch'));
  INSERT INTO security_alerts(id,fingerprint,category,severity,count,event_count,threshold,status,notes,first_seen,last_seen,cooldown_until,created_at)
    VALUES(lower(hex(randomblob(16))),'refresh-reuse:'||NEW.token_hash,'refresh_reuse','critical',1,1,1,'open','Refresh token reuse detected',
      strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at/1000,'unixepoch'),strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at/1000,'unixepoch'),
      strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at/1000,'unixepoch'),strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at/1000,'unixepoch'));
END;
CREATE TABLE staff_revocations (
  id TEXT PRIMARY KEY,
  requester_session_id TEXT NOT NULL REFERENCES staff_sessions(id),
  target_session_id TEXT NOT NULL REFERENCES staff_sessions(id),
  user_id TEXT NOT NULL,
  all_sessions INTEGER NOT NULL CHECK(all_sessions IN (0,1)),
  request_key TEXT NOT NULL,
  correlation_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(requester_session_id,request_key)
);
CREATE TRIGGER staff_revocation_guard BEFORE INSERT ON staff_revocations
WHEN NOT EXISTS (SELECT 1 FROM staff_sessions requester JOIN staff_sessions target ON target.id=NEW.target_session_id
  WHERE requester.id=NEW.requester_session_id AND requester.user_id=NEW.user_id AND requester.revoked_at IS NULL
    AND requester.expires_at>NEW.created_at AND target.user_id=NEW.user_id)
BEGIN SELECT RAISE(ABORT,'session is not authorized for revocation'); END;
CREATE TRIGGER staff_revocation_apply AFTER INSERT ON staff_revocations BEGIN
  UPDATE staff_sessions SET revoked_at=COALESCE(revoked_at,NEW.created_at),revoked_reason=COALESCE(revoked_reason,'user_revoked')
    WHERE user_id=NEW.user_id AND (NEW.all_sessions=1 OR id=NEW.target_session_id);
  INSERT INTO security_audit(id,event_type,actor,role,resource,details,created_at)
    VALUES(lower(hex(randomblob(16))),'staff_session_revoked',NEW.user_id,NULL,'staff.session',json_object('allSessions',NEW.all_sessions,'sessionId',NEW.target_session_id,'correlationId',NEW.correlation_id),strftime('%Y-%m-%dT%H:%M:%fZ',NEW.created_at/1000,'unixepoch'));
END;
CREATE TABLE staff_login_attempts (
  id TEXT PRIMARY KEY,
  source_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_staff_login_attempts_source ON staff_login_attempts(source_hash,created_at);
CREATE TRIGGER staff_login_rate_guard BEFORE INSERT ON staff_login_attempts
WHEN (SELECT COUNT(*) FROM staff_login_attempts WHERE source_hash=NEW.source_hash AND created_at>NEW.created_at-60000)>=10
BEGIN SELECT RAISE(ABORT,'staff login rate limit'); END;
