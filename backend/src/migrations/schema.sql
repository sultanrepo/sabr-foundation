-- Create members table
CREATE TABLE IF NOT EXISTS members (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  email VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create donations table
CREATE TABLE IF NOT EXISTS donations (
  id SERIAL PRIMARY KEY,
  member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL,
  amount NUMERIC(10,2) DEFAULT 0,
  status VARCHAR(10) DEFAULT 'pending' CHECK (status IN ('paid', 'pending', 'partial')),
  paid_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(member_id, month, year)
);

-- Create welfare_activities table
CREATE TABLE IF NOT EXISTS welfare_activities (
  id SERIAL PRIMARY KEY,
  description TEXT NOT NULL,
  activity_date DATE NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'DONE' CHECK (status IN ('DONE', 'PENDING', 'CANCELLED')),
  beneficiary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create financial_summary table
CREATE TABLE IF NOT EXISTS financial_summary (
  id SERIAL PRIMARY KEY,
  year INTEGER NOT NULL,
  total_collection NUMERIC(10,2) DEFAULT 0,
  donated_amount NUMERIC(10,2) DEFAULT 0,
  bank_charges NUMERIC(10,2) DEFAULT 0,
  remaining_amount NUMERIC(10,2) GENERATED ALWAYS AS (total_collection - donated_amount - bank_charges) STORED,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(year)
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_donations_member_id ON donations(member_id);
CREATE INDEX IF NOT EXISTS idx_donations_year_month ON donations(year, month);
CREATE INDEX IF NOT EXISTS idx_donations_status ON donations(status);
CREATE INDEX IF NOT EXISTS idx_welfare_date ON welfare_activities(activity_date);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers
DROP TRIGGER IF EXISTS update_members_updated_at ON members;
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_donations_updated_at ON donations;
CREATE TRIGGER update_donations_updated_at BEFORE UPDATE ON donations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_welfare_updated_at ON welfare_activities;
CREATE TRIGGER update_welfare_updated_at BEFORE UPDATE ON welfare_activities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
