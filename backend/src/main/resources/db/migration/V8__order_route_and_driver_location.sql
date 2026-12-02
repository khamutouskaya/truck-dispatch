CREATE TABLE order_route_edge (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id         BIGINT           NOT NULL REFERENCES transport_order (id),
    seq              INTEGER          NOT NULL CHECK (seq >= 0),
    leg              VARCHAR(10)      NOT NULL CHECK (leg IN ('EMPTY', 'LOADED')),
    edge_id          BIGINT           NOT NULL REFERENCES road_edge (id),
    planned_time_min DOUBLE PRECISION NOT NULL CHECK (planned_time_min > 0),
    base_time_min    DOUBLE PRECISION NOT NULL CHECK (base_time_min > 0),
    UNIQUE (order_id, seq)
);

CREATE TABLE driver_location (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    driver_id   BIGINT           NOT NULL REFERENCES driver (id),
    order_id    BIGINT REFERENCES transport_order (id),
    lat         DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
    lon         DOUBLE PRECISION NOT NULL CHECK (lon BETWEEN -180 AND 180),
    recorded_at TIMESTAMP        NOT NULL,
    source      VARCHAR(20)      NOT NULL CHECK (source IN ('MANUAL', 'PHONE', 'SIMULATION'))
);

CREATE INDEX idx_driver_location_order ON driver_location (order_id, recorded_at);
CREATE INDEX idx_driver_location_driver ON driver_location (driver_id, recorded_at);
