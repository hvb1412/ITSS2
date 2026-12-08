import { Link, useLocation } from 'react-router-dom'
import { Scale, X } from 'lucide-react'
import { useCompare } from '@/contexts/compare'
import { Button } from '@/components/ui/button'

export function CompareBar() {
  const { selections, remove, clear } = useCompare()
  const { pathname } = useLocation()
  if (!selections.length || pathname === '/compare') return null
  return (
    <aside className="compare-dock" aria-label="Danh sách so sánh">
      <div className="container compare-dock-inner">
        <strong className="dock-count"><Scale size={20} /> Đã chọn {selections.length}/3</strong>
        <div className="compare-chips">
          {selections.map(({ id, name }) => <span key={id}>
            {name}<button type="button" aria-label={'Bỏ ' + name} onClick={() => remove(id)}><X size={15} /></button>
          </span>)}
        </div>
        <div className="dock-actions">
          <Button variant="ghost" size="sm" onClick={clear}>Xóa tất cả</Button>
          {selections.length >= 2
            ? <Button asChild><Link to="/compare">So sánh ngay</Link></Button>
            : <Button disabled title="Chọn thêm ít nhất 1 câu lạc bộ">So sánh ngay</Button>}
        </div>
      </div>
    </aside>
  )
}
