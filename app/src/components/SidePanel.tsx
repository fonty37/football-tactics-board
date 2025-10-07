import React, { useState } from 'react';
import type { Team, Player } from '../types';
import { FORMATIONS } from '../data/formations';
import { DEFAULT_COLORS } from '../types';
import { useFPLLoading, useFPLData } from '../stores/fplStore';
import { PlayerSearchModal } from './PlayerSearchModal';
import { CollapsibleSection } from './CollapsibleSection';
import type { FPLPlayer } from '../types/fpl';

interface SidePanelProps {
  teams: [Team, Team];
  onFormationChange: (teamIndex: number, formationCode: string) => void;
  onPlayerUpdate?: (teamIndex: number, playerId: string, updates: Partial<Player>) => void;
  onAttackingDirectionChange?: (teamIndex: number, direction: 'up' | 'down') => void;
  onTeamColorChange?: (teamIndex: number, colorType: 'fill' | 'stroke' | 'text', color: string) => void;
  drawingColor: string;
  onDrawingColorChange: (color: string) => void;
  drawingWidth: number;
  onDrawingWidthChange: (width: number) => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  teams,
  onFormationChange,
  onPlayerUpdate,
  onAttackingDirectionChange,
  onTeamColorChange,
  drawingColor,
  onDrawingColorChange,
  drawingWidth,
  onDrawingWidthChange
}) => {
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [selectedPlayerForAssignment, setSelectedPlayerForAssignment] = useState<{
    teamIndex: number;
    player: Player;
  } | null>(null);

  const fplData = useFPLData();
  const fplLoading = useFPLLoading();

  const handleAssignFPLPlayer = (teamIndex: number, player: Player) => {
    setSelectedPlayerForAssignment({ teamIndex, player });
    setIsPlayerModalOpen(true);
  };

  const handlePlayerSelect = (fplPlayer: FPLPlayer) => {
    if (selectedPlayerForAssignment && onPlayerUpdate) {
      onPlayerUpdate(
        selectedPlayerForAssignment.teamIndex,
        selectedPlayerForAssignment.player.id,
        {
          fplPlayerId: fplPlayer.id,
          fplPlayerName: fplPlayer.web_name,
          label: fplPlayer.web_name,
        }
      );
    }
    setSelectedPlayerForAssignment(null);
  };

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

        <div className="mb-3">
          <label className="block text-sm text-gray-400 mb-1">Attacking Direction</label>
          <select
            value={teams[0].attackingDirection}
            onChange={(e) => onAttackingDirectionChange && onAttackingDirectionChange(0, e.target.value as 'up' | 'down')}
            className="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            aria-label="Home attacking direction"
          >
            <option value="up">Attack Upward ↑</option>
            <option value="down">Attack Downward ↓</option>
          </select>
        </div>

        <div className="text-sm text-gray-400 mb-2">
          {teams[0].players.length} players
        </div>

        {/* Team Colors */}
        {onTeamColorChange && (
          <div className="mt-3 p-2 bg-gray-700/30 rounded">
            <h4 className="text-xs font-semibold text-gray-400 mb-2">Team Colors</h4>
            <div className="space-y-2">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Jersey</label>
                <input
                  type="color"
                  value={teams[0].colors.fill}
                  onChange={(e) => onTeamColorChange(0, 'fill', e.target.value)}
                  className="w-full h-8 rounded border border-gray-600 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Outline</label>
                <input
                  type="color"
                  value={teams[0].colors.stroke}
                  onChange={(e) => onTeamColorChange(0, 'stroke', e.target.value)}
                  className="w-full h-8 rounded border border-gray-600 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Number</label>
                <input
                  type="color"
                  value={teams[0].colors.text}
                  onChange={(e) => onTeamColorChange(0, 'text', e.target.value)}
                  className="w-full h-8 rounded border border-gray-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* FPL Player Assignment for Home */}
        {fplData && onPlayerUpdate && (
          <div className="mt-3">
            <button
              onClick={() => {
                const playerToAssign = teams[0].players.find(p => !p.fplPlayerId);
                if (playerToAssign) {
                  handleAssignFPLPlayer(0, playerToAssign);
                }
              }}
              className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded transition w-full"
            >
              Assign FPL Players
            </button>
            <div className="mt-2 text-xs text-gray-500">
              {teams[0].players.filter(p => p.fplPlayerId).length} of {teams[0].players.length} assigned
            </div>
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

        <div className="mb-3">
          <label className="block text-sm text-gray-400 mb-1">Attacking Direction</label>
          <select
            value={teams[1].attackingDirection}
            onChange={(e) => onAttackingDirectionChange && onAttackingDirectionChange(1, e.target.value as 'up' | 'down')}
            className="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            aria-label="Away attacking direction"
          >
            <option value="up">Attack Upward ↑</option>
            <option value="down">Attack Downward ↓</option>
          </select>
        </div>

        <div className="text-sm text-gray-400 mb-2">
          {teams[1].players.length} players
        </div>

        {/* Team Colors */}
        {onTeamColorChange && (
          <div className="mt-3 p-2 bg-gray-700/30 rounded">
            <h4 className="text-xs font-semibold text-gray-400 mb-2">Team Colors</h4>
            <div className="space-y-2">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Jersey</label>
                <input
                  type="color"
                  value={teams[1].colors.fill}
                  onChange={(e) => onTeamColorChange(1, 'fill', e.target.value)}
                  className="w-full h-8 rounded border border-gray-600 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Outline</label>
                <input
                  type="color"
                  value={teams[1].colors.stroke}
                  onChange={(e) => onTeamColorChange(1, 'stroke', e.target.value)}
                  className="w-full h-8 rounded border border-gray-600 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Number</label>
                <input
                  type="color"
                  value={teams[1].colors.text}
                  onChange={(e) => onTeamColorChange(1, 'text', e.target.value)}
                  className="w-full h-8 rounded border border-gray-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* FPL Player Assignment for Away */}
        {fplData && onPlayerUpdate && (
          <div className="mt-3">
            <button
              onClick={() => {
                const playerToAssign = teams[1].players.find(p => !p.fplPlayerId);
                if (playerToAssign) {
                  handleAssignFPLPlayer(1, playerToAssign);
                }
              }}
              className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded transition w-full"
            >
              Assign FPL Players
            </button>
            <div className="mt-2 text-xs text-gray-500">
              {teams[1].players.filter(p => p.fplPlayerId).length} of {teams[1].players.length} assigned
            </div>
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

      {/* FPL INTEGRATION - Only show if data loaded */}
      {fplData && fplLoading && (
        <CollapsibleSection title="FPL Integration" defaultExpanded={false}>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            Loading FPL data...
          </div>
        </CollapsibleSection>
      )}

      {fplData && !fplLoading && (
        <CollapsibleSection title="FPL Integration" defaultExpanded={false}>
          <div className="text-sm text-green-400">
            FPL Data Loaded
          </div>
          <div className="text-xs text-gray-500">
            {fplData.players.length} players available
          </div>
        </CollapsibleSection>
      )}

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

      {/* Player Search Modal */}
      <PlayerSearchModal
        isOpen={isPlayerModalOpen}
        onClose={() => {
          setIsPlayerModalOpen(false);
          setSelectedPlayerForAssignment(null);
        }}
        onSelectPlayer={handlePlayerSelect}
      />
    </div>
  );
};
