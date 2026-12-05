-- Flyway Migration V9: Global Case-Insensitive Unique Index on users.email
-- Rule: ONE EMAIL ADDRESS = ONE USER IN THE ENTIRE SYSTEM

-- 1. Normalize all existing email addresses to trimmed lowercase
UPDATE users SET email = LOWER(TRIM(email)) WHERE email IS NOT NULL;

-- 2. Drop existing case-sensitive unique constraint if it exists
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_key;

-- 3. Create global case-insensitive unique index across all users (active and soft-deleted)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower_trim ON users (LOWER(TRIM(email)));
