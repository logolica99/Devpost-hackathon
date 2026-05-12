-- LuminaAI Supabase Schema

CREATE TABLE users_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE skin_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users_profile(id),
  raw_result jsonb,
  concerns text[],
  skin_tone text,
  undertone text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE outfit_saves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users_profile(id),
  event_context jsonb,
  outfit_image_url text,
  product_matches jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE content_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users_profile(id),
  looks jsonb,
  captions jsonb,
  export_url text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE request_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users_profile(id),
  module text,
  payload jsonb,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE llm_health (
  tier text PRIMARY KEY,
  failure_count int DEFAULT 0,
  last_failure timestamptz,
  state text DEFAULT 'closed'
);

INSERT INTO llm_health VALUES ('claude', 0, NULL, 'closed');
INSERT INTO llm_health VALUES ('gpt4mini', 0, NULL, 'closed');
INSERT INTO llm_health VALUES ('ollama', 0, NULL, 'closed');

-- RLS Policies
ALTER TABLE users_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE skin_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfit_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_queue ENABLE ROW LEVEL SECURITY;

-- users_profile: users can only read/update their own row
CREATE POLICY "users_profile_self" ON users_profile
  FOR ALL USING (auth.uid()::text = clerk_id);

-- skin_analyses: users can only access their own analyses
CREATE POLICY "skin_analyses_self" ON skin_analyses
  FOR ALL USING (
    user_id IN (SELECT id FROM users_profile WHERE clerk_id = auth.uid()::text)
  );

-- outfit_saves: users can only access their own saves
CREATE POLICY "outfit_saves_self" ON outfit_saves
  FOR ALL USING (
    user_id IN (SELECT id FROM users_profile WHERE clerk_id = auth.uid()::text)
  );

-- content_jobs: users can only access their own jobs
CREATE POLICY "content_jobs_self" ON content_jobs
  FOR ALL USING (
    user_id IN (SELECT id FROM users_profile WHERE clerk_id = auth.uid()::text)
  );

-- request_queue: users can only access their own queue entries
CREATE POLICY "request_queue_self" ON request_queue
  FOR ALL USING (
    user_id IN (SELECT id FROM users_profile WHERE clerk_id = auth.uid()::text)
  );
