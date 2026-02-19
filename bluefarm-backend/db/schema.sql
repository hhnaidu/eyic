CREATE TABLE IF NOT EXISTS farmers (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  state VARCHAR(100),
  region VARCHAR(100),
  primary_fish VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fish_prices (
  id BIGSERIAL PRIMARY KEY,
  species VARCHAR(50),
  size VARCHAR(50),
  price VARCHAR(50),
  region VARCHAR(100),
  source VARCHAR(255),
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ponds (
  id BIGSERIAL PRIMARY KEY,
  farmer_id BIGINT NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  location VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  farmer_id BIGINT NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  pond_id BIGINT NULL REFERENCES ponds(id) ON DELETE SET NULL,
  sensor_id VARCHAR(50) NOT NULL,
  value NUMERIC(10, 2) NOT NULL,
  unit VARCHAR(20) DEFAULT '',
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sensor_farmer_recorded
  ON sensor_readings (farmer_id, sensor_id, recorded_at);

CREATE TABLE IF NOT EXISTS market_price_audit (
  id BIGSERIAL PRIMARY KEY,
  region VARCHAR(100) NOT NULL,
  payload_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
