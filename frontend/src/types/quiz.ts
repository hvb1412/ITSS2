import type { Category } from './club'

export type QuizGroup = 'INTEREST' | 'GOAL' | 'PERSONALITY' | 'CONDITION' | 'EXPERIENCE'
export type QuizQuestionType = 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'LIKERT_SCALE'
export type ScoreGroup = 'interest' | 'goal' | 'personality' | 'condition' | 'experience'

export interface QuizGroupMetadata {
  code: QuizGroup
  key: ScoreGroup
  label: string
  weight: number
}

export interface QuizOption {
  id: number
  content: string
  isExclusive: boolean
  value?: number
}

export interface QuizQuestion {
  id: number
  content: string
  displayOrder: number
  group: QuizGroup
  type: QuizQuestionType
  maxSelections: number | null
  options: QuizOption[]
}

export interface QuizQuestionSet {
  version: number
  groups: QuizGroupMetadata[]
  questions: QuizQuestion[]
}

export type QuizAnswer = { optionIds: number[] } | { value: number }
export type QuizAnswers = Record<number, QuizAnswer>

export type Personality = Record<'social' | 'teamwork' | 'challenge' | 'structure' | 'creativity', number>

export interface ParticipationConditions {
  availableDays: string[]
  availableTimeSlots: string[]
  weeklyHours: string | null
  monthlyBudget: string | null
  commitmentLevel: string | null
  experience: string | null
}

export interface OrientationProfile {
  title: string
  description: string
  secondaryTitles: string[]
  interests: string[]
  goals: string[]
  skills: string[]
  preferredActivities: string[]
  preferredEnvironment?: string | null
  preferredRoles: string[]
  personality: Personality
  conditions: ParticipationConditions
}

export type ParticipationStatus = 'COMPATIBLE' | 'NEEDS_CONSIDERATION' | 'UNKNOWN'

export interface ClubRecommendation {
  clubId: number
  clubName: string
  category: Category | null
  summary: string
  coverImage: string | null
  isDemo: boolean
  matchScore: number | null
  scores: Record<ScoreGroup, number | null>
  participationStatus: ParticipationStatus
  matchReasons: string[]
  considerations: string[]
  warnings: string[]
  missingInformation: string[]
}

export interface QuizResult {
  version: number
  groups: QuizGroupMetadata[]
  profile: OrientationProfile
  recommendations: ClubRecommendation[]
}
