/**
 * localStorage that never throws. Reading it throws a SecurityError when storage
 * is blocked (sandboxed frames, some privacy settings), and writing throws when
 * it is full — either would otherwise take the page down with it.
 */
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Stores `value`, or forgets the key when `value` is null or empty. */
export function writeStored(key: string, value: string | null) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    // Storage unavailable or full: the setting just won't outlive the visit.
  }
}
