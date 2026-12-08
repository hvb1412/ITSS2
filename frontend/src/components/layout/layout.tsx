import { useEffect, useState } from 'react'
import { Compass, Menu, Scale, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useCompare } from '@/contexts/compare'
import { CompareBar } from '@/components/common/compare-bar'

const navItems = [
  { path: '/', label: 'Trang chủ' },
  { path: '/clubs', label: 'Khám phá CLB' },
  { path: '/quiz', label: 'Bài test định hướng' },
]

function Logo() {
  return <Link className="brand" to="/" aria-label="ClubMatch – Trang chủ">
    <span className="brand-mark"><Compass size={23} strokeWidth={2.2} /></span>
    <span>Club<span className="brand-accent">Match</span></span>
  </Link>
}

function Header() {
  const { selections } = useCompare()
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <nav className={'main-nav' + (open ? ' main-nav-open' : '')} id="main-menu" aria-label="Điều hướng chính">
          {navItems.map(({ path, label }) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <NavLink className="mobile-compare" to="/compare" onClick={() => setOpen(false)}>
            So sánh CLB {selections.length > 0 && <span className="nav-count">{selections.length}</span>}
          </NavLink>
        </nav>
        <NavLink className="header-compare" to="/compare" onClick={() => setOpen(false)}>
          <Scale size={18} /> So sánh CLB {selections.length > 0 && <span className="nav-count">{selections.length}</span>}
        </NavLink>
        <button className="menu-toggle" type="button" aria-controls="main-menu" aria-expanded={open}
          aria-label={open ? 'Đóng menu' : 'Mở menu'} onClick={() => setOpen(!open)}>
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  )
}

export function MainLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main-content">Đến nội dung chính</a>
      <Header />
      <main id="main-content" className="main-content"><Outlet /></main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div><Logo /><p>Tìm câu lạc bộ phù hợp với bạn.</p></div>
          <div className="footer-credit"><strong>Nhóm かめ – Aチーム</strong><span>Môn ITSS2 · Chương trình Việt Nhật · Đại học Bách khoa Hà Nội</span></div>
        </div>
      </footer>
      <CompareBar />
    </>
  )
}
