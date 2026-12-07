ALTER TABLE driver
    ADD COLUMN extended_days_week         INTEGER NOT NULL DEFAULT 0
        CHECK (extended_days_week BETWEEN 0 AND 2),
    ADD COLUMN driving_time_last_week_min INTEGER NOT NULL DEFAULT 0
        CHECK (driving_time_last_week_min >= 0);
