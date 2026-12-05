-- Migration V3: Add Community Isolation Columns & Indices, Payment Fields

-- 1. Add community_name columns to entities missing database-level isolation
ALTER TABLE tariff_plans ADD COLUMN IF NOT EXISTS community_name VARCHAR(150);
ALTER TABLE bulk_water_purchases ADD COLUMN IF NOT EXISTS community_name VARCHAR(150);
ALTER TABLE billing_cycles ADD COLUMN IF NOT EXISTS community_name VARCHAR(150);
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS community_name VARCHAR(150);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS community_name VARCHAR(150);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS community_name VARCHAR(150);

-- 2. Create indices for fast community-scoped filtering
CREATE INDEX IF NOT EXISTS idx_tariff_plans_community ON tariff_plans(community_name);
CREATE INDEX IF NOT EXISTS idx_bulk_purchases_community ON bulk_water_purchases(community_name);
CREATE INDEX IF NOT EXISTS idx_billing_cycles_community ON billing_cycles(community_name);
CREATE INDEX IF NOT EXISTS idx_invoices_community ON invoices(community_name);
CREATE INDEX IF NOT EXISTS idx_payments_community ON payments(community_name);
