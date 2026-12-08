import { ClipboardList, Clock3, Compass, Lightbulb, Route, SlidersHorizontal, Sparkles, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import type { QuizGroup, QuizQuestionSet } from '@/types/quiz'

const icons = {
  INTEREST: Compass, GOAL: Route, PERSONALITY: Lightbulb, CONDITION: SlidersHorizontal, EXPERIENCE: UsersRound,
} satisfies Record<QuizGroup, typeof Compass>

export function OrientationIntro({ quiz, hasAnswers, hasResults, start }: {
  quiz: QuizQuestionSet
  hasAnswers: boolean
  hasResults: boolean
  start: (restart?: boolean) => void
}) {
  return <section className="quiz-intro">
    <span className="quiz-hero-icon"><Sparkles size={34} aria-hidden="true" /></span>
    <h1>Khám phá bản thân – Tìm CLB phù hợp</h1>
    <p>Nhận hồ sơ định hướng, biểu đồ xu hướng hoạt động và gợi ý CLB kèm những điều cần cân nhắc trước khi tham gia.</p>
    <div className="quiz-facts">
      <span><ClipboardList size={18} /> {quiz.questions.length} câu hỏi</span>
      <span><Clock3 size={18} /> Khoảng 4–6 phút</span>
    </div>
    <ul className="orientation-group-list">
      {quiz.groups.map(({ code, label }) => {
        const Icon = icons[code]
        return <li key={code}><Icon size={18} aria-hidden="true" />{label}</li>
      })}
    </ul>
    <p className="orientation-note">Kết quả bài test mang tính chất tham khảo, giúp bạn khám phá bản thân và tìm kiếm những CLB phù hợp với sở thích, mục tiêu và điều kiện cá nhân.</p>
    <div className="quiz-intro-actions">
      <Button size="lg" onClick={() => start(hasResults)}>{hasResults ? 'Làm lại bài test' : hasAnswers ? 'Tiếp tục bài test' : 'Bắt đầu bài test'}</Button>
      {hasResults ? <Button asChild size="lg" variant="outline"><Link to="/quiz/results">Xem kết quả gần nhất</Link></Button>
        : hasAnswers && <Button size="lg" variant="outline" onClick={() => start(true)}>Bắt đầu lại</Button>}
    </div>
  </section>
}
