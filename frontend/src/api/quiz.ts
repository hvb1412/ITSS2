import { get, post } from './client'
import type { QuizAnswers, QuizQuestionSet, QuizResult } from '@/types/quiz'

export const getQuestions = (signal?: AbortSignal) => get<QuizQuestionSet>('/quiz/questions', signal)

export const matchClubs = (version: number, answers: QuizAnswers, signal?: AbortSignal) =>
  post<QuizResult>('/quiz/match', {
    version,
    answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId: Number(questionId), ...answer })),
  }, signal)
