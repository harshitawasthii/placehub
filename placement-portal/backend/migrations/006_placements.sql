CREATE TABLE IF NOT EXISTS placements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  job_id UUID REFERENCES job_postings(id),
  company_id UUID REFERENCES companies(id),
  final_package DECIMAL(10,2),
  offer_date DATE,
  joining_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
