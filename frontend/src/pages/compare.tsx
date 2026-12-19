import { useCallback, type ReactNode } from 'react'
import { Scale, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { compareClubs } from '@/api/clubs'
import { CategoryChip, ClubCover, Rating } from '@/components/common/club-elements'
import { ClubSource } from '@/components/common/club-source'
import { Breadcrumb, PageIntro } from '@/components/common/page-intro'
import { EmptyState, ErrorState, Loading } from '@/components/common/states'
import { Button } from '@/components/ui/button'
import { useCompare } from '@/contexts/compare'
import type { Club } from '@/types/club'
import { commitments, formatDate, formatDecimal, formatFee, notUpdated, scheduleDays, schedulePeriods } from '@/utils/labels'
import { useStoredState } from '@/utils/storage'
import { useRemote } from '@/utils/use-remote'

function list(items: string[] | null) {
  return items?.length ? <ul className="info-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : notUpdated
}

const sorted = (items: string[] | null) => [...(items ?? [])].sort()

const rows: { id: string; label: string; cell: (club: Club) => ReactNode; value?: (club: Club) => unknown }[] = [
  { id: 'category', label: 'Lĩnh vực', cell: (club) => <CategoryChip category={club.category} /> },
  { id: 'activities', label: 'Hoạt động thường xuyên', cell: (club) => list(club.activities), value: (club) => sorted(club.activities) },
  { id: 'activity-format', label: 'Hình thức sinh hoạt', cell: (club) => club.activityFormat || notUpdated, value: (club) => club.activityFormat },
  { id: 'schedule', label: 'Lịch sinh hoạt',
    value: (club) => [sorted(club.scheduleDays), sorted(club.schedulePeriods), club.scheduleDescription, club.weeklyHours],
    cell: (club) => <>
      <div>{club.scheduleDays?.map((day) => scheduleDays[day]).join(', ') || notUpdated}</div>
      {club.schedulePeriods?.length ? <div>{club.schedulePeriods.map((period) => schedulePeriods[period]).join(', ')}</div> : null}
      {club.scheduleDescription && <small className="muted">{club.scheduleDescription}</small>}
      {club.weeklyHours !== null && <div>{formatDecimal(club.weeklyHours)} giờ/tuần</div>}
    </>,
  },
  { id: 'fee', label: 'Hội phí hằng tháng', cell: (club) => formatFee(club.monthlyFee), value: (club) => club.monthlyFee },
  { id: 'joining-fee', label: 'Phí gia nhập', cell: (club) => formatFee(club.joiningFee, false), value: (club) => club.joiningFee },
  { id: 'extra-costs', label: 'Chi phí phát sinh', cell: (club) => club.extraCosts || notUpdated, value: (club) => club.extraCosts },
  { id: 'requirements', label: 'Điều kiện tham gia', cell: (club) => list(club.requirements), value: (club) => sorted(club.requirements) },
  { id: 'beginner', label: 'Đối với người mới', cell: (club) => club.beginnerRequirements || notUpdated, value: (club) => club.beginnerRequirements },
  { id: 'recruitment', label: 'Tiêu chí tuyển', cell: (club) => club.recruitmentCriteria || notUpdated, value: (club) => club.recruitmentCriteria },
  { id: 'culture', label: 'Văn hóa và môi trường', cell: (club) => club.culture || notUpdated, value: (club) => club.culture },
  { id: 'skills', label: 'Kỹ năng có thể học', cell: (club) => list(club.skillsLearned), value: (club) => sorted(club.skillsLearned) },
  { id: 'benefits', label: 'Quyền lợi thành viên', cell: (club) => list(club.benefits) },
  { id: 'commitment', label: 'Mức độ cam kết', cell: (club) => club.commitmentLevel ? commitments[club.commitmentLevel] : 'Chưa có thông tin' },
  { id: 'rating', label: 'Số sao đánh giá', cell: (club) => club.averageRating === null
    ? 'Chưa có đánh giá' : <Rating average={club.averageRating} stars /> },
  { id: 'review-count', label: 'Số lượt đánh giá', cell: (club) => club.reviewCount },
  { id: 'source', label: 'Nguồn thông tin', cell: (club) => <ClubSource club={club} /> },
  { id: 'last-updated', label: 'Cập nhật gần nhất', cell: (club) => formatDate(club.lastUpdatedAt) },
]

const allCriteria = rows.map(({ id }) => id)
const defaultCriteria = ['activities', 'activity-format', 'schedule', 'fee', 'joining-fee', 'extra-costs', 'requirements', 'beginner', 'culture']

function decodeCriteria(value: unknown) {
  return Array.isArray(value) ? allCriteria.filter((id) => value.includes(id)) : defaultCriteria
}

function ComparisonTable({ ids, criteria }: { ids: string; criteria: string[] }) {
  const request = useCallback((signal: AbortSignal) => compareClubs(ids, signal), [ids])
  const comparison = useRemote(request)
  if (comparison.loading) return <Loading label="Đang tải bảng so sánh…" />
  if (comparison.error) return <ErrorState message={comparison.error.message} retry={comparison.reload} />
  const clubs = comparison.data
  if (!clubs) return null

  return <div className="comparison-scroll" role="region" aria-label="Bảng so sánh câu lạc bộ" tabIndex={0}>
    <table className="comparison-table" style={{ minWidth: 145 + clubs.length * 230 }}>
      <thead><tr><th scope="col"><Scale size={20} /> Tiêu chí</th>
        {clubs.map((club) => <th scope="col" key={club.id}>
          <ClubCover image={club.coverImage} name={club.name} category={club.category} demo={club.isDemo} />
          <div className="comparison-title">{club.name}</div>
          <Button asChild size="sm" variant="soft"><Link to={'/clubs/' + club.id}>Xem chi tiết</Link></Button>
        </th>)}
      </tr></thead>
      <tbody>
        {rows.filter(({ id }) => criteria.includes(id)).map(({ id, label, cell, value }) => {
          const differs = value && new Set(clubs.map((club) => JSON.stringify(value(club)))).size > 1
          return <tr key={id} className={differs ? 'comparison-difference' : undefined}>
            <th scope="row">{label}{differs && <small>Khác nhau</small>}</th>
            {clubs.map((club) => <td key={club.id}>{cell(club)}</td>)}
          </tr>
        })}
        {!criteria.length && <tr><td colSpan={clubs.length + 1} className="muted">Chọn ít nhất một tiêu chí để so sánh.</td></tr>}
      </tbody>
    </table>
  </div>
}

export function ComparePage() {
  const { selections, remove, clear } = useCompare()
  const [criteria, setCriteria] = useStoredState('clubmatch.compare.criteria', defaultCriteria, decodeCriteria)

  function updateCriterion(id: string, checked: boolean) {
    setCriteria((current) => checked ? [...current, id] : current.filter((criterion) => criterion !== id))
  }

  return (
    <div className="container inner-page">
      <Breadcrumb current="So sánh CLB" />
      <PageIntro title="So sánh câu lạc bộ" description="Chọn các câu lạc bộ và tiêu chí bạn muốn đối chiếu.">
        <Button asChild variant="outline"><Link to="/clubs">Khám phá CLB</Link></Button>
      </PageIntro>
      {selections.length > 0 && <div className="comparison-toolbar">
        <strong><Scale size={19} /> Đã chọn {selections.length}/3</strong>
        <div className="compare-chips">
          {selections.map(({ id, name }) => <span key={id}>
            {name}<button type="button" aria-label={'Bỏ ' + name} onClick={() => remove(id)}><X size={15} /></button>
          </span>)}
        </div>
        <Button size="sm" variant="ghost" onClick={clear}>Xóa tất cả</Button>
      </div>}
      {selections.length >= 2
        ? <>
          <fieldset className="comparison-criteria">
            <legend>Tiêu chí so sánh</legend>
            <div className="comparison-criteria-options">
              {rows.map(({ id, label }) => <label key={id} className="comparison-criteria-option">
                <input type="checkbox" checked={criteria.includes(id)} onChange={(event) => updateCriterion(id, event.target.checked)} />
                {label}
              </label>)}
            </div>
            <div className="comparison-criteria-actions">
              <Button size="sm" variant="outline" disabled={criteria.length === rows.length} onClick={() => setCriteria(allCriteria)}>Chọn tất cả</Button>
              <Button size="sm" variant="ghost" disabled={!criteria.length} onClick={() => setCriteria([])}>Bỏ chọn hết</Button>
            </div>
          </fieldset>
          <ComparisonTable ids={selections.map(({ id }) => id).join(',')} criteria={criteria} />
        </>
        : <EmptyState title={selections.length ? 'Chọn thêm ít nhất một câu lạc bộ' : 'Chưa có câu lạc bộ để so sánh'}
          description="Chọn 2 hoặc 3 câu lạc bộ từ danh sách để xem thông tin cạnh nhau.">
          <Button asChild><Link to="/clubs">Chọn câu lạc bộ</Link></Button>
        </EmptyState>}
    </div>
  )
}
