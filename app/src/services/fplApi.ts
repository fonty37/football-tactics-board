/**
 * Fantasy Premier League API Service
 *
 * Fetches player data from our Cloudflare Worker API (which serves data from D1 database).
 * This resolves CORS issues with the official FPL API.
 *
 * Worker API: https://fpl-api.contact-cab.workers.dev
 */

import type {
  FPLData,
} from '../types/fpl';

// Use Worker API URL from environment variable or default
const FPL_API_URL = import.meta.env.VITE_FPL_API_URL || 'https://fpl-api.contact-cab.workers.dev';
const API_ENDPOINT = `${FPL_API_URL}/api/players`;

/**
 * Fetch FPL data from our Worker API
 */
async function fetchFromAPI(): Promise<FPLData> {
  try {
    console.log('Fetching FPL data from Worker API...');
    const response = await fetch(API_ENDPOINT);

    if (!response.ok) {
      throw new Error(`Worker API returned ${response.status}: ${response.statusText}`);
    }

    const data: FPLData = await response.json();

    console.log(`✅ Fetched ${data.players.length} players from Worker API`);
    return data;
  } catch (error) {
    console.error('Error fetching FPL data from Worker API:', error);
    throw error;
  }
}

/**
 * Get FPL data - fetches from our Worker API (backed by D1 database)
 *
 * @returns Promise<FPLData> - FPL player, team, and position data
 * @throws Error if API fetch fails
 */
export async function getFPLData(): Promise<FPLData> {
  try {
    return await fetchFromAPI();
  } catch (error) {
    throw new Error('Unable to fetch FPL data from Worker API');
  }
}

/**
 * Force refresh FPL data
 * Note: The Worker API serves data from D1, which is synced daily.
 * To trigger a data refresh, call the sync worker directly.
 */
export async function refreshFPLData(): Promise<FPLData> {
  console.log('🔄 Fetching latest FPL data from Worker API...');
  return await fetchFromAPI();
}

/**
 * Get API health status
 */
export async function getAPIHealth(): Promise<any> {
  try {
    const response = await fetch(`${FPL_API_URL}/api/health`);
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error checking API health:', error);
    throw error;
  }
}

/**
 * Trigger manual data sync (requires sync worker)
 * This will fetch fresh data from FPL API and update D1 database
 */
export async function triggerDataSync(): Promise<any> {
  try {
    const syncURL = 'https://fpl-data-sync.contact-cab.workers.dev/sync';
    console.log('🔄 Triggering manual data sync...');
    const response = await fetch(syncURL);

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Data sync completed:', result);
    return result;
  } catch (error) {
    console.error('Error triggering data sync:', error);
    throw error;
  }
}

/**
 * Legacy cache functions - no longer needed with Worker API + D1
 * Kept for backward compatibility
 */

export function clearFPLCache(): void {
  console.log('ℹ️ Cache clearing not needed with Worker API (data cached in D1)');
}

export function getCacheStatus(): {
  hasCachedData: boolean;
  isValid: boolean;
  age: number | null;
  expiresIn: number | null;
} {
  return {
    hasCachedData: false,
    isValid: true,
    age: null,
    expiresIn: null,
  };
}
