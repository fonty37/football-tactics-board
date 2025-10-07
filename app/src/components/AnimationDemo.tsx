// Animation System Demo Component
// Demonstrates Timeline, Keyframes, and Interpolation functionality

import React, { useEffect } from 'react';
import { TimelineContainer } from './Timeline';
import { useAnimationStore } from '../stores/animationStore';
import type { Position } from '../types';
import './Timeline/Timeline.css';

/**
 * Demo component showcasing the animation system
 * Creates a sample timeline with keyframes for testing
 */
export const AnimationDemo: React.FC = () => {
  const timeline = useAnimationStore((state) => state.timeline);
  const {
    createTimeline,
    addKeyframe,
  } = useAnimationStore();

  // Initialize demo timeline with sample keyframes
  useEffect(() => {
    if (!timeline) {
      // Create a 10-second timeline
      createTimeline('Demo Animation', 10000);

      // Add sample keyframes with player movements
      const samplePlayerPositions: Record<string, Position> = {
        player1: { x: 0.2, y: 0.5 },
        player2: { x: 0.4, y: 0.5 },
        player3: { x: 0.6, y: 0.5 },
      };

      const sampleBallPosition: Position = { x: 0.5, y: 0.5 };

      // Keyframe at 0s - starting positions
      setTimeout(() => {
        addKeyframe(
          {
            timestamp: 0,
            captureCurrentPositions: false,
            label: 'Start',
            easing: 'linear',
          },
          samplePlayerPositions,
          sampleBallPosition
        );
      }, 100);

      // Keyframe at 3s - players move forward
      setTimeout(() => {
        addKeyframe(
          {
            timestamp: 3000,
            captureCurrentPositions: false,
            label: 'Move Forward',
            easing: 'easeInOut',
          },
          {
            player1: { x: 0.3, y: 0.3 },
            player2: { x: 0.5, y: 0.3 },
            player3: { x: 0.7, y: 0.3 },
          },
          { x: 0.5, y: 0.3 }
        );
      }, 200);

      // Keyframe at 6s - formation spread
      setTimeout(() => {
        addKeyframe(
          {
            timestamp: 6000,
            captureCurrentPositions: false,
            label: 'Spread Out',
            easing: 'easeOut',
          },
          {
            player1: { x: 0.2, y: 0.2 },
            player2: { x: 0.5, y: 0.1 },
            player3: { x: 0.8, y: 0.2 },
          },
          { x: 0.5, y: 0.2 }
        );
      }, 300);

      // Keyframe at 10s - return to start
      setTimeout(() => {
        addKeyframe(
          {
            timestamp: 10000,
            captureCurrentPositions: false,
            label: 'Return',
            easing: 'easeIn',
          },
          samplePlayerPositions,
          sampleBallPosition
        );
      }, 400);
    }
  }, [timeline, createTimeline, addKeyframe]);

  return (
    <div className="animation-demo">
      <div className="demo-header">
        <h1>Football Tactics Board - Animation System</h1>
        <p>Sprint 2 Week 1 Milestone: Timeline Foundation Complete</p>
      </div>

      <div className="demo-info">
        <div className="info-section">
          <h3>Completed Features:</h3>
          <ul>
            <li>Animation Data Models (TypeScript interfaces)</li>
            <li>Zustand State Management</li>
            <li>Interpolation Engine with Easing Functions</li>
            <li>Timeline UI Container with Playback Controls</li>
            <li>Keyframe Management (Add, Select, Navigate)</li>
            <li>Real-time Playback with Speed Controls</li>
            <li>Loop Functionality</li>
          </ul>
        </div>

        <div className="info-section">
          <h3>How to Use:</h3>
          <ul>
            <li>Click ▶ to play the animation</li>
            <li>Click ⏸ to pause</li>
            <li>Click ⏹ to stop and reset to beginning</li>
            <li>Click 🔁 to toggle loop mode</li>
            <li>Change playback speed with the dropdown</li>
            <li>Click anywhere on the timeline to seek</li>
            <li>Click keyframe markers to jump to that frame</li>
          </ul>
        </div>

        <div className="info-section">
          <h3>Demo Timeline:</h3>
          <ul>
            <li><strong>0s - Start:</strong> Players at starting positions</li>
            <li><strong>3s - Move Forward:</strong> Players advance up the pitch (easeInOut)</li>
            <li><strong>6s - Spread Out:</strong> Formation spreads wide (easeOut)</li>
            <li><strong>10s - Return:</strong> Back to starting positions (easeIn)</li>
          </ul>
        </div>
      </div>

      <div className="demo-timeline">
        <TimelineContainer />
      </div>

      <div className="demo-technical">
        <h3>Technical Implementation:</h3>
        <div className="tech-grid">
          <div className="tech-item">
            <h4>animation.ts</h4>
            <p>Complete TypeScript type definitions for Keyframe, AnimationTimeline, PlaybackState, PlayerPath, and InterpolatedFrame</p>
          </div>
          <div className="tech-item">
            <h4>animationStore.ts</h4>
            <p>Zustand store managing timeline state, keyframes, playback controls, and recording mode. Includes optimized selectors.</p>
          </div>
          <div className="tech-item">
            <h4>interpolation.ts</h4>
            <p>Math engine with lerp, easing functions (linear, easeIn, easeOut, easeInOut), frame interpolation, and path smoothing</p>
          </div>
          <div className="tech-item">
            <h4>TimelineContainer.tsx</h4>
            <p>React component with playback loop, timeline scrubbing, keyframe visualization, and comprehensive playback controls</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimationDemo;
