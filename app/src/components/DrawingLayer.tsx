import React, { useEffect, useRef } from 'react';
import type { Drawing, DrawingStyle, Position } from '../types';
import { normalizedToCanvas } from '../utils/board';

interface DrawingLayerProps {
  drawings: Drawing[];
  currentDrawing?: Position[];
  currentStyle?: DrawingStyle;
  canvasWidth: number;
  canvasHeight: number;
  zoom: number;
  pan: Position;
}

export const DrawingLayer: React.FC<DrawingLayerProps> = ({
  drawings,
  currentDrawing,
  currentStyle,
  canvasWidth,
  canvasHeight,
  zoom,
  pan
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw all saved drawings
    drawings.forEach(drawing => {
      drawPath(ctx, drawing.points, drawing.style);
    });

    // Draw current drawing in progress
    if (currentDrawing && currentDrawing.length > 0 && currentStyle) {
      drawPath(ctx, currentDrawing, currentStyle);
    }
  }, [drawings, currentDrawing, currentStyle, canvasWidth, canvasHeight, zoom, pan]);

  const drawPath = (ctx: CanvasRenderingContext2D, points: Position[], style: DrawingStyle) => {
    if (points.length < 2) return;

    ctx.strokeStyle = style.colour;
    ctx.lineWidth = style.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = style.opacity;

    if (style.dashed) {
      ctx.setLineDash([10, 5]);
    } else {
      ctx.setLineDash([]);
    }

    // Convert normalized points to canvas coordinates
    const canvasPoints = points.map(p =>
      normalizedToCanvas(p, canvasWidth, canvasHeight, zoom, pan)
    );

    // Draw the path
    ctx.beginPath();
    ctx.moveTo(canvasPoints[0].x, canvasPoints[0].y);

    for (let i = 1; i < canvasPoints.length; i++) {
      ctx.lineTo(canvasPoints[i].x, canvasPoints[i].y);
    }

    ctx.stroke();

    // Draw arrowhead if needed
    if (style.arrowHead && canvasPoints.length >= 2) {
      const lastPoint = canvasPoints[canvasPoints.length - 1];
      const secondLastPoint = canvasPoints[canvasPoints.length - 2];

      const angle = Math.atan2(
        lastPoint.y - secondLastPoint.y,
        lastPoint.x - secondLastPoint.x
      );

      const arrowLength = 15;
      const arrowAngle = Math.PI / 6;

      ctx.fillStyle = style.colour;
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(
        lastPoint.x - arrowLength * Math.cos(angle - arrowAngle),
        lastPoint.y - arrowLength * Math.sin(angle - arrowAngle)
      );
      ctx.lineTo(
        lastPoint.x - arrowLength * Math.cos(angle + arrowAngle),
        lastPoint.y - arrowLength * Math.sin(angle + arrowAngle)
      );
      ctx.closePath();
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
  };

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      className="absolute top-0 left-0 pointer-events-none"
      style={{ mixBlendMode: 'normal' }}
    />
  );
};
