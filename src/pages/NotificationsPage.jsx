import { useCallback, useState } from 'react'
import { Bell, Check, CheckCheck, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { Avatar, EmptyState, ErrorState, LoadingState, PageHeading } from '../components/UI.jsx'
import useApi from '../hooks/useApi.js'
import api, { getErrorMessage } from '../services/api.js'

const unwrap = (response) => response.data.data

export default function NotificationsPage() {
  const [page, setPage] = useState(0)
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const loadNotifications = useCallback(async () => unwrap(await api.get(`/api/notifications?page=${page}&size=20`)), [page])
  const { data, loading, error, refresh } = useApi(loadNotifications)
  const notifications = data?.content || []
  const isRead = (notification) => notification.read ?? notification.isRead ?? false
  const unreadCount = notifications.filter((notification) => !isRead(notification)).length

  async function markAllRead() {
    setActionError('')
    setBusy(true)
    try {
      await api.patch('/api/notifications/read-all')
      refresh()
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function markRead(notification) {
    setActionError('')
    try {
      await api.patch(`/api/notifications/${notification.id}/read`)
      refresh()
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
    }
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="STAY IN THE LOOP" title="Notifications" description="Updates about your exchange requests and connections." action={unreadCount > 0 && <button className="button button-light button-small" type="button" onClick={markAllRead} disabled={busy}><CheckCheck size={15} /> Mark all as read</button>} />
      {actionError && <div className="form-alert" role="alert">{actionError}</div>}
      <section className="panel-card notifications-panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR UPDATES</span><h2>Recent activity {unreadCount > 0 && <span className="count-bubble">{unreadCount} new</span>}</h2></div><span className="quick-icon"><Bell size={19} /></span></div>
        {loading && <LoadingState label="Loading notifications…" />}
        {!loading && error && <ErrorState message={error} onRetry={refresh} />}
        {!loading && !error && !notifications.length && <EmptyState title="A quiet moment"><span>When something happens with your exchanges, it’ll appear here.</span></EmptyState>}
        {!loading && !error && notifications.length > 0 && <div className="notification-list">{notifications.map((notification) => <article className={`notification-item ${isRead(notification) ? '' : 'notification-unread'}`} key={notification.id}><span className={`notification-icon notification-${(notification.notificationType || 'update').toLowerCase()}`}><Sparkles size={17} /></span><div className="notification-copy"><strong>{notification.notificationType?.replaceAll('_', ' ') || 'SkillBridge update'}</strong><p>{notification.message}</p><small>{notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ''}</small></div>{!isRead(notification) && <button className="mark-read-button" type="button" aria-label="Mark notification as read" onClick={() => markRead(notification)}><Check size={16} /> <span>Mark read</span></button>}<span className="notification-avatar"><Avatar name="SkillBridge" size="tiny" /></span></article>)}</div>}
        {data?.totalPages > 1 && <div className="pagination"><span>Page {page + 1} of {data.totalPages}</span><div><button type="button" aria-label="Previous page" disabled={page === 0 || loading} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={17} /></button><button type="button" aria-label="Next page" disabled={page + 1 >= data.totalPages || loading} onClick={() => setPage((current) => current + 1)}><ChevronRight size={17} /></button></div></div>}
      </section>
    </div>
  )
}
