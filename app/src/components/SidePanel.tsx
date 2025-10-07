import React from 'react';
import type { Team } from '../types';
import { FORMATIONS } from '../data/formations';
import { DEFAULT_COLORS } from '../types';
import { CollapsibleSection } from './CollapsibleSection';

interface SidePanelProps {
  teams: [Team, Team];
  onFormationChange: (teamIndex: number, formationCode: string) => void;
  onTeamColorChange?: (teamIndex: number, colorType: 'fill' | 'stroke' | 'text', color: string) => void;
  drawingColor: string;
  onDrawingColorChange: (color: string) => void;
  drawingWidth: number;
  onDrawingWidthChange: (width: number) => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  teams,
  onFormationChange,
  onTeamColorChange,
  drawingColor,
  onDrawingColorChange,
  drawingWidth,
  onDrawingWidthChange
}) => {

  return (
    <div className="w-[260px] flex-shrink-0 bg-gray-800 border-r border-gray-700 p-3 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Settings</h2>

      {/* HOME TEAM */}
      <CollapsibleSection title="Home Team" defaultExpanded={true}>
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-4 h-4 rounded-full border-2"
            style={{
              backgroundColor: teams[0].colors.fill,
              borderColor: teams[0].colors.stroke
            }}
          />
          <span className="font-semibold">{teams[0].name}</span>
        </div>

        <div className="mb-3">
          <label className="block text-sm text-gray-400 mb-1">Formation</label>
          <select
            value={teams[0].formationCode}
            onChange={(e) => onFormationChange(0, e.target.value)}
            className="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            aria-label="Home formation"
          >
            {FORMATIONS.map(formation => (
              <option key={formation.code} value={formation.code}>
                {formation.name}
              </option>
            ))}
          </select>
        </div>

        <div className="text-sm text-gray-400 mb-2">
          {teams[0].players.length} players
        </div>

        {/* Simplified Team Color - Jersey only */}
        {onTeamColorChange && (
          <div className="mb-3">
            <label className="block text-sm text-gray-400 mb-1">Jersey Color</label>
            <input
              type="color"
              value={teams[0].colors.fill}
              onChange={(e) => onTeamColorChange(0, 'fill', e.target.value)}
              className="w-full h-10 rounded border border-gray-600 cursor-pointer"
            />
          </div>
        )}
      </CollapsibleSection>

      {/* AWAY TEAM */}
      <CollapsibleSection title="Away Team" defaultExpanded={true}>
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-4 h-4 rounded-full border-2"
            style={{
              backgroundColor: teams[1].colors.fill,
              borderColor: teams[1].colors.stroke
            }}
          />
          <span className="font-semibold">{teams[1].name}</span>
        </div>

        <div className="mb-3">
          <label className="block text-sm text-gray-400 mb-1">Formation</label>
          <select
            value={teams[1].formationCode}
            onChange={(e) => onFormationChange(1, e.target.value)}
            className="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            aria-label="Away formation"
          >
            {FORMATIONS.map(formation => (
              <option key={formation.code} value={formation.code}>
                {formation.name}
              </option>
            ))}
          </select>
        </div>

        <div className="text-sm text-gray-400 mb-2">
          {teams[1].players.length} players
        </div>

        {/* Simplified Team Color - Jersey only */}
        {onTeamColorChange && (
          <div className="mb-3">
            <label className="block text-sm text-gray-400 mb-1">Jersey Color</label>
            <input
              type="color"
              value={teams[1].colors.fill}
              onChange={(e) => onTeamColorChange(1, 'fill', e.target.value)}
              className="w-full h-10 rounded border border-gray-600 cursor-pointer"
            />
          </div>
        )}
      </CollapsibleSection>

      {/* DRAWING TOOLS - Collapsed by default */}
      <CollapsibleSection title="Drawing Tools" defaultExpanded={false}>
        {/* Color picker */}
        <div className="mb-3">
          <label className="block text-sm text-gray-400 mb-2">Color</label>
          <div className="grid grid-cols-8 gap-1.5">
            {DEFAULT_COLORS.map(color => (
              <button
                key={color}
                onClick={() => onDrawingColorChange(color)}
                className={`w-8 h-8 rounded border-2 transition ${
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

        {/* Line width with visual preview */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Line Width</label>
          <div className="flex gap-2">
            {[2, 4, 6].map(width => (
              <button
                key={width}
                onClick={() => onDrawingWidthChange(width)}
                className={`flex-1 px-3 py-2 rounded font-medium transition ${
                  drawingWidth === width
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                aria-label={`Line width ${width}`}
                aria-pressed={drawingWidth === width}
              >
                <div className="flex items-center justify-center">
                  <div
                    className="w-full bg-current rounded"
                    style={{ height: `${width}px`, maxWidth: '24px' }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </CollapsibleSection>

      {/* KEYBOARD SHORTCUTS - Collapsed by default */}
      <CollapsibleSection title="Keyboard Shortcuts" defaultExpanded={false}>
        <div className="text-xs text-gray-500 space-y-1">
          <div><kbd className="bg-gray-700 px-1 rounded">V</kbd> Select</div>
          <div><kbd className="bg-gray-700 px-1 rounded">D</kbd> Draw</div>
          <div><kbd className="bg-gray-700 px-1 rounded">P</kbd> Pass Arrow</div>
          <div><kbd className="bg-gray-700 px-1 rounded">R</kbd> Run Path</div>
          <div><kbd className="bg-gray-700 px-1 rounded">Ctrl+Z</kbd> Undo</div>
          <div><kbd className="bg-gray-700 px-1 rounded">Ctrl+Y</kbd> Redo</div>
        </div>
      </CollapsibleSection>
    </div>
  );
};
