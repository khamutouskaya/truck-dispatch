CREATE TABLE assignment_result (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id   BIGINT           NOT NULL REFERENCES transport_order (id),
    driver_id  BIGINT REFERENCES driver (id),
    score      DOUBLE PRECISION CHECK (score >= 0 AND score <= 1),
    details    JSONB            NOT NULL,
    created_at TIMESTAMP        NOT NULL DEFAULT now(),
    CHECK ((driver_id IS NULL) = (score IS NULL))
);

CREATE INDEX idx_assignment_result_order ON assignment_result (order_id);
