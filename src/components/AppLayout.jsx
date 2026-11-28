import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Bell, BookOpen, ChevronDown, Compass, LayoutDashboard, LogOut,
  Menu, ShieldCheck, Sparkles, UserRound, Users, X,
} from 'lucide-react'
import { useAuth } from '../context/useAuth.js'
import { Avatar } from './UI.jsx'

const studentLinks = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore matches', icon: Compass },
  { to: '/skills', label: 'My skills', icon: BookOpen },
  { to: '/requests', label: 'Exchange requests', icon: Users },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'My profile', icon: UserRound },
]

export default function AppLayout({ children }) {
  const { session, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const navigate = useNavigate()
  const isAdmin = session?.role === 'ADMIN'
  const links = isAdmin
    ? [{ to: '/admin', label: 'Admin dashboard', icon: ShieldCheck }]
    : studentLinks

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
    } catch (error) {
      setLogoutError(error.response?.data?.message || 'You have been signed out, but the server could not invalidate this token.')
    }
    navigate('/', { replace: true })
  }

  return (
    <div className="workspace">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <NavLink className="brand sidebar-brand" to={isAdmin ? '/admin' : '/dashboard'} onClick={() => setMobileOpen(false)}>
          <span className="brand-mark"><Sparkles size={19} /></span>
          <span>skill<span>bridge</span></span>
        </NavLink>
        <div className="sidebar-caption">{isAdmin ? 'ADMIN CONSOLE' : 'STUDENT SPACE'}</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `side-link${isActive ? ' side-link-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        {!isAdmin && (
          <div className="sidebar-promo">
            <span className="promo-icon"><Sparkles size={16} /></span>
            <strong>Good things grow when shared.</strong>
            <p>Every new skill is a chance to meet someone brilliant.</p>
            <NavLink to="/explore" onClick={() => setMobileOpen(false)}>Find your people <span>↗</span></NavLink>
          </div>
        )}
        <button className="sidebar-logout" type="button" onClick={handleLogout}>
          <LogOut size={17} /> Sign out <ChevronDown size={14} className="logout-chevron" />
        </button>
      </aside>
      {mobileOpen && <button aria-label="Close navigation" className="mobile-backdrop" onClick={() => setMobileOpen(false)} />}
      <div className="workspace-main">
        <header className="topbar">
          <button className="mobile-menu" type="button" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} onClick={() => setMobileOpen((open) => !open)}>
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-separator">/</span><strong>{isAdmin ? 'Admin' : 'Student'}</strong></div>
          <div className="topbar-user">
            <span className="topbar-greeting">{session?.fullName}</span>
            <Avatar name={session?.fullName} size="small" />
          </div>
        </header>
        {logoutError && <div className="toast-error" role="alert">{logoutError}</div>}
        <main className="workspace-content">{children}</main>
        <footer className="workspace-footer"><span>© {new Date().getFullYear()} SkillBridge</span><span>Learn together. Grow together.</span></footer>
      </div>
    </div>
  )
}
