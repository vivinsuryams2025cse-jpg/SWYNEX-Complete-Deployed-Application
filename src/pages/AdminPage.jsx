import { useCallback, useState } from 'react'
import { Activity, ChevronLeft, ChevronRight, GraduationCap, Handshake, LayoutDashboard, ShieldCheck, Users } from 'lucide-react'
import { Avatar, EmptyState, ErrorState, LoadingState, PageHeading, StatusBadge } from '../components/UI.jsx'
import useApi from '../hooks/useApi.js'
import api, { getErrorMessage } from '../services/api.js'

const unwrap = (response) => response.data.data
const adminTabs = [
  { key: 'students', label: 'Students', icon: Users },
  { key: 'skills', label: 'Skills', icon: GraduationCap },
  { key: 'requests', label: 'Requests', icon: Activity },
  { key: 'connections', label: 'Connections', icon: Handshake },
]

export default function AdminPage() {
  const [tab, setTab] = useState('students')
  const [page, setPage] = useState(0)
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const loadMetrics = useCallback(async () => unwrap(await api.get('/api/admin/dashboard')), [])
  const { data: metrics, loading: metricsLoading, error: metricsError, refresh: refreshMetrics } = useApi(loadMetrics)
  const loadRows = useCallback(async () => unwrap(await api.get(`/api/admin/${tab}?page=${page}&size=10`)), [tab, page])
  const { data: pageData, loading, error, refresh } = useApi(loadRows)
  const rows = pageData?.content || []

  function selectTab(nextTab) {
    setTab(nextTab)
    setPage(0)
    setActionError('')
  }

  async function toggleStudent(student) {
    setActionError('')
    setBusyId(student.id)
    try {
      await api.patch(`/api/admin/students/${student.id}/status?enabled=${!student.enabled}`)
      refresh()
      refreshMetrics()
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="PLATFORM OPERATIONS" title="Admin dashboard" description="A live overview of SkillBridge activity and administrative controls." />
      {metricsError && <ErrorState message={metricsError} onRetry={refreshMetrics} />}
      <div className="admin-stats-grid">
        <AdminMetric icon={Users} label="Total students" value={metrics?.totalStudents} loading={metricsLoading} />
        <AdminMetric icon={Activity} label="Active students" value={metrics?.activeStudents} loading={metricsLoading} tone="green" />
        <AdminMetric icon={GraduationCap} label="Unique skills" value={metrics?.totalUniqueSkills} loading={metricsLoading} tone="blue" />
        <AdminMetric icon={Handshake} label="Connections" value={metrics?.totalConnections} loading={metricsLoading} tone="pink" />
      </div>
      <section className="panel-card admin-activity">
        <div className="panel-heading"><div><span className="eyebrow">EXCHANGE ACTIVITY</span><h2>Requests across the platform</h2></div><span className="quick-icon"><LayoutDashboard size={18} /></span></div>
        <div className="admin-request-stats">
          <div><span className="admin-request-value">{metricsLoading ? '—' : metrics?.totalExchangeRequests ?? 0}</span><span className="admin-request-label">Total requests</span></div>
          <div><span className="admin-request-value">{metricsLoading ? '—' : metrics?.pendingExchangeRequests ?? 0}</span><span className="admin-request-label">Pending</span></div>
          <div><span className="admin-request-value">{metricsLoading ? '—' : metrics?.acceptedExchangeRequests ?? 0}</span><span className="admin-request-label">Accepted</span></div>
          <div><span className="admin-request-value">{metricsLoading ? '—' : metrics?.rejectedExchangeRequests ?? 0}</span><span className="admin-request-label">Rejected</span></div>
        </div>
        <div className="request-meter"><span style={{ width: `${metrics?.totalExchangeRequests ? Math.min(100, (metrics.acceptedExchangeRequests / metrics.totalExchangeRequests) * 100) : 0}%` }} /></div>
        <div className="meter-caption"><span><span className="meter-dot" /> Accepted requests</span><span>{metrics?.totalStudentSkillMappings ?? 0} student skill listings</span></div>
      </section>
      <section className="panel-card admin-table-panel">
        <div className="panel-heading"><div><span className="eyebrow">DIRECTORY & CONTROLS</span><h2>Platform records</h2></div><span className="admin-secure-label"><ShieldCheck size={15} /> Admin only</span></div>
        <div className="admin-tabs" role="tablist" aria-label="Admin records">
          {adminTabs.map(({ key, label, icon: Icon }) => <button key={key} type="button" role="tab" aria-selected={tab === key} className={`admin-tab ${tab === key ? 'admin-tab-active' : ''}`} onClick={() => selectTab(key)}><Icon size={16} />{label}</button>)}
        </div>
        {actionError && <div className="form-alert" role="alert">{actionError}</div>}
        {loading && <LoadingState label={`Loading ${tab}…`} />}
        {!loading && error && <ErrorState message={error} onRetry={refresh} />}
        {!loading && !error && !rows.length && <EmptyState title={`No ${tab} to show`} />}
        {!loading && !error && rows.length > 0 && <div className="table-scroll"><table className="admin-table"><thead><tr>{tab === 'students' ? <><th>Student</th><th>Institution</th><th>Role</th><th>Status</th><th>Access</th></> : tab === 'skills' ? <><th>Skill</th><th>Type</th><th>Student</th><th>Student ID</th></> : tab === 'requests' ? <><th>From</th><th>To</th><th>Message</th><th>Status</th><th>Sent</th></> : <><th>Connection</th><th>Partner email</th><th>Institution</th><th>Connected</th></>}</tr></thead>
            <tbody>{rows.map((row) => <tr key={row.id}>{tab === 'students' ? <><td><div className="table-person"><Avatar name={row.fullName} size="tiny" /><span><strong>{row.fullName}</strong><small>{row.email}</small></span></div></td><td>{row.collegeName}<small className="table-subline">{row.department}</small></td><td>{row.role}</td><td><span className={`account-state ${row.enabled ? 'account-enabled' : 'account-disabled'}`}><i />{row.enabled ? 'Active' : 'Disabled'}</span></td><td><button className={`table-action ${row.enabled ? 'table-action-disable' : ''}`} type="button" disabled={busyId === row.id} onClick={() => toggleStudent(row)}>{row.enabled ? 'Disable' : 'Enable'}</button></td></> : tab === 'skills' ? <><td><strong>{row.skillName}</strong></td><td><span className={`tag ${row.skillType === 'TEACH' ? 'tag-purple' : 'tag-blue'}`}>{row.skillType}</span></td><td>{row.studentName || '—'}</td><td>#{row.studentId}</td></> : tab === 'requests' ? <><td>{row.senderName}<small className="table-subline">{row.senderCollege}</small></td><td>{row.receiverName}<small className="table-subline">{row.receiverCollege}</small></td><td className="table-message">{row.message || 'No note'}</td><td><StatusBadge status={row.status} /></td><td>{row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—'}</td></> : <><td><div className="table-person"><Avatar name={row.partnerName} size="tiny" /><span><strong>{row.partnerName}</strong><small>{row.partnerDepartment}</small></span></div></td><td>{row.partnerEmail}</td><td>{row.partnerCollege}</td><td>{row.connectedAt ? new Date(row.connectedAt).toLocaleDateString() : '—'}</td></>}</tr>)}</tbody></table></div>}
        {pageData?.totalPages > 1 && <div className="pagination"><span>Page {page + 1} of {pageData.totalPages}</span><div><button type="button" aria-label="Previous page" disabled={page === 0 || loading} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={17} /></button><button type="button" aria-label="Next page" disabled={page + 1 >= pageData.totalPages || loading} onClick={() => setPage((current) => current + 1)}><ChevronRight size={17} /></button></div></div>}
      </section>
      <div className="notice-strip"><span className="notice-dot" /><p>Administrative access is enforced by the backend. Student status changes are available only through the existing admin API.</p></div>
    </div>
  )
}

function AdminMetric({ icon: Icon, label, value, loading, tone = 'purple' }) {
  return <article className="admin-metric-card"><span className={`stat-icon tone-${tone}`}><Icon size={18} /></span><span className="admin-metric-value">{loading ? '—' : value ?? 0}</span><span className="admin-metric-label">{label}</span></article>
}
