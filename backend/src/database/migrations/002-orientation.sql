SELECT pg_advisory_xact_lock(31012026);

ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS quiz_version INTEGER NOT NULL DEFAULT 1 CHECK (quiz_version > 0),
  ADD COLUMN IF NOT EXISTS group_code VARCHAR(20) CHECK (group_code IN ('INTEREST','GOAL','PERSONALITY','CONDITION','EXPERIENCE')),
  ADD COLUMN IF NOT EXISTS question_type VARCHAR(20) NOT NULL DEFAULT 'SINGLE_CHOICE'
    CHECK (question_type IN ('SINGLE_CHOICE','MULTIPLE_CHOICE','LIKERT_SCALE')),
  ADD COLUMN IF NOT EXISTS max_selections INTEGER CHECK (max_selections > 0);

ALTER TABLE options
  ADD COLUMN IF NOT EXISTS matching_tags JSONB NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(matching_tags) = 'array'),
  ADD COLUMN IF NOT EXISTS is_exclusive BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS questions_quiz_version_criterion_key ON questions (quiz_version, criterion);
CREATE UNIQUE INDEX IF NOT EXISTS questions_quiz_version_display_order_key ON questions (quiz_version, display_order);

ALTER TABLE questions
  DROP CONSTRAINT IF EXISTS questions_criterion_key,
  DROP CONSTRAINT IF EXISTS questions_display_order_key;
