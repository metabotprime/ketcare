-- Execute once as the owner of the dedicated, empty production database.
-- The login is provisioned separately. No previous waitlist is read or modified.
CREATE SCHEMA ketcare;
REVOKE ALL ON SCHEMA ketcare FROM PUBLIC;
CREATE TABLE ketcare.signups (
  fingerprint text PRIMARY KEY CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
  sealed text NOT NULL CHECK (length(sealed) BETWEEN 43 AND 393 AND sealed ~ '^v1[.][A-Za-z0-9_-]+$'),
  purpose text NOT NULL DEFAULT 'launch-updates-v1',
  joined_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ketcare.recent (
  ticket text PRIMARY KEY,
  network_tag text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX recent_expiry ON ketcare.recent (expires_at);
CREATE INDEX recent_network ON ketcare.recent (network_tag);
REVOKE ALL ON ALL TABLES IN SCHEMA ketcare FROM PUBLIC;
CREATE FUNCTION ketcare.join_waitlist(person text, envelope text, network text, proof text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  IF network IS NULL OR proof IS NULL OR network !~ '^[0-9a-f]{64}$' OR proof !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Missing proof';
  END IF;
  -- Short transactions, serialized by connection even when many functions run at once.
  PERFORM pg_advisory_xact_lock(hashtextextended(network, 0));
  DELETE FROM ketcare.recent WHERE expires_at <= now();
  IF (SELECT count(*) FROM ketcare.recent WHERE network_tag = network) >= 5 THEN
    RETURN 'limited';
  END IF;
  INSERT INTO ketcare.recent VALUES (proof, network, now() + interval '10 minutes')
    ON CONFLICT (ticket) DO NOTHING;
  IF NOT FOUND THEN RETURN 'reused'; END IF;
  INSERT INTO ketcare.signups (fingerprint, sealed) VALUES (person, envelope)
    ON CONFLICT (fingerprint) DO NOTHING;
  RETURN 'stored';
END;
$$;
REVOKE ALL ON FUNCTION ketcare.join_waitlist(text,text,text,text) FROM PUBLIC;
GRANT USAGE ON SCHEMA ketcare TO ketcare_waitlist_writer;
GRANT EXECUTE ON FUNCTION ketcare.join_waitlist(text,text,text,text) TO ketcare_waitlist_writer;
