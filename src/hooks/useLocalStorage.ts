import type { SavedState } from '../types';

const STORAGE_KEY = 'map-app-state';

export function saveToStorage(state: SavedState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadFromStorage(): SavedState | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SavedState;
  } catch {
    return null;
  }
}

export function hasSavedState(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null;
}
