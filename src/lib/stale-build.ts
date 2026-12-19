/**
 * Recovering from a deploy that happened while the page was open (or while its
 * HTML sat in the browser cache): the old page asks for hashed chunks that the
 * new deploy deleted, the import fails, and without this the app unmounts to a
 * blank screen. Reloading fetches the current build, which has the right names.
 *
 * A reload that doesn't fix it must not loop, so we remember when we last tried
 * and only try again after a quiet spell.
 */
const KEY = 'catan.stale-build-reload'
const QUIET_MS = 30_000

/** Reloads the page unless we already did so recently. Returns whether it did. */
export function reloadForStaleBuild(): boolean {
  let last = 0
  try {
    last = Number(sessionStorage.getItem(KEY)) || 0
  } catch {
    // No sessionStorage: we can't tell whether we just reloaded, so don't risk a loop.
    return false
  }
  if (Date.now() - last < QUIET_MS) return false
  try {
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

/** True for the errors browsers raise when a script or module chunk can't be fetched. */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|ChunkLoadError|Loading chunk/i.test(
    message,
  )
}

/** Vite fires this when a preload of a lazily loaded chunk fails. */
export function installStaleBuildRecovery() {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadForStaleBuild()) event.preventDefault()
  })
}

/**
 * Wraps a lazy import so a missing chunk reloads the page instead of throwing.
 * If a reload was already tried, the error goes on to the nearest boundary.
 */
export function importOrReload<T>(load: () => Promise<T>): () => Promise<T> {
  return () =>
    load().catch((error: unknown) => {
      if (isChunkLoadError(error) && reloadForStaleBuild()) {
        // The page is going away; never settle, so nothing renders an error meanwhile.
        return new Promise<T>(() => {})
      }
      throw error
    })
}
