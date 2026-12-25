CREATE TABLE IF NOT EXISTS experiment_responses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  participant_id UUID NOT NULL UNIQUE,
  q1_choice TEXT NOT NULL CHECK (q1_choice IN ('accuse', 'protect')),
  q1_rt_ms INTEGER NOT NULL CHECK (q1_rt_ms BETWEEN 0 AND 600000),
  q2_choice TEXT NOT NULL CHECK (q2_choice IN ('accuse', 'protect')),
  q2_rt_ms INTEGER NOT NULL CHECK (q2_rt_ms BETWEEN 0 AND 600000),
  group_type TEXT NOT NULL CHECK (group_type IN ('changed', 'maintained')),
  reason_choice TEXT NOT NULL,
  reason_type TEXT NOT NULL CHECK (reason_type IN ('external', 'internal')),
  reason_rt_ms INTEGER NOT NULL CHECK (reason_rt_ms BETWEEN 0 AND 600000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (q1_choice = q2_choice AND group_type = 'maintained') OR
    (q1_choice <> q2_choice AND group_type = 'changed')
  )
);

CREATE INDEX IF NOT EXISTS idx_experiment_group
  ON experiment_responses (group_type);

CREATE INDEX IF NOT EXISTS idx_experiment_reason
  ON experiment_responses (reason_type);
