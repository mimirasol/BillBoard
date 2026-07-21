/**
 * Mock database persistence.
 *
 * JSON files under src/db act as the seed database. On first load each
 * collection is copied into localStorage, after which all CRUD operations
 * read & write the localStorage copy — so the JSON files behave like a
 * writable mock DB for the lifetime of the browser profile.
 */
const PREFIX = "billboard.db.v4.";

export function load<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* ignore */
  }
  // seed on first run
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(seed));
  } catch {
    /* ignore */
  }
  return structuredClone(seed);
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* ignore quota */
  }
}

export function resetDatabase(): void {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k));
}
