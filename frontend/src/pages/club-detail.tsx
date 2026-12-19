import { useCallback, type ReactNode } from 'react'
import { CalendarDays, CircleCheck, ClipboardList, Clock3, ExternalLink, Gauge, HeartHandshake, Image, ListChecks, Link2, Sparkles, Trophy, Users, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getClub, getReviews } from '@/api/clubs'
import { CategoryChip, ClubCover, CompareToggle, Rating, Stars } from '@/components/common/club-elements'
import { ClubSource, ExternalLinkText } from '@/components/common/club-source'
import { Breadcrumb } from '@/components/common/page-intro'
import { EmptyState, ErrorState, Loading } from '@/components/common/states'
import { Button } from '@/components/ui/button'
import type { Club } from '@/types/club'
import { commitments, commitmentNotes, departments, formatDate, formatDecimal, formatFee, httpUrl, mediaUrl, notUpdated, reviewerRoles, scheduleDays, schedulePeriods } from '@/utils/labels'
import { useRemote } from '@/utils/use-remote'
import { ReportDialog, ReviewDialog, ReviewReportDialog } from './club-forms'

function InfoList({ items }: { items: string[] | null }) {
  if (!items?.length) return <p className="muted">{notUpdated}</p>
  return <ul className="info-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
}

function InfoPanel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return <section className="info-panel"><h2>{icon} {title}</h2>{children}</section>
}

