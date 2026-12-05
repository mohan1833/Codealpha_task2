-- Flyway Migration V11: Resident Invitations Schema Extensions & Constraints
-- Adds timestamp tracking, token columns, community scoping indexes, and email normalization

-- 1. Add timestamp and token columns to resident_requests table
ALTER TABLE resident_requests ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE resident_requests ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP;
ALTER TABLE resident_requests ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMP;
ALTER TABLE resident_requests ADD COLUMN IF NOT EXISTS invitation_token VARCHAR(255);

-- 2. Normalize emails in resident_requests table
UPDATE resident_requests SET email = LOWER(TRIM(email)) WHERE email IS NOT NULL;

-- 3. Create index for fast token lookup
CREATE INDEX IF NOT EXISTS idx_resident_requests_token ON resident_requests(invitation_token);

-- 4. Create composite index for community-scoped pending invitations lookups
CREATE INDEX IF NOT EXISTS idx_resident_requests_comm_status ON resident_requests(community_name, status);

-- 5. Ensure global case-insensitive unique index exists on users.email
UPDATE users SET email = LOWER(TRIM(email)) WHERE email IS NOT NULL;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower_trim ON users (LOWER(TRIM(email)));
