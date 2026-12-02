CREATE TABLE assignment_weights (
    id                      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    distance_to_loading     DOUBLE PRECISION NOT NULL CHECK (distance_to_loading BETWEEN 0 AND 1),
    time_to_loading         DOUBLE PRECISION NOT NULL CHECK (time_to_loading BETWEEN 0 AND 1),
    remaining_driving_today DOUBLE PRECISION NOT NULL CHECK (remaining_driving_today BETWEEN 0 AND 1),
    stop_count              DOUBLE PRECISION NOT NULL CHECK (stop_count BETWEEN 0 AND 1),
    vehicle_utilization     DOUBLE PRECISION NOT NULL CHECK (vehicle_utilization BETWEEN 0 AND 1),
    created_at              TIMESTAMP        NOT NULL
);
