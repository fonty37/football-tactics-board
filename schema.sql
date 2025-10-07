-- Cloudflare D1 Database Schema for FPL Data
-- Fantasy Premier League player and team data storage
-- Created: 2025-10-07

-- Teams table: Premier League teams
CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  code INTEGER NOT NULL
);

-- Players table: FPL player data
CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY,
  web_name TEXT NOT NULL,
  first_name TEXT NOT NULL,
  second_name TEXT NOT NULL,
  team_id INTEGER NOT NULL,
  element_type INTEGER NOT NULL, -- 1=GK, 2=DEF, 3=MID, 4=FWD
  now_cost INTEGER NOT NULL,
  form TEXT,
  points_per_game TEXT NOT NULL,
  total_points INTEGER NOT NULL DEFAULT 0,
  selected_by_percent TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_players_team ON players(team_id);
CREATE INDEX IF NOT EXISTS idx_players_position ON players(element_type);
CREATE INDEX IF NOT EXISTS idx_players_name ON players(web_name);

-- Metadata table: Track sync status and statistics
CREATE TABLE IF NOT EXISTS metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Insert initial metadata
INSERT OR REPLACE INTO metadata (key, value, updated_at)
VALUES ('last_sync', 'never', datetime('now'));

INSERT OR REPLACE INTO metadata (key, value, updated_at)
VALUES ('player_count', '0', datetime('now'));

INSERT OR REPLACE INTO metadata (key, value, updated_at)
VALUES ('team_count', '0', datetime('now'));