function ActivityMedia({ club }: { club: Club }) {
  const photos = (club.images ?? []).map(mediaUrl).filter((image) => image !== null)
  const cover = mediaUrl(club.coverImage)
  if (!photos.length && club.isDemo && cover) photos.push(cover)
  const video = mediaUrl(club.videoUrl)

  return <InfoPanel title="Hình ảnh và video" icon={<Image size={21} />}>
    {photos.length > 0 && <div className="media-grid">
      {photos.map((photo, index) => <ClubCover key={index} image={photo} name={club.name} category={club.category} demo={club.isDemo} />)}
    </div>}
    {!photos.length && <p className="muted">Hình ảnh hoạt động · {notUpdated}</p>}
    {video && /\.(mp4|webm|ogg)(?:$|[?#])/i.test(video)
      ? <video controls preload="none" poster={photos[0]} src={video} className="activity-video" aria-label={'Video giới thiệu ' + club.name} />
      : video ? <ExternalLinkText url={video} label="Xem video hoạt động" />
        : <p className="muted">Video hoạt động · {notUpdated}</p>}
  </InfoPanel>
}

function Recruitment({ club }: { club: Club }) {
  const fanpage = httpUrl(club.fanpageUrl)
  const application = httpUrl(club.applicationUrl)

  return <InfoPanel title="Điều kiện và tuyển thành viên" icon={<Users size={21} />}>
    <div className="recruitment-content">
      <div>
        <h3>Điều kiện tham gia</h3>
        {club.requirements?.length ? <ul className="recruitment-checklist">
          {club.requirements.map((item, index) => <li key={index}><CircleCheck size={17} aria-hidden="true" />{item}</li>)}
        </ul> : <p className="muted">{notUpdated}</p>}
      </div>
      <div className="recruitment-beginners">
        <Sparkles size={18} aria-hidden="true" />
        <div><h3>Dành cho người mới</h3><p>{club.beginnerRequirements || notUpdated}</p></div>
      </div>
      <dl className="recruitment-details">
        <div><dt><CalendarDays size={18} aria-hidden="true" />Thời gian tuyển</dt>
          <dd>{club.recruitmentPeriod || notUpdated}</dd></div>
        <div><dt><ClipboardList size={18} aria-hidden="true" />Tiêu chí tuyển</dt>
          <dd>{club.recruitmentCriteria || notUpdated}</dd></div>
      </dl>
      {(fanpage || application) && <div className="recruitment-links">
        {fanpage && <Button asChild variant="soft">
          <a href={fanpage} target="_blank" rel="noreferrer">Mở fanpage CLB <ExternalLink size={16} aria-hidden="true" /></a>
        </Button>}
        {application && <Button asChild variant="outline">
          <a href={application} target="_blank" rel="noreferrer">Link tuyển thành viên <ExternalLink size={16} aria-hidden="true" /></a>
        </Button>}
      </div>}
    </div>
  </InfoPanel>
}

function ClubProfile({ club }: { club: Club }) {
  const loadReviews = useCallback((signal: AbortSignal) => getReviews(String(club.id), signal), [club.id])
  const reviews = useRemote(loadReviews)

  return (
    <>
      <article className="detail-hero">
        <div className="detail-heading">
          <div className="detail-heading-tags"><CategoryChip category={club.category} />{club.shortName && <span className="chip theme-neutral">{club.shortName}</span>}</div>
          <h1>{club.name}</h1>
          <p>{club.summary}</p>
          <div className="detail-rating">
            <Rating average={reviews.data ? reviews.data.averageRating : club.averageRating}
              count={reviews.data?.reviewCount ?? club.reviewCount} stars />
          </div>
          {club.tags && <div className="tag-list">{club.tags.map((tag) => <span className="chip theme-neutral" key={tag}>{tag}</span>)}</div>}
          <CompareToggle id={club.id} name={club.name} />
        </div>
        <ClubCover image={club.coverImage} name={club.name} category={club.category} demo={club.isDemo} />
      </article>

      <div className="detail-grid">
        <div className="detail-stack">
          <InfoPanel title="Giới thiệu và hoạt động" icon={<ListChecks size={21} />}>
            <p>{club.description}</p>
            <dl className="info-dl info-dl-stacked">
              <div><dt>Hình thức sinh hoạt</dt><dd>{club.activityFormat || notUpdated}</dd></div>
              <div><dt>Hoạt động thường xuyên</dt><dd><InfoList items={club.activities} /></dd></div>
            </dl>
          </InfoPanel>
          <InfoPanel title="Kỹ năng có thể học" icon={<Sparkles size={21} />}><InfoList items={club.skillsLearned} /></InfoPanel>
          <InfoPanel title="Văn hóa và môi trường" icon={<HeartHandshake size={21} />}>
            <p>{club.culture || notUpdated}</p>
          </InfoPanel>
          <InfoPanel title="Ban ngành" icon={<Users size={21} />}>
            <InfoList items={club.departments?.map((department) => departments[department] || department) ?? null} />
          </InfoPanel>
          <InfoPanel title="Quyền lợi thành viên" icon={<CircleCheck size={21} />}><InfoList items={club.benefits} /></InfoPanel>
          <InfoPanel title="Thành tựu" icon={<Trophy size={21} />}><InfoList items={club.achievements} /></InfoPanel>
          <ActivityMedia club={club} />
          <section className="info-panel reviews-panel">
            <div className="panel-heading">
              <h2><Users size={21} /> Đánh giá từ thành viên</h2><ReviewDialog club={club} onCreated={reviews.reload} />
            </div>
            {reviews.loading && <Loading label="Đang tải đánh giá…" />}
            {reviews.error && <ErrorState message={reviews.error.message} retry={reviews.reload} />}
            {reviews.data && (reviews.data.reviewCount ? <>
              <div className="reviews-summary"><Rating average={reviews.data.averageRating} count={reviews.data.reviewCount} stars /></div>
              <ul className="review-list">{reviews.data.reviews.map((review) => {
                const name = review.isDemo ? review.reviewerName.replace(/ \(minh họa\)$/, '') : review.reviewerName
                return <li key={review.id} className="review-item">
                  <div className="review-heading">
                    <div>
                      <strong>{name}</strong>
                      <div className="review-byline">{reviewerRoles[review.reviewerRole]} · {formatDate(review.createdAt)}</div>
                    </div>
                    <Stars value={review.rating} />
                  </div>
                  <p>{review.comment}</p>
                  <div className="review-actions">
                    <ReviewReportDialog reviewerName={name} />
                  </div>
                </li>
              })}</ul>
            </> : <p className="muted">CLB này chưa có đánh giá.</p>)}
          </section>
        </div>

        <aside className="detail-stack" aria-label="Thông tin tham gia">
          <InfoPanel title="Lịch sinh hoạt" icon={<CalendarDays size={21} />}>
            <dl className="info-dl">
              <div><dt>Ngày</dt><dd>{club.scheduleDays?.map((day) => scheduleDays[day]).join(', ') || notUpdated}</dd></div>
              <div><dt>Khung giờ</dt><dd>{club.schedulePeriods?.map((period) => schedulePeriods[period]).join(', ') || notUpdated}</dd></div>
              <div><dt><Clock3 size={16} /> Thời gian</dt><dd>{club.weeklyHours === null ? notUpdated : formatDecimal(club.weeklyHours) + ' giờ/tuần'}</dd></div>
            </dl>
            {club.scheduleDescription && <p className="muted">{club.scheduleDescription}</p>}
          </InfoPanel>
          <InfoPanel title="Chi phí và cam kết" icon={<Wallet size={21} />}>
            <dl className="info-dl">
              <div><dt>Hội phí hằng tháng</dt><dd>{formatFee(club.monthlyFee)}</dd></div>
              <div><dt>Phí gia nhập</dt><dd>{formatFee(club.joiningFee, false)}</dd></div>
              <div><dt><Gauge size={16} /> Cam kết</dt><dd>{club.commitmentLevel ? commitments[club.commitmentLevel] : notUpdated}</dd></div>
            </dl>
            <dl className="info-dl info-dl-stacked">
              <div><dt>Chi phí phát sinh</dt><dd>{club.extraCosts || notUpdated}</dd></div>
            </dl>
            {club.commitmentLevel && <p className="muted">{commitmentNotes[club.commitmentLevel]}</p>}
          </InfoPanel>
          <Recruitment club={club} />
          <InfoPanel title="Nguồn thông tin" icon={<Link2 size={21} />}>
            <ClubSource club={club} />
            <p className="muted">Cập nhật gần nhất · {formatDate(club.lastUpdatedAt)}</p>
            <ReportDialog club={club} />
          </InfoPanel>
        </aside>
      </div>
    </>
  )
}

export function ClubDetailPage() {
  const { id = '' } = useParams()
  const request = useCallback((signal: AbortSignal) => getClub(id, signal), [id])
  const club = useRemote(request)
  return (
    <div className="container inner-page">
      <Breadcrumb parent={{ path: '/clubs', label: 'Khám phá CLB' }} current={club.data?.name ?? 'Chi tiết CLB'} />
      {club.loading && <Loading />}
      {club.error && ([400, 404].includes(club.error.status ?? 0)
        ? <EmptyState title="Không tìm thấy câu lạc bộ"><Button asChild><Link to="/clubs">Khám phá CLB</Link></Button></EmptyState>
        : <ErrorState message={club.error.message} retry={club.reload} />)}
      {club.data && <ClubProfile key={club.data.id} club={club.data} />}
    </div>
  )
}

