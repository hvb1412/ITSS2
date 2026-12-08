import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { MainLayout } from '@/components/layout/layout'
import { EmptyState, Loading } from '@/components/common/states'
import { Button } from '@/components/ui/button'
import { CompareProvider } from '@/contexts/compare'
import { QuizProvider } from '@/contexts/quiz'
import { HomePage } from '@/pages/home'
import { ClubsPage } from '@/pages/clubs'
import { ClubDetailPage } from '@/pages/club-detail'
import { ComparePage } from '@/pages/compare'

const QuizPage = lazy(() => import('@/pages/quiz').then(({ QuizPage }) => ({ default: QuizPage })))
const QuizResultsPage = lazy(() => import('@/pages/quiz-results').then(({ QuizResultsPage }) => ({ default: QuizResultsPage })))
const quizLoading = <div className="container inner-page"><Loading label="Đang mở bài test định hướng…" /></div>

export default function App() {
  return (
    <BrowserRouter>
      <CompareProvider>
        <QuizProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<HomePage />} />
              <Route path="clubs" element={<ClubsPage />} />
              <Route path="clubs/:id" element={<ClubDetailPage />} />
              <Route path="quiz" element={<Suspense fallback={quizLoading}><QuizPage /></Suspense>} />
              <Route path="quiz/results" element={<Suspense fallback={quizLoading}><QuizResultsPage /></Suspense>} />
              <Route path="compare" element={<ComparePage />} />
              <Route path="*" element={<div className="container inner-page">
                <EmptyState title="Không tìm thấy trang"><Button asChild><Link to="/">Về trang chủ</Link></Button></EmptyState>
              </div>} />
            </Route>
          </Routes>
          <Toaster richColors closeButton position="top-right" toastOptions={{ closeButtonAriaLabel: 'Đóng thông báo' }} />
        </QuizProvider>
      </CompareProvider>
    </BrowserRouter>
  )
}
