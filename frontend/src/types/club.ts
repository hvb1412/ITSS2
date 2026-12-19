export type Category = 'technology' | 'language' | 'skills' | 'arts' | 'sports' | 'volunteer'
export type Commitment = 'low' | 'medium' | 'high'
export type ScheduleDay = 'weekday' | 'weekend' | 'flexible'
export type SchedulePeriod = 'morning' | 'afternoon' | 'evening'
export type Department = 'technical' | 'media' | 'event' | 'hr' | 'external'

export interface ClubCardData {
  id: number
  name: string
  shortName: string | null
  category: Category | null
  summary: string
  coverImage: string | null
  tags: string[] | null
  scheduleDays: ScheduleDay[] | null
  monthlyFee: number | null
  commitmentLevel: Commitment | null
  averageRating: number | null
  reviewCount: number
  isDemo: boolean
}

export interface Club extends ClubCardData {
  description: string
  activities: string[] | null
  activityFormat: string | null
  joiningFee: number | null
  extraCosts: string | null
  skillsLearned: string[] | null
  culture: string | null
  beginnerRequirements: string | null
  departments: Department[] | null
  schedulePeriods: SchedulePeriod[] | null
  scheduleDescription: string | null
  weeklyHours: number | null
  benefits: string[] | null
  requirements: string[] | null
  achievements: string[] | null
  recruitmentPeriod: string | null
  recruitmentCriteria: string | null
  fanpageUrl: string | null
  applicationUrl: string | null
  images: string[] | null
  videoUrl: string | null
  sourceName: string | null
  sourceUrl: string | null
  lastUpdatedAt: string | null
}
