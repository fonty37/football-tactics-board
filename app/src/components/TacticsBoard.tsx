import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Board, Player, Drawing, DrawingToolType, Position } from '../types';
import { Pitch } from './Pitch';
import { PlayerToken } from './PlayerToken';
import { DrawingLayer } from './DrawingLayer';
import { TopBar } from './TopBar';
import { SidePanel } from './SidePanel';
import { createBoard, updateTeamFormation, clampPosition, normalizedToCanvas, canvasToNormalized } from '../utils/board';
import { loadBoard, autoSaveBoard } from '../utils/storage';
import { PITCH_DIMENSIONS, AUTOSAVE_INTERVAL } from '../types';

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
    if (!canvasRef.current) return;

    canvasRef.current.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${board.name.replace(/\s+/g, '-')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }, [board.name]);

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
        canUndo={historyIndex > 0}
        canRedo={historyIndex < drawingHistory.length - 1}
        boardName={board.name}
        onBoardNameChange={(name) => setBoard(prev => ({ ...prev, name }))}
      />

      <div className="flex flex-1 overflow-hidden">
        <SidePanel
          teams={board.teams}
          onFormationChange={handleFormationChange}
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
              onCanvasReady={(canvas) => { canvasRef.current = canvas; }}
            />

            <canvas
              ref={canvasRef}
              width={canvasSize.width}
              height={canvasSize.height}
              className="absolute top-0 left-0"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              style={{ cursor: selectedTool === 'select' ? 'default' : 'crosshair' }}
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
