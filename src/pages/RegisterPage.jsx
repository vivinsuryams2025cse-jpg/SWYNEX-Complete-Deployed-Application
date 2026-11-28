import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api.js'

const initialForm = { fullName: '', email: '', password: '', collegeName: '', department: '', yearOfStudy: '', bio: '' }

export default function RegisterPage() {
  const navigate = useNavigate()
  const submissionLock = useRef(false)
  const [values, setValues] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submissionLock.current) return

    setError('')
    const requiredFields = [
      ['fullName', 'Full name'],
      ['email', 'Email address'],
      ['password', 'Password'],
      ['collegeName', 'College / university'],
      ['department', 'Department'],
      ['yearOfStudy', 'Year of study'],
    ]
    const emptyField = requiredFields.find(([field]) => !String(values[field]).trim())
    if (emptyField) {
      setError(`${emptyField[1]} is required.`)
      return
    }

    submissionLock.current = true
    setSubmitting(true)
    try {
      const payload = {
        ...values,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        collegeName: values.collegeName.trim(),
        department: values.department.trim(),
        yearOfStudy: Number(values.yearOfStudy),
        bio: values.bio.trim() || null,
      }
      const { data } = await api.post('/api/auth/register', payload)
      navigate('/login', {
        replace: true,
        state: { registrationSuccess: data.message || 'Your account is ready. Sign in to get started.' },
      })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      submissionLock.current = false
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page register-page">
      <div className="auth-aside">
        <Link to="/" className="brand auth-brand"><span className="brand-mark"><Sparkles size={18} /></span><span>skill<span>bridge</span></span></Link>
        <div className="auth-aside-copy">
          <span className="eyebrow">A LITTLE KNOWLEDGE GOES A LONG WAY</span>
          <h2>Bring what<br />you know.<br /><span>Find what’s next.</span></h2>
          <p>Build your student profile and discover a new way to learn from each other.</p>
        </div>
        <div className="auth-aside-note"><GraduationCap size={18} /><span>Every student has something worth sharing.</span></div>
        <div className="auth-art-shape auth-art-shape-one" /><div className="auth-art-shape auth-art-shape-two" />
      </div>
      <main className="auth-main register-main">
        <Link className="auth-back" to="/"><ArrowLeft size={15} /> Back to home</Link>
        <div className="auth-form-wrap register-form-wrap">
          <div className="auth-mobile-brand"><span className="brand-mark"><Sparkles size={18} /></span> skill<span>bridge</span></div>
          <span className="eyebrow">GET STARTED</span>
          <h1>Make room to grow.</h1>
          <p className="auth-intro">Create your student account. It only takes a minute.</p>
          {error && <div className="form-alert" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} className="form-stack registration-form">
            <div className="form-two-col">
              <div><label className="field-label" htmlFor="fullName">Full name</label><div className="input-wrap"><UserRound size={17} /><input id="fullName" name="fullName" autoComplete="name" placeholder="Your name" required minLength={2} maxLength={120} value={values.fullName} onChange={(event) => update('fullName', event.target.value)} /></div></div>
              <div><label className="field-label" htmlFor="email">Email address</label><div className="input-wrap"><Mail size={17} /><input id="email" name="email" type="email" autoComplete="email" placeholder="you@university.edu" required maxLength={150} value={values.email} onChange={(event) => update('email', event.target.value)} /></div></div>
            </div>
            <div><label className="field-label" htmlFor="password">Password <span className="field-hint">At least 8 characters</span></label><div className="input-wrap"><LockKeyhole size={17} /><input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" required minLength={8} maxLength={100} value={values.password} onChange={(event) => update('password', event.target.value)} /><button className="input-action" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
            <div className="form-two-col">
              <div><label className="field-label" htmlFor="collegeName">College / university</label><div className="input-wrap"><GraduationCap size={17} /><input id="collegeName" name="collegeName" autoComplete="organization" placeholder="Your institution" required maxLength={180} value={values.collegeName} onChange={(event) => update('collegeName', event.target.value)} /></div></div>
              <div><label className="field-label" htmlFor="department">Department</label><div className="input-wrap"><input id="department" name="department" placeholder="e.g. Computer science" required maxLength={120} value={values.department} onChange={(event) => update('department', event.target.value)} /></div></div>
            </div>
            <div className="form-two-col form-study-row">
              <div><label className="field-label" htmlFor="yearOfStudy">Year of study</label><select className="form-select" id="yearOfStudy" required value={values.yearOfStudy} onChange={(event) => update('yearOfStudy', event.target.value)}><option value="">Select your year</option>{Array.from({ length: 8 }, (_, index) => <option value={index + 1} key={index}>{index + 1}{['st', 'nd', 'rd'][index] || 'th'} year</option>)}</select></div>
              <div><label className="field-label" htmlFor="bio">A little about you <span className="field-hint">Optional</span></label><textarea className="form-textarea bio-compact" id="bio" maxLength={1000} placeholder="What are you into?" value={values.bio} onChange={(event) => update('bio', event.target.value)} /></div>
            </div>
            <button className="button button-primary button-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create my account'} <ArrowRight size={16} /></button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="auth-footnote">Registration creates a student account. Admin access is managed separately.</p>
        </div>
      </main>
    </div>
  )
}
