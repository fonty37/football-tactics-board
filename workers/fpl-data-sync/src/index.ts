/**
 * FPL Data Sync Worker
 *
 * Fetches data from the Fantasy Premier League API and syncs it to D1 database.
 * Runs on a scheduled cron job (daily) and can be triggered manually.
 */

interface Env {
  DB: D1Database;
  FPL_API_URL: string;
}

interface FPLElement {
  id: number;
  web_name: string;
  first_name: string;
  second_name: string;
  team: number;
  element_type: number;
  now_cost: number;
  form: string | null;
  points_per_game: string;
  total_points: number;
  selected_by_percent: string;
}

interface FPLTeam {
  id: number;
  name: string;
  short_name: string;
  code: number;
}

interface FPLBootstrapResponse {
  elements: FPLElement[];
  teams: FPLTeam[];
}

interface SyncResult {
  success: boolean;
  playersCount?: number;
  teamsCount?: number;
  timestamp?: string;
  error?: string;
}

/**
 * Fetch FPL data from the official API
 */
async function fetchFPLData(apiUrl: string): Promise<FPLBootstrapResponse> {
  console.log(`Fetching FPL data from ${apiUrl}`);

  const response = await fetch(apiUrl, {
    headers: {
      'User-Agent': 'Football-Tactics-Board/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`FPL API returned ${response.status}: ${response.statusText}`);
  }

  const data: FPLBootstrapResponse = await response.json();
  console.log(`Fetched ${data.elements.length} players and ${data.teams.length} teams`);

  return data;
}

/**
 * Sync FPL data to D1 database
 */
async function syncToD1(db: D1Database, data: FPLBootstrapResponse): Promise<SyncResult> {
  const timestamp = new Date().toISOString();

  try {
    console.log('Starting database sync...');

    // Clear existing data
    await db.prepare('DELETE FROM players').run();
    await db.prepare('DELETE FROM teams').run();

    // Insert teams in batches
    console.log(`Inserting ${data.teams.length} teams...`);
    const teamBatch = data.teams.map(team =>
      db.prepare(
        'INSERT INTO teams (id, name, short_name, code) VALUES (?, ?, ?, ?)'
      ).bind(team.id, team.name, team.short_name, team.code)
    );
    await db.batch(teamBatch);

    // Insert players in batches (D1 batch limit is 1000 statements)
    console.log(`Inserting ${data.elements.length} players...`);
    const playerBatches: D1PreparedStatement[][] = [];
    const batchSize = 500;

    for (let i = 0; i < data.elements.length; i += batchSize) {
      const batch = data.elements.slice(i, i + batchSize).map(player =>
        db.prepare(
          `INSERT INTO players (
            id, web_name, first_name, second_name, team_id, element_type,
            now_cost, form, points_per_game, total_points, selected_by_percent
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          player.id,
          player.web_name,
          player.first_name,
          player.second_name,
          player.team,
          player.element_type,
          player.now_cost,
          player.form || '',
          player.points_per_game,
          player.total_points,
          player.selected_by_percent
        )
      );
      playerBatches.push(batch);
    }

    for (const batch of playerBatches) {
      await db.batch(batch);
    }

    // Update metadata
    await db.batch([
      db.prepare('UPDATE metadata SET value = ?, updated_at = ? WHERE key = ?')
        .bind(timestamp, timestamp, 'last_sync'),
      db.prepare('UPDATE metadata SET value = ?, updated_at = ? WHERE key = ?')
        .bind(data.elements.length.toString(), timestamp, 'player_count'),
      db.prepare('UPDATE metadata SET value = ?, updated_at = ? WHERE key = ?')
        .bind(data.teams.length.toString(), timestamp, 'team_count'),
    ]);

    console.log('Database sync completed successfully');

    return {
      success: true,
      playersCount: data.elements.length,
      teamsCount: data.teams.length,
      timestamp,
    };
  } catch (error) {
    console.error('Database sync failed:', error);
    throw error;
  }
}

/**
 * Get sync status from database
 */
async function getSyncStatus(db: D1Database): Promise<any> {
  const results = await db.prepare(
    'SELECT key, value, updated_at FROM metadata'
  ).all();

  const status: Record<string, any> = {};
  for (const row of results.results) {
    status[row.key as string] = {
      value: row.value,
      updated_at: row.updated_at,
    };
  }

  return status;
}

/**
 * Handle scheduled trigger (cron job)
 */
async function handleScheduled(env: Env): Promise<void> {
  console.log('=== Scheduled FPL Data Sync Started ===');

  try {
    const apiUrl = env.FPL_API_URL || 'https://fantasy.premierleague.com/api/bootstrap-static/';
    const data = await fetchFPLData(apiUrl);
    const result = await syncToD1(env.DB, data);

    console.log('=== Scheduled FPL Data Sync Completed ===');
    console.log(JSON.stringify(result));
  } catch (error) {
    console.error('=== Scheduled FPL Data Sync Failed ===');
    console.error(error);
    throw error;
  }
}

/**
 * Handle HTTP request
 */
async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle OPTIONS for CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // GET /sync - Manual sync trigger
  if (path === '/sync' && request.method === 'GET') {
    try {
      console.log('Manual sync triggered via HTTP');
      const apiUrl = env.FPL_API_URL || 'https://fantasy.premierleague.com/api/bootstrap-static/';
      const data = await fetchFPLData(apiUrl);
      const result = await syncToD1(env.DB, data);

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return new Response(JSON.stringify({
        success: false,
        error: errorMessage,
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      });
    }
  }

  // GET /status - Get sync status
  if (path === '/status' && request.method === 'GET') {
    try {
      const status = await getSyncStatus(env.DB);
      return new Response(JSON.stringify(status), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return new Response(JSON.stringify({
        success: false,
        error: errorMessage,
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      });
    }
  }

  // Default response
  return new Response(JSON.stringify({
    service: 'FPL Data Sync Worker',
    endpoints: {
      '/sync': 'Trigger manual data sync (GET)',
      '/status': 'Get sync status and metadata (GET)',
    },
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },

  async scheduled(event: ScheduledEvent, env: Env): Promise<void> {
    await handleScheduled(env);
  },
};
