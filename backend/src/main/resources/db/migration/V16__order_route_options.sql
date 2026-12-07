ALTER TABLE transport_order
    ADD COLUMN route_mode  VARCHAR(20) NOT NULL DEFAULT 'SHORTEST'
        CHECK (route_mode IN ('FASTEST', 'SHORTEST')),
    ADD COLUMN avoid_tolls BOOLEAN     NOT NULL DEFAULT false;
