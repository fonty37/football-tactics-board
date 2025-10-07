# FPL API Cloudflare D1 + Workers Deployment

## Overview

This document describes the Cloudflare D1 database and Workers implementation that resolves CORS issues with the Fantasy Premier League (FPL) API.

**Problem**: The official FPL API (`https://fantasy.premierleague.com/api/bootstrap-static/`) blocks CORS requests from our Cloudflare Pages deployment.

**Solution**: Created a Cloudflare D1 database backed by two Workers:
1. **fpl-data-sync**: Fetches data from FPL API and syncs to D1 database (scheduled daily)
2. **fpl-api**: Serves FPL data from D1 with CORS-enabled headers

## Architecture

```
┌─────────────────┐      Daily Sync      ┌─────────────────────┐
│   FPL API       │ ◄─────────────────── │ fpl-data-sync       │
│   (Official)    │                       │ Worker              │
└─────────────────┘                       └──────┬──────────────┘
                                                 │
                                                 │ Write
                                                 ▼
                                          ┌─────────────────┐
                                          │   D1 Database   │
                                          │   (fpl-data)    │
                                          └─────────┬───────┘
                                                    │
                                                    │ Read
                                                    ▼
┌─────────────────┐      Fetch Data      ┌─────────────────────┐
│ Frontend        │ ────────────────────► │ fpl-api Worker      │
│ (React App)     │                       │ (CORS-enabled)      │
└─────────────────┘                       └─────────────────────┘
```

## Deployed Resources

### D1 Database
- **Name**: `fpl-data`
- **Database ID**: `99ccdde9-5a72-417a-a3a5-0b2c8d4abd3b`
- **Region**: WEUR (Western Europe)
- **Tables**: `teams`, `players`, `metadata`
- **Records**: 20 teams, 743 players (as of 2025-10-07)

### Workers

#### fpl-data-sync Worker
- **URL**: `https://fpl-data-sync.contact-cab.workers.dev`
- **Purpose**: Syncs FPL data to D1 database
- **Schedule**: Daily at 3am UTC (cron: `0 3 * * *`)
- **Endpoints**:
  - `GET /sync` - Trigger manual sync
  - `GET /status` - Check sync status and metadata
- **Source**: `/workers/fpl-data-sync/src/index.ts`

#### fpl-api Worker
- **URL**: `https://fpl-api.contact-cab.workers.dev`
- **Purpose**: CORS-enabled API to serve FPL data
- **Endpoints**:
  - `GET /api/players` - Get all players (supports `?position=1-4`, `?team=1-20`, `?search=name`)
  - `GET /api/teams` - Get all teams
  - `GET /api/health` - Health check + last sync info
- **CORS**: Enabled for Cloudflare Pages and localhost
- **Cache**: 1-hour cache-control headers
- **Source**: `/workers/fpl-api/src/index.ts`

## Database Schema

```sql
-- Teams table
CREATE TABLE teams (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  code INTEGER NOT NULL
);

-- Players table
CREATE TABLE players (
  id INTEGER PRIMARY KEY,
  web_name TEXT NOT NULL,
  first_name TEXT NOT NULL,
  second_name TEXT NOT NULL,
  team_id INTEGER NOT NULL,
  element_type INTEGER NOT NULL, -- 1=GK, 2=DEF, 3=MID, 4=FWD
  now_cost INTEGER NOT NULL,
  form TEXT,
  points_per_game TEXT NOT NULL,
  total_points INTEGER NOT NULL,
  selected_by_percent TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- Metadata table
CREATE TABLE metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

## Manual Operations

### Trigger Data Sync

```bash
# Trigger manual sync
curl https://fpl-data-sync.contact-cab.workers.dev/sync

# Response:
# {"success":true,"playersCount":743,"teamsCount":20,"timestamp":"2025-10-07T10:21:10.652Z"}
```

### Check Sync Status

```bash
curl https://fpl-data-sync.contact-cab.workers.dev/status

