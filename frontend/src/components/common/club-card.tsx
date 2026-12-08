import { CalendarDays, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { CategoryChip, ClubCover, CompareToggle, Rating } from './club-elements'
import type { ClubCardData } from '@/types/club'
import { formatFee, scheduleDays } from '@/utils/labels'

export function ClubCard({ club }: { club: ClubCardData }) {
  const path = '/clubs/' + club.id
  return (
    <article className="club-card">
      <Link to={path} aria-label={'Xem ' + club.name}>
        <ClubCover image={club.coverImage} name={club.name} category={club.category} demo={club.isDemo} />
      </Link>
      <div className="club-card-body">
        <CategoryChip category={club.category} />
        <h3><Link to={path}>{club.name}</Link></h3>
        <p>{club.summary}</p>
        <div className="club-metadata">
          <span><CalendarDays size={16} /> {club.scheduleDays?.map((day) => scheduleDays[day]).join(', ') || 'Chưa có lịch'}</span>
          <span><Wallet size={16} /> {formatFee(club.monthlyFee)}</span>
        </div>
        <div className="card-rating"><Rating average={club.averageRating} count={club.reviewCount} /></div>
        <div className="card-actions">
          <Button asChild size="sm" variant="soft"><Link to={path}>Xem chi tiết</Link></Button>
          <CompareToggle id={club.id} name={club.name} compact />
        </div>
      </div>
    </article>
  )
}
