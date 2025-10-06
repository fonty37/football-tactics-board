import type { Board } from '../types';
import { deserializeBoard } from './board';

const STORAGE_KEY = 'football-tactics-board';
const AUTOSAVE_KEY = 'football-tactics-autosave';

// Save board to localStorage
export function saveBoard(board: Board, key: string = STORAGE_KEY): void {
  try {
    const json = JSON.stringify(board);
    localStorage.setItem(key, json);
  } catch (error) {
    console.error('Failed to save board:', error);
  }
}

// Load board from localStorage
export function loadBoard(key: string = STORAGE_KEY): Board | null {
  try {
    const json = localStorage.getItem(key);
    if (!json) return null;

    return deserializeBoard(json);
  } catch (error) {
    console.error('Failed to load board:', error);
    return null;
  }
}

// Auto-save board
export function autoSaveBoard(board: Board): void {
  saveBoard(board, AUTOSAVE_KEY);
}

// Load auto-saved board
export function loadAutoSave(): Board | null {
  return loadBoard(AUTOSAVE_KEY);
}

// Clear all saved boards
export function clearStorage(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(AUTOSAVE_KEY);
}

// List all saved board names
export function listSavedBoards(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('football-tactics-')) {
      keys.push(key);
    }
  }
  return keys;
}
