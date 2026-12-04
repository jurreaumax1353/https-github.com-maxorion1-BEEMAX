CREATE TABLE capability_registry (
  capability_id TEXT PRIMARY KEY,
  capability_name TEXT NOT NULL UNIQUE,
  default_icv_id TEXT NOT NULL REFERENCES icv_registry(id),
  created_at TEXT NOT NULL,
  CHECK((capability_name='research' AND default_icv_id='research-icv') OR
        (capability_name='analysis' AND default_icv_id='analysis-icv') OR
        (capability_name='writing' AND default_icv_id='writer-icv') OR
        (capability_name='review' AND default_icv_id='review-icv'))
);
INSERT INTO capability_registry(capability_id,capability_name,default_icv_id,created_at)
  SELECT 'cap-'||CASE id WHEN 'research-icv' THEN 'research' WHEN 'analysis-icv' THEN 'analysis' WHEN 'writer-icv' THEN 'writing' ELSE 'review' END,
    CASE id WHEN 'research-icv' THEN 'research' WHEN 'analysis-icv' THEN 'analysis' WHEN 'writer-icv' THEN 'writing' ELSE 'review' END,id,created_at
  FROM icv_registry WHERE id IN ('research-icv','analysis-icv','writer-icv','review-icv');
CREATE TRIGGER capability_registry_on_icv AFTER INSERT ON icv_registry
WHEN NEW.id IN ('research-icv','analysis-icv','writer-icv','review-icv') BEGIN
  INSERT INTO capability_registry(capability_id,capability_name,default_icv_id,created_at)
    VALUES('cap-'||CASE NEW.id WHEN 'research-icv' THEN 'research' WHEN 'analysis-icv' THEN 'analysis' WHEN 'writer-icv' THEN 'writing' ELSE 'review' END,
      CASE NEW.id WHEN 'research-icv' THEN 'research' WHEN 'analysis-icv' THEN 'analysis' WHEN 'writer-icv' THEN 'writing' ELSE 'review' END,NEW.id,NEW.created_at);
END;
