/**
 * FPL API Worker
 *
 * Provides CORS-enabled API endpoints to serve FPL data from D1 database.
 * Supports filtering and searching players.
 */

interface Env {
  DB: D1Database;
  ALLOWED_ORIGINS: string;
  RATE_LIMIT_PER_MINUTE: string;
}

interface FPLPlayer {
  id: number;
  web_name: string;
  first_name: string;
  second_name: string;
  team: number;
  element_type: number;
  now_cost: number;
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

interface FPLPosition {
  id: number;
  singular_name: string;
  plural_name: string;
  singular_name_short: string;
  plural_name_short: string;
}

interface FPLData {
  players: FPLPlayer[];
  teams: FPLTeam[];
  positions: FPLPosition[];
}

/**
 * Get CORS headers for response
 */
function getCorsHeaders(origin: string | null, allowedOrigins: string): HeadersInit {
  const origins = allowedOrigins.split(',').map(o => o.trim());

  // Check for wildcard
  if (origins.includes('*')) {
    return {
      'Access-Control-Allow-Origin': origin || '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    };
  }

  // Check for exact match or pattern match
  let allowOrigin = origins[0];

  if (origin) {
    // Exact match
    if (origins.includes(origin)) {
      allowOrigin = origin;
    }
    // Pattern match for *.epl-bets-ui.pages.dev
    else if (origin.includes('.epl-bets-ui.pages.dev') && origin.startsWith('https://')) {
      allowOrigin = origin;
    }
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin || '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

/**
 * Fetch all players from D1
 */
async function fetchPlayers(
  db: D1Database,
  filters: {
    position?: number;
    team?: number;
    search?: string;
  } = {}
): Promise<FPLPlayer[]> {
  let query = 'SELECT * FROM players WHERE 1=1';
  const params: any[] = [];

  if (filters.position) {
    query += ' AND element_type = ?';
    params.push(filters.position);
  }

  if (filters.team) {
    query += ' AND team_id = ?';
    params.push(filters.team);
  }

  if (filters.search) {
    query += ' AND (web_name LIKE ? OR first_name LIKE ? OR second_name LIKE ?)';
    const searchPattern = `%${filters.search}%`;
    params.push(searchPattern, searchPattern, searchPattern);
  }

  query += ' ORDER BY total_points DESC';

  const stmt = params.length > 0
    ? db.prepare(query).bind(...params)
    : db.prepare(query);

  const results = await stmt.all();

  return results.results.map((row: any) => ({
    id: row.id,
    web_name: row.web_name,
    first_name: row.first_name,
    second_name: row.second_name,
    team: row.team_id,
    element_type: row.element_type,
    now_cost: row.now_cost,
    points_per_game: row.points_per_game,
    total_points: row.total_points,
    selected_by_percent: row.selected_by_percent,
  }));
}

/**
 * Fetch all teams from D1
 */
async function fetchTeams(db: D1Database): Promise<FPLTeam[]> {
  const results = await db.prepare(
    'SELECT * FROM teams ORDER BY name'
  ).all();

  return results.results.map((row: any) => ({
    id: row.id,
    name: row.name,
    short_name: row.short_name,
    code: row.code,
  }));
}

/**
 * Get hardcoded positions (matches FPL API structure)
 */
function getPositions(): FPLPosition[] {
  return [
    {
      id: 1,
      singular_name: 'Goalkeeper',
      plural_name: 'Goalkeepers',
      singular_name_short: 'GKP',
      plural_name_short: 'GKP',
    },
    {
      id: 2,
      singular_name: 'Defender',
      plural_name: 'Defenders',
      singular_name_short: 'DEF',
      plural_name_short: 'DEF',
    },
    {
      id: 3,
      singular_name: 'Midfielder',
      plural_name: 'Midfielders',
      singular_name_short: 'MID',
      plural_name_short: 'MID',
    },
    {
      id: 4,
      singular_name: 'Forward',
      plural_name: 'Forwards',
      singular_name_short: 'FWD',
      plural_name_short: 'FWD',
    },
  ];
}

/**
 * Get health status
 */
async function getHealth(db: D1Database): Promise<any> {
  try {
    const metadata = await db.prepare(
      'SELECT key, value, updated_at FROM metadata'
    ).all();

    const status: Record<string, any> = {
      healthy: true,
    };

    for (const row of metadata.results) {
      status[row.key as string] = {
        value: row.value,
        updated_at: row.updated_at,
      };
    }

    return status;
  } catch (error) {
    return {
      healthy: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Handle HTTP request
 */
async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const origin = request.headers.get('Origin');
  const corsHeaders = getCorsHeaders(origin, env.ALLOWED_ORIGINS);

  // Handle OPTIONS for CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  // Only allow GET requests
  if (request.method !== 'GET') {
    return new Response(JSON.stringify({
      error: 'Method not allowed',
    }), {
      status: 405,
      headers: {
        'Content-Type': 'application/json',
        ...corsHeaders,
      },
    });
  }

  try {
    // GET /api/players
    if (path === '/api/players') {
      const position = url.searchParams.get('position');
      const team = url.searchParams.get('team');
      const search = url.searchParams.get('search');

      const filters: any = {};
      if (position) filters.position = parseInt(position);
      if (team) filters.team = parseInt(team);
      if (search) filters.search = search;

      const players = await fetchPlayers(env.DB, filters);
      const teams = await fetchTeams(env.DB);
      const positions = getPositions();

      const data: FPLData = {
        players,
        teams,
        positions,
      };

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=3600',
          ...corsHeaders,
        },
      });
    }

    // GET /api/teams
    if (path === '/api/teams') {
      const teams = await fetchTeams(env.DB);

      return new Response(JSON.stringify({ teams }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=3600',
          ...corsHeaders,
        },
      });
    }

    // GET /api/health
    if (path === '/api/health') {
      const health = await getHealth(env.DB);

      return new Response(JSON.stringify(health), {
        status: health.healthy ? 200 : 503,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          ...corsHeaders,
        },
      });
    }

    // Default response - API documentation
    return new Response(JSON.stringify({
      service: 'FPL API Worker',
      version: '1.0.0',
      endpoints: {
        'GET /api/players': 'Get all players (supports ?position=1-4, ?team=1-20, ?search=name)',
        'GET /api/teams': 'Get all teams',
        'GET /api/health': 'Health check and sync status',
      },
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        ...corsHeaders,
      },
    });
  } catch (error) {
    console.error('Request handling error:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        ...corsHeaders,
      },
    });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
