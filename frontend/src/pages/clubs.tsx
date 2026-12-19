import { useCallback, useState, type FormEvent } from 'react'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { getClubs } from '@/api/clubs'
import { ClubCard } from '@/components/common/club-card'
import { Breadcrumb, PageIntro } from '@/components/common/page-intro'
import { EmptyState, ErrorState, Loading } from '@/components/common/states'
import { Button } from '@/components/ui/button'
import { categories, commitments, feeRanges, scheduleDays } from '@/utils/labels'
import { useRemote } from '@/utils/use-remote'

const filters = [
  { key: 'category', label: 'Lĩnh vực', options: Object.entries(categories).map(([key, item]) => [key, item.label]) },
  { key: 'scheduleDay', label: 'Lịch sinh hoạt', options: Object.entries(scheduleDays) },
  { key: 'feeRange', label: 'Chi phí hằng tháng', options: Object.entries(feeRanges) },
  { key: 'commitment', label: 'Mức độ cam kết', options: Object.entries(commitments) },
]

function SearchInput({ search, onSearch }: { search: string; onSearch: (value: string) => void }) {
  const [draft, setDraft] = useState(search)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(draft.trim())
  }
  return <form className="search-form" onSubmit={submit} role="search">
    <div className="search-field">
      <Search size={21} aria-hidden="true" />
      <input type="search" aria-label="Tìm câu lạc bộ" value={draft} maxLength={150} placeholder="Tìm theo tên, tên viết tắt hoặc từ khóa…"
        onChange={(event) => setDraft(event.target.value)} />
    </div>
    <Button type="submit">Tìm kiếm</Button>
  </form>
}

function BudgetFilter({ amount, onApply }: { amount: string; onApply: (value: string) => void }) {
  const [draft, setDraft] = useState(amount)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(draft === '' ? '' : String(Number(draft)))
  }

  return <form className="budget-filter" onSubmit={submit}>
    <label className="field"><span>Hội phí tối đa (đ/tháng)</span>
      <input type="number" min={0} max={2147483647} step={1} inputMode="numeric" placeholder="Ví dụ 150000"
        value={draft} onChange={(event) => setDraft(event.target.value)} />
    </label>
    <Button type="submit" variant="outline" disabled={draft === amount}>Áp dụng</Button>
  </form>
}

export function ClubsPage() {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const search = params.get('search') ?? ''
  const budget = params.get('maxMonthlyFee') ?? ''
  const request = useCallback((signal: AbortSignal) => getClubs(query, signal), [query])
  const clubs = useRemote(request)
  const hasFilters = Boolean(search || params.has('maxMonthlyFee') || filters.some(({ key }) => params.has(key)))
  const reset = () => setParams({})
  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'feeRange') next.delete('maxMonthlyFee')
    if (key === 'maxMonthlyFee' && value) next.delete('feeRange')
    setParams(next)
  }

  return (
    <div className="container inner-page">
      <Breadcrumb current="Khám phá CLB" />
      <PageIntro title="Khám phá câu lạc bộ" description="Tìm theo sở thích, lịch sinh hoạt và điều kiện của bạn." />
      <section className="filter-panel" aria-label="Tìm kiếm và lọc">
        <SearchInput key={search} search={search} onSearch={(value) => setFilter('search', value)} />
        <div className="filters-heading">
          <h2><SlidersHorizontal size={19} /> Bộ lọc</h2>
          {hasFilters && <Button size="sm" variant="ghost" onClick={reset}><X size={16} /> Xóa bộ lọc</Button>}
        </div>
        <div className="filter-grid">
          {filters.map(({ key, label, options }) => <div className="field" key={key}>
            <label htmlFor={'filter-' + key}>{label}</label>
            <span className="select-wrap">
              <select id={'filter-' + key} value={params.get(key) ?? ''} onChange={(event) => setFilter(key, event.target.value)}>
                <option value="">Tất cả</option>
                {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <ChevronDown size={17} aria-hidden="true" />
            </span>
          </div>)}
        </div>
        <BudgetFilter key={budget + '/' + (params.get('feeRange') ?? '')} amount={budget}
          onApply={(value) => setFilter('maxMonthlyFee', value)} />
      </section>
      {clubs.loading && <Loading label="Đang tìm câu lạc bộ…" />}
      {clubs.error && <ErrorState message={clubs.error.message} retry={clubs.reload} />}
      {clubs.data && <section className="catalog-results" aria-label="Kết quả tìm kiếm">
        <h2 className="results-count" aria-live="polite">{clubs.data.length} câu lạc bộ {hasFilters && 'phù hợp'}</h2>
        {clubs.data.length > 0
          ? <div className="club-grid">{clubs.data.map((club) => <ClubCard key={club.id} club={club} />)}</div>
          : <EmptyState title={hasFilters ? 'Không tìm thấy câu lạc bộ phù hợp' : 'Chưa có câu lạc bộ'}
            description={hasFilters ? 'Thử từ khóa khác hoặc điều chỉnh bộ lọc.' : undefined}>
            {hasFilters && <Button variant="outline" onClick={reset}>Xóa bộ lọc</Button>}
          </EmptyState>}
      </section>}
    </div>
  )
}
