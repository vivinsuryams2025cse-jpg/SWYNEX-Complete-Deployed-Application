import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function GuestHeader() {
  return (
    <header className="guest-header">
      <Link to="/" className="brand">
        <span className="brand-mark"><Sparkles size={19} /></span>
        <span>skill<span>bridge</span></span>
      </Link>
      <nav className="guest-nav" aria-label="Main navigation">
        <a href="/#how-it-works">How it works</a>
        <a href="/#why-skillbridge">Why SkillBridge</a>
      </nav>
      <div className="guest-actions">
        <Link className="login-link" to="/login">Log in</Link>
        <Link className="button button-primary button-small" to="/register">Get started <ArrowRight size={15} /></Link>
      </div>
    </header>
  )
}
