// Core data types for the Football Tactics Board application

export interface Position {
  x: number; // Normalized 0-1 coordinate
  y: number; // Normalized 0-1 coordinate
}

export interface Player {
  id: string;
  number: number;
  label: string;
  role?: string;
  x: number; // Normalized 0-1 coordinate
  y: number; // Normalized 0-1 coordinate
  isSub: boolean;
  fplPlayerId?: number;  // FPL player ID if assigned
  fplPlayerName?: string; // FPL player display name
}

export interface TeamColors {
  fill: string;
  stroke: string;
  text: string;
}

export interface Team {
  id: string;
  name: string;
  colors: TeamColors;
  formationCode: string;
  players: Player[];
  attackingDirection: 'left-to-right' | 'right-to-left';
}

export interface DrawingStyle {
  width: number;
  colour: string;
  dashed: boolean;
  arrowHead: boolean;
  opacity: number;
}

export interface Drawing {
  id: string;
  type: 'freehand' | 'pass' | 'run' | 'shape';
  points: Position[];
  style: DrawingStyle;
}

export interface PitchConfig {
  mode: 'full' | 'half';
  orientation: 'left' | 'right';
  zoom: number;
  pan: Position;
}

export interface Board {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  pitch: PitchConfig;
  teams: [Team, Team];
  ball: Position;
  drawings: Drawing[];
}

// Formation template type
export interface FormationTemplate {
  code: string;
  name: string;
  positions: {
    role: string;
    x: number; // Normalized 0-1
    y: number; // Normalized 0-1
  }[];
}

// Drawing tool types
export type DrawingToolType = 'select' | 'freehand' | 'pass' | 'run';

// Keyboard shortcut map
export type KeyboardShortcut = 'v' | 'p' | 'r' | 'd' | 'z' | 'y';

// Export formats
export type ExportFormat = 'json' | 'png';

// Pitch dimensions (in pixels at 100% zoom)
export const PITCH_DIMENSIONS = {
  WIDTH: 1050,  // 105m scaled
  HEIGHT: 680,  // 68m scaled
  RATIO: 105 / 68
} as const;

// Drawing tool sizes
export const DRAW_SIZES = {
  S: 2,
  M: 4,
  L: 6
} as const;

// Default colors for drawing
export const DEFAULT_COLORS = [
  '#FF0000', // Red
  '#0000FF', // Blue
  '#00FF00', // Green
  '#FFFF00', // Yellow
  '#FFA500', // Orange
  '#800080', // Purple
  '#FFFFFF', // White
  '#000000'  // Black
] as const;

// Maximum history for undo/redo
export const MAX_HISTORY = 20;

// Autosave interval in milliseconds
export const AUTOSAVE_INTERVAL = 2000;
