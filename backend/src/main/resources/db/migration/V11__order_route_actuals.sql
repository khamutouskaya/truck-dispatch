ALTER TABLE order_route_edge
    ADD COLUMN actual_time_min     DOUBLE PRECISION CHECK (actual_time_min >= 0),
    ADD COLUMN delay_factor_before DOUBLE PRECISION CHECK (delay_factor_before > 0),
    ADD COLUMN delay_factor_after  DOUBLE PRECISION CHECK (delay_factor_after > 0);

ALTER TABLE transport_order
    ADD COLUMN started_at         TIMESTAMP,
    ADD COLUMN finished_at        TIMESTAMP,
    ADD COLUMN actual_distance_km DOUBLE PRECISION CHECK (actual_distance_km >= 0),
    ADD COLUMN break_count        INTEGER CHECK (break_count >= 0),
    ADD COLUMN rest_count         INTEGER CHECK (rest_count >= 0);
