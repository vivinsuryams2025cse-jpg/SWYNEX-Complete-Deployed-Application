import { useCallback } from 'react'
import { ArrowRight, Bell, BookOpen, Compass, Handshake, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, EmptyState, ErrorState, LoadingState, PageHeading, StatCard, StatusBadge } from '../components/UI.jsx'
import { useAuth } from '../context/useAuth.js'
import useApi from '../hooks/useApi.js'
import api from '../services/api.js'

function responseData(response) {
  return response.data.data
}

export default function DashboardPage() {
  const { session } = useAuth()
  const loadDashboard = useCallback(async () => {
    const [profileResponse, sentResponse, receivedResponse, unreadResponse, connectionsResponse] = await Promise.all([
      api.get('/api/students/profile'),
      api.get('/api/requests/sent?page=0&size=5'),
      api.get('/api/requests/received?page=0&size=5'),
      api.get('/api/notifications/unread'),
      api.get('/api/connections?page=0&size=5'),
    ])
    return {
      profile: responseData(profileResponse),
      sent: responseData(sentResponse).content || [],
      received: responseData(receivedResponse).content || [],
      unread: responseData(unreadResponse) || [],
      connections: responseData(connectionsResponse).content || [],
      connectionsTotal: responseData(connectionsResponse).totalElements || 0,
    }
  }, [])
  const { data, loading, error, refresh } = useApi(loadDashboard)

  if (loading) return <LoadingState label="Gathering your SkillBridge updates…" />
  if (error) return <ErrorState message={error} onRetry={refresh} />

  const student = data?.profile || {}
  const incoming = data?.received?.filter((request) => request.status === 'PENDING') || []
  const skillCount = (student.teachSkills?.length || 0) + (student.learnSkills?.length || 0)
  const firstName = (student.fullName || session?.fullName || 'there').split(' ')[0]

  return (
    <div className="page-stack">
      <PageHeading eyebrow="YOUR LEARNING SPACE" title={`Good to see you, ${firstName}.`} description="Here’s what’s happening in your SkillBridge community." />
      <section className="welcome-banner">
        <div className="welcome-copy"><span className="welcome-label"><Sparkles size={14} /> YOUR NEXT SKILL STARTS HERE</span><h2>Share a little knowledge.<br />Find a whole new perspective.</h2><p>Keep your profile current and discover your next learning partner.</p><div className="welcome-actions"><Link className="button button-white button-small" to="/explore">Explore matches <ArrowRight size={15} /></Link><Link className="banner-text-link" to="/skills">Update my skills</Link></div></div>
        <div className="welcome-art" aria-hidden="true"><div className="welcome-ring ring-one" /><div className="welcome-ring ring-two" /><span className="welcome-star star-one">✦</span><span className="welcome-star star-two">✳</span><span className="welcome-center"><Handshake size={33} /></span></div>
      </section>
      <div className="stats-grid">
        <StatCard icon={BookOpen} label="Skills on your profile" value={skillCount} note={`${student.teachSkills?.length || 0} to teach · ${student.learnSkills?.length || 0} to learn`} />
        <StatCard icon={Handshake} label="Your connections" value={data?.connectionsTotal || 0} note="Keep learning together" tone="blue" />
        <StatCard icon={Users} label="Requests to review" value={incoming.length} note="Waiting for your response" tone="pink" />
        <StatCard icon={Bell} label="Unread notifications" value={data?.unread?.length || 0} note="You’re up to date" tone="green" />
      </div>
      <div className="dashboard-columns">
        <section className="panel-card">
          <div className="panel-heading"><div><span className="eyebrow">YOUR PROFILE</span><h2>A little about you</h2></div><Link className="icon-link" to="/profile" aria-label="Edit profile"><ArrowRight size={17} /></Link></div>
          <div className="profile-summary"><Avatar name={student.fullName} size="large" /><div><strong>{student.fullName}</strong><p>{student.department || 'Add your department'}{student.yearOfStudy ? ` · Year ${student.yearOfStudy}` : ''}</p><small>{student.collegeName || 'Add your university'}</small></div></div>
          <p className="summary-bio">{student.bio || 'Add a short bio to help other students get to know you.'}</p>
          <div className="skill-preview-row"><div><span className="mini-label">I CAN TEACH</span><div className="tag-row">{student.teachSkills?.slice(0, 3).map((skill) => <span className="tag tag-purple" key={skill.id}>{skill.skillName}</span>)}{!student.teachSkills?.length && <span className="muted-copy">Add your first skill</span>}</div></div><div><span className="mini-label">I WANT TO LEARN</span><div className="tag-row">{student.learnSkills?.slice(0, 3).map((skill) => <span className="tag tag-blue" key={skill.id}>{skill.skillName}</span>)}{!student.learnSkills?.length && <span className="muted-copy">Add a learning goal</span>}</div></div></div>
        </section>
        <section className="panel-card">
          <div className="panel-heading"><div><span className="eyebrow">NEEDS YOUR ATTENTION</span><h2>Incoming requests</h2></div><Link className="inline-link compact-link" to="/requests">See all <ArrowRight size={15} /></Link></div>
          {incoming.length ? <div className="compact-list">{incoming.slice(0, 3).map((request) => <div className="compact-item" key={request.id}><Avatar name={request.senderName} size="small" /><div className="compact-item-copy"><strong>{request.senderName}</strong><p>{request.senderCollege || 'Student'} sent you a request</p></div><StatusBadge status={request.status} /></div>)}</div> : <EmptyState title="All caught up" >New exchange requests will show up here.</EmptyState>}
          <Link className="panel-footer-link" to="/requests">Manage exchange requests <ArrowRight size={15} /></Link>
        </section>
      </div>
      <div className="dashboard-bottom">
        <section className="panel-card slim-panel"><div className="panel-heading"><div><span className="eyebrow">QUICK ACTION</span><h2>Ready to discover?</h2></div><span className="quick-icon"><Compass size={20} /></span></div><p>Search mutual skill matches and find a student to learn with.</p><Link className="inline-link" to="/explore">Explore skill matches <ArrowRight size={15} /></Link></section>
        <section className="panel-card slim-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR COMMUNITY</span><h2>{data?.connectionsTotal ? 'Keep the exchange going' : 'Build your first connection'}</h2></div><span className="quick-icon quick-icon-green"><Users size={20} /></span></div><p>{data?.connectionsTotal ? `You’re learning alongside ${data.connectionsTotal} student${data.connectionsTotal === 1 ? '' : 's'}.` : 'Find a mutual match and start learning side by side.'}</p><Link className="inline-link" to="/explore">{data?.connectionsTotal ? 'View your matches' : 'Find a match'} <ArrowRight size={15} /></Link></section>
      </div>
    </div>
  )
}
