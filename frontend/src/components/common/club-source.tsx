import { ExternalLink } from 'lucide-react'
import type { Club } from '@/types/club'
import { httpUrl } from '@/utils/labels'

export function ExternalLinkText({ url, label, fallback }: { url: string | null; label: string; fallback?: string }) {
  const href = httpUrl(url)
  if (!href) return fallback ? <span className="muted">{fallback}</span> : null
  return <a className="external-link" href={href} target="_blank" rel="noreferrer">{label}<ExternalLink size={15} /></a>
}

export function ClubSource({ club }: { club: Club }) {
  const sourceName = club.sourceName || 'Chưa có thông tin nguồn'
  const href = httpUrl(club.sourceUrl)
  return <div className="source-label">
    {href ? <ExternalLinkText url={href} label={club.sourceName || 'Xem nguồn thông tin'} /> : <span>{sourceName}</span>}
    {club.isDemo && <small className="muted">Quy trình demo lấy thông tin từ fanpage và gửi trưởng CLB kiểm duyệt.</small>}
  </div>
}
