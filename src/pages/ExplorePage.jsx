import { useCallback, useState } from 'react'
import { ArrowRight, BookOpen, Building2, GraduationCap, Search, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, EmptyState, ErrorState, LoadingState, PageHeading } from '../components/UI.jsx'
import useApi from '../hooks/useApi.js'
import api, { getErrorMessage } from '../services/api.js'

function unwrap(response) {
  return response.data.data
}

function MatchCard({ student, onRequest }) {
  const [requestOpen, setRequestOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function sendRequest(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.post('/api/requests', { receiverId: student.id, message: message.trim() || null })
      setSuccess(`Your request to ${student.fullName} has been sent.`)
      setRequestOpen(false)
      onRequest()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <article className="match-card">
      <div className="match-card-top"><Avatar name={student.fullName} size="large" /><div className="match-person"><h3>{student.fullName}</h3><span>{student.department || 'Student'}{student.yearOfStudy ? ` · Year ${student.yearOfStudy}` : ''}</span></div><span className="match-badge"><Sparkles size={13} /> Mutual match</span></div>
      <div className="match-school"><Building2 size={15} />{student.collegeName || 'College not provided'}</div>
      {student.bio && <p className="match-bio">{student.bio}</p>}
      <div className="match-skill-grid">
        <div><span className="mini-label">THEY CAN TEACH YOU</span><div className="tag-row">{student.matchingSkillsYouCanLearn?.length ? student.matchingSkillsYouCanLearn.map((skill) => <span className="tag tag-purple" key={skill}>{skill}</span>) : student.teachSkills?.slice(0, 3).map((skill) => <span className="tag tag-purple" key={skill.id}>{skill.skillName}</span>)}</div></div>
        <div><span className="mini-label">YOU CAN TEACH THEM</span><div className="tag-row">{student.matchingSkillsYouCanTeach?.length ? student.matchingSkillsYouCanTeach.map((skill) => <span className="tag tag-blue" key={skill}>{skill}</span>) : student.learnSkills?.slice(0, 3).map((skill) => <span className="tag tag-blue" key={skill.id}>{skill.skillName}</span>)}</div></div>
      </div>
      {success && <div className="inline-success">{success}</div>}
      {requestOpen ? (
        <form className="request-compose" onSubmit={sendRequest}>
          <label className="field-label" htmlFor={`message-${student.id}`}>Add a note <span className="field-hint">Optional · 1000 characters max</span></label>
          <textarea id={`message-${student.id}`} className="form-textarea" rows="3" maxLength={1000} placeholder="Tell them what you'd love to learn or teach…" value={message} onChange={(event) => setMessage(event.target.value)} />
          {error && <div className="inline-error" role="alert">{error}</div>}
          <div className="compose-actions"><button className="button button-primary button-small" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send request'} <ArrowRight size={14} /></button><button className="button button-light button-small" type="button" onClick={() => setRequestOpen(false)}><X size={14} /> Cancel</button></div>
        </form>
      ) : <button className="button button-primary button-small match-action" type="button" onClick={() => setRequestOpen(true)} disabled={Boolean(success)}>Request an exchange <ArrowRight size={15} /></button>}
    </article>
  )
}

export default function ExplorePage() {
  const [form, setForm] = useState({ skillName: '', college: '', department: '', skillDirection: 'any' })
  const [filters, setFilters] = useState({ skillName: '', college: '', department: '', skillDirection: 'any' })
  const loadMatches = useCallback(async () => {
    const params = new URLSearchParams()
    if (filters.skillName.trim()) params.set('skillName', filters.skillName.trim())
    if (filters.college.trim()) params.set('college', filters.college.trim())
    if (filters.department.trim()) params.set('department', filters.department.trim())
    const query = params.toString()
    const endpoint = query ? `/api/matches/search?${query}` : '/api/matches'
    return unwrap(await api.get(endpoint))
  }, [filters])
  const { data, loading, error, refresh } = useApi(loadMatches)

  function submitFilters(event) {
    event.preventDefault()
    setFilters(form)
  }

  const matched = (data || []).filter((person) => {
    if (filters.skillDirection === 'teach') return (person.matchingSkillsYouCanLearn || []).length > 0
    if (filters.skillDirection === 'learn') return (person.matchingSkillsYouCanTeach || []).length > 0
    return true
  })

  return (
    <div className="page-stack">
      <PageHeading eyebrow="FIND YOUR PEOPLE" title="Explore skill matches" description="Meet students whose learning goals match the skills you can share." />
      <section className="search-panel">
        <form onSubmit={submitFilters}>
          <div className="search-field main-search"><Search size={18} /><input aria-label="Search a skill" placeholder="Search a skill, like Python or illustration" maxLength={100} value={form.skillName} onChange={(event) => setForm({ ...form, skillName: event.target.value })} /></div>
          <div className="filter-fields">
            <label className="search-field"><Building2 size={16} /><input aria-label="Filter by college" placeholder="College" value={form.college} onChange={(event) => setForm({ ...form, college: event.target.value })} /></label>
            <label className="search-field"><GraduationCap size={16} /><input aria-label="Filter by department" placeholder="Department" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} /></label>
            <label className="search-field select-search"><BookOpen size={16} /><select aria-label="Filter by exchange direction" value={form.skillDirection} onChange={(event) => setForm({ ...form, skillDirection: event.target.value })}><option value="any">Any exchange</option><option value="teach">Skills they teach me</option><option value="learn">Skills I teach them</option></select></label>
            <button type="submit" className="button button-primary search-submit"><Search size={16} /> Search</button>
          </div>
        </form>
        <p className="search-hint">Matches are based on reciprocal TEACH and LEARN skills. College, department and skill search are applied by the platform.</p>
      </section>
      <div className="results-heading"><div><h2>{loading ? 'Finding your matches…' : `${matched.length} ${matched.length === 1 ? 'student' : 'students'} to learn with`}</h2><p>Only mutual matches are shown.</p></div><span className="results-mark"><Sparkles size={17} /></span></div>
      {loading && <LoadingState label="Searching mutual skill matches…" />}
      {!loading && error && <ErrorState message={error} onRetry={refresh} />}
      {!loading && !error && !matched.length && <EmptyState title="No mutual matches just yet" action={<Link className="button button-primary button-small" to="/skills">Add or update skills <ArrowRight size={14} /></Link>}>Try changing your search, or add both TEACH and LEARN skills to help us find a reciprocal match.</EmptyState>}
      {!loading && !error && matched.length > 0 && <div className="matches-grid">{matched.map((student) => <MatchCard key={student.id} student={student} onRequest={refresh} />)}</div>}
    </div>
  )
}
