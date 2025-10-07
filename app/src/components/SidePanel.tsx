import React, { useState } from 'react';
import type { Team, Player } from '../types';
import { FORMATIONS } from '../data/formations';
import { DEFAULT_COLORS } from '../types';
import { useFPLLoading, useFPLError, useFPLData } from '../stores/fplStore';
import { PlayerSearchModal } from './PlayerSearchModal';
import type { FPLPlayer } from '../types/fpl';

interface SidePanelProps {
  teams: [Team, Team];
  onFormationChange: (teamIndex: number, formationCode: string) => void;
  onPlayerUpdate?: (teamIndex: number, playerId: string, updates: Partial<Player>) => void;
  onAttackingDirectionChange?: (teamIndex: number, direction: 'left-to-right' | 'right-to-left') => void;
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
  const fplError = useFPLError();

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

          <div className="mb-3">
            <label className="block text-sm text-gray-400 mb-1">Attacking Direction</label>
            <select
              value={team.attackingDirection}
              onChange={(e) => onAttackingDirectionChange && onAttackingDirectionChange(index, e.target.value as 'left-to-right' | 'right-to-left')}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              aria-label={`${team.name} attacking direction`}
            >
              <option value="left-to-right">Attack Left → Right</option>
              <option value="right-to-left">Attack Right → Left</option>
            </select>
          </div>

          <div className="text-sm text-gray-400 mb-2">
            {team.players.length} players
          </div>

          {/* FPL Player Assignment */}
          {fplData && onPlayerUpdate && (
            <div className="mt-3">
              <button
                onClick={() => {
                  // For demo, assign to first player without FPL data
                  const playerToAssign = team.players.find(p => !p.fplPlayerId);
                  if (playerToAssign) {
                    handleAssignFPLPlayer(index, playerToAssign);
                  }
                }}
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded transition"
              >
                Assign FPL Players
              </button>
              <div className="mt-2 text-xs text-gray-500">
                {team.players.filter(p => p.fplPlayerId).length} of {team.players.length} assigned
              </div>
            </div>
          )}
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

      {/* FPL Status */}
      {fplData && (
        <div className="border-t border-gray-700 pt-4 mt-4">
          <h3 className="text-sm font-semibold mb-2 text-green-400">FPL Data Loaded</h3>
          <div className="text-xs text-gray-500">
            {fplData.players.length} players available
          </div>
        </div>
      )}

      {fplLoading && (
        <div className="border-t border-gray-700 pt-4 mt-4">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            Loading FPL data...
          </div>
        </div>
      )}

      {fplError && (
        <div className="border-t border-gray-700 pt-4 mt-4">
          <div className="text-sm text-red-400">
            FPL data unavailable
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {fplError}
          </div>
        </div>
      )}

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
