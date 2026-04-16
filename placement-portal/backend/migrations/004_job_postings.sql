CREATE TABLE IF NOT EXISTS job_postings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  location VARCHAR(100),
  job_type VARCHAR(20) CHECK (job_type IN ('full_time','internship','ppo')),
  package_min DECIMAL(10,2),
  package_max DECIMAL(10,2),
  required_skills TEXT[] DEFAULT '{}',
  min_cgpa DECIMAL(4,2) DEFAULT 6.0,
  max_backlogs INTEGER DEFAULT 0,
  allowed_branches TEXT[] DEFAULT '{}',
  allowed_years INTEGER[] DEFAULT '{}',
  deadline TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming','live','closed','completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
