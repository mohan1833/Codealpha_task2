-- Flyway Migration V10: Add missing soft delete columns for meter_readings, apartments, water_usage_logs

ALTER TABLE meter_readings ADD COLUMN IF NOT EXISTS deleted BOOLEAN DEFAULT FALSE NOT NULL;
ALTER TABLE meter_readings ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE meter_readings ADD COLUMN IF NOT EXISTS deleted_by VARCHAR(255);

ALTER TABLE apartments ADD COLUMN IF NOT EXISTS deleted BOOLEAN DEFAULT FALSE NOT NULL;
ALTER TABLE apartments ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE apartments ADD COLUMN IF NOT EXISTS deleted_by VARCHAR(255);

ALTER TABLE water_usage_logs ADD COLUMN IF NOT EXISTS deleted BOOLEAN DEFAULT FALSE NOT NULL;
ALTER TABLE water_usage_logs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE water_usage_logs ADD COLUMN IF NOT EXISTS deleted_by VARCHAR(255);
