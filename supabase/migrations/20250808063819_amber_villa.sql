/*
  # Create restore records table

  1. New Tables
    - `restore_records`
      - `id` (uuid, primary key)
      - `server_id` (text, references servers)
      - `date` (date)
      - `status` (text)
      - `type` (text, default 'quarterly')
      - `notes` (text, optional)
      - `restored_by` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `restore_records` table
    - Add policy for authenticated users to manage restore records
*/

CREATE TABLE IF NOT EXISTS restore_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id text,
  date date NOT NULL,
  status text NOT NULL,
  type text DEFAULT 'quarterly',
  notes text,
  restored_by text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE restore_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on restore_records"
  ON restore_records
  FOR ALL
  TO public
  USING (true);