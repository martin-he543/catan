import { Component, type ErrorInfo, type ReactNode } from 'react'
import { isChunkLoadError } from '../lib/stale-build'

type Props = { children: ReactNode }
type State = { error: Error | null }

/**
 * Catches a render error and shows what happened, instead of React unmounting
 * the whole tree and leaving a blank page. Give it a `key` (the route) so moving
 * to another page clears the error.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page crashed:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    const stale = isChunkLoadError(error)
    return (
      <div role="alert" className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl font-bold">
          {stale ? 'The site has been updated' : 'Something went wrong'}
        </h1>
        <p className="mt-3 text-sea-100/70">
          {stale
            ? 'Part of this page belongs to an older version. Reloading picks up the new one.'
            : 'This page hit an error. Reloading usually sorts it out.'}
        </p>
        {!stale && (
          <pre className="mx-auto mt-4 max-w-full overflow-x-auto rounded-xl bg-black/30 p-3 text-left font-mono text-xs text-sea-200">
            {error.message}
          </pre>
        )}
        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-sea-400 px-5 py-3 font-display font-semibold text-sea-950"
          >
            Reload
          </button>
          <a
            href={import.meta.env.BASE_URL}
            className="rounded-xl border border-white/15 px-5 py-3 font-display font-semibold"
          >
            Back to the start
          </a>
        </div>
      </div>
    )
  }
}
