import { useState } from 'react'
import { Check, Compass, ImageOff, Plus, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCompare } from '@/contexts/compare'
import type { Category } from '@/types/club'
import { categories, categoryLabel, formatDecimal, httpUrl } from '@/utils/labels'

export function CategoryChip({ category }: { category: Category | null }) {
  return <span className={'chip theme-' + (category ? categories[category].color : 'neutral')}>{categoryLabel(category)}</span>
}

export function ClubCover({ image, name, category, demo = false }: {
  image: string | null; name: string; category: Category | null; demo?: boolean
}) {
  const [broken, setBroken] = useState<string | null>(null)
  const source = image?.startsWith('/') && !image.startsWith('//') ? image : httpUrl(image)
  const Icon = category ? categories[category].icon : Compass
  return (
    <div className={'club-cover theme-' + (category ? categories[category].color : 'neutral')}>
      {source && source !== broken
        ? <img src={source} alt={(demo ? 'Ảnh minh họa ' : 'Ảnh đại diện ') + name} loading="lazy" onError={() => setBroken(source)} />
        : <div className="cover-placeholder"><Icon size={42} /><span><ImageOff size={13} /> Chưa có ảnh</span></div>}
      {demo && <span className="cover-label">Dữ liệu minh họa</span>}
    </div>
  )
}

export function CompareToggle({ id, name, compact = false }: { id: number; name: string; compact?: boolean }) {
  const { selections, toggle } = useCompare()
  const selected = selections.some((item) => item.id === id)
  const label = selected ? 'Bỏ khỏi so sánh' : 'Thêm vào so sánh'
  const Icon = selected ? Check : Plus
  return (
    <Button type="button" variant={selected ? 'soft' : 'outline'} size={compact ? 'sm' : 'default'}
      aria-pressed={selected} aria-label={label + ' · ' + name} onClick={() => toggle({ id, name })}>
      <Icon size={17} /> {compact ? (selected ? 'Đã chọn' : 'So sánh') : label}
    </Button>
  )
}

export function Stars({ value }: { value: number }) {
  return <span className="stars" aria-label={formatDecimal(value) + ' trên 5 sao'}>
    {[1, 2, 3, 4, 5].map((index) => (
      <span className="star-cell" key={index} aria-hidden="true">
        <Star size={16} />
        <span style={{ width: Math.max(0, Math.min(1, value - index + 1)) * 100 + '%' }}>
          <Star size={16} fill="currentColor" />
        </span>
      </span>
    ))}
  </span>
}

export function Rating({ average, count, stars = false }: { average: number | null; count?: number; stars?: boolean }) {
  if (average === null) return <span className="muted">Chưa có đánh giá</span>
  return <span className="rating">
    {stars ? <Stars value={average} /> : <Star size={16} fill="currentColor" aria-hidden="true" />}
    <strong>{average.toFixed(1).replace('.', ',')}</strong>
    {count !== undefined && <span className="muted">({count} đánh giá)</span>}
  </span>
}
