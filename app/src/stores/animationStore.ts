// Animation state management using Zustand
// Central store for all animation timeline and playback state

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  AnimationState,
  AnimationTimeline,
  Keyframe,
  PlaybackState,
  PlayerPath,
  CreateKeyframeOptions,
} from '../types/animation';
import type { Position } from '../types';
import { ANIMATION_DEFAULTS } from '../types/animation';

/**
 * Animation store actions interface
 */
interface AnimationActions {
  // Timeline management
  createTimeline: (name: string, duration?: number) => void;
  deleteTimeline: () => void;
  updateTimelineName: (name: string) => void;
  setTimelineDuration: (duration: number) => void;
  toggleLoop: () => void;

  // Keyframe management
  addKeyframe: (options: CreateKeyframeOptions, playerPositions: Record<string, Position>, ballPosition: Position) => void;
  updateKeyframe: (keyframeId: string, updates: Partial<Keyframe>) => void;
  deleteKeyframe: (keyframeId: string) => void;
  selectKeyframe: (keyframeId: string | null) => void;
  moveKeyframe: (keyframeId: string, newTimestamp: number) => void;

  // Playback controls
  play: () => void;
  pause: () => void;
  stop: () => void;
  seek: (timestamp: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  setCurrentTime: (time: number) => void;

  // Recording controls
  startRecording: () => void;
  stopRecording: () => void;

  // Path visualization
  toggleShowPaths: () => void;
  togglePlayerPath: (playerId: string) => void;
  setPlayerPathColor: (playerId: string, color: string) => void;

  // Utility
  reset: () => void;
}

/**
 * Initial playback state
 */
const initialPlaybackState: PlaybackState = {
  isPlaying: false,
  isPaused: false,
  currentTime: 0,
  playbackSpeed: ANIMATION_DEFAULTS.PLAYBACK_SPEED,
};

/**
 * Initial animation state
 */
const initialState: AnimationState = {
  timeline: null,
  playback: initialPlaybackState,
  selectedKeyframeId: null,
  isRecording: false,
  showPaths: true,
};

/**
 * Animation store with state and actions
 */
export const useAnimationStore = create<AnimationState & AnimationActions>((set, get) => ({
  ...initialState,

  // Timeline management
  createTimeline: (name: string, duration = ANIMATION_DEFAULTS.DURATION) => {
    const now = new Date();
    const newTimeline: AnimationTimeline = {
      id: uuidv4(),
      name,
      duration,
      keyframes: [],
      loop: false,
      playerPaths: [],
      createdAt: now,
      updatedAt: now,
    };
    set({ timeline: newTimeline, playback: { ...initialPlaybackState } });
  },

  deleteTimeline: () => {
    set({ ...initialState });
  },

  updateTimelineName: (name: string) => {
    const { timeline } = get();
    if (!timeline) return;
    set({
      timeline: {
        ...timeline,
        name,
        updatedAt: new Date(),
      },
    });
  },

  setTimelineDuration: (duration: number) => {
    const { timeline } = get();
    if (!timeline) return;
    set({
      timeline: {
        ...timeline,
        duration,
        updatedAt: new Date(),
      },
    });
  },

  toggleLoop: () => {
    const { timeline } = get();
    if (!timeline) return;
    set({
      timeline: {
        ...timeline,
        loop: !timeline.loop,
        updatedAt: new Date(),
      },
    });
  },

  // Keyframe management
  addKeyframe: (
    options: CreateKeyframeOptions,
    playerPositions: Record<string, Position>,
    ballPosition: Position
  ) => {
    const { timeline } = get();
    if (!timeline) return;

    const newKeyframe: Keyframe = {
      id: uuidv4(),
      timestamp: options.timestamp,
      playerPositions,
      ballPosition,
      label: options.label,
      easing: options.easing || ANIMATION_DEFAULTS.EASING,
    };

    // Insert keyframe in chronological order
    const keyframes = [...timeline.keyframes, newKeyframe].sort(
      (a, b) => a.timestamp - b.timestamp
    );

    // Rebuild player paths
    const playerPaths = rebuildPlayerPaths(keyframes, timeline.playerPaths);

    set({
      timeline: {
        ...timeline,
        keyframes,
        playerPaths,
        updatedAt: new Date(),
      },
      selectedKeyframeId: newKeyframe.id,
    });
  },

  updateKeyframe: (keyframeId: string, updates: Partial<Keyframe>) => {
    const { timeline } = get();
    if (!timeline) return;

    const keyframes = timeline.keyframes.map((kf) =>
      kf.id === keyframeId ? { ...kf, ...updates } : kf
    );

    // Rebuild player paths if positions changed
    const playerPaths =
      updates.playerPositions || updates.ballPosition
        ? rebuildPlayerPaths(keyframes, timeline.playerPaths)
        : timeline.playerPaths;

    set({
      timeline: {
        ...timeline,
        keyframes,
        playerPaths,
        updatedAt: new Date(),
      },
    });
  },

  deleteKeyframe: (keyframeId: string) => {
    const { timeline, selectedKeyframeId } = get();
    if (!timeline) return;

    const keyframes = timeline.keyframes.filter((kf) => kf.id !== keyframeId);
    const playerPaths = rebuildPlayerPaths(keyframes, timeline.playerPaths);

    set({
      timeline: {
        ...timeline,
        keyframes,
        playerPaths,
        updatedAt: new Date(),
      },
      selectedKeyframeId: selectedKeyframeId === keyframeId ? null : selectedKeyframeId,
    });
  },

  selectKeyframe: (keyframeId: string | null) => {
    set({ selectedKeyframeId: keyframeId });
  },

  moveKeyframe: (keyframeId: string, newTimestamp: number) => {
    const { timeline } = get();
    if (!timeline) return;

    const keyframes = timeline.keyframes
      .map((kf) => (kf.id === keyframeId ? { ...kf, timestamp: newTimestamp } : kf))
      .sort((a, b) => a.timestamp - b.timestamp);

    set({
      timeline: {
        ...timeline,
        keyframes,
        updatedAt: new Date(),
      },
    });
  },

  // Playback controls
  play: () => {
    set({
      playback: {
        ...get().playback,
        isPlaying: true,
        isPaused: false,
      },
    });
  },

  pause: () => {
    set({
      playback: {
        ...get().playback,
        isPlaying: false,
        isPaused: true,
      },
    });
  },

  stop: () => {
    set({
      playback: {
        ...get().playback,
        isPlaying: false,
        isPaused: false,
        currentTime: 0,
      },
    });
  },

  seek: (timestamp: number) => {
    const { timeline } = get();
    if (!timeline) return;

    const clampedTime = Math.max(0, Math.min(timestamp, timeline.duration));
    set({
      playback: {
        ...get().playback,
        currentTime: clampedTime,
      },
    });
  },

  setPlaybackSpeed: (speed: number) => {
    set({
      playback: {
        ...get().playback,
        playbackSpeed: speed,
      },
    });
  },

  setCurrentTime: (time: number) => {
    set({
      playback: {
        ...get().playback,
        currentTime: time,
      },
    });
  },

  // Recording controls
  startRecording: () => {
    set({ isRecording: true });
  },

  stopRecording: () => {
    set({ isRecording: false });
  },

  // Path visualization
  toggleShowPaths: () => {
    set({ showPaths: !get().showPaths });
  },

  togglePlayerPath: (playerId: string) => {
    const { timeline } = get();
    if (!timeline) return;

    const playerPaths = timeline.playerPaths.map((path) =>
      path.playerId === playerId ? { ...path, visible: !path.visible } : path
    );

    set({
      timeline: {
        ...timeline,
        playerPaths,
        updatedAt: new Date(),
      },
    });
  },

  setPlayerPathColor: (playerId: string, color: string) => {
    const { timeline } = get();
    if (!timeline) return;

    const playerPaths = timeline.playerPaths.map((path) =>
      path.playerId === playerId ? { ...path, color } : path
    );

    set({
      timeline: {
        ...timeline,
        playerPaths,
        updatedAt: new Date(),
      },
    });
  },

  // Utility
  reset: () => {
    set(initialState);
  },
}));

/**
 * Helper function to rebuild player paths from keyframes
 * Extracts movement data for each player across all keyframes
 */
function rebuildPlayerPaths(keyframes: Keyframe[], existingPaths: PlayerPath[]): PlayerPath[] {
  if (keyframes.length === 0) return [];

  // Get all unique player IDs from all keyframes
  const playerIds = new Set<string>();
  keyframes.forEach((kf) => {
    Object.keys(kf.playerPositions).forEach((id) => playerIds.add(id));
  });

  // Build paths for each player
  return Array.from(playerIds).map((playerId) => {
    const existingPath = existingPaths.find((p) => p.playerId === playerId);

    return {
      playerId,
      keyframePositions: keyframes
        .filter((kf) => kf.playerPositions[playerId])
        .map((kf) => ({
          keyframeId: kf.id,
          timestamp: kf.timestamp,
          position: kf.playerPositions[playerId],
        })),
      color: existingPath?.color,
      visible: existingPath?.visible ?? true,
    };
  });
}

/**
 * Selector hooks for optimized component rendering
 */

export const useTimeline = () => useAnimationStore((state) => state.timeline);
export const usePlayback = () => useAnimationStore((state) => state.playback);
export const useIsPlaying = () => useAnimationStore((state) => state.playback.isPlaying);
export const useCurrentTime = () => useAnimationStore((state) => state.playback.currentTime);
export const useSelectedKeyframe = () => {
  const timeline = useAnimationStore((state) => state.timeline);
  const selectedId = useAnimationStore((state) => state.selectedKeyframeId);
  return timeline?.keyframes.find((kf) => kf.id === selectedId) || null;
};
export const useKeyframes = () => useAnimationStore((state) => state.timeline?.keyframes || []);
export const usePlayerPaths = () => useAnimationStore((state) => state.timeline?.playerPaths || []);
