export type ReviewerRole = 'current_member' | 'former_member'
export interface ReviewInput {
  reviewerName: string
  reviewerRole: ReviewerRole
  rating: number
  comment: string
}
export interface Review extends ReviewInput {
  id: number
  isDemo: boolean
  createdAt: string
}
export interface ReviewsData {
  averageRating: number | null
  reviewCount: number
  reviews: Review[]
}
