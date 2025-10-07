import React from 'react';
import type { Team } from '../types';
import { FORMATIONS } from '../data/formations';
import { DEFAULT_COLORS } from '../types';

interface SidePanelProps {
  teams: [Team, Team];
  onFormationChange: (teamIndex: number, formationCode: string) => void;
  drawingColor: string;
  onDrawingColorChange: (color: string) => void;
  drawingWidth: number;
  onDrawingWidthChange: (width: number) => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  teams,
  onFormationChange,
  drawingColor,
  onDrawingColorChange,
  drawingWidth,
  onDrawingWidthChange
}) => {
  return (
    <div className="w-80 flex-shrink-0 bg-gray-800 border-r border-gray-700 p-4 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Settings</h2>

      {/* Team controls */}
      {teams.map((team, index) => (
        <div key={team.id} className="mb-6">
          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full border-2"
              style={{
                backgroundColor: team.colors.fill,
                borderColor: team.colors.stroke
              }}
            />
            {team.name}
          </h3>

          <div className="mb-3">
            <label className="block text-sm text-gray-400 mb-1">Formation</label>
            <select
              value={team.formationCode}
              onChange={(e) => onFormationChange(index, e.target.value)}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              aria-label={`${team.name} formation`}
            >
              {FORMATIONS.map(formation => (
                <option key={formation.code} value={formation.code}>
                  {formation.name}
                </option>
              ))}
            </select>
          </div>

          <div className="text-sm text-gray-400">
            {team.players.length} players
          </div>
        </div>
      ))}

      <div className="border-t border-gray-700 pt-4 mt-4">
        <h3 className="text-lg font-semibold mb-3">Drawing Tools</h3>

        {/* Color picker */}
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-2">Color</label>
          <div className="grid grid-cols-4 gap-2">
            {DEFAULT_COLORS.map(color => (
              <button
                key={color}
                onClick={() => onDrawingColorChange(color)}
                className={`w-12 h-12 rounded border-2 transition ${
                  drawingColor === color ? 'border-white shadow-[0_0_0_2px_rgba(59,130,246,0.5)]' : 'border-gray-600'
                }`}
                style={{ backgroundColor: color }}
                title={color}
                aria-label={`Color ${color}`}
                aria-pressed={drawingColor === color}
              />
            ))}
          </div>
        </div>

        {/* Line width */}
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-2">Line Width</label>
          <div className="flex gap-2">
            {[2, 4, 6].map(width => (
              <button
                key={width}
                onClick={() => onDrawingWidthChange(width)}
                className={`px-4 py-2 rounded font-medium transition ${
                  drawingWidth === width
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                aria-label={`Line width ${width}`}
                aria-pressed={drawingWidth === width}
              >
                {width === 2 ? 'S' : width === 4 ? 'M' : 'L'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Keyboard shortcuts help */}
      <div className="border-t border-gray-700 pt-4 mt-4">
        <h3 className="text-sm font-semibold mb-2 text-gray-400">Keyboard Shortcuts</h3>
        <div className="text-xs text-gray-500 space-y-1">
          <div><kbd className="bg-gray-700 px-1 rounded">V</kbd> Select</div>
          <div><kbd className="bg-gray-700 px-1 rounded">D</kbd> Draw</div>
          <div><kbd className="bg-gray-700 px-1 rounded">P</kbd> Pass Arrow</div>
          <div><kbd className="bg-gray-700 px-1 rounded">R</kbd> Run Path</div>
          <div><kbd className="bg-gray-700 px-1 rounded">Ctrl+Z</kbd> Undo</div>
          <div><kbd className="bg-gray-700 px-1 rounded">Ctrl+Y</kbd> Redo</div>
        </div>
      </div>
    </div>
  );
};