# Response:
# {
#   "last_sync": {"value": "2025-10-07T10:21:10.652Z", "updated_at": "..."},
#   "player_count": {"value": "743", "updated_at": "..."},
#   "team_count": {"value": "20", "updated_at": "..."}
# }
```

### Check API Health

```bash
curl https://fpl-api.contact-cab.workers.dev/api/health

# Response:
# {
#   "healthy": true,
#   "last_sync": {"value": "2025-10-07T10:21:10.652Z", "updated_at": "..."},
#   "player_count": {"value": "743", "updated_at": "..."},
#   "team_count": {"value": "20", "updated_at": "..."}
# }
```

### Query Players

```bash
# Get all players
curl https://fpl-api.contact-cab.workers.dev/api/players

# Filter by position (4 = Forward)
curl "https://fpl-api.contact-cab.workers.dev/api/players?position=4"

# Filter by team (13 = Man City)
curl "https://fpl-api.contact-cab.workers.dev/api/players?team=13"

# Search by name
curl "https://fpl-api.contact-cab.workers.dev/api/players?search=Haaland"
```

### Query Teams

```bash
curl https://fpl-api.contact-cab.workers.dev/api/teams
```

## Frontend Integration

The frontend at `/app/src/services/fplApi.ts` has been updated to use the Worker API instead of the official FPL API.

**Key Changes**:
- Changed API URL from `https://fantasy.premierleague.com/api/bootstrap-static/` to `https://fpl-api.contact-cab.workers.dev/api/players`
- Removed localStorage caching logic (D1 acts as the cache)
- Added environment variable support: `VITE_FPL_API_URL`
- Added new functions: `getAPIHealth()`, `triggerDataSync()`

## Deployment Commands

### Deploy Workers

```bash
# Deploy fpl-data-sync
cd /home/ubuntu/football-tactics-board/workers/fpl-data-sync
export CLOUDFLARE_API_TOKEN=<your-token>
wrangler deploy

# Deploy fpl-api
cd /home/ubuntu/football-tactics-board/workers/fpl-api
export CLOUDFLARE_API_TOKEN=<your-token>
wrangler deploy
```

### Update D1 Schema

```bash
# Apply schema changes
export CLOUDFLARE_API_TOKEN=<your-token>
wrangler d1 execute fpl-data --remote --file=/home/ubuntu/football-tactics-board/schema.sql
```

### Deploy Frontend

```bash
# Build frontend
cd /home/ubuntu/football-tactics-board/app
npm run build

# Deploy to Cloudflare Pages (automatic via GitHub integration)
# Or manually: wrangler pages deploy dist
```

## Configuration Files

### Workers Configuration

**fpl-data-sync** (`/workers/fpl-data-sync/wrangler.toml`):
```toml
name = "fpl-data-sync"
account_id = "cabe4e301ba33ce3522b595f41e55812"
compatibility_date = "2025-10-06"

[[d1_databases]]
binding = "DB"
database_name = "fpl-data"
database_id = "99ccdde9-5a72-417a-a3a5-0b2c8d4abd3b"

[triggers]
crons = ["0 3 * * *"]
```

**fpl-api** (`/workers/fpl-api/wrangler.toml`):
```toml
name = "fpl-api"
account_id = "cabe4e301ba33ce3522b595f41e55812"
compatibility_date = "2025-10-06"

[[d1_databases]]
binding = "DB"
database_name = "fpl-data"
database_id = "99ccdde9-5a72-417a-a3a5-0b2c8d4abd3b"

[vars]
ALLOWED_ORIGINS = "https://football-tactics-board.pages.dev,http://localhost:5173,http://localhost:4173"
```

## Environment Variables

### Frontend (Cloudflare Pages)

Set in Cloudflare Pages dashboard or via wrangler:

```bash
# Optional: Override Worker API URL
VITE_FPL_API_URL=https://fpl-api.contact-cab.workers.dev
```

## Monitoring & Logs

### View Worker Logs

```bash
# Tail fpl-data-sync logs
cd /home/ubuntu/football-tactics-board/workers/fpl-data-sync
wrangler tail

# Tail fpl-api logs
cd /home/ubuntu/football-tactics-board/workers/fpl-api
wrangler tail
```

