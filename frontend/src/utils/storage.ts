import { useEffect, useState } from 'react'

export function useStoredState<T>(key: string, fallback: T, decode: (value: unknown) => T) {
  const [state, setState] = useState<T>(() => {
    try {
      const value = localStorage.getItem(key)
      return value === null ? fallback : decode(JSON.parse(value))
    } catch {
      return fallback
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)) } catch { /* Storage can be unavailable. */ }
  }, [key, state])
  return [state, setState] as const
}
