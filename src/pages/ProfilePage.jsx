import { useCallback, useState } from 'react'
import { ArrowRight, Building2, Check, GraduationCap, Mail, Pencil, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, EmptyState, ErrorState, LoadingState, PageHeading } from '../components/UI.jsx'
import { useAuth } from '../context/useAuth.js'
import useApi from '../hooks/useApi.js'
import api, { getErrorMessage } from '../services/api.js'

const unwrap = (response) => response.data.data

export default function ProfilePage() {
  const { setProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [connectionError, setConnectionError] = useState('')
  const [disconnectingId, setDisconnectingId] = useState(null)
  const loadProfile = useCallback(async () => {
    const [profileResponse, connectionsResponse] = await Promise.all([
      api.get('/api/students/profile'),
      api.get('/api/students/me/connections'),
    ])
    return { profile: unwrap(profileResponse), connections: unwrap(connectionsResponse) }
  }, [])
  const { data, loading, error, refresh } = useApi(loadProfile)
  const profile = data?.profile

  async function saveProfile(event) {
    event.preventDefault()
    setSaveError('')
    setSaveSuccess('')
    setSaving(true)
    try {
      const { data: response } = await api.put('/api/students/profile', { ...form, yearOfStudy: Number(form.yearOfStudy) })
      setProfile(response.data)
      setSaveSuccess('Your profile has been updated.')
      setEditing(false)
      refresh()
    } catch (requestError) {
      setSaveError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  async function disconnect(connection) {
    if (!window.confirm(`Disconnect from ${connection.partnerName}?`)) return
    setConnectionError('')
    setDisconnectingId(connection.id)
    try {
      await api.delete(`/api/connections/${connection.id}`)
      refresh()
    } catch (requestError) {
      setConnectionError(getErrorMessage(requestError))
    } finally {
      setDisconnectingId(null)
    }
  }

  if (loading) return <LoadingState label="Loading your profile…" />
  if (error) return <ErrorState message={error} onRetry={refresh} />

  return (
    <div className="page-stack">
      <PageHeading eyebrow="YOUR STUDENT PROFILE" title="My profile" description="The details that help other students get to know you." action={!editing && <button className="button button-light button-small" type="button" onClick={() => { setForm({ fullName: profile.fullName || '', collegeName: profile.collegeName || '', department: profile.department || '', yearOfStudy: profile.yearOfStudy || 1, bio: profile.bio || '' }); setEditing(true); setSaveError(''); setSaveSuccess('') }}><Pencil size={15} /> Edit profile</button>} />
      {saveSuccess && <div className="inline-success" role="status">{saveSuccess}</div>}
      <div className="profile-page-grid">
        <section className="panel-card profile-main-card">
          <div className="profile-cover"><span className="cover-star cover-star-a">✦</span><span className="cover-star cover-star-b">✳</span><span className="cover-orb" /></div>
          <div className="profile-identity"><Avatar name={profile.fullName} size="profile" /><div><h2>{profile.fullName}</h2><p>{profile.department} · Year {profile.yearOfStudy}</p></div></div>
          {saveError && <div className="form-alert profile-form-alert" role="alert">{saveError}</div>}
          {editing ? <form className="profile-edit-form" onSubmit={saveProfile}>
            <div className="form-two-col"><div><label className="field-label" htmlFor="fullName">Full name</label><input className="form-input" id="fullName" required minLength={2} maxLength={120} value={form?.fullName || ''} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></div><div><label className="field-label" htmlFor="yearOfStudy">Year of study</label><select className="form-select" id="yearOfStudy" required value={form?.yearOfStudy || 1} onChange={(event) => setForm({ ...form, yearOfStudy: event.target.value })}>{Array.from({ length: 8 }, (_, index) => <option value={index + 1} key={index}>{index + 1} year</option>)}</select></div></div>
            <div className="form-two-col"><div><label className="field-label" htmlFor="collegeName">College / university</label><input className="form-input" id="collegeName" required maxLength={180} value={form?.collegeName || ''} onChange={(event) => setForm({ ...form, collegeName: event.target.value })} /></div><div><label className="field-label" htmlFor="department">Department</label><input className="form-input" id="department" required maxLength={120} value={form?.department || ''} onChange={(event) => setForm({ ...form, department: event.target.value })} /></div></div>
            <div><label className="field-label" htmlFor="bio">About me</label><textarea className="form-textarea" id="bio" maxLength={1000} rows="4" value={form?.bio || ''} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="Share a little about yourself…" /></div>
            <div className="form-action-row"><button className="button button-primary button-small" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'} <Check size={15} /></button><button className="button button-light button-small" type="button" onClick={() => { setEditing(false); setSaveError('') }}>Cancel</button></div>
          </form> : <div className="profile-details">
            <div className="profile-contact"><span><Mail size={16} />{profile.email}</span><span><Building2 size={16} />{profile.collegeName}</span><span><GraduationCap size={16} />{profile.department}</span></div>
            <div className="profile-about"><span className="mini-label">ABOUT ME</span><p>{profile.bio || 'This student hasn’t added a bio yet.'}</p></div>
          </div>}
        </section>
        <aside className="profile-aside">
          <section className="panel-card profile-skill-card"><div className="panel-heading"><div><span className="eyebrow">SHARE YOUR KNOW-HOW</span><h2>Skills I can teach</h2></div></div>{profile.teachSkills?.length ? <div className="tag-row">{profile.teachSkills.map((skill) => <span className="tag tag-purple" key={skill.id}>{skill.skillName}</span>)}</div> : <EmptyState title="No skills to teach yet"><span>Add skills you’d be happy to share.</span></EmptyState>}</section>
          <section className="panel-card profile-skill-card"><div className="panel-heading"><div><span className="eyebrow">KEEP GROWING</span><h2>Skills I want to learn</h2></div></div>{profile.learnSkills?.length ? <div className="tag-row">{profile.learnSkills.map((skill) => <span className="tag tag-blue" key={skill.id}>{skill.skillName}</span>)}</div> : <EmptyState title="What’s next for you?"><span>Add a learning goal to find your next match.</span></EmptyState>}</section>
          <section className="panel-card connection-summary"><div className="panel-heading"><div><span className="eyebrow">YOUR COMMUNITY</span><h2>Connections</h2></div><span className="quick-icon quick-icon-green"><Users size={18} /></span></div><strong className="connection-total">{data?.connections?.length || 0}</strong><p>students learning alongside you</p>{connectionError && <div className="inline-error" role="alert">{connectionError}</div>}{data?.connections?.length > 0 && <div className="connection-mini-list">{data.connections.map((connection) => <div className="connection-mini-item" key={connection.id}><Avatar name={connection.partnerName} size="tiny" /><span>{connection.partnerName}</span><button className="disconnect-button" type="button" disabled={disconnectingId === connection.id} onClick={() => disconnect(connection)}>Disconnect</button></div>)}</div>}<Link className="inline-link" to="/explore">Find more matches <ArrowRight size={14} /></Link></section>
        </aside>
      </div>
    </div>
  )
}
