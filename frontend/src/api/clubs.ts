import { get, post } from './client'
import type { Club, ClubCardData } from '@/types/club'
import type { Review, ReviewInput, ReviewsData } from '@/types/review'

export const getClubs = (query: string, signal?: AbortSignal) =>
  get<ClubCardData[]>('/clubs' + (query ? '?' + query : ''), signal)

export const getClub = (id: string, signal?: AbortSignal) =>
  get<Club>('/clubs/' + encodeURIComponent(id), signal)

export const compareClubs = (ids: string, signal?: AbortSignal) =>
  get<Club[]>('/clubs/compare?ids=' + encodeURIComponent(ids), signal)

export const getReviews = (id: string, signal?: AbortSignal) =>
  get<ReviewsData>('/clubs/' + encodeURIComponent(id) + '/reviews', signal)

export const createReview = (id: number, review: ReviewInput) =>
  post<Review>('/clubs/' + id + '/reviews', review)

export const createReport = (id: number, content: string) =>
  post<{ id: number; createdAt: string }>('/clubs/' + id + '/reports', { content })
