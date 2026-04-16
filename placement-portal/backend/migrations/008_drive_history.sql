-- Historical data for drive timeline predictor
CREATE TABLE IF NOT EXISTS drive_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(100) NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  role VARCHAR(100),
  package DECIMAL(10,2),
  students_selected INTEGER
);
