-- Migration V4: Add resident and community fields to bills table
CREATE TABLE IF NOT EXISTS bills (
    id BIGSERIAL PRIMARY KEY,
    bill_number VARCHAR(100) UNIQUE,
    bill_date DATE,
    due_date DATE,
    units_consumed DOUBLE PRECISION,
    rate_per_unit DOUBLE PRECISION,
    fixed_charge DOUBLE PRECISION,
    water_charge DOUBLE PRECISION,
    total_amount DOUBLE PRECISION,
    status VARCHAR(30),
    meter_reading_id BIGINT,
    residence_id BIGINT,
    tariff_plan_id BIGINT,
    resident_user_id BIGINT,
    resident_name VARCHAR(150),
    resident_email VARCHAR(150),
    community_name VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE bills ADD COLUMN IF NOT EXISTS resident_name VARCHAR(150);
ALTER TABLE bills ADD COLUMN IF NOT EXISTS resident_email VARCHAR(150);
ALTER TABLE bills ADD COLUMN IF NOT EXISTS community_name VARCHAR(150);

CREATE INDEX IF NOT EXISTS idx_bills_resident_email ON bills(resident_email);
CREATE INDEX IF NOT EXISTS idx_bills_community_name ON bills(community_name);
