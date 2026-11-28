import { useCallback, useState } from 'react'
import { ArrowRight, BookOpen, GraduationCap, Lightbulb, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Avatar, EmptyState, ErrorState, LoadingState, PageHeading } from '../components/UI.jsx'
import useApi from '../hooks/useApi.js'
import api, { getErrorMessage } from '../services/api.js'

const blankSkill = { skillName: '', skillType: 'TEACH' }
const unwrap = (response) => response.data.data

export default function SkillsPage() {
  const [form, setForm] = useState(blankSkill)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const loadSkills = useCallback(async () => unwrap(await api.get('/api/skills/me')), [])
  const { data: skills = [], loading, error: loadError, refresh } = useApi(loadSkills)

  function beginEdit(skill) {
    setEditing(skill.id)
    setForm({ skillName: skill.skillName, skillType: skill.skillType })
    setError('')
    setSuccess('')
  }

  function cancelEdit() {
    setEditing(null)
    setForm(blankSkill)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      if (editing) await api.put(`/api/skills/${editing}`, form)
      else await api.post('/api/skills', form)
      setSuccess(editing ? 'Your skill has been updated.' : 'Your skill has been added.')
      cancelEdit()
      refresh()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  async function removeSkill(skill) {
    if (!window.confirm(`Remove "${skill.skillName}" from your skills?`)) return
    setError('')
    setSuccess('')
    try {
      await api.delete(`/api/skills/${skill.id}`)
      setSuccess(`${skill.skillName} was removed from your profile.`)
      refresh()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  const teach = (skills || []).filter((skill) => skill.skillType === 'TEACH')
  const learn = (skills || []).filter((skill) => skill.skillType === 'LEARN')

  return (
    <div className="page-stack">
      <PageHeading eyebrow="YOUR SKILL SET" title="My skills" description="Add what you can teach and what you want to learn. Mutual matches start here." />
      <div className="skills-layout">
        <section className="panel-card skill-editor">
          <div className="panel-heading"><div><span className="eyebrow">{editing ? 'MAKE A CHANGE' : 'GROW YOUR PROFILE'}</span><h2>{editing ? 'Edit skill' : 'Add a skill'}</h2></div><span className="quick-icon"><Plus size={19} /></span></div>
          <p className="form-description">Be specific—“Python” or “watercolor painting” helps students find you.</p>
          {error && <div className="form-alert" role="alert">{error}</div>}
          {success && <div className="inline-success" role="status">{success}</div>}
          <form onSubmit={handleSubmit} className="form-stack">
            <div><label className="field-label" htmlFor="skillName">Skill name</label><input className="form-input" id="skillName" required minLength={1} maxLength={100} placeholder="e.g. Graphic design" value={form.skillName} onChange={(event) => setForm({ ...form, skillName: event.target.value })} /></div>
            <fieldset className="type-picker"><legend className="field-label">I want to…</legend><label className={`type-option ${form.skillType === 'TEACH' ? 'type-option-active' : ''}`}><input type="radio" name="skillType" value="TEACH" checked={form.skillType === 'TEACH'} onChange={() => setForm({ ...form, skillType: 'TEACH' })} /><span className="type-option-icon"><GraduationCap size={18} /></span><span><strong>Teach this</strong><small>Share what I know</small></span></label><label className={`type-option ${form.skillType === 'LEARN' ? 'type-option-active' : ''}`}><input type="radio" name="skillType" value="LEARN" checked={form.skillType === 'LEARN'} onChange={() => setForm({ ...form, skillType: 'LEARN' })} /><span className="type-option-icon learn-icon"><Lightbulb size={18} /></span><span><strong>Learn this</strong><small>Find someone to guide me</small></span></label></fieldset>
            <div className="form-action-row"><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add skill'} <ArrowRight size={15} /></button>{editing && <button className="button button-light" type="button" onClick={cancelEdit}><X size={15} /> Cancel</button>}</div>
          </form>
        </section>
        <aside className="skill-tip-card"><span className="tip-icon"><BookOpen size={20} /></span><span className="eyebrow">A QUICK TIP</span><h3>Great exchanges go both ways.</h3><p>Add at least one TEACH skill and one LEARN skill. The platform only suggests students when your goals are mutually aligned.</p><div className="tip-progress"><span className={teach.length ? 'tip-step tip-step-done' : 'tip-step'}>{teach.length ? '✓' : '1'}</span><span>Add a skill to teach</span></div><div className="tip-progress"><span className={learn.length ? 'tip-step tip-step-done' : 'tip-step'}>{learn.length ? '✓' : '2'}</span><span>Add a skill to learn</span></div></aside>
      </div>
      <div className="skills-columns">
        <section className="panel-card skills-list-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR KNOW-HOW</span><h2>Skills I can teach <span className="count-bubble">{teach.length}</span></h2></div><span className="skill-heading-dot teach-dot" /></div>
          {loading && <LoadingState label="Loading your skills…" />}{loadError && <ErrorState message={loadError} onRetry={refresh} />}{!loading && !loadError && !teach.length && <EmptyState title="Nothing added yet">Add a skill you’d be happy to share.</EmptyState>}
          {!loading && !loadError && teach.length > 0 && <div className="skill-list">{teach.map((skill) => <SkillRow key={skill.id} skill={skill} onEdit={beginEdit} onDelete={removeSkill} />)}</div>}
        </section>
        <section className="panel-card skills-list-panel"><div className="panel-heading"><div><span className="eyebrow">WHAT’S NEXT FOR YOU</span><h2>Skills I want to learn <span className="count-bubble">{learn.length}</span></h2></div><span className="skill-heading-dot learn-dot" /></div>
          {loading && <LoadingState label="Loading your skills…" />}{loadError && <ErrorState message={loadError} onRetry={refresh} />}{!loading && !loadError && !learn.length && <EmptyState title="Add a learning goal">What have you always wanted to learn?</EmptyState>}
          {!loading && !loadError && learn.length > 0 && <div className="skill-list">{learn.map((skill) => <SkillRow key={skill.id} skill={skill} onEdit={beginEdit} onDelete={removeSkill} />)}</div>}
        </section>
      </div>
      <p className="skills-footnote"><Avatar name="SkillBridge" size="tiny" /> These skills are part of your student profile and are used to find reciprocal matches.</p>
    </div>
  )
}

function SkillRow({ skill, onEdit, onDelete }) {
  return <div className="skill-row"><span className={`skill-row-icon ${skill.skillType === 'TEACH' ? 'skill-row-teach' : 'skill-row-learn'}`}>{skill.skillType === 'TEACH' ? <GraduationCap size={17} /> : <Lightbulb size={17} />}</span><div className="skill-row-copy"><strong>{skill.skillName}</strong><small>{skill.skillType === 'TEACH' ? 'You can teach this' : 'You want to learn this'}</small></div><button className="icon-button" type="button" aria-label={`Edit ${skill.skillName}`} onClick={() => onEdit(skill)}><Pencil size={15} /></button><button className="icon-button icon-danger" type="button" aria-label={`Delete ${skill.skillName}`} onClick={() => onDelete(skill)}><Trash2 size={15} /></button></div>
}
