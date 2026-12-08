import { Compass, ListChecks, ScanSearch, Scale, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getClubs } from '@/api/clubs'
import { Button } from '@/components/ui/button'
import { ClubCard } from '@/components/common/club-card'
import { EmptyState, ErrorState, Loading } from '@/components/common/states'
import { categories } from '@/utils/labels'
import { useRemote } from '@/utils/use-remote'

const getFeaturedClubs = (signal: AbortSignal) => getClubs('', signal)
const steps = [
  { icon: ListChecks, title: 'Bắt đầu tìm hiểu', description: 'Làm bài test định hướng hoặc khám phá theo lĩnh vực.' },
  { icon: ScanSearch, title: 'Xem thông tin chi tiết', description: 'Xem gợi ý, lịch sinh hoạt, chi phí và đánh giá của từng CLB.' },
  { icon: Scale, title: 'So sánh và lựa chọn', description: 'Đặt 2–3 CLB cạnh nhau để cân nhắc theo tiêu chí của bạn.' },
]

export function HomePage() {
  const clubs = useRemote(getFeaturedClubs)
  const featured = clubs.data?.filter((club) => club.coverImage) ?? []
  const displayed = featured.length >= 4 ? featured.slice(0, 6) : clubs.data?.slice(0, 6) ?? []
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1>Tìm câu lạc bộ<br className="hero-break" /> <span>phù hợp với bạn</span></h1>
            <p>Khám phá các câu lạc bộ, tìm hiểu thông tin chi tiết và lựa chọn môi trường phù hợp với sở thích, mục tiêu và điều kiện của bạn.</p>
            <div className="hero-actions">
              <Button size="lg" asChild><Link to="/quiz"><Sparkles size={19} /> Làm bài test định hướng</Link></Button>
              <Button size="lg" variant="outline" asChild><Link to="/clubs"><Compass size={19} /> Khám phá câu lạc bộ</Link></Button>
            </div>
          </div>
          <figure className="hero-image">
            <img src="/images/campus.webp" alt="Ảnh minh họa nhóm sinh viên trò chuyện trong khuôn viên trường" fetchPriority="high" width="1200" height="800" />
          </figure>
        </div>
      </section>
      <section className="container section category-section" aria-labelledby="categories-heading">
        <div className="section-heading">
          <div><h2 id="categories-heading">Khám phá theo lĩnh vực</h2><p>Bắt đầu từ điều bạn quan tâm.</p></div>
        </div>
        <div className="category-grid">
          {Object.entries(categories).map(([value, { label, icon: Icon, color }]) => (
            <Link className="category-tile" to={'/clubs?category=' + value} key={value}>
              <span className={'category-icon theme-' + color}><Icon size={23} strokeWidth={2} /></span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="featured-section" aria-labelledby="featured-heading">
        <div className="container section">
          <div className="section-heading">
            <div><h2 id="featured-heading">Câu lạc bộ tiêu biểu</h2><p>Khám phá hoạt động và điều kiện tham gia của từng CLB.</p></div>
            <Button variant="outline" asChild><Link to="/clubs">Xem tất cả CLB</Link></Button>
          </div>
          {clubs.loading && <Loading />}
          {clubs.error && <ErrorState message={clubs.error.message} retry={clubs.reload} />}
          {clubs.data && (displayed.length
            ? <div className="club-grid">{displayed.map((club) => <ClubCard key={club.id} club={club} />)}</div>
            : <EmptyState title="Chưa có câu lạc bộ" />)}
        </div>
      </section>
      <section className="container section steps-section" aria-labelledby="steps-heading">
        <h2 id="steps-heading">Cách sử dụng ClubMatch</h2>
        <ol className="steps-grid">
          {steps.map(({ icon: Icon, title, description }) => (
            <li key={title}><span className="category-icon theme-blue"><Icon size={23} /></span><h3>{title}</h3><p>{description}</p></li>
          ))}
        </ol>
      </section>
    </>
  )
}
