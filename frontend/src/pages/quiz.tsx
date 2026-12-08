import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiError } from '@/api/client'
import { getQuestions, matchClubs } from '@/api/quiz'
import { Breadcrumb } from '@/components/common/page-intro'
import { ErrorState, Loading } from '@/components/common/states'
import { OrientationIntro } from '@/components/quiz/intro'
import { isValidAnswer, QuestionInput } from '@/components/quiz/question'
import { Button } from '@/components/ui/button'
import { useQuiz } from '@/contexts/quiz'
import { useRemote } from '@/utils/use-remote'
import '@/components/quiz/orientation.css'

export function QuizPage() {
  const request = useRemote(getQuestions)
  const quiz = request.data
  const session = useQuiz()
  const [index, setIndex] = useState<number | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const submission = useRef<AbortController | null>(null)
  const navigate = useNavigate()
  const legend = useRef<HTMLLegendElement>(null)

  useEffect(() => () => submission.current?.abort(), [])

  const answers = session.version === quiz?.version ? session.answers : {}
  const questions = quiz?.questions ?? []
  const question = index === null ? undefined : questions[index]
  const validAnswers = questions.filter((item) => isValidAnswer(item, answers[item.id]))
  const lastQuestion = index === questions.length - 1
  const groupIndex = quiz?.groups.findIndex(({ code }) => code === question?.group) ?? -1

  function openQuestion(position: number) {
    setError('')
    setIndex(position)
    requestAnimationFrame(() => legend.current?.focus())
  }

  function start(restart = false) {
    if (restart) session.reset()
    const firstPending = questions.findIndex((item) => !isValidAnswer(item, answers[item.id]))
    openQuestion(restart ? 0 : firstPending < 0 ? questions.length - 1 : firstPending)
  }

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!question || !quiz || index === null || submission.current || !isValidAnswer(question, answers[question.id])) return
    if (!lastQuestion) { openQuestion(index + 1); return }
    const firstPending = questions.findIndex((item) => !isValidAnswer(item, answers[item.id]))
    if (firstPending >= 0) { openQuestion(firstPending); return }

    const controller = new AbortController()
    submission.current = controller
    setError('')
    setPending(true)
    try {
      const payload = Object.fromEntries(validAnswers.map(({ id }) => [id, answers[id]]))
      const result = await matchClubs(quiz.version, payload, controller.signal)
      if (controller.signal.aborted) return
      session.saveResults(result)
      navigate('/quiz/results')
    } catch (reason) {
      if (!controller.signal.aborted) setError(apiError(reason).message)
    } finally {
      submission.current = null
      if (!controller.signal.aborted) setPending(false)
    }
  }

  return (
    <div className="container inner-page">
      <Breadcrumb current="Bài test định hướng" />
      <div className="quiz-wrap">
        {request.loading && <Loading label="Đang tải bộ câu hỏi…" />}
        {request.error && <ErrorState message={request.error.message} retry={request.reload} />}
        {quiz && !question && <OrientationIntro quiz={quiz} hasAnswers={validAnswers.length > 0}
          hasResults={session.results?.version === quiz.version} start={start} />}
        {quiz && question && index !== null && <section className="quiz-card">
          <h1 className="sr-only">Bài test định hướng CLB</h1>
          <p className="orientation-active-group">Nhóm {groupIndex + 1}/{quiz.groups.length} · {quiz.groups[groupIndex]?.label}</p>
          <div className="quiz-progress-title">
            <span>Câu {index + 1}/{questions.length}</span>
            <span>{validAnswers.length}/{questions.length} đã trả lời</span>
          </div>
          <progress className="progress" value={validAnswers.length} max={questions.length} aria-label="Tiến độ trả lời bài test" />
          <form onSubmit={next}>
            <QuestionInput question={question} answer={answers[question.id]} legend={legend} pending={pending}
              onChange={(answer) => { setError(''); session.saveAnswer(quiz.version, question.id, answer) }} />
            {pending && <p className="orientation-request-status" role="status">Đang tính kết quả…</p>}
            {error && <p className="form-error orientation-request-status" role="alert">{error}</p>}
            <div className="quiz-controls">
              <Button variant="outline" onClick={() => index ? openQuestion(index - 1) : setIndex(null)} disabled={pending}>Quay lại</Button>
              <Button type="submit" disabled={!isValidAnswer(question, answers[question.id]) || pending}>
                {pending ? 'Đang xử lý…' : error ? 'Thử lại' : lastQuestion ? 'Xem kết quả' : 'Tiếp tục'}
              </Button>
            </div>
          </form>
        </section>}
      </div>
    </div>
  )
}