### View D1 Metrics

Visit Cloudflare Dashboard:
- Navigate to: Workers & Pages > D1 > fpl-data
- View: Query performance, storage size, read/write operations

### View Worker Metrics

Visit Cloudflare Dashboard:
- Navigate to: Workers & Pages > fpl-data-sync (or fpl-api)
- View: Requests, errors, CPU time, invocations

## Troubleshooting

### CORS Errors
If CORS errors persist:
1. Verify `ALLOWED_ORIGINS` in `fpl-api` includes your deployment URL
2. Check browser console for specific error messages
3. Test API directly: `curl -H "Origin: https://your-site.pages.dev" https://fpl-api.contact-cab.workers.dev/api/players -v`

### No Data Returned
1. Check sync status: `curl https://fpl-data-sync.contact-cab.workers.dev/status`
2. Verify last sync timestamp is recent
3. Trigger manual sync: `curl https://fpl-data-sync.contact-cab.workers.dev/sync`
4. Check D1 database directly via Cloudflare Dashboard

### Stale Data
The data syncs daily at 3am UTC. To refresh immediately:
```bash
curl https://fpl-data-sync.contact-cab.workers.dev/sync
```

### Worker Deployment Fails
1. Verify account_id in wrangler.toml
2. Ensure CLOUDFLARE_API_TOKEN is set
3. Check token permissions include Workers and D1
4. Review error logs: `cat ~/.wrangler/logs/wrangler-*.log`

## Testing

### Local Development

```bash
# Start frontend dev server
cd /home/ubuntu/football-tactics-board/app
npm run dev
# Visits http://localhost:5173

# Test Worker locally
cd /home/ubuntu/football-tactics-board/workers/fpl-api
wrangler dev
# Worker runs on http://localhost:8787
```

### Production Testing

```bash
# Test API endpoints
curl https://fpl-api.contact-cab.workers.dev/api/health
curl https://fpl-api.contact-cab.workers.dev/api/teams
curl https://fpl-api.contact-cab.workers.dev/api/players

# Test CORS headers
curl -H "Origin: https://football-tactics-board.pages.dev" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -X OPTIONS \
  https://fpl-api.contact-cab.workers.dev/api/players -v
```

## Maintenance

### Daily Sync Schedule
- Automatic sync runs at 3am UTC daily
- No manual intervention required
- Check sync status: `https://fpl-data-sync.contact-cab.workers.dev/status`

### Manual Sync
Trigger manual sync when needed:
```bash
curl https://fpl-data-sync.contact-cab.workers.dev/sync
```

### Update Workers
```bash
# Make code changes in /workers/fpl-data-sync or /workers/fpl-api
# Then deploy:
cd /workers/fpl-data-sync  # or fpl-api
export CLOUDFLARE_API_TOKEN=<token>
wrangler deploy
```

### Backup D1 Data
```bash
# Export all data
export CLOUDFLARE_API_TOKEN=<token>
wrangler d1 execute fpl-data --remote --command="SELECT * FROM players" > players_backup.json
wrangler d1 execute fpl-data --remote --command="SELECT * FROM teams" > teams_backup.json
```

## Success Metrics

- Database: 20 teams, 743 players populated
- Workers: Both deployed and operational
- Sync Worker: Scheduled daily at 3am UTC
- API Worker: CORS-enabled, <500ms response times
- Frontend: No CORS errors, data loads successfully
- Health Check: `/api/health` returns healthy status

## Next Steps

1. Monitor Worker logs for errors
2. Set up alerting for failed syncs
3. Consider adding rate limiting if needed
4. Add custom domain for Workers (optional)
5. Implement caching strategies (already has 1-hour cache headers)

## Support

For issues or questions:
- Check Worker logs: `wrangler tail`
- Review D1 metrics in Cloudflare Dashboard
- Test endpoints manually with curl
- Verify CORS headers in browser DevTools Network tab

---

**Last Updated**: 2025-10-07
**Deployment Status**: ✅ Complete
**Workers Live**: ✅ Both workers deployed
**D1 Database**: ✅ Populated with 743 players, 20 teams
