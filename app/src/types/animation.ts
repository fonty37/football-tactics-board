// Animation system type definitions for Football Tactics Board
// Provides foundation for timeline-based player movement animation

import type { Position } from './index';

/**
 * Easing function types for smooth animation transitions
 */
export type EasingFunction =
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut';

/**
 * Single keyframe representing a moment in time during animation
 * Contains player positions and ball position at a specific timestamp
 */
export interface Keyframe {
  id: string;
  timestamp: number; // milliseconds from animation start
  playerPositions: Record<string, Position>; // playerId -> position mapping
  ballPosition: Position;
  label?: string; // Optional label for the keyframe (e.g., "Pass", "Shot")
  easing: EasingFunction; // Easing to use when transitioning TO this keyframe
}

/**
 * Path data for a single player's movement across the animation
 * Tracks all positions the player occupies throughout keyframes
 */
export interface PlayerPath {
  playerId: string;
  keyframePositions: Array<{
    keyframeId: string;
    timestamp: number;
    position: Position;
  }>;
  color?: string; // Optional path visualization color
  visible: boolean; // Whether to show the path line on the pitch
}

/**
 * Complete animation timeline containing all keyframes and configuration
 */
export interface AnimationTimeline {
  id: string;
  name: string;
  duration: number; // Total duration in milliseconds
  keyframes: Keyframe[];
  loop: boolean; // Whether animation should loop
  playerPaths: PlayerPath[]; // Pre-calculated paths for all players
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Current playback state of the animation
 */
export interface PlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  currentTime: number; // Current position in milliseconds
  playbackSpeed: number; // Multiplier (1.0 = normal speed, 0.5 = half speed, 2.0 = double)
}

/**
 * Main animation state managing the entire animation system
 */
export interface AnimationState {
  timeline: AnimationTimeline | null;
  playback: PlaybackState;
  selectedKeyframeId: string | null; // Currently selected keyframe for editing
  isRecording: boolean; // Whether user is recording new keyframes
  showPaths: boolean; // Global toggle for showing all player paths
}

/**
 * Interpolated animation frame calculated between keyframes
 * This is what gets rendered at each animation tick
 */
export interface InterpolatedFrame {
  timestamp: number;
  playerPositions: Record<string, Position>;
  ballPosition: Position;
  progress: number; // 0-1 progress through animation
}

/**
 * Configuration for creating a new keyframe
 */
export interface CreateKeyframeOptions {
  timestamp: number;
  captureCurrentPositions: boolean; // Whether to use current board state
  label?: string;
  easing?: EasingFunction;
}

/**
 * Configuration for animation playback controls
 */
export interface PlaybackControls {
  play: () => void;
  pause: () => void;
  stop: () => void;
  seek: (timestamp: number) => void;
  setSpeed: (speed: number) => void;
  toggleLoop: () => void;
}

/**
 * Default animation configuration constants
 */
export const ANIMATION_DEFAULTS = {
  DURATION: 10000, // 10 seconds default
  PLAYBACK_SPEED: 1.0,
  EASING: 'linear' as EasingFunction,
  FPS: 60, // Target frames per second
  MIN_KEYFRAME_DISTANCE: 100, // Minimum ms between keyframes
} as const;

/**
 * Playback speed presets for quick selection
 */
export const PLAYBACK_SPEEDS = [0.25, 0.5, 1.0, 1.5, 2.0] as const;

/**
 * Timeline zoom levels for detailed editing
 */
export const TIMELINE_ZOOM_LEVELS = [0.5, 1.0, 2.0, 4.0] as const;
