import { BookOpenText, CodeXml, HeartHandshake, Languages, Palette, Trophy } from 'lucide-react'
import type { Category } from '@/types/club'

export const categories = {
  technology: { label: 'Học thuật & Công nghệ', icon: CodeXml, color: 'blue' },
  language: { label: 'Ngoại ngữ', icon: Languages, color: 'violet' },
  skills: { label: 'Kỹ năng & Phát triển', icon: BookOpenText, color: 'mint' },
  arts: { label: 'Nghệ thuật', icon: Palette, color: 'rose' },
  sports: { label: 'Thể thao', icon: Trophy, color: 'orange' },
  volunteer: { label: 'Tình nguyện & Cộng đồng', icon: HeartHandshake, color: 'teal' },
} as const

export const categoryLabel = (category: Category | null) => category ? categories[category].label : 'Chưa có thông tin'

export const scheduleDays = { weekday: 'Ngày thường', weekend: 'Cuối tuần', flexible: 'Linh hoạt' }
export const schedulePeriods = { morning: 'Buổi sáng', afternoon: 'Buổi chiều', evening: 'Buổi tối' }
export const commitments = { low: 'Thấp', medium: 'Trung bình', high: 'Cao' }
export const commitmentNotes = {
  low: 'Phù hợp để trải nghiệm với lịch tham gia nhẹ.',
  medium: 'Cần tham gia thường xuyên và hoàn thành phần việc đã nhận.',
  high: 'Cần dành thời gian đều đặn và chủ động đảm nhận trách nhiệm.',
}

export const feeRanges = {
  free: 'Miễn hội phí', under_100k: 'Dưới 100.000 đ', '100k_to_300k': '100.000 – 300.000 đ', over_300k: 'Trên 300.000 đ',
  unknown: 'Chưa cập nhật hội phí',
}
export const departments = {
  technical: 'Ban chuyên môn', media: 'Ban truyền thông', event: 'Ban sự kiện', hr: 'Ban nhân sự', external: 'Ban đối ngoại',
}
export const reviewerRoles = { current_member: 'Thành viên hiện tại', former_member: 'Cựu thành viên' }

const numberFormat = new Intl.NumberFormat('vi-VN')
const dayFormat = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'medium' })

export const notUpdated = 'Chưa cập nhật'

export function formatFee(fee: number | null, monthly = true) {
  if (fee == null) return notUpdated
  if (fee === 0) return monthly ? 'Miễn hội phí' : 'Miễn phí'
  return numberFormat.format(fee) + (monthly ? ' đ/tháng' : ' đ')
}

export function formatDate(date: string | null) {
  if (!date) return 'Chưa có thông tin'
  const value = new Date(date)
  return Number.isNaN(value.valueOf()) ? 'Chưa có thông tin' : dayFormat.format(value)
}

export function formatDecimal(value: number) {
  return numberFormat.format(value)
}

export function httpUrl(value: string | null | undefined) {
  if (!value) return null
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export function mediaUrl(value: string | null | undefined) {
  if (value?.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return value
  return httpUrl(value)
}
