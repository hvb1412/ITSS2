import { useState, type FormEvent } from 'react'
import { ChevronDown, Flag, PenLine, Star } from 'lucide-react'
import { toast } from 'sonner'
import { apiError } from '@/api/client'
import { createReport, createReview } from '@/api/clubs'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import type { Club } from '@/types/club'
import type { ReviewerRole } from '@/types/review'
import { reviewerRoles } from '@/utils/labels'

export function ReviewDialog({ club, onCreated }: { club: Club; onCreated: () => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (!name.trim() || !Object.hasOwn(reviewerRoles, role) || !rating || !comment.trim()) {
      setError('Hãy nhập họ tên, vai trò, số sao và nhận xét.')
      return
    }
    setError('')
    setPending(true)
    try {
      await createReview(club.id, { reviewerName: name.trim(), reviewerRole: role as ReviewerRole, rating, comment: comment.trim() })
      setOpen(false)
      setName('')
      setRole('')
      setRating(0)
      setComment('')
      onCreated()
      toast.success('Đã đăng đánh giá.')
    } catch (reason) {
      setError(apiError(reason).message)
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!pending) { setError(''); setOpen(next) } }}>
      <DialogTrigger asChild><Button variant="outline"><PenLine size={17} /> Viết đánh giá</Button></DialogTrigger>
      <DialogContent title="Viết đánh giá" description={club.name + ' · Tên, vai trò và nội dung đánh giá sẽ được hiển thị công khai.'} busy={pending}>
        <form className="dialog-form" onSubmit={submit}>
          <label className="field"><span>Họ và tên</span>
            <input value={name} maxLength={100} autoComplete="name" required onChange={(event) => setName(event.target.value)} />
          </label>
          <div className="field"><label htmlFor="review-role">Vai trò</label>
            <span className="select-wrap">
              <select id="review-role" value={role} onChange={(event) => setRole(event.target.value)} required>
                <option value="">Chọn vai trò</option>
                {Object.entries(reviewerRoles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select><ChevronDown size={17} aria-hidden="true" />
            </span>
          </div>
          <fieldset className="rating-field">
            <legend>Số sao</legend>
            <div className="rating-picker">
              {[1, 2, 3, 4, 5].map((value) => <label key={value}>
                <input type="radio" name="rating" required checked={rating === value}
                  aria-label={value + ' sao'} onChange={() => setRating(value)} />
                <Star size={28} className={value <= rating ? 'picked-star' : ''} />
              </label>)}
            </div>
          </fieldset>
          <div className="field"><label htmlFor="review-comment">Nhận xét</label>
            <small className="muted" id="review-guidance">Bạn đã tham gia hoạt động nào? Chia sẻ chi phí, thời gian dành mỗi tuần, bầu không khí và cách CLB hỗ trợ người mới.</small>
            <textarea id="review-comment" rows={4} value={comment} maxLength={500} required aria-describedby="review-guidance"
              onChange={(event) => setComment(event.target.value)} />
            <small className="character-count">{comment.length}/500</small>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <DialogClose asChild><Button variant="outline" disabled={pending}>Hủy</Button></DialogClose>
            <Button type="submit" disabled={pending}>{pending ? 'Đang gửi…' : 'Đăng đánh giá'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ReviewReportDialog({ reviewerName }: { reviewerName: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={'Báo cáo đánh giá của ' + reviewerName}>
          <Flag size={15} aria-hidden="true" /> Báo cáo đánh giá
        </Button>
      </DialogTrigger>
      <DialogContent title="Báo cáo đánh giá"
        description={'Bạn muốn đánh dấu đánh giá của ' + reviewerName + ' là không chính xác hoặc không hợp lệ?'}>
        <div className="dialog-actions">
          <DialogClose asChild><Button variant="outline">Hủy</Button></DialogClose>
          <DialogClose asChild>
            <Button onClick={() => toast.success('Đã đánh dấu đánh giá.')}>Xác nhận</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function ReportDialog({ club }: { club: Club }) {
  const [open, setOpen] = useState(false)
  const [content, setContent] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (!content.trim()) {
      setError('Hãy mô tả thông tin bị sai.')
      return
    }
    setError('')
    setPending(true)
    try {
      await createReport(club.id, content.trim())
      setOpen(false)
      setContent('')
      toast.success('Đã gửi báo cáo thông tin.')
    } catch (reason) {
      setError(apiError(reason).message)
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!pending) { setError(''); setOpen(next) } }}>
      <DialogTrigger asChild><Button variant="outline"><Flag size={17} /> Báo sai thông tin</Button></DialogTrigger>
      <DialogContent title="Báo sai thông tin" description={club.name} busy={pending}>
        <form className="dialog-form" onSubmit={submit}>
          <div className="field"><label htmlFor="report-content">Thông tin nào cần sửa?</label>
            <textarea id="report-content" rows={5} value={content} maxLength={1000} required onChange={(event) => setContent(event.target.value)}
              placeholder="Ví dụ, giờ sinh hoạt đã chuyển sang buổi sáng…" />
            <small className="character-count">{content.length}/1000</small>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <DialogClose asChild><Button variant="outline" disabled={pending}>Hủy</Button></DialogClose>
            <Button type="submit" disabled={pending}>{pending ? 'Đang gửi…' : 'Gửi báo cáo'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
