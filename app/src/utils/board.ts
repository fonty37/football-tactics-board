import type { Board, Team, Player, TeamColors } from '../types';
import { getFormation, getJerseyNumber } from '../data/formations';
import { v4 as uuidv4 } from 'uuid';

// Default team colors
export const DEFAULT_HOME_COLORS: TeamColors = {
  fill: '#0066cc',
  stroke: '#003366',
  text: '#ffffff'
};

export const DEFAULT_AWAY_COLORS: TeamColors = {
  fill: '#cc0000',
  stroke: '#660000',
  text: '#ffffff'
};

// Create a new player from formation position
export function createPlayer(
  role: string,
  x: number,
  y: number,
  index: number
): Player {
  return {
    id: uuidv4(),
    number: getJerseyNumber(role, index),
    label: role,
    role,
    x,
    y,
    isSub: false
  };
}

// Create team with formation
export function createTeam(
  name: string,
  colors: TeamColors,
  formationCode: string,
  isAway: boolean = false
): Team {
  const formation = getFormation(formationCode);
  if (!formation) {
    throw new Error(`Formation ${formationCode} not found`);
  }

  const players: Player[] = [];
  const roleCount: { [key: string]: number } = {};

  formation.positions.forEach((pos) => {
    const roleIndex = roleCount[pos.role] || 0;
    roleCount[pos.role] = roleIndex + 1;

    // Flip x-coordinate for away team (horizontal orientation)
    const x = isAway ? 1 - pos.x : pos.x;

    players.push(createPlayer(pos.role, x, pos.y, roleIndex));
  });

  return {
    id: uuidv4(),
    name,
    colors,
    formationCode,
    players,
    attackingDirection: isAway ? 'right-to-left' : 'left-to-right' // Home attacks left-to-right, Away attacks right-to-left
  };
}

// Create a new empty board
export function createBoard(name: string = 'Untitled Tactics'): Board {
  return {
    id: uuidv4(),
    name,
    createdAt: new Date(),
    updatedAt: new Date(),
    pitch: {
      mode: 'full',
      orientation: 'left',
      zoom: 1,
      pan: { x: 0, y: 0 }
    },
    teams: [
      createTeam('Home', DEFAULT_HOME_COLORS, '4-3-3', false),
      createTeam('Away', DEFAULT_AWAY_COLORS, '4-3-3', true)
    ],
    ball: { x: 0.5, y: 0.5 },
    drawings: []
  };
}

// Update team formation
export function updateTeamFormation(
  team: Team,
  formationCode: string,
  isAway: boolean = false
): Team {
  const newTeam = createTeam(team.name, team.colors, formationCode, isAway);

  // Preserve custom player names/numbers if they exist
  newTeam.players.forEach((newPlayer, index) => {
    if (team.players[index]) {
      newPlayer.label = team.players[index].label;
      newPlayer.number = team.players[index].number;
    }
  });

  return { ...newTeam, id: team.id, attackingDirection: team.attackingDirection };
}

// Update team attacking direction and flip players accordingly
export function updateTeamAttackingDirection(
  team: Team,
  newDirection: 'left-to-right' | 'right-to-left'
): Team {
  // If direction hasn't changed, return as is
  if (team.attackingDirection === newDirection) {
    return team;
  }

  // Flip all player x positions horizontally
  const flippedPlayers = team.players.map(player => ({
    ...player,
    x: 1 - player.x // Mirror across vertical centerline
  }));

  return {
    ...team,
    attackingDirection: newDirection,
    players: flippedPlayers
  };
}

// Validate player position is within bounds
export function clampPosition(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(1, x)),
    y: Math.max(0, Math.min(1, y))
  };
}

// Convert normalized coordinates to canvas pixels
export function normalizedToCanvas(
  normalized: { x: number; y: number },
  canvasWidth: number,
  canvasHeight: number,
  zoom: number = 1,
  pan: { x: number; y: number } = { x: 0, y: 0 }
): { x: number; y: number } {
  return {
    x: normalized.x * canvasWidth * zoom + pan.x,
    y: normalized.y * canvasHeight * zoom + pan.y
  };
}

// Convert canvas pixels to normalized coordinates
export function canvasToNormalized(
  canvas: { x: number; y: number },
  canvasWidth: number,
  canvasHeight: number,
  zoom: number = 1,
  pan: { x: number; y: number } = { x: 0, y: 0 }
): { x: number; y: number } {
  return {
    x: (canvas.x - pan.x) / (canvasWidth * zoom),
    y: (canvas.y - pan.y) / (canvasHeight * zoom)
  };
}

// Serialize board to JSON
export function serializeBoard(board: Board): string {
  return JSON.stringify(board, null, 2);
}

// Deserialize board from JSON with validation
export function deserializeBoard(json: string): Board {
  try {
    const data = JSON.parse(json);

    // Validate required fields
    if (!data.id || !data.name || !data.teams || !Array.isArray(data.teams)) {
      throw new Error('Invalid board data structure');
    }

    if (data.teams.length !== 2) {
      throw new Error('Board must have exactly 2 teams');
    }

    // Convert date strings back to Date objects
    data.createdAt = new Date(data.createdAt);
    data.updatedAt = new Date(data.updatedAt);

    // Validate and clamp all positions, add default attackingDirection if missing
    data.teams.forEach((team: Team, index: number) => {
      // Migration: Add attackingDirection if it doesn't exist (for backward compatibility)
      if (!team.attackingDirection) {
        team.attackingDirection = index === 0 ? 'left-to-right' : 'right-to-left';
      }
      // Migration: Convert old vertical direction values to new horizontal
      if (team.attackingDirection === 'up' as any) {
        team.attackingDirection = 'left-to-right';
      }
      if (team.attackingDirection === 'down' as any) {
        team.attackingDirection = 'right-to-left';
      }

      team.players.forEach((player: Player) => {
        const clamped = clampPosition(player.x, player.y);
        player.x = clamped.x;
        player.y = clamped.y;
      });
    });

    if (data.ball) {
      const clamped = clampPosition(data.ball.x, data.ball.y);
      data.ball = clamped;
    }

    return data as Board;
  } catch (error) {
    throw new Error(`Failed to parse board JSON: ${error}`);
  }
}
