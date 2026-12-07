BEGIN;

DELETE FROM vehicle
WHERE notes LIKE 'demo-data%'
  AND driver_id NOT IN (SELECT assigned_driver_id FROM transport_order WHERE assigned_driver_id IS NOT NULL);

DELETE FROM driver_location
WHERE driver_id IN (SELECT id FROM driver WHERE notes LIKE 'demo-data%')
  AND driver_id NOT IN (SELECT assigned_driver_id FROM transport_order WHERE assigned_driver_id IS NOT NULL);

DELETE FROM driver
WHERE notes LIKE 'demo-data%'
  AND id NOT IN (SELECT assigned_driver_id FROM transport_order WHERE assigned_driver_id IS NOT NULL)
  AND id NOT IN (SELECT driver_id FROM vehicle WHERE driver_id IS NOT NULL)
  AND id NOT IN (SELECT driver_id FROM app_user WHERE driver_id IS NOT NULL)
  AND id NOT IN (SELECT driver_id FROM assignment_result WHERE driver_id IS NOT NULL);

COMMIT;
