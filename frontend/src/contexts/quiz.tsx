import { createContext, useContext, type ReactNode } from 'react'
import { useStoredState } from '@/utils/storage'
import type { QuizAnswer, QuizAnswers, QuizResult } from '@/types/quiz'

type QuizSession = {
  version: number | null
  answers: QuizAnswers
  results: QuizResult | null
}

type QuizState = QuizSession & {
  saveAnswer: (version: number, id: number, answer: QuizAnswer) => void
  saveResults: (result: QuizResult) => void
  reset: () => void
}

const emptySession: QuizSession = { version: null, answers: {}, results: null }
const QuizContext = createContext<QuizState | null>(null)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAnswer(value: unknown): value is QuizAnswer {
  if (!isRecord(value)) return false
  if (typeof value.value === 'number') return Number.isInteger(value.value) && value.value >= 1 && value.value <= 5
  return Array.isArray(value.optionIds) && value.optionIds.length > 0 &&
    value.optionIds.every((id) => Number.isSafeInteger(id) && id > 0)
}

function decodeSession(value: unknown): QuizSession {
  if (!isRecord(value) || typeof value.version !== 'number' || !Number.isSafeInteger(value.version) || value.version < 1) {
    return emptySession
  }
  const answers: QuizAnswers = isRecord(value.answers) ? Object.fromEntries(
    Object.entries(value.answers)
      .filter((entry): entry is [string, QuizAnswer] => /^[1-9][0-9]*$/.test(entry[0]) && isAnswer(entry[1])),
  ) : {}
  const result = value.results
  const results = isRecord(result) && result.version === value.version && isRecord(result.profile) &&
    isRecord(result.profile.personality) && isRecord(result.profile.conditions) &&
    typeof result.profile.title === 'string' && Array.isArray(result.groups) && Array.isArray(result.recommendations)
    ? result as unknown as QuizResult : null
  return { version: value.version, answers, results }
}

export function QuizProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useStoredState('clubmatch.orientation', emptySession, decodeSession)

  function saveAnswer(version: number, id: number, answer: QuizAnswer) {
    setSession((current) => {
      const answers = current.version === version ? { ...current.answers } : {}
      if ('optionIds' in answer && !answer.optionIds.length) delete answers[id]
      else answers[id] = answer
      return { version, answers, results: null }
    })
  }

  function saveResults(results: QuizResult) {
    setSession((current) => current.version === results.version ? { ...current, results } : current)
  }

  return <QuizContext.Provider value={{ ...session, saveAnswer, saveResults, reset: () => setSession(emptySession) }}>
    {children}
  </QuizContext.Provider>
}

export function useQuiz() {
  const context = useContext(QuizContext)
  if (!context) throw new Error('QuizProvider is required')
  return context
}
