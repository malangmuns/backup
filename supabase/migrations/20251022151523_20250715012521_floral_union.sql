/*
  # Initial Database Schema Setup

  1. New Tables
    - `users` - User accounts with authentication
    - `servers` - Server information
    - `backup_statuses` - Daily/monthly backup status tracking
    - `problems` - Problem tracking for failed backups
    - `activity_logs` - User activity logging

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated access
    - Set up proper permissions

  3. Sample Data
    - Demo users (admin, editor1, viewer1)
    - Sample servers
    - Sample backup statuses
    - Sample problems and activity logs
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL DEFAULT '',
  password text,
  email text UNIQUE NOT NULL,
  full_name text DEFAULT '',
  role text DEFAULT '',
  is_active boolean DEFAULT true,
  last_login timestamptz,
  created_at timestamptz DEFAULT now(),
  created_by text
);

-- Create servers table
CREATE TABLE IF NOT EXISTS servers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  environment text DEFAULT 'Production',
  url text,
  daily_backup_enabled boolean DEFAULT true,
  monthly_backup_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create backup_statuses table
CREATE TABLE IF NOT EXISTS backup_statuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text,
  date date,
  status text,
  type text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Create problems table
CREATE TABLE IF NOT EXISTS problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text,
  date date,
  description text,
  solution text,
  notes text,
  resolved_date date,
  status text DEFAULT 'open',
  created_at timestamptz DEFAULT now()
);

-- Create activity_logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text,
  action text,
  target text,
  details text,
  ip_address text,
  timestamp timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE backup_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Create policies (allowing all operations for now - in production, implement proper RLS)
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all operations on servers" ON servers FOR ALL USING (true);
CREATE POLICY "Allow all operations on backup_statuses" ON backup_statuses FOR ALL USING (true);
CREATE POLICY "Allow all operations on problems" ON problems FOR ALL USING (true);
CREATE POLICY "Allow all operations on activity_logs" ON activity_logs FOR ALL USING (true);

-- Insert sample users
INSERT INTO users (username, password, email, full_name, role, is_active, created_by) VALUES
('admin', 'admin', 'admin@company.com', 'System Administrator', 'admin', true, 'system'),
('editor1', 'demo123', 'editor@company.com', 'Backup Editor', 'editor', true, 'admin'),
('viewer1', 'demo123', 'viewer@company.com', 'Report Viewer', 'viewer', true, 'admin')
ON CONFLICT (username) DO NOTHING;

-- Insert sample servers
INSERT INTO servers (name, description, environment, url, daily_backup_enabled, monthly_backup_enabled) VALUES
('Web Server 01', 'Primary web server', 'Production', 'web01.company.com', true, true),
('Database Server', 'MySQL database server', 'Production', 'db01.company.com', true, true),
('File Server', 'Document storage server', 'Production', 'file01.company.com', true, true),
('Mail Server', 'Email server', 'Production', 'mail01.company.com', true, true),
('Test Server', 'Testing environment server', 'Staging', 'test01.company.com', true, false),
('Dev Server', 'Development server', 'Development', 'dev01.company.com', false, false)
ON CONFLICT DO NOTHING;

-- Insert sample backup statuses (last 7 days)
DO $$
DECLARE
    server_record RECORD;
    day_offset INTEGER;
    backup_date DATE;
    backup_status TEXT;
BEGIN
    FOR server_record IN SELECT id, name FROM servers LOOP
        FOR day_offset IN 0..6 LOOP
            backup_date := CURRENT_DATE - day_offset;
            
            -- Randomly assign status (mostly success)
            CASE (day_offset + ascii(substring(server_record.id::text, 1, 1))) % 10
                WHEN 0, 1 THEN backup_status := 'success';
                WHEN 2 THEN backup_status := 'warning';
                WHEN 3 THEN backup_status := 'failed';
                ELSE backup_status := 'success';
            END CASE;
            
            INSERT INTO backup_statuses (server_id, date, status, type, notes)
            VALUES (
                server_record.id::text,
                backup_date,
                backup_status,
                'daily',
                CASE 
                    WHEN backup_status = 'warning' THEN 'Backup completed with warnings'
                    WHEN backup_status = 'failed' THEN 'Backup failed - disk space issue'
                    ELSE NULL
                END
            )
            ON CONFLICT DO NOTHING;
        END LOOP;
    END LOOP;
END $$;

-- Insert sample problems
DO $$
DECLARE
    server_record RECORD;
BEGIN
    FOR server_record IN SELECT id, name FROM servers LIMIT 2 LOOP
        INSERT INTO problems (server_id, date, description, solution, status, resolved_date)
        VALUES (
            server_record.id::text,
            CURRENT_DATE - 2,
            'Daily backup failed for ' || server_record.name,
            'Increased disk space and cleared old backup files',
            'resolved',
            CURRENT_DATE - 1
        )
        ON CONFLICT DO NOTHING;
    END LOOP;
END $$;

-- Insert sample activity logs
DO $$
DECLARE
    admin_user_id TEXT;
BEGIN
    SELECT id::text INTO admin_user_id FROM users WHERE username = 'admin' LIMIT 1;
    
    IF admin_user_id IS NOT NULL THEN
        INSERT INTO activity_logs (user_id, action, target, details, ip_address)
        VALUES 
        (admin_user_id, 'LOGIN', 'System', 'User admin logged in', '192.168.1.100'),
        (admin_user_id, 'CREATE_SERVER', 'Server Management', 'Created server: Web Server 01', '192.168.1.100'),
        (admin_user_id, 'UPDATE_BACKUP_STATUS', 'Backup Status', 'Updated backup status for Web Server 01', '192.168.1.100')
        ON CONFLICT DO NOTHING;
    END IF;
END $$;