import React, { useRef, useEffect, useCallback } from 'react';
import { PITCH_DIMENSIONS } from '../types';

interface PitchProps {
  mode: 'full' | 'half';
  orientation: 'left' | 'right';
  zoom: number;
  pan: { x: number; y: number };
  width: number;
  height: number;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

export const Pitch: React.FC<PitchProps> = ({
  mode,
  orientation,
  zoom,
  pan,
  width,
  height,
  onCanvasReady
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawPitch = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#4CAF50'; // Vibrant green grass
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Apply transformations
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    const pitchWidth = mode === 'full' ? PITCH_DIMENSIONS.WIDTH : PITCH_DIMENSIONS.WIDTH / 2;
    const pitchHeight = PITCH_DIMENSIONS.HEIGHT;

    // Draw pitch background
    ctx.fillStyle = '#66BB6A'; // Vibrant lighter green for pitch
    ctx.fillRect(0, 0, pitchWidth, pitchHeight);

    // Line color
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#ffffff';

    // Draw touchlines (border)
    ctx.strokeRect(0, 0, pitchWidth, pitchHeight);

    if (mode === 'full') {
      // Halfway line
      ctx.beginPath();
      ctx.moveTo(PITCH_DIMENSIONS.WIDTH / 2, 0);
      ctx.lineTo(PITCH_DIMENSIONS.WIDTH / 2, pitchHeight);
      ctx.stroke();

      // Centre circle
      const centerX = PITCH_DIMENSIONS.WIDTH / 2;
      const centerY = pitchHeight / 2;
      const circleRadius = 91.5; // 9.15m scaled to pixels

      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Centre spot
      ctx.beginPath();
      ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Penalty areas (18-yard box)
    const penaltyAreaWidth = 165; // 16.5m scaled
    const penaltyAreaDepth = 165; // 16.5m scaled
    const penaltyAreaX = (pitchWidth - penaltyAreaWidth) / 2;

    // Top penalty area
    ctx.strokeRect(penaltyAreaX, 0, penaltyAreaWidth, penaltyAreaDepth);

    // Bottom penalty area
    ctx.strokeRect(penaltyAreaX, pitchHeight - penaltyAreaDepth, penaltyAreaWidth, penaltyAreaDepth);

    // Goal areas (6-yard box)
    const goalAreaWidth = 183; // 18.3m scaled
    const goalAreaDepth = 55; // 5.5m scaled
    const goalAreaX = (pitchWidth - goalAreaWidth) / 2;

    // Top goal area
    ctx.strokeRect(goalAreaX, 0, goalAreaWidth, goalAreaDepth);

    // Bottom goal area
    ctx.strokeRect(goalAreaX, pitchHeight - goalAreaDepth, goalAreaWidth, goalAreaDepth);

    // Penalty spots
    const penaltySpotY = 110; // 11m from goal line

    ctx.beginPath();
    ctx.arc(pitchWidth / 2, penaltySpotY, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(pitchWidth / 2, pitchHeight - penaltySpotY, 3, 0, Math.PI * 2);
    ctx.fill();

    // Penalty arcs
    const penaltyArcRadius = 91.5; // 9.15m

    ctx.beginPath();
    ctx.arc(pitchWidth / 2, penaltySpotY, penaltyArcRadius, Math.PI * 0.37, Math.PI * 0.63);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pitchWidth / 2, pitchHeight - penaltySpotY, penaltyArcRadius, Math.PI * 1.37, Math.PI * 1.63);
    ctx.stroke();

    // Corner arcs
    const cornerRadius = 10; // 1m scaled

    // Top-left
    ctx.beginPath();
    ctx.arc(0, 0, cornerRadius, 0, Math.PI / 2);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.arc(pitchWidth, 0, cornerRadius, Math.PI / 2, Math.PI);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.arc(0, pitchHeight, cornerRadius, -Math.PI / 2, 0);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.arc(pitchWidth, pitchHeight, cornerRadius, Math.PI, Math.PI * 1.5);
    ctx.stroke();

    // Goals
    const goalWidth = 73; // 7.3m scaled
    const goalDepth = 20;
    const goalX = (pitchWidth - goalWidth) / 2;

    ctx.fillStyle = '#cccccc';
    ctx.strokeStyle = '#ffffff';

    // Top goal
    ctx.fillRect(goalX, -goalDepth, goalWidth, goalDepth);
    ctx.strokeRect(goalX, -goalDepth, goalWidth, goalDepth);

    // Bottom goal
    ctx.fillRect(goalX, pitchHeight, goalWidth, goalDepth);
    ctx.strokeRect(goalX, pitchHeight, goalWidth, goalDepth);

    ctx.restore();
  }, [mode, orientation, zoom, pan]);

  useEffect(() => {
    drawPitch();
  }, [drawPitch]);

  useEffect(() => {
    if (canvasRef.current && onCanvasReady) {
      onCanvasReady(canvasRef.current);
    }
  }, [onCanvasReady]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="border border-gray-700"
      style={{
        cursor: 'crosshair',
        touchAction: 'none'
      }}
      aria-label="Football tactics board pitch"
    />
  );
};
