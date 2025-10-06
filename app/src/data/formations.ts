import type { FormationTemplate } from '../types';

// All formations use normalized coordinates (0-1)
// x: 0 = left touchline, 1 = right touchline
// y: 0 = top goal line, 1 = bottom goal line
// For home team attacking upwards (towards y=0)

export const FORMATIONS: FormationTemplate[] = [
  {
    code: '4-3-3',
    name: '4-3-3',
    positions: [
      { role: 'GK', x: 0.5, y: 0.95 },
      { role: 'RB', x: 0.8, y: 0.75 },
      { role: 'CB', x: 0.6, y: 0.8 },
      { role: 'CB', x: 0.4, y: 0.8 },
      { role: 'LB', x: 0.2, y: 0.75 },
      { role: 'DM', x: 0.5, y: 0.6 },
      { role: 'CM', x: 0.65, y: 0.45 },
      { role: 'CM', x: 0.35, y: 0.45 },
      { role: 'RW', x: 0.8, y: 0.25 },
      { role: 'ST', x: 0.5, y: 0.15 },
      { role: 'LW', x: 0.2, y: 0.25 }
    ]
  },
  {
    code: '4-2-3-1',
    name: '4-2-3-1',
    positions: [
      { role: 'GK', x: 0.5, y: 0.95 },
      { role: 'RB', x: 0.8, y: 0.75 },
      { role: 'CB', x: 0.6, y: 0.8 },
      { role: 'CB', x: 0.4, y: 0.8 },
      { role: 'LB', x: 0.2, y: 0.75 },
      { role: 'CDM', x: 0.6, y: 0.6 },
      { role: 'CDM', x: 0.4, y: 0.6 },
      { role: 'CAM', x: 0.5, y: 0.4 },
      { role: 'RW', x: 0.75, y: 0.3 },
      { role: 'LW', x: 0.25, y: 0.3 },
      { role: 'ST', x: 0.5, y: 0.15 }
    ]
  },
  {
    code: '4-4-2',
    name: '4-4-2',
    positions: [
      { role: 'GK', x: 0.5, y: 0.95 },
      { role: 'RB', x: 0.8, y: 0.75 },
      { role: 'CB', x: 0.6, y: 0.8 },
      { role: 'CB', x: 0.4, y: 0.8 },
      { role: 'LB', x: 0.2, y: 0.75 },
      { role: 'RM', x: 0.8, y: 0.5 },
      { role: 'CM', x: 0.6, y: 0.5 },
      { role: 'CM', x: 0.4, y: 0.5 },
      { role: 'LM', x: 0.2, y: 0.5 },
      { role: 'ST', x: 0.6, y: 0.2 },
      { role: 'ST', x: 0.4, y: 0.2 }
    ]
  },
  {
    code: '3-5-2',
    name: '3-5-2',
    positions: [
      { role: 'GK', x: 0.5, y: 0.95 },
      { role: 'CB', x: 0.65, y: 0.8 },
      { role: 'CB', x: 0.5, y: 0.85 },
      { role: 'CB', x: 0.35, y: 0.8 },
      { role: 'RWB', x: 0.85, y: 0.55 },
      { role: 'CM', x: 0.6, y: 0.5 },
      { role: 'CM', x: 0.5, y: 0.55 },
      { role: 'CM', x: 0.4, y: 0.5 },
      { role: 'LWB', x: 0.15, y: 0.55 },
      { role: 'ST', x: 0.6, y: 0.2 },
      { role: 'ST', x: 0.4, y: 0.2 }
    ]
  },
  {
    code: '5-3-2',
    name: '5-3-2',
    positions: [
      { role: 'GK', x: 0.5, y: 0.95 },
      { role: 'RWB', x: 0.85, y: 0.7 },
      { role: 'CB', x: 0.65, y: 0.8 },
      { role: 'CB', x: 0.5, y: 0.85 },
      { role: 'CB', x: 0.35, y: 0.8 },
      { role: 'LWB', x: 0.15, y: 0.7 },
      { role: 'CM', x: 0.6, y: 0.5 },
      { role: 'CM', x: 0.5, y: 0.55 },
      { role: 'CM', x: 0.4, y: 0.5 },
      { role: 'ST', x: 0.6, y: 0.2 },
      { role: 'ST', x: 0.4, y: 0.2 }
    ]
  },
  {
    code: '3-4-3',
    name: '3-4-3',
    positions: [
      { role: 'GK', x: 0.5, y: 0.95 },
      { role: 'CB', x: 0.65, y: 0.8 },
      { role: 'CB', x: 0.5, y: 0.85 },
      { role: 'CB', x: 0.35, y: 0.8 },
      { role: 'RM', x: 0.8, y: 0.5 },
      { role: 'CM', x: 0.6, y: 0.55 },
      { role: 'CM', x: 0.4, y: 0.55 },
      { role: 'LM', x: 0.2, y: 0.5 },
      { role: 'RW', x: 0.75, y: 0.25 },
      { role: 'ST', x: 0.5, y: 0.15 },
      { role: 'LW', x: 0.25, y: 0.25 }
    ]
  },
  {
    code: '4-1-4-1',
    name: '4-1-4-1',
    positions: [
      { role: 'GK', x: 0.5, y: 0.95 },
      { role: 'RB', x: 0.8, y: 0.75 },
      { role: 'CB', x: 0.6, y: 0.8 },
      { role: 'CB', x: 0.4, y: 0.8 },
      { role: 'LB', x: 0.2, y: 0.75 },
      { role: 'CDM', x: 0.5, y: 0.6 },
      { role: 'RM', x: 0.8, y: 0.4 },
      { role: 'CM', x: 0.6, y: 0.45 },
      { role: 'CM', x: 0.4, y: 0.45 },
      { role: 'LM', x: 0.2, y: 0.4 },
      { role: 'ST', x: 0.5, y: 0.15 }
    ]
  }
];

// Helper function to get formation by code
export function getFormation(code: string): FormationTemplate | undefined {
  return FORMATIONS.find(f => f.code === code);
}

// Helper function to flip formation for away team (mirror y-axis)
export function flipFormation(formation: FormationTemplate): FormationTemplate {
  return {
    ...formation,
    positions: formation.positions.map(pos => ({
      ...pos,
      y: 1 - pos.y
    }))
  };
}

// Default jersey numbers for positions
export const DEFAULT_NUMBERS: { [key: string]: number } = {
  'GK': 1,
  'RB': 2,
  'CB': 4,
  'LB': 3,
  'RWB': 2,
  'LWB': 3,
  'CDM': 6,
  'DM': 6,
  'CM': 8,
  'CAM': 10,
  'RM': 7,
  'LM': 11,
  'RW': 7,
  'LW': 11,
  'ST': 9
};

// Get jersey number for a role with index (for duplicate positions)
export function getJerseyNumber(role: string, index: number): number {
  const baseNumber = DEFAULT_NUMBERS[role] || 1;

  // Handle duplicate positions
  if (index > 0) {
    const duplicateOffsets: { [key: string]: number } = {
      'CB': 1,  // 4, 5
      'CDM': 1, // 6, 7
      'CM': 2,  // 8, 10
      'ST': 1   // 9, 10
    };
    return baseNumber + (duplicateOffsets[role] || index);
  }

  return baseNumber;
}
