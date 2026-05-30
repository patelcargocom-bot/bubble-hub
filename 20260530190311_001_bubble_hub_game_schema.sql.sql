/*
  # Bubble Hub Game Schema

  1. New Tables
    - `game_progress`
      - `id` (uuid, primary key)
      - `player_id` (uuid, unique, references auth.users)
      - `current_level` (integer, default 1)
      - `total_coins` (integer, default 0)
      - `total_score` (integer, default 0)
      - `levels_completed` (jsonb, stores level data with stars and scores)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `achievements`
      - `id` (uuid, primary key)
      - `player_id` (uuid, references auth.users)
      - `achievement_id` (text)
      - `completed` (boolean, default false)
      - `completed_at` (timestamp)
    
    - `daily_rewards`
      - `id` (uuid, primary key)
      - `player_id` (uuid, references auth.users)
      - `last_claim_date` (date)
      - `streak_count` (integer, default 0)
      - `total_claimed` (integer, default 0)
    
    - `power_ups`
      - `id` (uuid, primary key)
      - `player_id` (uuid, references auth.users)
      - `bomb_bubble` (integer, default 0)
      - `rainbow_bubble` (integer, default 0)
      - `fire_bubble` (integer, default 0)
      - `line_clear` (integer, default 0)
  
  2. Security
    - Enable RLS on all tables
    - Players can only access their own data
*/

-- Create game_progress table
CREATE TABLE IF NOT EXISTS game_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  current_level integer DEFAULT 1,
  total_coins integer DEFAULT 500,
  total_score integer DEFAULT 0,
  levels_completed jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id text NOT NULL,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  UNIQUE(player_id, achievement_id)
);

-- Create daily_rewards table
CREATE TABLE IF NOT EXISTS daily_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  last_claim_date date,
  streak_count integer DEFAULT 0,
  total_claimed integer DEFAULT 0
);

-- Create power_ups table
CREATE TABLE IF NOT EXISTS power_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  bomb_bubble integer DEFAULT 1,
  rainbow_bubble integer DEFAULT 1,
  fire_bubble integer DEFAULT 1,
  line_clear integer DEFAULT 1
);

-- Enable RLS
ALTER TABLE game_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE power_ups ENABLE ROW LEVEL SECURITY;

-- Policies for game_progress
CREATE POLICY "Players can read own progress"
  ON game_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = player_id);

CREATE POLICY "Players can insert own progress"
  ON game_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "Players can update own progress"
  ON game_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

-- Policies for achievements
CREATE POLICY "Players can read own achievements"
  ON achievements FOR SELECT
  TO authenticated
  USING (auth.uid() = player_id);

CREATE POLICY "Players can insert own achievements"
  ON achievements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "Players can update own achievements"
  ON achievements FOR UPDATE
  TO authenticated
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

-- Policies for daily_rewards
CREATE POLICY "Players can read own daily rewards"
  ON daily_rewards FOR SELECT
  TO authenticated
  USING (auth.uid() = player_id);

CREATE POLICY "Players can insert own daily rewards"
  ON daily_rewards FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "Players can update own daily rewards"
  ON daily_rewards FOR UPDATE
  TO authenticated
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

-- Policies for power_ups
CREATE POLICY "Players can read own power ups"
  ON power_ups FOR SELECT
  TO authenticated
  USING (auth.uid() = player_id);

CREATE POLICY "Players can insert own power ups"
  ON power_ups FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "Players can update own power ups"
  ON power_ups FOR UPDATE
  TO authenticated
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_game_progress_player ON game_progress(player_id);
CREATE INDEX IF NOT EXISTS idx_achievements_player ON achievements(player_id);
CREATE INDEX IF NOT EXISTS idx_daily_rewards_player ON daily_rewards(player_id);
CREATE INDEX IF NOT EXISTS idx_power_ups_player ON power_ups(player_id);

-- Function to automatically create player data on user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO game_progress (player_id) VALUES (NEW.id);
  INSERT INTO daily_rewards (player_id) VALUES (NEW.id);
  INSERT INTO power_ups (player_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;

-- Trigger the function when a user is created
DROP TRIGGER IF EXISTS on_user_created ON auth.users;
CREATE TRIGGER on_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
