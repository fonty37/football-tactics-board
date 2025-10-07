/**
 * Player Search Modal Component
 *
 * Modal for searching and selecting FPL players to assign to pitch positions.
 */

import React, { useState, useMemo } from 'react';
import { useFPLStore, useFPLLoading, useFPLError } from '../stores/fplStore';
import type { FPLPlayer } from '../types/fpl';

interface PlayerSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPlayer: (player: FPLPlayer) => void;
  positionFilter?: number; // Optional: filter by FPL position (1=GK, 2=DEF, 3=MID, 4=FWD)
}

export const PlayerSearchModal: React.FC<PlayerSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectPlayer,
  positionFilter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState<number | undefined>(undefined);

  const { searchPlayers, getTeamById, getPositionById } = useFPLStore();
  const data = useFPLStore((state) => state.data);
  const isLoading = useFPLLoading();
  const error = useFPLError();

  // Search and filter players
  const filteredPlayers = useMemo(() => {
    return searchPlayers(searchQuery, {
      positionId: positionFilter,
      teamId: teamFilter,
    });
  }, [searchQuery, positionFilter, teamFilter, searchPlayers]);

  const handlePlayerSelect = (player: FPLPlayer) => {
    onSelectPlayer(player);
    setSearchQuery('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Select FPL Player</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="px-6 py-4 border-b border-gray-700 space-y-3">
          {/* Search input */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by player name..."
              className="w-full bg-gray-700 text-white px-4 py-2 pl-10 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              autoFocus
            />
            <svg
              className="absolute left-3 top-2.5 w-5 h-5 text-gray-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          {/* Team filter */}
          {data && (
            <div className="flex gap-2">
              <select
                value={teamFilter || ''}
                onChange={(e) =>
                  setTeamFilter(e.target.value ? Number(e.target.value) : undefined)
                }
                className="flex-1 bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500 text-sm"
              >
                <option value="">All Teams</option>
                {data.teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>

              {positionFilter && (
                <div className="px-3 py-2 bg-blue-900 text-blue-200 rounded text-sm font-medium">
                  {getPositionById(positionFilter)?.plural_name || 'All Positions'}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Player List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              <p className="mt-2 text-gray-400">Loading players...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-8">
              <p className="text-red-400">Error loading FPL data</p>
              <p className="text-sm text-gray-400 mt-1">{error}</p>
            </div>
          )}

          {!isLoading && !error && filteredPlayers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-400">No players found</p>
              <p className="text-sm text-gray-500 mt-1">
                Try adjusting your search or filters
              </p>
            </div>
          )}

          {!isLoading && !error && filteredPlayers.length > 0 && (
            <div className="space-y-2">
              {filteredPlayers.slice(0, 50).map((player) => {
                const team = getTeamById(player.team);
                const position = getPositionById(player.element_type);

                return (
                  <button
                    key={player.id}
                    onClick={() => handlePlayerSelect(player)}
                    className="w-full text-left px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded transition flex items-center justify-between group"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">
                          {player.web_name}
                        </span>
                        <span className="text-xs text-gray-400">
                          {player.first_name} {player.second_name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                        <span>{team?.short_name}</span>
                        <span>•</span>
                        <span>{position?.singular_name_short}</span>
                        <span>•</span>
                        <span>{player.total_points} pts</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-300">
                        £{(player.now_cost / 10).toFixed(1)}m
                      </div>
                      <div className="text-xs text-gray-500">
                        {player.selected_by_percent}% owned
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredPlayers.length > 50 && (
                <p className="text-center text-sm text-gray-500 py-2">
                  Showing top 50 results. Refine your search for more specific results.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-700 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
