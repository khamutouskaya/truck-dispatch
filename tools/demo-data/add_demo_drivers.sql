BEGIN;

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Adam', 'Nowicki', '+48 600 101 201', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Warszawa') + 0.03, (SELECT lon FROM road_node WHERE name = 'Warszawa') + -0.04, now(),
       'MANUAL', 0, 900, 0, 0, 1800, 'B, C, C+E', DATE '2020-03-01' + 37, 'demo-data 01'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 01');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'WA 71001', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 01', (SELECT id FROM driver WHERE notes = 'demo-data 01')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'WA 71001');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Bartosz', 'Mazur', '+48 600 102 202', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Warszawa') + -0.02, (SELECT lon FROM road_node WHERE name = 'Warszawa') + 0.05, now(),
       'MANUAL', 300, 2400, 120, 1, 2000, 'B, C, C+E', DATE '2020-03-01' + 74, 'demo-data 02'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 02');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'WA 71002', 'REFRIGERATOR', 18000, 70, 4.0, 16000, 'demo-data 02', (SELECT id FROM driver WHERE notes = 'demo-data 02')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'WA 71002');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Cezary', 'Krawczyk', '+48 600 103 203', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Kraków') + 0.02, (SELECT lon FROM road_node WHERE name = 'Kraków') + 0.03, now(),
       'MANUAL', 120, 1500, 120, 0, 2500, 'B, C, C+E', DATE '2020-03-01' + 111, 'demo-data 03'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 03');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'KR 71003', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 03', (SELECT id FROM driver WHERE notes = 'demo-data 03')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'KR 71003');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Dariusz', 'Piotrowski', '+48 600 104 204', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Kraków') + -0.03, (SELECT lon FROM road_node WHERE name = 'Kraków') + -0.02, now(),
       'MANUAL', 510, 2600, 200, 0, 1500, 'B, C, C+E', DATE '2020-03-01' + 148, 'demo-data 04'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 04');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'KR 71004', 'FLATBED', 22000, 60, 3.9, 14000, 'demo-data 04', (SELECT id FROM driver WHERE notes = 'demo-data 04')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'KR 71004');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Emil', 'Grabowski', '+48 600 105 205', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Łódź') + 0.02, (SELECT lon FROM road_node WHERE name = 'Łódź') + -0.03, now(),
       'MANUAL', 60, 600, 60, 0, 0, 'B, C, C+E', DATE '2020-03-01' + 185, 'demo-data 05'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 05');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'EL 71005', 'CONTAINER', 24000, 80, 4.0, 15000, 'demo-data 05', (SELECT id FROM driver WHERE notes = 'demo-data 05')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'EL 71005');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Filip', 'Pawłowski', '+48 600 106 206', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Łódź') + -0.02, (SELECT lon FROM road_node WHERE name = 'Łódź') + 0.02, now(),
       'MANUAL', 200, 3250, 90, 0, 2800, 'B, C, C+E', DATE '2020-03-01' + 222, 'demo-data 06'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 06');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'EL 71006', 'TILT', 12000, 60, 3.6, 9000, 'demo-data 06', (SELECT id FROM driver WHERE notes = 'demo-data 06')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'EL 71006');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Grzegorz', 'Michalski', '+48 600 107 207', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Wrocław') + 0.03, (SELECT lon FROM road_node WHERE name = 'Wrocław') + 0.02, now(),
       'MANUAL', 0, 1200, 0, 2, 1900, 'B, C, C+E', DATE '2020-03-01' + 259, 'demo-data 07'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 07');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'DW 71007', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 07', (SELECT id FROM driver WHERE notes = 'demo-data 07')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'DW 71007');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Henryk', 'Król', '+48 600 108 208', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Wrocław') + -0.02, (SELECT lon FROM road_node WHERE name = 'Wrocław') + -0.04, now(),
       'MANUAL', 420, 2000, 180, 0, 2600, 'B, C, C+E', DATE '2020-03-01' + 296, 'demo-data 08'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 08');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'DW 71008', 'TANKER', 20000, 40, 3.7, 15000, 'demo-data 08', (SELECT id FROM driver WHERE notes = 'demo-data 08')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'DW 71008');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Igor', 'Wieczorek', '+48 600 109 209', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Poznań') + 0.02, (SELECT lon FROM road_node WHERE name = 'Poznań') + 0.04, now(),
       'MANUAL', 90, 800, 90, 0, 3000, 'B, C, C+E', DATE '2020-03-01' + 333, 'demo-data 09'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 09');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'PO 71009', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 09', (SELECT id FROM driver WHERE notes = 'demo-data 09')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'PO 71009');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Jacek', 'Jabłoński', '+48 600 110 210', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Poznań') + -0.03, (SELECT lon FROM road_node WHERE name = 'Poznań') + 0.01, now(),
       'MANUAL', 525, 2900, 60, 0, 2400, 'B, C, C+E', DATE '2020-03-01' + 370, 'demo-data 10'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 10');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'PO 71010', 'REFRIGERATOR', 18000, 70, 4.0, 16000, 'demo-data 10', (SELECT id FROM driver WHERE notes = 'demo-data 10')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'PO 71010');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Kamil', 'Wróbel', '+48 600 111 211', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Gdańsk') + -0.02, (SELECT lon FROM road_node WHERE name = 'Gdańsk') + -0.03, now(),
       'MANUAL', 0, 300, 0, 0, 2100, 'B, C, C+E', DATE '2020-03-01' + 407, 'demo-data 11'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 11');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'GD 71011', 'CONTAINER', 24000, 80, 4.0, 15000, 'demo-data 11', (SELECT id FROM driver WHERE notes = 'demo-data 11')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'GD 71011');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Leszek', 'Nowakowski', '+48 600 112 212', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Gdańsk') + 0.01, (SELECT lon FROM road_node WHERE name = 'Gdańsk') + 0.04, now(),
       'MANUAL', 240, 1800, 240, 1, 1700, 'B, C, C+E', DATE '2020-03-01' + 444, 'demo-data 12'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 12');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'GD 71012', 'TILT', 8000, 40, 3.5, 7500, 'demo-data 12', (SELECT id FROM driver WHERE notes = 'demo-data 12')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'GD 71012');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Marek', 'Majewski', '+48 600 113 213', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Szczecin') + 0.02, (SELECT lon FROM road_node WHERE name = 'Szczecin') + 0.03, now(),
       'MANUAL', 150, 1400, 150, 0, 2900, 'B, C, C+E', DATE '2020-03-01' + 481, 'demo-data 13'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 13');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'ZS 71013', 'FLATBED', 22000, 60, 3.9, 14000, 'demo-data 13', (SELECT id FROM driver WHERE notes = 'demo-data 13')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'ZS 71013');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Norbert', 'Olszewski', '+48 600 114 214', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Szczecin') + -0.03, (SELECT lon FROM road_node WHERE name = 'Szczecin') + -0.02, now(),
       'MANUAL', 0, 2500, 0, 0, 2950, 'B, C, C+E', DATE '2020-03-01' + 518, 'demo-data 14'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 14');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'ZS 71014', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 14', (SELECT id FROM driver WHERE notes = 'demo-data 14')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'ZS 71014');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Oskar', 'Jaworski', '+48 600 115 215', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Lublin') + 0.02, (SELECT lon FROM road_node WHERE name = 'Lublin') + 0.03, now(),
       'MANUAL', 330, 2200, 150, 0, 1200, 'B, C, C+E', DATE '2020-03-01' + 555, 'demo-data 15'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 15');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'LU 71015', 'REFRIGERATOR', 12000, 50, 3.8, 10000, 'demo-data 15', (SELECT id FROM driver WHERE notes = 'demo-data 15')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'LU 71015');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Patryk', 'Malinowski', '+48 600 116 216', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Lublin') + -0.02, (SELECT lon FROM road_node WHERE name = 'Lublin') + -0.03, now(),
       'MANUAL', 60, 700, 60, 0, 0, 'B, C, C+E', DATE '2020-03-01' + 592, 'demo-data 16'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 16');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'LU 71016', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 16', (SELECT id FROM driver WHERE notes = 'demo-data 16')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'LU 71016');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Robert', 'Pawlak', '+48 600 117 217', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Katowice') + 0.02, (SELECT lon FROM road_node WHERE name = 'Katowice') + 0.02, now(),
       'MANUAL', 0, 1000, 0, 0, 2000, 'B, C, C+E', DATE '2020-03-01' + 629, 'demo-data 17'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 17');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'SK 71017', 'TANKER', 20000, 40, 3.7, 15000, 'demo-data 17', (SELECT id FROM driver WHERE notes = 'demo-data 17')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'SK 71017');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Sebastian', 'Witkowski', '+48 600 118 218', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Katowice') + -0.03, (SELECT lon FROM road_node WHERE name = 'Katowice') + 0.03, now(),
       'MANUAL', 530, 2700, 40, 0, 2200, 'B, C, C+E', DATE '2020-03-01' + 666, 'demo-data 18'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 18');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'SK 71018', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 18', (SELECT id FROM driver WHERE notes = 'demo-data 18')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'SK 71018');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Tadeusz', 'Walczak', '+48 600 119 219', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Bydgoszcz') + 0.02, (SELECT lon FROM road_node WHERE name = 'Bydgoszcz') + -0.03, now(),
       'MANUAL', 180, 1600, 180, 0, 2300, 'B, C, C+E', DATE '2020-03-01' + 703, 'demo-data 19'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 19');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'CB 71019', 'CONTAINER', 24000, 80, 4.0, 15000, 'demo-data 19', (SELECT id FROM driver WHERE notes = 'demo-data 19')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'CB 71019');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Wojciech', 'Stępień', '+48 600 120 220', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Białystok') + -0.02, (SELECT lon FROM road_node WHERE name = 'Białystok') + 0.03, now(),
       'MANUAL', 0, 500, 0, 0, 1000, 'B, C, C+E', DATE '2020-03-01' + 740, 'demo-data 20'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 20');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'BI 71020', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 20', (SELECT id FROM driver WHERE notes = 'demo-data 20')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'BI 71020');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Zbigniew', 'Górski', '+48 600 121 221', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Rzeszów') + 0.02, (SELECT lon FROM road_node WHERE name = 'Rzeszów') + 0.02, now(),
       'MANUAL', 270, 2100, 270, 0, 2500, 'B, C, C+E', DATE '2020-03-01' + 777, 'demo-data 21'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 21');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'RZ 71021', 'REFRIGERATOR', 18000, 70, 4.0, 16000, 'demo-data 21', (SELECT id FROM driver WHERE notes = 'demo-data 21')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'RZ 71021');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Arkadiusz', 'Rutkowski', '+48 600 122 222', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Kielce') + -0.02, (SELECT lon FROM road_node WHERE name = 'Kielce') + -0.02, now(),
       'MANUAL', 100, 1300, 100, 0, 1500, 'B, C, C+E', DATE '2020-03-01' + 814, 'demo-data 22'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 22');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'TK 71022', 'FLATBED', 22000, 60, 3.9, 14000, 'demo-data 22', (SELECT id FROM driver WHERE notes = 'demo-data 22')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'TK 71022');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Bogdan', 'Michalak', '+48 600 123 223', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Olsztyn') + 0.02, (SELECT lon FROM road_node WHERE name = 'Olsztyn') + 0.03, now(),
       'MANUAL', 0, 900, 0, 0, 2600, 'B, C, C+E', DATE '2020-03-01' + 851, 'demo-data 23'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 23');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'NO 71023', 'TILT', 18000, 80, 4.0, 13000, 'demo-data 23', (SELECT id FROM driver WHERE notes = 'demo-data 23')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'NO 71023');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Czesław', 'Sikora', '+48 600 124 224', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Opole') + -0.02, (SELECT lon FROM road_node WHERE name = 'Opole') + 0.02, now(),
       'MANUAL', 360, 3100, 180, 1, 2000, 'B, C, C+E', DATE '2020-03-01' + 888, 'demo-data 24'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 24');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'OP 71024', 'TANKER', 20000, 40, 3.7, 15000, 'demo-data 24', (SELECT id FROM driver WHERE notes = 'demo-data 24')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'OP 71024');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Damian', 'Ostrowski', '+48 600 125 225', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Zielona Góra') + 0.02, (SELECT lon FROM road_node WHERE name = 'Zielona Góra') + -0.02, now(),
       'MANUAL', 0, 400, 0, 0, 0, 'B, C, C+E', DATE '2020-03-01' + 925, 'demo-data 25'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 25');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'FZ 71025', 'CONTAINER', 24000, 80, 4.0, 15000, 'demo-data 25', (SELECT id FROM driver WHERE notes = 'demo-data 25')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'FZ 71025');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Edward', 'Baran', '+48 600 126 226', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Toruń') + -0.02, (SELECT lon FROM road_node WHERE name = 'Toruń') + 0.03, now(),
       'MANUAL', 210, 1700, 90, 0, 2400, 'B, C, C+E', DATE '2020-03-01' + 962, 'demo-data 26'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 26');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'CT 71026', 'REFRIGERATOR', 18000, 70, 4.0, 16000, 'demo-data 26', (SELECT id FROM driver WHERE notes = 'demo-data 26')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'CT 71026');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Fabian', 'Duda', '+48 600 127 227', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Radom') + 0.02, (SELECT lon FROM road_node WHERE name = 'Radom') + 0.02, now(),
       'MANUAL', 0, 1100, 0, 0, 1800, 'B, C, C+E', DATE '2020-03-01' + 999, 'demo-data 27'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 27');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'WR 71027', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 27', (SELECT id FROM driver WHERE notes = 'demo-data 27')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'WR 71027');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Gabriel', 'Szewczyk', '+48 600 128 228', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Częstochowa') + -0.02, (SELECT lon FROM road_node WHERE name = 'Częstochowa') + -0.03, now(),
       'MANUAL', 450, 2300, 30, 0, 2100, 'B, C, C+E', DATE '2020-03-01' + 1036, 'demo-data 28'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 28');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'SC 71028', 'FLATBED', 22000, 60, 3.9, 14000, 'demo-data 28', (SELECT id FROM driver WHERE notes = 'demo-data 28')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'SC 71028');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Hubert', 'Tomaszewski', '+48 600 129 229', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Piła') + 0.02, (SELECT lon FROM road_node WHERE name = 'Piła') + 0.02, now(),
       'MANUAL', 0, 600, 0, 0, 1400, 'B, C, C+E', DATE '2020-03-01' + 1073, 'demo-data 29'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 29');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'PP 71029', 'TILT', 24000, 90, 4.1, 14500, 'demo-data 29', (SELECT id FROM driver WHERE notes = 'demo-data 29')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'PP 71029');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Ireneusz', 'Pietrzak', '+48 600 130 230', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Koszalin') + -0.02, (SELECT lon FROM road_node WHERE name = 'Koszalin') + 0.03, now(),
       'MANUAL', 120, 1900, 120, 0, 2700, 'B, C, C+E', DATE '2020-03-01' + 1110, 'demo-data 30'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 30');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'ZK 71030', 'REFRIGERATOR', 12000, 50, 3.8, 10000, 'demo-data 30', (SELECT id FROM driver WHERE notes = 'demo-data 30')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'ZK 71030');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Janusz', 'Marciniak', '+48 600 131 231', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Tarnów') + 0.02, (SELECT lon FROM road_node WHERE name = 'Tarnów') + -0.02, now(),
       'MANUAL', 0, 800, 0, 0, 2000, 'B, C, C+E', DATE '2020-03-01' + 1147, 'demo-data 31'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 31');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'KT 71031', 'CONTAINER', 24000, 80, 4.0, 15000, 'demo-data 31', (SELECT id FROM driver WHERE notes = 'demo-data 31')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'KT 71031');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Karol', 'Wróblewski', '+48 600 132 232', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Legnica') + -0.02, (SELECT lon FROM road_node WHERE name = 'Legnica') + 0.02, now(),
       'MANUAL', 300, 2000, 90, 2, 1900, 'B, C, C+E', DATE '2020-03-01' + 1184, 'demo-data 32'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 32');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'DL 71032', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 32', (SELECT id FROM driver WHERE notes = 'demo-data 32')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'DL 71032');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Łukasz', 'Zalewski', '+48 600 133 233', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Siedlce') + 0.02, (SELECT lon FROM road_node WHERE name = 'Siedlce') + 0.03, now(),
       'MANUAL', 0, 1500, 0, 0, 3300, 'B, C, C+E', DATE '2020-03-01' + 1221, 'demo-data 33'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 33');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'WS 71033', 'TANKER', 20000, 40, 3.7, 15000, 'demo-data 33', (SELECT id FROM driver WHERE notes = 'demo-data 33')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'WS 71033');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Mateusz', 'Jakubowski', '+48 600 134 234', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Elbląg') + -0.02, (SELECT lon FROM road_node WHERE name = 'Elbląg') + -0.02, now(),
       'MANUAL', 60, 500, 60, 0, 1200, 'B, C, C+E', DATE '2020-03-01' + 1258, 'demo-data 34'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 34');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'NE 71034', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 34', (SELECT id FROM driver WHERE notes = 'demo-data 34')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'NE 71034');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Oliwer', 'Sadowski', '+48 600 135 235', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Nowy Sącz') + 0.02, (SELECT lon FROM road_node WHERE name = 'Nowy Sącz') + 0.02, now(),
       'MANUAL', 240, 2400, 240, 0, 2200, 'B, C, C+E', DATE '2020-03-01' + 1295, 'demo-data 35'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 35');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'KN 71035', 'FLATBED', 22000, 60, 3.9, 14000, 'demo-data 35', (SELECT id FROM driver WHERE notes = 'demo-data 35')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'KN 71035');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Paweł', 'Zieliński', '+48 600 136 236', 'RESTING', (SELECT lat FROM road_node WHERE name = 'Płock') + -0.02, (SELECT lon FROM road_node WHERE name = 'Płock') + 0.03, now(),
       'MANUAL', 540, 2900, 0, 1, 2600, 'B, C, C+E', DATE '2020-03-01' + 1332, 'demo-data 36'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 36');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'WP 71036', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 36', (SELECT id FROM driver WHERE notes = 'demo-data 36')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'WP 71036');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Radosław', 'Kołodziej', '+48 600 137 237', 'RESTING', (SELECT lat FROM road_node WHERE name = 'Gorzów Wielkopolski') + 0.02, (SELECT lon FROM road_node WHERE name = 'Gorzów Wielkopolski') + -0.02, now(),
       'MANUAL', 500, 3000, 0, 0, 2500, 'B, C, C+E', DATE '2020-03-01' + 1369, 'demo-data 37'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 37');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'FG 71037', 'REFRIGERATOR', 18000, 70, 4.0, 16000, 'demo-data 37', (SELECT id FROM driver WHERE notes = 'demo-data 37')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'FG 71037');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Stanisław', 'Kaczmarek', '+48 600 138 238', 'OFF_DUTY', (SELECT lat FROM road_node WHERE name = 'Kalisz') + -0.02, (SELECT lon FROM road_node WHERE name = 'Kalisz') + 0.02, now(),
       'MANUAL', 0, 0, 0, 0, 2400, 'B, C, C+E', DATE '2020-03-01' + 1406, 'demo-data 38'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 38');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'PK 71038', 'CONTAINER', 24000, 80, 4.0, 15000, 'demo-data 38', (SELECT id FROM driver WHERE notes = 'demo-data 38')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'PK 71038');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Tomasz', 'Czarnecki', '+48 600 139 239', 'AVAILABLE', NULL, NULL, NULL,
       NULL, 0, 600, 0, 0, 0, 'B, C, C+E', DATE '2020-03-01' + 1443, 'demo-data 39'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 39');
INSERT INTO vehicle (registration_number, type, capacity_kg, volume_m3, height_m, empty_weight_kg, notes, driver_id)
SELECT 'WS 71039', 'TILT', 24000, 90, 4.0, 14500, 'demo-data 39', (SELECT id FROM driver WHERE notes = 'demo-data 39')
WHERE NOT EXISTS (SELECT 1 FROM vehicle WHERE registration_number = 'WS 71039');

INSERT INTO driver (first_name, last_name, phone, status, current_lat, current_lon, location_updated_at,
                    location_source, driving_time_today_min, driving_time_week_min, continuous_driving_min,
                    extended_days_week, driving_time_last_week_min, license_categories, hired_at, notes)
SELECT 'Wiktor', 'Urban', '+48 600 140 240', 'AVAILABLE', (SELECT lat FROM road_node WHERE name = 'Bielsko-Biała') + 0.02, (SELECT lon FROM road_node WHERE name = 'Bielsko-Biała') + 0.02, now(),
       'MANUAL', 0, 300, 0, 0, 0, 'B, C, C+E', DATE '2020-03-01' + 1480, 'demo-data 40'
WHERE NOT EXISTS (SELECT 1 FROM driver WHERE notes = 'demo-data 40');

COMMIT;
