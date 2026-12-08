import { AlertCircle, LoaderCircle, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

export function Loading({ label = 'Đang tải dữ liệu…' }: { label?: string }) {
  return <div className="state" role="status"><LoaderCircle className="animate-spin state-icon" /><p>{label}</p></div>
}

export function EmptyState({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="state">
      <SearchX className="state-icon" aria-hidden="true" />
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {children}
    </div>
  )
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="state" role="alert">
      <AlertCircle className="state-icon text-red-600" aria-hidden="true" />
      <h2>Không thể tải dữ liệu</h2><p>{message}</p>
      {retry && <Button variant="outline" onClick={retry}>Thử lại</Button>}
    </div>
  )
}
