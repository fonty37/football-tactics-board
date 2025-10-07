import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Board, Player, Drawing, DrawingToolType, Position, Team } from '../types';
import { Pitch } from './Pitch';
import { PlayerToken } from './PlayerToken';
import { DrawingLayer } from './DrawingLayer';
import { TopBar } from './TopBar';
import { SidePanel } from './SidePanel';
import { createBoard, updateTeamFormation, updateTeamAttackingDirection, clampPosition, normalizedToCanvas, canvasToNormalized } from '../utils/board';
import { loadBoard, autoSaveBoard } from '../utils/storage';
import { PITCH_DIMENSIONS, AUTOSAVE_INTERVAL } from '../types';
import { validateCurrentPitch, formatValidationResult } from '../utils/pitchValidation';
import type { ValidationResult } from '../types/validation';

export const TacticsBoard: React.FC = () => {
  const [board, setBoard] = useState<Board>(() => {
    const saved = loadBoard();
    return saved || createBoard('My Tactics');
  });

  const [selectedTool, setSelectedTool] = useState<DrawingToolType>('select');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [draggedPlayer, setDraggedPlayer] = useState<{ player: Player; teamIndex: number } | null>(null);
  const [drawingColor, setDrawingColor] = useState('#FF0000');
  const [drawingWidth, setDrawingWidth] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentDrawing, setCurrentDrawing] = useState<Position[]>([]);
  const [drawingHistory, setDrawingHistory] = useState<Drawing[][]>([board.drawings]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({ width: PITCH_DIMENSIONS.WIDTH, height: PITCH_DIMENSIONS.HEIGHT });
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [showValidationWarning, setShowValidationWarning] = useState(true);
  const [boardFlipped, setBoardFlipped] = useState(false);

  // Pitch validation on mount
  useEffect(() => {
    const result = validateCurrentPitch();
    setValidationResult(result);

    // Log validation result to console
    console.log(formatValidationResult(result));

    if (!result.isValid) {
      console.warn('⚠️ Pitch validation failed:', result.errors);
    }
  }, []);

  // Auto-save effect
  useEffect(() => {
    const interval = setInterval(() => {
      autoSaveBoard(board);
    }, AUTOSAVE_INTERVAL);

    return () => clearInterval(interval);
  }, [board]);

  // Update board timestamp on changes
  useEffect(() => {
    setBoard(prev => ({ ...prev, updatedAt: new Date() }));
  }, [board.teams, board.drawings, board.pitch]);

  // Handle canvas resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        const height = Math.min(width / PITCH_DIMENSIONS.RATIO, window.innerHeight - 200);
        setCanvasSize({ width, height });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Mouse/touch handlers for drawing and dragging
  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;

    const normalized = canvasToNormalized(
      { x: canvasX, y: canvasY },
      canvasSize.width,
      canvasSize.height,
      board.pitch.zoom,
      board.pitch.pan
    );

    if (selectedTool === 'select') {
      // Check if clicking on a player
      let foundPlayer = false;
      board.teams.forEach((team, teamIndex) => {
        team.players.forEach(player => {
          const distance = Math.sqrt(
            Math.pow((player.x - normalized.x) * canvasSize.width, 2) +
            Math.pow((player.y - normalized.y) * canvasSize.height, 2)
          );
          if (distance < 20) {
            setDraggedPlayer({ player, teamIndex });
            setSelectedPlayerId(player.id);
            foundPlayer = true;
          }
        });
      });
      if (!foundPlayer) {
        setSelectedPlayerId(null);
      }
    } else if (selectedTool === 'freehand' || selectedTool === 'pass' || selectedTool === 'run') {
      setIsDrawing(true);
      setCurrentDrawing([normalized]);
    }
  }, [selectedTool, board, canvasSize]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;

    const normalized = canvasToNormalized(
      { x: canvasX, y: canvasY },
      canvasSize.width,
      canvasSize.height,
      board.pitch.zoom,
      board.pitch.pan
    );

    if (draggedPlayer) {
      const clamped = clampPosition(normalized.x, normalized.y);
      setBoard(prev => {
        const newTeams = [...prev.teams];
        const team = newTeams[draggedPlayer.teamIndex];
        const playerIndex = team.players.findIndex(p => p.id === draggedPlayer.player.id);
        if (playerIndex !== -1) {
          team.players[playerIndex] = { ...team.players[playerIndex], ...clamped };
        }
        return { ...prev, teams: newTeams as [typeof team, typeof team] };
      });
    } else if (isDrawing) {
      setCurrentDrawing(prev => [...prev, normalized]);
    }
  }, [draggedPlayer, isDrawing, board.pitch, canvasSize]);

  const handlePointerUp = useCallback(() => {
    if (draggedPlayer) {
      setDraggedPlayer(null);
    } else if (isDrawing && currentDrawing.length > 1) {
      const newDrawing: Drawing = {
        id: `drawing-${Date.now()}`,
        type: selectedTool === 'select' ? 'freehand' : selectedTool,
        points: currentDrawing,
        style: {
          width: drawingWidth,
          colour: drawingColor,
          dashed: selectedTool === 'pass',
          arrowHead: selectedTool === 'pass' || selectedTool === 'run',
          opacity: 1
        }
      };

      const newDrawings = [...board.drawings, newDrawing];
      setBoard(prev => ({ ...prev, drawings: newDrawings }));

      // Update history
      const newHistory = drawingHistory.slice(0, historyIndex + 1);
      newHistory.push(newDrawings);
      setDrawingHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);

      setIsDrawing(false);
      setCurrentDrawing([]);
    }
  }, [draggedPlayer, isDrawing, currentDrawing, selectedTool, drawingColor, drawingWidth, board.drawings, drawingHistory, historyIndex]);

  // Undo/Redo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setBoard(prev => ({ ...prev, drawings: drawingHistory[newIndex] }));
    }
  }, [historyIndex, drawingHistory]);

  const handleRedo = useCallback(() => {
    if (historyIndex < drawingHistory.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setBoard(prev => ({ ...prev, drawings: drawingHistory[newIndex] }));
    }
  }, [historyIndex, drawingHistory]);

  const handleClearDrawings = useCallback(() => {
    if (confirm('Clear all drawings?')) {
      setBoard(prev => ({ ...prev, drawings: [] }));
      setDrawingHistory([[]]);
      setHistoryIndex(0);
    }
  }, []);

  // Formation change
  const handleFormationChange = useCallback((teamIndex: number, formationCode: string) => {
    setBoard(prev => {
      const newTeams = [...prev.teams];
      newTeams[teamIndex] = updateTeamFormation(newTeams[teamIndex], formationCode, teamIndex === 1);
      return { ...prev, teams: newTeams as [typeof newTeams[0], typeof newTeams[1]] };
    });
  }, []);

  // Player update (for FPL assignment)
  const handlePlayerUpdate = useCallback((teamIndex: number, playerId: string, updates: Partial<Player>) => {
    setBoard(prev => {
      const newTeams = [...prev.teams];
      const team = newTeams[teamIndex];
      const playerIndex = team.players.findIndex(p => p.id === playerId);
      if (playerIndex !== -1) {
        team.players[playerIndex] = { ...team.players[playerIndex], ...updates };
      }
      return { ...prev, teams: newTeams as [typeof team, typeof team] };
    });
  }, []);

  // Attacking direction change
  const handleAttackingDirectionChange = useCallback((teamIndex: number, direction: 'up' | 'down') => {
    setBoard(prev => {
      const newTeams = [...prev.teams];
      newTeams[teamIndex] = updateTeamAttackingDirection(newTeams[teamIndex], direction);
      return { ...prev, teams: newTeams as [typeof newTeams[0], typeof newTeams[1]] };
    });
  }, []);

  // Team color change
  const handleTeamColorChange = useCallback((teamIndex: number, colorType: 'fill' | 'stroke' | 'text', color: string) => {
    setBoard(prev => {
      const newTeams = [...prev.teams];
      newTeams[teamIndex] = {
        ...newTeams[teamIndex],
        colors: {
          ...newTeams[teamIndex].colors,
          [colorType]: color
        }
      };
      return { ...prev, teams: newTeams as [typeof newTeams[0], typeof newTeams[1]] };
    });
  }, []);

  // Flip board
  const handleFlipBoard = useCallback(() => {
    setBoardFlipped(prev => !prev);

    // Flip all player positions vertically and all drawings
    setBoard(prev => ({
      ...prev,
      teams: prev.teams.map(team => ({
        ...team,
        players: team.players.map(player => ({
          ...player,
          y: 1 - player.y, // Invert Y coordinate
        })),
        attackingDirection: team.attackingDirection === 'up' ? 'down' : 'up', // Flip direction
      })) as [Team, Team],
      drawings: prev.drawings.map(drawing => ({
        ...drawing,
        points: drawing.points.map(point => ({
          ...point,
          y: 1 - point.y // Flip drawing points too
        }))
      }))
    }));
  }, []);

  // Export functions
  const handleExportJSON = useCallback(() => {
    const json = JSON.stringify(board, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${board.name.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [board]);

  const handleExportPNG = useCallback(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // Create a temporary canvas for compositing all layers
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvasSize.width;
    exportCanvas.height = canvasSize.height;
    const exportCtx = exportCanvas.getContext('2d');
    if (!exportCtx) return;

    // 1. Draw the pitch background
    exportCtx.fillStyle = '#4CAF50';
    exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    exportCtx.save();
    exportCtx.translate(board.pitch.pan.x, board.pitch.pan.y);
    exportCtx.scale(board.pitch.zoom, board.pitch.zoom);

    const pitchWidth = board.pitch.mode === 'full' ? PITCH_DIMENSIONS.WIDTH : PITCH_DIMENSIONS.WIDTH / 2;
    const pitchHeight = PITCH_DIMENSIONS.HEIGHT;

    // Draw pitch field
    exportCtx.fillStyle = '#66BB6A';
    exportCtx.fillRect(0, 0, pitchWidth, pitchHeight);

    // Draw pitch markings
    exportCtx.strokeStyle = '#ffffff';
    exportCtx.lineWidth = 2;
    exportCtx.fillStyle = '#ffffff';
    exportCtx.strokeRect(0, 0, pitchWidth, pitchHeight);

    if (board.pitch.mode === 'full') {
      // Halfway line
      exportCtx.beginPath();
      exportCtx.moveTo(PITCH_DIMENSIONS.WIDTH / 2, 0);
      exportCtx.lineTo(PITCH_DIMENSIONS.WIDTH / 2, pitchHeight);
      exportCtx.stroke();

      // Centre circle
      const centerX = PITCH_DIMENSIONS.WIDTH / 2;
      const centerY = pitchHeight / 2;
      const circleRadius = 91.5;
      exportCtx.beginPath();
      exportCtx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2);
      exportCtx.stroke();

      // Centre spot
      exportCtx.beginPath();
      exportCtx.arc(centerX, centerY, 3, 0, Math.PI * 2);
      exportCtx.fill();
    }

    // Penalty areas
    const penaltyAreaWidth = 403.2; // 40.32m scaled (16.5m from each post)
    const penaltyAreaDepth = 165;
    const penaltyAreaX = (pitchWidth - penaltyAreaWidth) / 2;
    exportCtx.strokeRect(penaltyAreaX, 0, penaltyAreaWidth, penaltyAreaDepth);
    exportCtx.strokeRect(penaltyAreaX, pitchHeight - penaltyAreaDepth, penaltyAreaWidth, penaltyAreaDepth);

    // Goal areas
    const goalAreaWidth = 183;
    const goalAreaDepth = 55;
    const goalAreaX = (pitchWidth - goalAreaWidth) / 2;
    exportCtx.strokeRect(goalAreaX, 0, goalAreaWidth, goalAreaDepth);
    exportCtx.strokeRect(goalAreaX, pitchHeight - goalAreaDepth, goalAreaWidth, goalAreaDepth);

    // Penalty spots
    const penaltySpotY = 110;
    exportCtx.beginPath();
    exportCtx.arc(pitchWidth / 2, penaltySpotY, 3, 0, Math.PI * 2);
    exportCtx.fill();
    exportCtx.beginPath();
    exportCtx.arc(pitchWidth / 2, pitchHeight - penaltySpotY, 3, 0, Math.PI * 2);
    exportCtx.fill();

    // Penalty arcs
    const penaltyArcRadius = 91.5;
    exportCtx.beginPath();
    exportCtx.arc(pitchWidth / 2, penaltySpotY, penaltyArcRadius, Math.PI * 0.37, Math.PI * 0.63);
    exportCtx.stroke();
    exportCtx.beginPath();
    exportCtx.arc(pitchWidth / 2, pitchHeight - penaltySpotY, penaltyArcRadius, Math.PI * 1.37, Math.PI * 1.63);
    exportCtx.stroke();

    // Corner arcs
    const cornerRadius = 10;
    exportCtx.beginPath();
    exportCtx.arc(0, 0, cornerRadius, 0, Math.PI / 2);
    exportCtx.stroke();
    exportCtx.beginPath();
    exportCtx.arc(pitchWidth, 0, cornerRadius, Math.PI / 2, Math.PI);
    exportCtx.stroke();
    exportCtx.beginPath();
    exportCtx.arc(0, pitchHeight, cornerRadius, -Math.PI / 2, 0);
    exportCtx.stroke();
    exportCtx.beginPath();
    exportCtx.arc(pitchWidth, pitchHeight, cornerRadius, Math.PI, Math.PI * 1.5);
    exportCtx.stroke();

    // Goals
    const goalWidth = 73.2; // 7.32m scaled (IFAB standard)
    const goalDepth = 24.4; // 2.44m scaled (IFAB standard)
    const goalX = (pitchWidth - goalWidth) / 2;
    exportCtx.fillStyle = '#cccccc';
    exportCtx.strokeStyle = '#ffffff';
    exportCtx.fillRect(goalX, -goalDepth, goalWidth, goalDepth);
    exportCtx.strokeRect(goalX, -goalDepth, goalWidth, goalDepth);
    exportCtx.fillRect(goalX, pitchHeight, goalWidth, goalDepth);
    exportCtx.strokeRect(goalX, pitchHeight, goalWidth, goalDepth);

    exportCtx.restore();

    // 2. Draw all drawings
    board.drawings.forEach(drawing => {
      if (drawing.points.length < 2) return;

      exportCtx.strokeStyle = drawing.style.colour;
      exportCtx.lineWidth = drawing.style.width;
      exportCtx.lineCap = 'round';
      exportCtx.lineJoin = 'round';
      exportCtx.globalAlpha = drawing.style.opacity;

      if (drawing.style.dashed) {
        exportCtx.setLineDash([10, 5]);
      } else {
        exportCtx.setLineDash([]);
      }

      const canvasPoints = drawing.points.map(p =>
        normalizedToCanvas(p, canvasSize.width, canvasSize.height, board.pitch.zoom, board.pitch.pan)
      );

      exportCtx.beginPath();
      exportCtx.moveTo(canvasPoints[0].x, canvasPoints[0].y);
      for (let i = 1; i < canvasPoints.length; i++) {
        exportCtx.lineTo(canvasPoints[i].x, canvasPoints[i].y);
      }
      exportCtx.stroke();

      // Draw arrowhead
      if (drawing.style.arrowHead && canvasPoints.length >= 2) {
        const lastPoint = canvasPoints[canvasPoints.length - 1];
        const secondLastPoint = canvasPoints[canvasPoints.length - 2];
        const angle = Math.atan2(
          lastPoint.y - secondLastPoint.y,
          lastPoint.x - secondLastPoint.x
        );
        const arrowLength = 15;
        const arrowAngle = Math.PI / 6;

        exportCtx.fillStyle = drawing.style.colour;
        exportCtx.beginPath();
        exportCtx.moveTo(lastPoint.x, lastPoint.y);
        exportCtx.lineTo(
          lastPoint.x - arrowLength * Math.cos(angle - arrowAngle),
          lastPoint.y - arrowLength * Math.sin(angle - arrowAngle)
        );
        exportCtx.lineTo(
          lastPoint.x - arrowLength * Math.cos(angle + arrowAngle),
          lastPoint.y - arrowLength * Math.sin(angle + arrowAngle)
        );
        exportCtx.closePath();
        exportCtx.fill();
      }

      exportCtx.globalAlpha = 1;
      exportCtx.setLineDash([]);
    });

    // 3. Draw all players
    board.teams.forEach((team) => {
      team.players.forEach(player => {
        const pos = normalizedToCanvas(
          { x: player.x, y: player.y },
          canvasSize.width,
          canvasSize.height,
          board.pitch.zoom,
          board.pitch.pan
        );

        const size = 40;

        // Draw player circle
        exportCtx.beginPath();
        exportCtx.arc(pos.x, pos.y, size / 2 - 4, 0, Math.PI * 2);
        exportCtx.fillStyle = team.colors.fill;
        exportCtx.fill();
        exportCtx.strokeStyle = team.colors.stroke;
        exportCtx.lineWidth = 2;
        exportCtx.stroke();

        // Draw jersey number
        exportCtx.fillStyle = team.colors.text;
        exportCtx.font = 'bold 16px sans-serif';
        exportCtx.textAlign = 'center';
        exportCtx.textBaseline = 'middle';
        exportCtx.fillText(player.number.toString(), pos.x, pos.y);

        // Draw player label
        exportCtx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        exportCtx.font = '12px sans-serif';
        const labelWidth = exportCtx.measureText(player.label).width;
        exportCtx.fillRect(pos.x - labelWidth / 2 - 4, pos.y + size / 2 + 2, labelWidth + 8, 18);
        exportCtx.fillStyle = '#ffffff';
        exportCtx.fillText(player.label, pos.x, pos.y + size / 2 + 11);
      });
    });

    // Export the composite canvas
    exportCanvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${board.name.replace(/\s+/g, '-')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }, [board, canvasSize]);

  const handleImportJSON = useCallback((json: string) => {
    try {
      const imported = JSON.parse(json);
      setBoard(imported);
      setDrawingHistory([imported.drawings]);
      setHistoryIndex(0);
    } catch (error) {
      alert('Failed to import: Invalid JSON');
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          e.preventDefault();
          handleUndo();
        } else if (e.key === 'y') {
          e.preventDefault();
          handleRedo();
        }
      } else {
        switch (e.key.toLowerCase()) {
          case 'v':
            setSelectedTool('select');
            break;
          case 'p':
            setSelectedTool('pass');
            break;
          case 'r':
            setSelectedTool('run');
            break;
          case 'd':
            setSelectedTool('freehand');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      <TopBar
        selectedTool={selectedTool}
        onToolChange={setSelectedTool}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClear={handleClearDrawings}
        onExportJSON={handleExportJSON}
        onExportPNG={handleExportPNG}
        onImportJSON={handleImportJSON}
        onFlipBoard={handleFlipBoard}
        boardFlipped={boardFlipped}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < drawingHistory.length - 1}
        boardName={board.name}
        onBoardNameChange={(name) => setBoard(prev => ({ ...prev, name }))}
      />

      {/* Validation Warning Banner */}
      {validationResult && !validationResult.isValid && showValidationWarning && (
        <div className="bg-yellow-900 border-b border-yellow-700 px-4 py-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <h3 className="font-semibold text-yellow-100">Pitch Geometry Warning</h3>
              </div>
              <p className="text-sm text-yellow-200">{validationResult.summary}</p>
              <details className="mt-2">
                <summary className="text-sm text-yellow-300 cursor-pointer hover:text-yellow-100">
                  View Details ({validationResult.checks.filter(c => !c.passed).length} issues)
                </summary>
                <ul className="mt-2 space-y-1 text-sm text-yellow-200">
                  {validationResult.checks.filter(c => !c.passed).map((check) => (
                    <li key={check.id} className="ml-4">
                      • {check.name}: {check.measured} (expected {check.expected} {check.unit})
                    </li>
                  ))}
                </ul>
              </details>
            </div>
            <button
              onClick={() => setShowValidationWarning(false)}
              className="ml-4 text-yellow-300 hover:text-yellow-100"
              aria-label="Dismiss warning"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <SidePanel
          teams={board.teams}
          onFormationChange={handleFormationChange}
          onPlayerUpdate={handlePlayerUpdate}
          onAttackingDirectionChange={handleAttackingDirectionChange}
          onTeamColorChange={handleTeamColorChange}
          drawingColor={drawingColor}
          onDrawingColorChange={setDrawingColor}
          drawingWidth={drawingWidth}
          onDrawingWidthChange={setDrawingWidth}
        />

        <div ref={containerRef} className="flex-1 flex items-center justify-center p-4 relative">
          <div className="relative" style={{ width: canvasSize.width, height: canvasSize.height }}>
            <Pitch
              mode={board.pitch.mode}
              orientation={board.pitch.orientation}
              zoom={board.pitch.zoom}
              pan={board.pitch.pan}
              width={canvasSize.width}
              height={canvasSize.height}
            />

            <canvas
              ref={canvasRef}
              width={canvasSize.width}
              height={canvasSize.height}
              className="absolute top-0 left-0 pointer-events-auto"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              style={{
                cursor: selectedTool === 'select' ? 'default' : 'crosshair',
                background: 'transparent',
                opacity: 1
              }}
            />

            {/* Render players */}
            {board.teams.map((team) =>
              team.players.map(player => {
                const pos = normalizedToCanvas(
                  { x: player.x, y: player.y },
                  canvasSize.width,
                  canvasSize.height,
                  board.pitch.zoom,
                  board.pitch.pan
                );
                return (
                  <PlayerToken
                    key={player.id}
                    player={player}
                    teamColors={team.colors}
                    x={pos.x}
                    y={pos.y}
                    isSelected={selectedPlayerId === player.id}
                    isDragging={draggedPlayer?.player.id === player.id}
                  />
                );
              })
            )}

            {/* Drawing layer */}
            <DrawingLayer
              drawings={board.drawings}
              currentDrawing={isDrawing ? currentDrawing : undefined}
              currentStyle={{
                width: drawingWidth,
                colour: drawingColor,
                dashed: selectedTool === 'pass',
                arrowHead: selectedTool === 'pass' || selectedTool === 'run',
                opacity: 1
              }}
              canvasWidth={canvasSize.width}
              canvasHeight={canvasSize.height}
              zoom={board.pitch.zoom}
              pan={board.pitch.pan}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
