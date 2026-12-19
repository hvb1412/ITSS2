ALTER TABLE clubs
  ADD COLUMN IF NOT EXISTS activity_format TEXT,
  ADD COLUMN IF NOT EXISTS joining_fee INTEGER CHECK (joining_fee >= 0),
  ADD COLUMN IF NOT EXISTS extra_costs TEXT,
  ADD COLUMN IF NOT EXISTS skills_learned JSONB CHECK (jsonb_typeof(skills_learned) = 'array'),
  ADD COLUMN IF NOT EXISTS culture TEXT,
  ADD COLUMN IF NOT EXISTS beginner_requirements TEXT;
