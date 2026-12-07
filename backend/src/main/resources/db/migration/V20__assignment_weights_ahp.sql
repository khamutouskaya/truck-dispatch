ALTER TABLE assignment_weights
    ADD COLUMN ahp_judgments     JSONB,
    ADD COLUMN consistency_ratio DOUBLE PRECISION CHECK (consistency_ratio >= 0);
