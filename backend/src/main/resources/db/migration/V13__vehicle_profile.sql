ALTER TABLE vehicle
    ADD COLUMN vin                    VARCHAR(17) CHECK (vin ~ '^[A-HJ-NPR-Z0-9]{17}$'),
    ADD COLUMN brand                  VARCHAR(50),
    ADD COLUMN model                  VARCHAR(50),
    ADD COLUMN production_year        INTEGER CHECK (production_year BETWEEN 1950 AND 2100),
    ADD COLUMN inspection_valid_until DATE,
    ADD COLUMN insurance_valid_until  DATE,
    ADD COLUMN tachograph_valid_until DATE,
    ADD COLUMN mileage_km             INTEGER CHECK (mileage_km >= 0),
    ADD COLUMN next_service_date      DATE,
    ADD COLUMN notes                  VARCHAR(1000);

UPDATE vehicle v
SET vin                    = p.vin,
    brand                  = p.brand,
    model                  = p.model,
    production_year        = p.production_year,
    inspection_valid_until = p.inspection_valid_until,
    insurance_valid_until  = p.insurance_valid_until,
    tachograph_valid_until = p.tachograph_valid_until,
    mileage_km             = p.mileage_km,
    next_service_date      = p.next_service_date
FROM (VALUES
    ('WX 12345', 'YS2R4X20005123451', 'Scania',        'R 450',   2019, DATE '2027-04-30', DATE '2027-01-14', DATE '2027-08-31', 612000, DATE '2026-12-15'),
    ('KR 23456', 'WDB9634031L234562', 'Mercedes-Benz', 'Actros',  2020, DATE '2027-06-30', DATE '2027-03-01', DATE '2028-02-28', 498000, DATE '2027-01-20'),
    ('EL 34567', 'XLRTE47MS0E345673', 'DAF',           'XF 480',  2018, DATE '2027-02-28', DATE '2026-12-31', DATE '2027-05-31', 731000, DATE '2026-12-05'),
    ('DW 45678', 'WMA06XZZ4KM456784', 'MAN',           'TGX',     2021, DATE '2027-09-30', DATE '2027-05-20', DATE '2028-06-30', 356000, DATE '2027-03-10'),
    ('PO 56789', 'VF611A165LD567895', 'Renault',       'T 480',   2020, DATE '2027-07-31', DATE '2027-02-15', DATE '2027-11-30', 441000, DATE '2027-02-01'),
    ('GD 67890', 'YV2RT40A2MA678906', 'Volvo',         'FH 460',  2021, DATE '2027-10-31', DATE '2027-06-30', DATE '2028-04-30', 289000, DATE '2027-04-15'),
    ('SK 78901', 'ZCFC1LJ00LZ789017', 'Iveco',         'S-Way',   2022, DATE '2028-01-31', DATE '2027-08-31', DATE '2029-01-31', 174000, DATE '2027-05-30'),
    ('LU 89012', 'YS2R4X20009890128', 'Scania',        'S 500',   2022, DATE '2028-03-31', DATE '2027-09-30', DATE '2029-03-31', 205000, DATE '2027-06-20'),
    ('ZS 90123', 'WDB9634031L901239', 'Mercedes-Benz', 'Arocs',   2017, DATE '2027-01-31', DATE '2026-12-20', DATE '2027-04-30', 845000, DATE '2026-12-01'),
    ('RZ 01234', 'XLRTE47MS0E012340', 'DAF',           'XG 530',  2023, DATE '2028-05-31', DATE '2027-11-30', DATE '2029-05-31', 98000,  DATE '2027-08-01'),
    ('CB 13579', 'WMA06XZZ4KM135791', 'MAN',           'TGS',     2019, DATE '2027-03-31', DATE '2027-01-31', DATE '2027-09-30', 577000, DATE '2027-01-05'),
    ('BI 24680', 'YV2RT40A2MA246802', 'Volvo',         'FH 500',  2023, DATE '2028-06-30', DATE '2027-12-31', DATE '2029-06-30', 121000, DATE '2027-09-15')
) AS p(registration_number, vin, brand, model, production_year, inspection_valid_until, insurance_valid_until,
       tachograph_valid_until, mileage_km, next_service_date)
WHERE v.registration_number = p.registration_number;
