-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

-- Projects: Public read, service role write
CREATE POLICY "Public can view projects"
  ON projects FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage projects"
  ON projects FOR ALL
  USING (auth.role() = 'service_role');

-- Campaigns: Public read, service role write
CREATE POLICY "Public can view campaigns"
  ON campaigns FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage campaigns"
  ON campaigns FOR ALL
  USING (auth.role() = 'service_role');

-- Ratings: Anon can insert with defaults, public can read visible only, service role full access
CREATE POLICY "Anon can insert ratings"
  ON ratings FOR INSERT
  WITH CHECK (auth.role() = 'anon' OR auth.role() = 'service_role');

CREATE POLICY "Public can view visible ratings"
  ON ratings FOR SELECT
  USING (visible = true OR auth.role() = 'service_role');

CREATE POLICY "Service role can update ratings"
  ON ratings FOR UPDATE
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role can delete ratings"
  ON ratings FOR DELETE
  USING (auth.role() = 'service_role');
