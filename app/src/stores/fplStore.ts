/**
 * FPL (Fantasy Premier League) State Management
 *
 * Zustand store for managing FPL player data, loading states, and search functionality.
 */

import { create } from 'zustand';
import type { FPLData, FPLPlayer, FPLTeam, FPLPosition } from '../types/fpl';
import { getFPLData, refreshFPLData, getCacheStatus } from '../services/fplApi';

interface FPLState {
  // Data
  data: FPLData | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;

  // Actions
  fetchFPLData: () => Promise<void>;
  refreshData: () => Promise<void>;
  searchPlayers: (query: string, filters?: SearchFilters) => FPLPlayer[];
  getPlayersByPosition: (positionId: number) => FPLPlayer[];
  getPlayersByTeam: (teamId: number) => FPLPlayer[];
  getPlayerById: (playerId: number) => FPLPlayer | undefined;
  getTeamById: (teamId: number) => FPLTeam | undefined;
  getPositionById: (positionId: number) => FPLPosition | undefined;
  clearError: () => void;
}

interface SearchFilters {
  positionId?: number;
  teamId?: number;
  minCost?: number;
  maxCost?: number;
}

/**
 * FPL store with player data and search functionality
 */
export const useFPLStore = create<FPLState>((set, get) => ({
  data: null,
  isLoading: false,
  error: null,
  lastUpdated: null,

  /**
   * Fetch FPL data (uses cache if valid)
   */
  fetchFPLData: async () => {
    // Don't fetch if already loading
    if (get().isLoading) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const data = await getFPLData();
      set({
        data,
        isLoading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch FPL data';
      set({
        isLoading: false,
        error: errorMessage,
      });
      console.error('FPL fetch error:', error);
    }
  },

  /**
   * Force refresh FPL data (ignores cache)
   */
  refreshData: async () => {
    set({ isLoading: true, error: null });

    try {
      const data = await refreshFPLData();
      set({
        data,
        isLoading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to refresh FPL data';
      set({
        isLoading: false,
        error: errorMessage,
      });
      console.error('FPL refresh error:', error);
    }
  },

  /**
   * Search players by name with optional filters
   */
  searchPlayers: (query: string, filters?: SearchFilters): FPLPlayer[] => {
    const { data } = get();
    if (!data) return [];

    const lowerQuery = query.toLowerCase().trim();
    let results = data.players;

    // Filter by search query (name matching)
    if (lowerQuery) {
      results = results.filter(
        (player) =>
          player.web_name.toLowerCase().includes(lowerQuery) ||
          player.first_name.toLowerCase().includes(lowerQuery) ||
          player.second_name.toLowerCase().includes(lowerQuery)
      );
    }

    // Apply filters
    if (filters) {
      if (filters.positionId !== undefined) {
        results = results.filter((p) => p.element_type === filters.positionId);
      }

      if (filters.teamId !== undefined) {
        results = results.filter((p) => p.team === filters.teamId);
      }

      if (filters.minCost !== undefined) {
        results = results.filter((p) => p.now_cost >= filters.minCost!);
      }

      if (filters.maxCost !== undefined) {
        results = results.filter((p) => p.now_cost <= filters.maxCost!);
      }
    }

    // Sort by total points (descending)
    return results.sort((a, b) => b.total_points - a.total_points);
  },

  /**
   * Get all players by position
   * @param positionId 1=GK, 2=DEF, 3=MID, 4=FWD
   */
  getPlayersByPosition: (positionId: number): FPLPlayer[] => {
    const { data } = get();
    if (!data) return [];

    return data.players
      .filter((p) => p.element_type === positionId)
      .sort((a, b) => b.total_points - a.total_points);
  },

  /**
   * Get all players by team
   */
  getPlayersByTeam: (teamId: number): FPLPlayer[] => {
    const { data } = get();
    if (!data) return [];

    return data.players
      .filter((p) => p.team === teamId)
      .sort((a, b) => b.total_points - a.total_points);
  },

  /**
   * Get player by ID
   */
  getPlayerById: (playerId: number): FPLPlayer | undefined => {
    const { data } = get();
    if (!data) return undefined;

    return data.players.find((p) => p.id === playerId);
  },

  /**
   * Get team by ID
   */
  getTeamById: (teamId: number): FPLTeam | undefined => {
    const { data } = get();
    if (!data) return undefined;

    return data.teams.find((t) => t.id === teamId);
  },

  /**
   * Get position by ID
   */
  getPositionById: (positionId: number): FPLPosition | undefined => {
    const { data } = get();
    if (!data) return undefined;

    return data.positions.find((p) => p.id === positionId);
  },

  /**
   * Clear error state
   */
  clearError: () => {
    set({ error: null });
  },
}));

/**
 * Selector hooks for optimized component rendering
 */

export const useFPLData = () => useFPLStore((state) => state.data);
export const useFPLLoading = () => useFPLStore((state) => state.isLoading);
export const useFPLError = () => useFPLStore((state) => state.error);
export const useFPLPlayers = () => useFPLStore((state) => state.data?.players || []);
export const useFPLTeams = () => useFPLStore((state) => state.data?.teams || []);
export const useFPLPositions = () => useFPLStore((state) => state.data?.positions || []);

/**
 * Helper hook to get cache status
 */
export function useFPLCacheStatus() {
  return getCacheStatus();
}

/**
 * Auto-fetch FPL data on store initialization
 * This ensures data is loaded when the app starts
 */
if (typeof window !== 'undefined') {
  // Only run in browser environment
  const store = useFPLStore.getState();
  store.fetchFPLData().catch((error) => {
    console.error('Failed to auto-fetch FPL data on initialization:', error);
  });
}
