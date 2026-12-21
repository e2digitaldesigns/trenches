const PREFIX = 'trenches.';

/** Browser storage that never throws. Saving is a bonus, so the game works without it. */
export function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null');
  } catch {
    return null;
  }
}

export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage is full or turned off.
  }
}
