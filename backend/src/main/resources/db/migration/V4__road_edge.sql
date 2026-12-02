CREATE TABLE road_edge (
    id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    from_node_id       BIGINT           NOT NULL REFERENCES road_node (id),
    to_node_id         BIGINT           NOT NULL REFERENCES road_node (id),
    distance_km        DOUBLE PRECISION NOT NULL CHECK (distance_km > 0),
    road_type          VARCHAR(20)      NOT NULL
        CHECK (road_type IN ('MOTORWAY', 'EXPRESSWAY', 'NATIONAL', 'REGIONAL', 'LOCAL')),
    surface_quality    VARCHAR(20)      NOT NULL DEFAULT 'GOOD'
        CHECK (surface_quality IN ('GOOD', 'AVERAGE', 'POOR')),
    terrain            VARCHAR(20)      NOT NULL DEFAULT 'FLAT'
        CHECK (terrain IN ('FLAT', 'HILLY', 'MOUNTAIN')),
    max_weight_t       DOUBLE PRECISION CHECK (max_weight_t > 0),
    max_height_m       DOUBLE PRECISION CHECK (max_height_m > 0),
    delay_factor       DOUBLE PRECISION NOT NULL DEFAULT 1.0 CHECK (delay_factor > 0),
    geometry           JSONB,
    reference_time_min INTEGER CHECK (reference_time_min > 0),
    CHECK (from_node_id <> to_node_id),
    UNIQUE (from_node_id, to_node_id)
);

CREATE INDEX idx_road_edge_from_node ON road_edge (from_node_id);
