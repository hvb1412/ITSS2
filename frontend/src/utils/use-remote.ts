import { useEffect, useState } from 'react'
import { apiError } from '@/api/client'

type RequestState<T> = { data: T; error?: never } | { data?: never; error: ReturnType<typeof apiError> }

export function useRemote<T>(request: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [response, setResponse] = useState<{ request: typeof request; attempt: number; state: RequestState<T> }>()
  useEffect(() => {
    const controller = new AbortController()
    request(controller.signal).then(
      (data) => { if (!controller.signal.aborted) setResponse({ request, attempt, state: { data } }) },
      (reason) => { if (!controller.signal.aborted) setResponse({ request, attempt, state: { error: apiError(reason) } }) },
    )
    return () => controller.abort()
  }, [request, attempt])
  const state = response?.request === request && response.attempt === attempt ? response.state : undefined
  return { data: state?.data, error: state?.error, loading: !state, reload: () => setAttempt((value) => value + 1) }
}
