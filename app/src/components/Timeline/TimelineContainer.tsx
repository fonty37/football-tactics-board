// Timeline Container Component
// Main container for animation timeline with playback controls and keyframe visualization

import React, { useCallback, useRef, useEffect } from 'react';
import { useAnimationStore } from '../../stores/animationStore';
import { ANIMATION_DEFAULTS } from '../../types/animation';

interface TimelineContainerProps {
  className?: string;
}

/**
 * TimelineContainer - Main timeline UI component
 * Provides visual timeline, playback controls, and keyframe management
 */
export const TimelineContainer: React.FC<TimelineContainerProps> = ({ className = '' }) => {
  const timeline = useAnimationStore((state) => state.timeline);
  const playback = useAnimationStore((state) => state.playback);
  const selectedKeyframeId = useAnimationStore((state) => state.selectedKeyframeId);

  const {
    play,
    pause,
    stop,
    seek,
    setPlaybackSpeed,
    selectKeyframe,
    createTimeline,
  } = useAnimationStore();

  const timelineRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Animation loop for playback
  useEffect(() => {
    if (!playback.isPlaying || !timeline) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const animate = (currentTime: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = currentTime;
      }

      const deltaTime = currentTime - lastTimeRef.current;
      const adjustedDelta = deltaTime * playback.playbackSpeed;

      let newTime = playback.currentTime + adjustedDelta;

      // Handle looping
      if (newTime >= timeline.duration) {
        if (timeline.loop) {
          newTime = newTime % timeline.duration;
        } else {
          newTime = timeline.duration;
          pause();
        }
      }

      seek(newTime);
      lastTimeRef.current = currentTime;

      if (playback.isPlaying) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [playback.isPlaying, playback.playbackSpeed, playback.currentTime, timeline, pause, seek]);

  // Reset lastTimeRef when playback starts/stops
  useEffect(() => {
    if (!playback.isPlaying) {
      lastTimeRef.current = 0;
    }
  }, [playback.isPlaying]);

  // Handle timeline click to seek
  const handleTimelineClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!timeline || !timelineRef.current) return;

      const rect = timelineRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const percentage = x / rect.width;
      const timestamp = percentage * timeline.duration;

      seek(Math.max(0, Math.min(timestamp, timeline.duration)));
    },
    [timeline, seek]
  );

  // Format time as MM:SS
  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Create timeline if none exists
  if (!timeline) {
    return (
      <div className={`timeline-container-empty ${className}`}>
        <div className="timeline-empty-state">
          <h3>No Animation Timeline</h3>
          <p>Create a timeline to start animating player movements</p>
          <button
            onClick={() => createTimeline('New Animation', ANIMATION_DEFAULTS.DURATION)}
            className="btn-create-timeline"
          >
            Create Timeline
          </button>
        </div>
      </div>
    );
  }

  const progress = timeline.duration > 0 ? (playback.currentTime / timeline.duration) * 100 : 0;

  return (
    <div className={`timeline-container ${className}`}>
      {/* Timeline Header with Controls */}
      <div className="timeline-header">
        <div className="timeline-title">
          <h3>{timeline.name}</h3>
          <span className="timeline-duration">
            {formatTime(playback.currentTime)} / {formatTime(timeline.duration)}
          </span>
        </div>

        {/* Playback Controls */}
        <div className="playback-controls">
          <button
            onClick={stop}
            className="control-btn"
            title="Stop"
            disabled={playback.currentTime === 0}
          >
            ⏹
          </button>

          <button
            onClick={playback.isPlaying ? pause : play}
            className="control-btn control-btn-primary"
            title={playback.isPlaying ? 'Pause' : 'Play'}
          >
            {playback.isPlaying ? '⏸' : '▶'}
          </button>

          {/* Speed Control */}
          <div className="speed-control">
            <label>Speed:</label>
            <select
              value={playback.playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className="speed-select"
            >
              <option value="0.25">0.25x</option>
              <option value="0.5">0.5x</option>
              <option value="1">1x</option>
              <option value="1.5">1.5x</option>
              <option value="2">2x</option>
            </select>
          </div>

          {/* Loop Toggle */}
          <button
            onClick={() => useAnimationStore.getState().toggleLoop()}
            className={`control-btn ${timeline.loop ? 'active' : ''}`}
            title="Loop"
          >
            🔁
          </button>
        </div>
      </div>

      {/* Timeline Track */}
      <div
        ref={timelineRef}
        className="timeline-track"
        onClick={handleTimelineClick}
      >
        {/* Progress Bar */}
        <div className="timeline-progress" style={{ width: `${progress}%` }} />

        {/* Playhead */}
        <div
          className="timeline-playhead"
          style={{ left: `${progress}%` }}
        />

        {/* Keyframes */}
        <div className="timeline-keyframes">
          {timeline.keyframes.map((keyframe) => {
            const keyframeProgress = (keyframe.timestamp / timeline.duration) * 100;
            const isSelected = selectedKeyframeId === keyframe.id;

            return (
              <div
                key={keyframe.id}
                className={`timeline-keyframe ${isSelected ? 'selected' : ''}`}
                style={{ left: `${keyframeProgress}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  selectKeyframe(keyframe.id);
                  seek(keyframe.timestamp);
                }}
                title={keyframe.label || `Keyframe at ${formatTime(keyframe.timestamp)}`}
              >
                <div className="keyframe-marker" />
                {keyframe.label && (
                  <div className="keyframe-label">{keyframe.label}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline Footer with Stats */}
      <div className="timeline-footer">
        <div className="timeline-stats">
          <span>{timeline.keyframes.length} keyframes</span>
          <span>•</span>
          <span>{formatTime(timeline.duration)} duration</span>
          {playback.playbackSpeed !== 1 && (
            <>
              <span>•</span>
              <span>{playback.playbackSpeed}x speed</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimelineContainer;
