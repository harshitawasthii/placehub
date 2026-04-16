CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  job_id UUID REFERENCES job_postings(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'applied' CHECK (status IN ('applied','shortlisted','interview_scheduled','selected','rejected','offer_accepted','offer_declined')),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  interview_date TIMESTAMPTZ,
  feedback_student TEXT,
  feedback_company TEXT,
  UNIQUE(student_id, job_id)
);
