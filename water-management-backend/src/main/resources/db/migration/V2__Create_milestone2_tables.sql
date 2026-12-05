-- Milestone 2 Database Migrations

-- 1. Tariff Plans & Tiers
CREATE TABLE IF NOT EXISTS tariff_plans (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100),
    price_per_unit DOUBLE PRECISION,
    fixed_charge DOUBLE PRECISION,
    season VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    apartment_id BIGINT,
    community_name VARCHAR(150),
    effective_from DATE,
    effective_to DATE
);
ALTER TABLE tariff_plans ADD COLUMN IF NOT EXISTS name VARCHAR(100);
ALTER TABLE tariff_plans ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE tariff_plans ADD COLUMN IF NOT EXISTS apartment_id BIGINT;

CREATE TABLE IF NOT EXISTS tariff_tiers (
    id BIGSERIAL PRIMARY KEY,
    tariff_plan_id BIGINT NOT NULL REFERENCES tariff_plans(id) ON DELETE CASCADE,
    min_units DOUBLE PRECISION NOT NULL,
    max_units DOUBLE PRECISION,
    rate_per_unit DOUBLE PRECISION NOT NULL,
    tier_order INTEGER NOT NULL
);

-- 2. Households Area & Thresholds
CREATE TABLE IF NOT EXISTS households (
    id BIGSERIAL PRIMARY KEY,
    house_number VARCHAR(100),
    water_meter_number VARCHAR(100),
    resident_id BIGINT,
    total_members INTEGER,
    apartment_id BIGINT,
    community_name VARCHAR(150),
    area_sq_ft DOUBLE PRECISION DEFAULT 1000.0,
    usage_threshold DOUBLE PRECISION DEFAULT 50.0
);
ALTER TABLE households ADD COLUMN IF NOT EXISTS area_sq_ft DOUBLE PRECISION DEFAULT 1000.0;
ALTER TABLE households ADD COLUMN IF NOT EXISTS usage_threshold DOUBLE PRECISION DEFAULT 50.0;

-- 3. Bulk Water Purchases
CREATE TABLE IF NOT EXISTS bulk_water_purchases (
    id BIGSERIAL PRIMARY KEY,
    apartment_id BIGINT NOT NULL,
    billing_cycle_id BIGINT,
    vendor_name VARCHAR(150) NOT NULL,
    quantity_litres DOUBLE PRECISION NOT NULL,
    total_cost DOUBLE PRECISION NOT NULL,
    cost_per_kl DOUBLE PRECISION,
    purchase_date DATE NOT NULL,
    invoice_number VARCHAR(100),
    remarks VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Billing Cycles Update
CREATE TABLE IF NOT EXISTS billing_cycles (
    id BIGSERIAL PRIMARY KEY,
    cycle_name VARCHAR(100),
    start_date DATE,
    end_date DATE,
    status VARCHAR(30) DEFAULT 'OPEN',
    total_procurement_cost DOUBLE PRECISION DEFAULT 0.0,
    total_consumption DOUBLE PRECISION DEFAULT 0.0,
    generated_bills_count INTEGER DEFAULT 0,
    apartment_id BIGINT,
    community_name VARCHAR(150)
);
ALTER TABLE billing_cycles ADD COLUMN IF NOT EXISTS cycle_name VARCHAR(100);
ALTER TABLE billing_cycles ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'OPEN';
ALTER TABLE billing_cycles ADD COLUMN IF NOT EXISTS total_procurement_cost DOUBLE PRECISION DEFAULT 0.0;
ALTER TABLE billing_cycles ADD COLUMN IF NOT EXISTS total_consumption DOUBLE PRECISION DEFAULT 0.0;
ALTER TABLE billing_cycles ADD COLUMN IF NOT EXISTS generated_bills_count INTEGER DEFAULT 0;
ALTER TABLE billing_cycles ADD COLUMN IF NOT EXISTS apartment_id BIGINT;

-- 5. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    household_id BIGINT,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Detailed Invoices Table
CREATE TABLE IF NOT EXISTS invoices (
    id BIGSERIAL PRIMARY KEY,
    invoice_number VARCHAR(100) UNIQUE NOT NULL,
    billing_cycle_id BIGINT NOT NULL,
    household_id BIGINT NOT NULL,
    resident_id BIGINT,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    metered_units DOUBLE PRECISION DEFAULT 0.0,
    tiered_water_charge DOUBLE PRECISION DEFAULT 0.0,
    procurement_cost_share DOUBLE PRECISION DEFAULT 0.0,
    unmetered_area_charge DOUBLE PRECISION DEFAULT 0.0,
    fixed_charge DOUBLE PRECISION DEFAULT 0.0,
    tax_amount DOUBLE PRECISION DEFAULT 0.0,
    total_amount DOUBLE PRECISION NOT NULL,
    status VARCHAR(30) DEFAULT 'UNPAID',
    is_abnormal_usage BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Payment Receipts Support
CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    bill_id BIGINT,
    amount DOUBLE PRECISION,
    currency VARCHAR(10),
    status VARCHAR(30),
    razorpay_order_id VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    razorpay_signature VARCHAR(255),
    receipt_number VARCHAR(100),
    payment_mode VARCHAR(50),
    transaction_id VARCHAR(100),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payer_name VARCHAR(150),
    invoice_id BIGINT,
    community_name VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_number VARCHAR(100);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(50);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payer_name VARCHAR(150);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS invoice_id BIGINT;
