import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, Sparkles } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import api, { getErrorMessage } from '../services/api.js'

export default function LoginPage() {
  const { login, session } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (session?.accessToken) return <Navigate to={session.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await api.post('/api/auth/login', {
        email: values.email.trim(),
        password: values.password,
      })
      login(data.data)
      const destination = data.data.role === 'ADMIN' ? '/admin' : (location.state?.from?.pathname || '/dashboard')
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page login-page">
      <aside className="auth-aside login-aside">
        <Link to="/" className="brand auth-brand"><span className="brand-mark"><Sparkles size={18} /></span><span>skill<span>bridge</span></span></Link>
        <div className="auth-aside-copy login-aside-copy">
          <span className="eyebrow">YOUR CAMPUS, CONNECTED</span>
          <h2>Bring your skills.<br />Find your <span>next one.</span></h2>
          <p>Find your people. Teach what you know. Learn what you love.</p>
        </div>
        <div className="login-journey" aria-label="How SkillBridge works">
          <div className="login-journey-title"><GraduationCap size={17} /><span>Make learning a two-way street</span></div>
          <div className="login-journey-step"><span>01</span><div><strong>Share what you know</strong><small>Put your skills to good use.</small></div></div>
          <div className="login-journey-step"><span>02</span><div><strong>Find what you want to learn</strong><small>Connect with students on campus.</small></div></div>
        </div>
        <div className="auth-art-shape auth-art-shape-one" /><div className="auth-art-shape auth-art-shape-two" />
      </aside>
      <main className="auth-main login-main">
        <Link className="auth-back" to="/"><ArrowLeft size={15} /> Back to home</Link>
        <section className="auth-form-wrap login-form-wrap" aria-labelledby="login-title">
          <div className="login-form-card">
            <div className="auth-mobile-brand"><span className="brand-mark"><Sparkles size={18} /></span> skill<span>bridge</span></div>
            <span className="eyebrow">WELCOME BACK</span>
            <h1 id="login-title">Sign in to SkillBridge</h1>
            <p className="auth-intro">Pick up where your next skill exchange begins.</p>
            {location.state?.registrationSuccess && (
              <div className="form-success" role="status">
                <CheckCircle2 size={18} />
                <span>{location.state.registrationSuccess}</span>
              </div>
            )}
            {error && <div className="form-alert" role="alert">{error}</div>}
            <form onSubmit={handleSubmit} className="form-stack login-form">
              <div className="login-field">
                <label className="field-label" htmlFor="email">Email address</label>
                <div className="input-wrap"><Mail size={17} /><input id="email" name="email" type="email" autoComplete="email" placeholder="you@university.edu" required maxLength={150} value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></div>
              </div>
              <div className="login-field">
                <label className="field-label" htmlFor="password">Password</label>
                <div className="input-wrap"><LockKeyhole size={17} /><input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} /><button className="input-action" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              </div>
              <button className="button button-primary button-submit login-submit" type="submit" disabled={submitting} aria-live="polite">
                {submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} />
              </button>
            </form>
            <p className="auth-switch">New to SkillBridge? <Link to="/register">Create an account</Link></p>
            <p className="auth-footnote">Students and administrators can sign in with their existing account.</p>
          </div>
        </section>
      </main>
    </div>
  )
}
