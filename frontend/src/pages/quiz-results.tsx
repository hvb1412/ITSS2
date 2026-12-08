import { useState } from 'react'
import { CircleHelp, RotateCcw, Scale } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Breadcrumb, PageIntro } from '@/components/common/page-intro'
import { EmptyState } from '@/components/common/states'
import { ProfileOverview } from '@/components/quiz/profile'
import { RecommendedClub } from '@/components/quiz/recommendation'
import { Button } from '@/components/ui/button'
import { useCompare } from '@/contexts/compare'
import { useQuiz } from '@/contexts/quiz'
import '@/components/quiz/orientation.css'

export function QuizResultsPage() {
  const { results, reset } = useQuiz()
  const { selections } = useCompare()
  const [showAll, setShowAll] = useState(false)
  const clubs = results?.recommendations ?? []
  const visibleClubs = showAll ? clubs : clubs.slice(0, 3)
  const rankedClubs = clubs.filter(({ matchScore }) => matchScore !== null)
  const noHighMatch = rankedClubs.every(({ matchScore }) => (matchScore ?? 0) < 80)

  return (
    <div className="container inner-page">
      <Breadcrumb current="Kết quả định hướng" parent={{ path: '/quiz', label: 'Bài test định hướng' }} />
      {results === null
        ? <EmptyState title="Bạn chưa có kết quả định hướng" description="Hoàn thành bài test để xem hồ sơ và gợi ý câu lạc bộ.">
          <Button asChild><Link to="/quiz">Bắt đầu bài test</Link></Button>
        </EmptyState>
        : <>
          <PageIntro title="Kết quả định hướng"
            description="Khám phá những xu hướng trong câu trả lời của bạn và xem câu lạc bộ nào phù hợp với mục tiêu, sở thích và lịch tham gia.">
            <Button asChild variant="outline" onClick={reset}><Link to="/quiz"><RotateCcw size={17} /> Làm lại bài test</Link></Button>
          </PageIntro>
          <ProfileOverview profile={results.profile} />
          <section className="orientation-clubs" aria-labelledby="recommended-clubs">
            <div className="section-heading">
              <div><h2 id="recommended-clubs">Câu lạc bộ được đề xuất</h2>
                <p>Điểm tổng hợp từ 5 nhóm tiêu chí. Xem cả điều kiện tham gia để cân nhắc lựa chọn.</p>
              </div>
            </div>
            {!clubs.length ? <EmptyState title="Chưa có câu lạc bộ để gợi ý"
              description="Hồ sơ định hướng của bạn vẫn có thể dùng để tìm hiểu các câu lạc bộ sau này." /> : <>
              {noHighMatch && <p className="orientation-result-note">
                <CircleHelp size={19} aria-hidden="true" />
                {rankedClubs.length
                  ? 'Chưa có CLB đạt mức phù hợp cao. Bạn có thể tham khảo những lựa chọn gần nhất dưới đây.'
                  : 'Chưa đủ dữ liệu để tính điểm phù hợp cho các CLB hiện có.'}
              </p>}
              <div className="match-list" id="orientation-recommendations">
                {visibleClubs.map((club) => <RecommendedClub key={club.clubId} club={club} groups={results.groups} />)}
              </div>
            </>}
            <div className="orientation-next-actions">
              {clubs.length > 3 && <Button onClick={() => setShowAll(!showAll)} aria-expanded={showAll} aria-controls="orientation-recommendations">
                {showAll ? 'Chỉ xem 3 gợi ý đầu' : 'Xem thêm ' + (clubs.length - 3) + ' CLB'}
              </Button>}
              <Button asChild variant="outline"><Link to="/clubs">Khám phá toàn bộ CLB</Link></Button>
              {selections.length > 0 && <Button asChild variant="soft"><Link to="/compare"><Scale size={17} /> Mở bảng so sánh</Link></Button>}
            </div>
          </section>
        </>}
    </div>
  )
}
