-- Flyway Migration V7: Community-scoped Water Meter uniqueness and Bill resident user reference

ALTER TABLE bills ADD COLUMN IF NOT EXISTS resident_user_id BIGINT;
