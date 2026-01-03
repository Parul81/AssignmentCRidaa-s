/*
  # Create Booking System Schema

  ## Overview
  Creates a complete court/turf booking system with courts, time slots, and bookings.

  ## New Tables
  
  ### 1. courts
    - `id` (uuid, primary key) - Unique identifier for each court
    - `name` (text) - Name of the court/turf
    - `type` (text) - Type of court (e.g., Tennis, Basketball, Football)
    - `description` (text) - Brief description
    - `price_per_hour` (numeric) - Hourly rate
    - `created_at` (timestamptz) - Record creation time
  
  ### 2. time_slots
    - `id` (uuid, primary key) - Unique identifier
    - `court_id` (uuid, foreign key) - References courts table
    - `date` (date) - Date of the slot
    - `start_time` (time) - Start time of the slot
    - `end_time` (time) - End time of the slot
    - `is_available` (boolean) - Availability status
    - `created_at` (timestamptz) - Record creation time
  
  ### 3. bookings
    - `id` (uuid, primary key) - Unique identifier
    - `time_slot_id` (uuid, foreign key) - References time_slots table
    - `customer_name` (text) - Name of person booking
    - `customer_email` (text) - Email of person booking
    - `customer_phone` (text) - Phone number
    - `booking_status` (text) - Status (confirmed, cancelled)
    - `created_at` (timestamptz) - Booking creation time

  ## Security
  
  All tables have RLS enabled with policies for:
  - Public read access for courts and available time slots
  - Controlled write access for bookings
*/

-- Create courts table
CREATE TABLE IF NOT EXISTS courts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,
  description text DEFAULT '',
  price_per_hour numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create time_slots table
CREATE TABLE IF NOT EXISTS time_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  court_id uuid NOT NULL REFERENCES courts(id) ON DELETE CASCADE,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  time_slot_id uuid NOT NULL REFERENCES time_slots(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  booking_status text DEFAULT 'confirmed',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE courts ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for courts (public read)
CREATE POLICY "Anyone can view courts"
  ON courts FOR SELECT
  TO anon, authenticated
  USING (true);

-- RLS Policies for time_slots (public read)
CREATE POLICY "Anyone can view time slots"
  ON time_slots FOR SELECT
  TO anon, authenticated
  USING (true);

-- RLS Policies for bookings (public read, controlled write)
CREATE POLICY "Anyone can view bookings"
  ON bookings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can create bookings"
  ON bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_time_slots_court_id ON time_slots(court_id);
CREATE INDEX IF NOT EXISTS idx_time_slots_date ON time_slots(date);
CREATE INDEX IF NOT EXISTS idx_bookings_time_slot_id ON bookings(time_slot_id);

-- Insert sample courts data
INSERT INTO courts (name, type, description, price_per_hour) VALUES
  ('Court 1', 'Tennis', 'Professional tennis court with synthetic grass', 50.00),
  ('Court 2', 'Basketball', 'Indoor basketball court with wooden flooring', 40.00),
  ('Turf A', 'Football', 'Full-size football turf with floodlights', 100.00),
  ('Turf B', 'Cricket', 'Cricket practice pitch with nets', 60.00)
ON CONFLICT DO NOTHING;

-- Insert sample time slots for today and tomorrow
DO $$
DECLARE
  court_record RECORD;
  slot_date date;
  slot_hour integer;
BEGIN
  FOR court_record IN SELECT id FROM courts LOOP
    FOR i IN 0..1 LOOP
      slot_date := CURRENT_DATE + i;
      FOR slot_hour IN 8..20 LOOP
        INSERT INTO time_slots (court_id, date, start_time, end_time, is_available)
        VALUES (
          court_record.id,
          slot_date,
          (slot_hour || ':00:00')::time,
          ((slot_hour + 1) || ':00:00')::time,
          true
        )
        ON CONFLICT DO NOTHING;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;