import { useEffect } from 'react'

export function useAutoReload(reload: () => void, intervalMs: number, enabled = true): void {
  useEffect(() => {
    if (!enabled) {
      return
    }
    const timer = setInterval(reload, intervalMs)
    return () => clearInterval(timer)
  }, [reload, intervalMs, enabled])
}
