// Animation interpolation engine
// Calculates smooth transitions between keyframes using various easing functions

import type { Position } from '../types';
import type {
  Keyframe,
  InterpolatedFrame,
  EasingFunction,
} from '../types/animation';

/**
 * Easing function implementations
 * All functions take a normalized time value (0-1) and return an eased value (0-1)
 */
const easingFunctions: Record<EasingFunction, (t: number) => number> = {
  linear: (t: number) => t,

  easeIn: (t: number) => t * t,

  easeOut: (t: number) => t * (2 - t),

  easeInOut: (t: number) => {
    if (t < 0.5) {
      return 2 * t * t;
    }
    return -1 + (4 - 2 * t) * t;
  },
};

/**
 * Apply easing function to a normalized time value
 */
export function applyEasing(t: number, easing: EasingFunction): number {
  const clampedT = Math.max(0, Math.min(1, t));
  return easingFunctions[easing](clampedT);
}

/**
 * Linear interpolation between two numbers
 */
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Linear interpolation between two positions
 */
export function lerpPosition(start: Position, end: Position, t: number): Position {
  return {
    x: lerp(start.x, end.x, t),
    y: lerp(start.y, end.y, t),
  };
}

/**
 * Find the two keyframes that bracket a given timestamp
 * Returns null if timestamp is before first keyframe or after last keyframe
 */
export function findBracketingKeyframes(
  keyframes: Keyframe[],
  timestamp: number
): { prev: Keyframe; next: Keyframe } | null {
  if (keyframes.length < 2) {
    return null;
  }

  // Sort keyframes by timestamp (should already be sorted, but ensure)
  const sorted = [...keyframes].sort((a, b) => a.timestamp - b.timestamp);

  // Find the keyframes that bracket the timestamp
  for (let i = 0; i < sorted.length - 1; i++) {
    if (timestamp >= sorted[i].timestamp && timestamp <= sorted[i + 1].timestamp) {
      return {
        prev: sorted[i],
        next: sorted[i + 1],
      };
    }
  }

  return null;
}

/**
 * Get the exact keyframe at a specific timestamp
 * Returns null if no keyframe exists at that exact timestamp
 */
export function getKeyframeAtTimestamp(
  keyframes: Keyframe[],
  timestamp: number,
  tolerance: number = 50 // ms tolerance for "exact" match
): Keyframe | null {
  return keyframes.find((kf) => Math.abs(kf.timestamp - timestamp) <= tolerance) || null;
}

/**
 * Interpolate player positions between two keyframes
 * Handles players that may not exist in both keyframes
 */
function interpolatePlayerPositions(
  prevKeyframe: Keyframe,
  nextKeyframe: Keyframe,
  t: number,
  easing: EasingFunction
): Record<string, Position> {
  const easedT = applyEasing(t, easing);
  const interpolated: Record<string, Position> = {};

  // Get all unique player IDs from both keyframes
  const playerIds = new Set([
    ...Object.keys(prevKeyframe.playerPositions),
    ...Object.keys(nextKeyframe.playerPositions),
  ]);

  playerIds.forEach((playerId) => {
    const prevPos = prevKeyframe.playerPositions[playerId];
    const nextPos = nextKeyframe.playerPositions[playerId];

    if (prevPos && nextPos) {
      // Player exists in both keyframes - interpolate
      interpolated[playerId] = lerpPosition(prevPos, nextPos, easedT);
    } else if (prevPos) {
      // Player only in previous keyframe - keep at that position
      interpolated[playerId] = prevPos;
    } else if (nextPos) {
      // Player only in next keyframe - keep at that position
      interpolated[playerId] = nextPos;
    }
  });

  return interpolated;
}

/**
 * Calculate an interpolated frame at a specific timestamp
 * This is the main function that generates animation frames between keyframes
 */
