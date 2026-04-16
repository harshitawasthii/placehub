CREATE TABLE IF NOT EXISTS alumni (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(100) NOT NULL,
  branch VARCHAR(10),
  graduation_year INTEGER,
  company_name VARCHAR(100),
  role VARCHAR(100),
  city VARCHAR(100),
  country VARCHAR(100) DEFAULT 'India',
  package DECIMAL(10,2),
  linkedin_url TEXT,
  submitted_by UUID REFERENCES users(id)
);
