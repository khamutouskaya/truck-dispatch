CREATE TABLE road_closure (
    id         BIGSERIAL PRIMARY KEY,
    edge_id    BIGINT       NOT NULL REFERENCES road_edge (id),
    start_at   TIMESTAMP    NOT NULL,
    end_at     TIMESTAMP    NOT NULL,
    reason     VARCHAR(200),
    created_at TIMESTAMP    NOT NULL DEFAULT now(),
    CHECK (end_at > start_at)
);

CREATE INDEX idx_road_closure_edge ON road_closure (edge_id);
CREATE INDEX idx_road_closure_end ON road_closure (end_at);
