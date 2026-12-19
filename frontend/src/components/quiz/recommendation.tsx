import { BadgeCheck, ChevronDown, CircleAlert, CircleHelp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CategoryChip, ClubCover, CompareToggle } from '@/components/common/club-elements'
import { Button } from '@/components/ui/button'
import type { ClubRecommendation, QuizGroupMetadata } from '@/types/quiz'

const statuses = {
  COMPATIBLE: { label: 'Điều kiện phù hợp', color: 'mint' },
  NEEDS_CONSIDERATION: { label: 'Cần cân nhắc điều kiện', color: 'orange' },
  UNKNOWN: { label: 'Điều kiện chưa rõ', color: 'neutral' },
}

const displayScore = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })

function Reasons({ title, items, type }: { title: string; items: string[]; type: 'match' | 'gap' | 'unknown' }) {
  if (!items.length) return null
  const Icon = type === 'match' ? BadgeCheck : type === 'gap' ? CircleAlert : CircleHelp
  return <section className={'match-group match-' + type}>
    <h3><Icon size={18} aria-hidden="true" /> {title}</h3>
    <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
  </section>
}

export function RecommendedClub({ club, groups }: { club: ClubRecommendation; groups: QuizGroupMetadata[] }) {
  const { label, color } = statuses[club.participationStatus]
  const score = club.matchScore
  const path = '/clubs/' + club.clubId
  const priorityGaps = club.warnings.length ? club.warnings : club.considerations.slice(0, 2)
  const otherGaps = club.warnings.length ? club.considerations : club.considerations.slice(2)
  const otherReasons = club.matchReasons.slice(3)

  return (
    <article className="match-card orientation-recommendation">
      <div className="match-summary">
        <ClubCover image={club.coverImage} name={club.clubName} category={club.category} demo={club.isDemo} />
        <div className="match-title">
          <div className="orientation-card-tags"><CategoryChip category={club.category} />
            <span className={'chip theme-' + color}>{label}</span>
          </div>
          <h3><Link to={path}>{club.clubName}</Link></h3>
          <p>{club.summary}</p>
        </div>
        <div className="orientation-score">
          {score === null ? <span>Chưa đủ dữ liệu</span> : <>
            <strong>{score}%</strong>
            <span>Điểm phù hợp</span>
            <progress className="progress" value={score} max={100} aria-label={'Điểm phù hợp của ' + club.clubName} />
          </>}
        </div>
      </div>
      <dl className="orientation-breakdown-scores" aria-label="Điểm phù hợp theo tiêu chí">
        {groups.map(({ key, label, weight }) => <div key={key}>
          <dt>{label} <span className="muted">({weight}%)</span></dt>
          <dd>{club.scores[key] === null ? 'Thiếu dữ liệu' : displayScore.format(club.scores[key]) + '%'}</dd>
        </div>)}
      </dl>
      <div className="match-details">
        <Reasons title="Lý do phù hợp nổi bật" type="match" items={club.matchReasons.slice(0, 3)} />
        <Reasons title="Điểm cần cân nhắc" type="gap" items={priorityGaps} />
      </div>
      {(otherReasons.length > 0 || otherGaps.length > 0 || club.missingInformation.length > 0) && <details className="orientation-breakdown">
        <summary>Xem phân tích chi tiết <ChevronDown size={17} aria-hidden="true" /></summary>
        <div className="match-details">
          <Reasons title="Lý do phù hợp khác" type="match" items={otherReasons} />
          <Reasons title="Khác biệt cần cân nhắc" type="gap" items={otherGaps} />
          <Reasons title="Chưa đủ thông tin để đánh giá" type="unknown" items={club.missingInformation} />
        </div>
      </details>}
      <div className="match-actions">
        <Button asChild variant="soft"><Link to={path}>Xem chi tiết CLB</Link></Button>
        <CompareToggle id={club.clubId} name={club.clubName} />
      </div>
    </article>
  )
}
