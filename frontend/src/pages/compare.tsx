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
import { commitments, formatDate, formatDecimal, formatFee, scheduleDays, schedulePeriods } from '@/utils/labels'
import { useRemote } from '@/utils/use-remote'

function list(items: string[] | null) {
  return items?.length ? <ul className="info-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : 'Chưa có thông tin'
}

const rows: { label: string; cell: (club: Club) => ReactNode }[] = [
  { label: 'Lĩnh vực', cell: (club) => <CategoryChip category={club.category} /> },
  { label: 'Lịch sinh hoạt', cell: (club) => <>
    <div>{club.scheduleDays?.map((day) => scheduleDays[day]).join(', ') || 'Chưa có thông tin'}</div>
    {club.schedulePeriods?.length ? <div>{club.schedulePeriods.map((period) => schedulePeriods[period]).join(', ')}</div> : null}
    {club.scheduleDescription && <small className="muted">{club.scheduleDescription}</small>}
    {club.weeklyHours !== null && <div>{formatDecimal(club.weeklyHours)} giờ/tuần</div>}
  </> },
  { label: 'Chi phí', cell: (club) => formatFee(club.monthlyFee) },
  { label: 'Điều kiện tham gia', cell: (club) => list(club.requirements) },
  { label: 'Quyền lợi thành viên', cell: (club) => list(club.benefits) },
  { label: 'Mức độ cam kết', cell: (club) => club.commitmentLevel ? commitments[club.commitmentLevel] : 'Chưa có thông tin' },
  { label: 'Số sao đánh giá', cell: (club) => club.averageRating === null
    ? 'Chưa có đánh giá' : <Rating average={club.averageRating} count={club.reviewCount} stars /> },
  { label: 'Số lượt đánh giá', cell: (club) => club.reviewCount },
  { label: 'Nguồn thông tin', cell: (club) => <ClubSource club={club} /> },
  { label: 'Cập nhật gần nhất', cell: (club) => formatDate(club.lastUpdatedAt) },
]

function ComparisonTable({ ids }: { ids: string }) {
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
      <tbody>{rows.map(({ label, cell }) => <tr key={label}>
        <th scope="row">{label}</th>
        {clubs.map((club) => <td key={club.id}>{cell(club)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>
}

export function ComparePage() {
  const { selections, remove, clear } = useCompare()
  return (
    <div className="container inner-page">
      <Breadcrumb current="So sánh CLB" />
      <PageIntro title="So sánh câu lạc bộ" description="Đối chiếu lịch sinh hoạt, chi phí và điều kiện tham gia của các CLB bạn đã chọn.">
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
        ? <ComparisonTable ids={selections.map(({ id }) => id).join(',')} />
        : <EmptyState title={selections.length ? 'Chọn thêm ít nhất một câu lạc bộ' : 'Chưa có câu lạc bộ để so sánh'}
          description="Chọn 2 hoặc 3 câu lạc bộ từ danh sách để xem thông tin cạnh nhau.">
          <Button asChild><Link to="/clubs">Chọn câu lạc bộ</Link></Button>
        </EmptyState>}
    </div>
  )
}
