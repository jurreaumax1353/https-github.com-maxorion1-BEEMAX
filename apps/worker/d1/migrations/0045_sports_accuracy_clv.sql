-- Add optional closing-market values to settled prediction records for v2 CLV telemetry.
-- Existing rows remain valid and appear with null CLV until closing lines are recorded.
ALTER TABLE sports_accuracy ADD COLUMN spread_clv REAL;
ALTER TABLE sports_accuracy ADD COLUMN total_clv REAL;
ALTER TABLE sports_accuracy ADD COLUMN prob_clv REAL;
CREATE INDEX IF NOT EXISTS idx_sports_accuracy_model_settled ON sports_accuracy(model_version, settled_at DESC);
