-- Migration V5: Create daily_water_readings table for Bulk Water Purchase procurement
CREATE TABLE IF NOT EXISTS daily_water_readings (
    id BIGSERIAL PRIMARY KEY,
    community_name VARCHAR(255) NOT NULL,
    reading_date DATE NOT NULL,
    water_supplied DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_daily_water_readings_comm_date ON daily_water_readings(community_name, reading_date);
