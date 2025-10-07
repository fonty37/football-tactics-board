// Fantasy Premier League API types

export interface FPLPlayer {
  id: number;
  web_name: string;
  first_name: string;
  second_name: string;
  team: number;
  element_type: number; // 1=GK, 2=DEF, 3=MID, 4=FWD
  now_cost: number;
  points_per_game: string;
  total_points: number;
  selected_by_percent: string;
}

export interface FPLTeam {
  id: number;
  name: string;
  short_name: string;
  code: number;
}

export interface FPLPosition {
  id: number;
  singular_name: string;
  plural_name: string;
  singular_name_short: string;
  plural_name_short: string;
}

export interface FPLData {
  players: FPLPlayer[];
  teams: FPLTeam[];
  positions: FPLPosition[];
}

export interface FPLCachedData {
  data: FPLData;
  timestamp: number;
}

export interface FPLBootstrapResponse {
  elements: any[];
  teams: any[];
  element_types: any[];
}
