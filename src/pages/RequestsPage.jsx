import { useCallback, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Check, ChevronLeft, ChevronRight, Clock3, X } from 'lucide-react'
import { Avatar, EmptyState, ErrorState, LoadingState, PageHeading, StatusBadge } from '../components/UI.jsx'
import useApi from '../hooks/useApi.js'
import api, { getErrorMessage } from '../services/api.js'

const unwrap = (response) => response.data.data

export default function RequestsPage() {
  const [tab, setTab] = useState('received')
  const [page, setPage] = useState(0)
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const loadRequests = useCallback(async () => unwrap(await api.get(`/api/requests/${tab}?page=${page}&size=10`)), [tab, page])
  const { data, loading, error, refresh } = useApi(loadRequests)
  const requests = data?.content || []

  function changeTab(nextTab) {
    setTab(nextTab)
    setPage(0)
    setActionError('')
  }

  async function performAction(request, action) {
    setActionError('')
    setBusyId(request.id)
    try {
      await api.patch(`/api/requests/${request.id}/${action}`)
      refresh()
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="KEEP THE EXCHANGE MOVING" title="Exchange requests" description="Review invitations, follow up on requests you sent, and stay in the loop." />
      <div className="tab-row" role="tablist" aria-label="Request type">
        <button type="button" role="tab" aria-selected={tab === 'received'} className={`tab-button ${tab === 'received' ? 'tab-active' : ''}`} onClick={() => changeTab('received')}><ArrowDownLeft size={16} /> Received</button>
        <button type="button" role="tab" aria-selected={tab === 'sent'} className={`tab-button ${tab === 'sent' ? 'tab-active' : ''}`} onClick={() => changeTab('sent')}><ArrowUpRight size={16} /> Sent</button>
      </div>
      <section className="panel-card request-panel">
        <div className="panel-heading request-panel-heading"><div><span className="eyebrow">{tab === 'received' ? 'IN YOUR INBOX' : 'OUT IN THE WORLD'}</span><h2>{tab === 'received' ? 'Requests sent to you' : 'Requests you’ve sent'}</h2></div><span className="quick-icon"><Clock3 size={19} /></span></div>
        {actionError && <div className="form-alert" role="alert">{actionError}</div>}
        {loading && <LoadingState label="Loading exchange requests…" />}
        {!loading && error && <ErrorState message={error} onRetry={refresh} />}
        {!loading && !error && !requests.length && <EmptyState title={tab === 'received' ? 'No requests waiting' : 'No requests sent yet'}>{tab === 'received' ? 'When a student invites you to exchange skills, you’ll find it here.' : 'Find a mutual skill match and send an invitation to get started.'}</EmptyState>}
        {!loading && !error && requests.length > 0 && <div className="request-list">{requests.map((request) => {
          const partnerName = tab === 'received' ? request.senderName : request.receiverName
          const college = tab === 'received' ? request.senderCollege : request.receiverCollege
          return (
            <article className="request-item" key={request.id}>
              <Avatar name={partnerName} size="normal" />
              <div className="request-main"><div className="request-name-row"><strong>{partnerName}</strong><StatusBadge status={request.status} /></div><p>{college || 'SkillBridge student'}{request.createdAt ? ` · ${new Date(request.createdAt).toLocaleDateString()}` : ''}</p>{request.message && <blockquote>“{request.message}”</blockquote>}</div>
              {request.status === 'PENDING' && <div className="request-actions">{tab === 'received' ? <><button className="button button-primary button-small" type="button" disabled={busyId === request.id} onClick={() => performAction(request, 'accept')}><Check size={14} /> Accept</button><button className="button button-light button-small" type="button" disabled={busyId === request.id} onClick={() => performAction(request, 'reject')}><X size={14} /> Decline</button></> : <button className="button button-light button-small" type="button" disabled={busyId === request.id} onClick={() => performAction(request, 'cancel')}>Cancel request</button>}</div>}
            </article>
          )
        })}</div>}
        {data?.totalPages > 1 && <div className="pagination"><span>Page {page + 1} of {data.totalPages}</span><div><button type="button" aria-label="Previous page" disabled={page === 0 || loading} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={17} /></button><button type="button" aria-label="Next page" disabled={page + 1 >= data.totalPages || loading} onClick={() => setPage((current) => current + 1)}><ChevronRight size={17} /></button></div></div>}
      </section>
      <div className="notice-strip"><span className="notice-dot" /><p>Accepting a request creates a connection between you and the other student. You can only respond to pending requests.</p></div>
    </div>
  )
}
