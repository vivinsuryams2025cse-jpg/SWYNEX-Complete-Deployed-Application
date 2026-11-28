import { AlertCircle, ArrowRight, LoaderCircle, Sparkles } from 'lucide-react'

export function LoadingState({ label = 'Loading your workspace…' }) {
  return (
    <div className="state-card" role="status">
      <LoaderCircle className="spin state-icon" size={22} />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card state-error" role="alert">
      <AlertCircle size={21} />
      <span>{message}</span>
      {onRetry && <button className="text-button" type="button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Sparkles size={21} /></span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Avatar({ name = 'Student', size = 'normal' }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return <span className={`avatar avatar-${size}`} aria-label={name}>{initials || 'S'}</span>
}

export function StatusBadge({ status }) {
  const value = status || 'UNKNOWN'
  return <span className={`status-badge status-${value.toLowerCase()}`}>{value.replaceAll('_', ' ')}</span>
}

export function StatCard({ icon: Icon, label, value, note, tone = 'purple' }) {
  return (
    <article className="stat-card">
      <span className={`stat-icon tone-${tone}`}><Icon size={19} /></span>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {note && <div className="stat-note">{note}</div>}
    </article>
  )
}

export function ButtonLink({ to, children, variant = 'primary', icon: Icon = ArrowRight, ...props }) {
  return <a className={`button button-${variant}`} href={to} {...props}>{children}<Icon size={16} /></a>
}
