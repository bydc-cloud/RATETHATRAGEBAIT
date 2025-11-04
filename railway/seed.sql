-- Insert sample project
INSERT INTO projects (slug, title, target_url)
VALUES
  ('demo-project', 'Demo Project', 'https://example.com'),
  ('test-content', 'Test Content', 'https://example.org')
ON CONFLICT (slug) DO NOTHING;

-- Insert sample campaigns
INSERT INTO campaigns (project_id, name)
SELECT id, 'email' FROM projects WHERE slug = 'demo-project'
ON CONFLICT DO NOTHING;

INSERT INTO campaigns (project_id, name)
SELECT id, 'social' FROM projects WHERE slug = 'demo-project'
ON CONFLICT DO NOTHING;

-- Insert sample ratings
INSERT INTO ratings (project_id, stars, tags, note, ip_hash, ua_hash, country, visible)
SELECT
  p.id,
  4,
  ARRAY['clickbait'],
  'Pretty good content overall',
  'sample-hash-1',
  'sample-ua-1',
  'US',
  true
FROM projects p WHERE p.slug = 'demo-project'
ON CONFLICT DO NOTHING;
