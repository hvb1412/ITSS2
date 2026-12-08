import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, House } from 'lucide-react'

export function Breadcrumb({ parent, current }: { parent?: { label: string; path: string }; current: string }) {
  return (
    <nav aria-label="Đường dẫn" className="breadcrumb">
      <Link to="/"><House size={16} /> Trang chủ</Link><ChevronRight size={15} aria-hidden="true" />
      {parent && <><Link to={parent.path}>{parent.label}</Link><ChevronRight size={15} aria-hidden="true" /></>}
      <span aria-current="page">{current}</span>
    </nav>
  )
}

export function PageIntro({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="page-intro">
    <div><h1>{title}</h1><p>{description}</p></div>
    {children && <div className="intro-actions">{children}</div>}
  </div>
}