export function interpolateFrame(
  keyframes: Keyframe[],
  timestamp: number,
  duration: number
): InterpolatedFrame | null {
  if (keyframes.length === 0) {
    return null;
  }

  // Clamp timestamp to valid range
  const clampedTime = Math.max(0, Math.min(timestamp, duration));
  const progress = duration > 0 ? clampedTime / duration : 0;

  // If only one keyframe, return its positions
  if (keyframes.length === 1) {
    return {
      timestamp: clampedTime,
      playerPositions: keyframes[0].playerPositions,
      ballPosition: keyframes[0].ballPosition,
      progress,
    };
  }

  // Check if we're exactly at a keyframe
  const exactKeyframe = getKeyframeAtTimestamp(keyframes, clampedTime);
  if (exactKeyframe) {
    return {
      timestamp: clampedTime,
      playerPositions: exactKeyframe.playerPositions,
      ballPosition: exactKeyframe.ballPosition,
      progress,
    };
  }

  // Find bracketing keyframes
  const brackets = findBracketingKeyframes(keyframes, clampedTime);

  if (!brackets) {
    // Before first or after last keyframe - use closest keyframe
    const sorted = [...keyframes].sort((a, b) => a.timestamp - b.timestamp);
    const closestKeyframe =
      clampedTime < sorted[0].timestamp ? sorted[0] : sorted[sorted.length - 1];

    return {
      timestamp: clampedTime,
      playerPositions: closestKeyframe.playerPositions,
      ballPosition: closestKeyframe.ballPosition,
      progress,
    };
  }

  // Calculate normalized time between the two keyframes
  const timeDelta = brackets.next.timestamp - brackets.prev.timestamp;
  const t = timeDelta > 0 ? (clampedTime - brackets.prev.timestamp) / timeDelta : 0;

  // Use the easing function from the NEXT keyframe (easing INTO the next keyframe)
  const easing = brackets.next.easing;

  // Interpolate player positions
  const playerPositions = interpolatePlayerPositions(
    brackets.prev,
    brackets.next,
    t,
    easing
  );

  // Interpolate ball position
  const easedT = applyEasing(t, easing);
  const ballPosition = lerpPosition(
    brackets.prev.ballPosition,
    brackets.next.ballPosition,
    easedT
  );

  return {
    timestamp: clampedTime,
    playerPositions,
    ballPosition,
    progress,
  };
}

/**
 * Generate a sequence of interpolated frames for smooth animation playback
 * Useful for pre-calculating animation frames or creating video exports
 */
export function generateFrameSequence(
  keyframes: Keyframe[],
  duration: number,
  fps: number = 60
): InterpolatedFrame[] {
  if (keyframes.length === 0) {
    return [];
  }

  const frameDuration = 1000 / fps; // ms per frame
  const frameCount = Math.ceil(duration / frameDuration);
  const frames: InterpolatedFrame[] = [];

  for (let i = 0; i <= frameCount; i++) {
    const timestamp = Math.min(i * frameDuration, duration);
    const frame = interpolateFrame(keyframes, timestamp, duration);
    if (frame) {
      frames.push(frame);
    }
  }

  return frames;
}

/**
 * Calculate the distance a player travels between two positions
 * Uses normalized coordinates (0-1 range)
 */
export function calculateDistance(pos1: Position, pos2: Position): number {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate total distance traveled by a player across all keyframes
 * Useful for analytics and path optimization
 */
export function calculatePlayerPathDistance(
  keyframes: Keyframe[],
  playerId: string
): number {
  const positions = keyframes
    .filter((kf) => kf.playerPositions[playerId])
    .map((kf) => kf.playerPositions[playerId]);

  if (positions.length < 2) {
    return 0;
  }

  let totalDistance = 0;
  for (let i = 0; i < positions.length - 1; i++) {
    totalDistance += calculateDistance(positions[i], positions[i + 1]);
  }

  return totalDistance;
}

/**
 * Smooth a path by inserting interpolated points between keyframes
 * Useful for creating smoother visual paths on the pitch
 */
export function smoothPath(
  positions: Position[],
  pointsPerSegment: number = 10
): Position[] {
  if (positions.length < 2) {
    return positions;
  }

  const smoothed: Position[] = [positions[0]];

  for (let i = 0; i < positions.length - 1; i++) {
    const start = positions[i];
    const end = positions[i + 1];

    for (let j = 1; j <= pointsPerSegment; j++) {
      const t = j / pointsPerSegment;
      smoothed.push(lerpPosition(start, end, t));
    }
  }

  return smoothed;
}
