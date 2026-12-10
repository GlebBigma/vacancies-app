import { afterEach, describe, expect, it, vi } from 'vitest'

import { reloadOnStaleChunk } from './reload-on-stale-chunk'

function failChunkLoad() {
  window.dispatchEvent(new Event('vite:preloadError', { cancelable: true }))
}

describe('reloadOnStaleChunk', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('reloads once and not again within ten seconds', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const reload = vi.fn()
    reloadOnStaleChunk(reload)

    failChunkLoad()
    failChunkLoad()
    expect(reload).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(10_000)
    failChunkLoad()
    expect(reload).toHaveBeenCalledTimes(2)
  })
})
