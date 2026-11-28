import { ArrowDown, ArrowRight, BookOpen, Check, Compass, GraduationCap, Sparkles, Users, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import GuestHeader from '../components/GuestHeader.jsx'

const skillExamples = ['Design', 'Data science', 'Languages', 'Web development', 'Photography', 'Public speaking']

export default function LandingPage() {
  return (
    <div className="landing-page">
      <GuestHeader />
      <main>
        <section className="landing-hero">
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-dot" /> A better way to learn on campus</div>
            <h1>Learn together.<br /><span>Grow together.</span></h1>
            <p>SkillBridge is a student-to-student skill exchange platform. Trade what you know for what you want to learn, and meet your next study partner through the skills you already share.</p>
            <div className="hero-actions">
              <Link className="button button-primary button-large" to="/explore">Explore skills <ArrowRight size={17} /></Link>
              <Link className="button button-light button-large" to="/register">Get started <Sparkles size={16} /></Link>
            </div>
            <div className="hero-proof"><span className="proof-avatars"><i>J</i><i>A</i><i>M</i></span><span>Make your next skill exchange count</span></div>
          </div>
          <div className="hero-visual" aria-label="Illustration of a skill exchange">
            <div className="visual-orbit orbit-outer" />
            <div className="visual-orbit orbit-inner" />
            <div className="visual-spark spark-a">✦</div><div className="visual-spark spark-b">✳</div>
            <div className="exchange-card exchange-card-left">
              <div className="exchange-person"><span className="avatar avatar-person-one">J</span><div><strong>Jamie R.</strong><small>Design student</small></div></div>
              <span className="mini-label">CAN TEACH</span><span className="skill-pill skill-purple">UI / UX design</span>
            </div>
            <div className="exchange-card exchange-card-right">
              <div className="exchange-person"><span className="avatar avatar-person-two">A</span><div><strong>Alex M.</strong><small>Computer science</small></div></div>
              <span className="mini-label">WANTS TO LEARN</span><span className="skill-pill skill-blue">UI / UX design</span>
            </div>
            <div className="exchange-loop"><span><ArrowRight size={20} /></span><small>SKILL<br />EXCHANGE</small></div>
            <div className="floating-note"><span className="note-check"><Check size={14} /></span><span><strong>It's a match!</strong><small>Learn something new together</small></span></div>
          </div>
          <a className="scroll-cue" href="#how-it-works"><ArrowDown size={15} /> Scroll to explore</a>
        </section>

        <section className="landing-section intro-section" id="how-it-works">
          <div className="section-heading centered-heading">
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>Trade skills, not money.</h2>
            <p>Good learning happens when students help each other. Here’s how to get started.</p>
          </div>
          <div className="steps-grid">
            <article className="step-card"><span className="step-number">01</span><span className="step-icon"><BookOpen size={21} /></span><h3>Share your skills</h3><p>Add what you can teach and what you’re excited to learn. Every skill opens a door.</p></article>
            <article className="step-card"><span className="step-number">02</span><span className="step-icon step-icon-blue"><Compass size={21} /></span><h3>Find your match</h3><p>Discover students whose strengths and learning goals line up with yours.</p></article>
            <article className="step-card"><span className="step-number">03</span><span className="step-icon step-icon-pink"><Users size={21} /></span><h3>Learn side by side</h3><p>Send an exchange request, connect, and make progress together.</p></article>
          </div>
        </section>

        <section className="landing-section skills-section" aria-labelledby="skills-title">
          <div className="skills-showcase">
            <div className="skills-showcase-copy">
              <span className="eyebrow">A CAMPUS FULL OF POSSIBILITY</span>
              <h2 id="skills-title">Your next skill is closer than you think.</h2>
              <p>From creative pursuits to technical deep dives, there’s always something new to learn—and someone who’d love to teach it.</p>
              <Link className="inline-link" to="/register">Bring your skills to the table <ArrowRight size={16} /></Link>
            </div>
            <div className="skill-cloud" aria-label="Examples of skills students can exchange">
              {skillExamples.map((skill, index) => <span className={`cloud-pill cloud-pill-${index + 1}`} key={skill}>{skill}</span>)}
              <span className="cloud-center"><Sparkles size={24} /></span>
              <span className="cloud-caption">Your community<br />has a lot to share</span>
            </div>
          </div>
        </section>

        <section className="landing-section benefits-section" id="why-skillbridge">
          <div className="benefits-intro">
            <span className="eyebrow">WHY SKILLBRIDGE</span>
            <h2>Learning is better<br />when it goes both ways.</h2>
            <p>Make the most of what you already know while growing into what’s next.</p>
          </div>
          <div className="benefit-list">
            <article><span className="benefit-icon"><Users size={19} /></span><div><h3>Learn from your peers</h3><p>Connect with students who understand your campus and your goals.</p></div></article>
            <article><span className="benefit-icon benefit-icon-yellow"><Zap size={19} /></span><div><h3>Keep it practical</h3><p>Build skills by working through real questions together.</p></div></article>
            <article><span className="benefit-icon benefit-icon-green"><GraduationCap size={19} /></span><div><h3>Grow your community</h3><p>Turn shared interests into lasting connections and fresh ideas.</p></div></article>
          </div>
        </section>

        <section className="landing-cta">
          <div className="cta-decoration cta-decoration-left">✳</div><div className="cta-decoration cta-decoration-right">✦</div>
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>Know something.<br />Learn something.</h2>
          <p>Join the exchange and find your people.</p>
          <Link className="button button-white button-large" to="/register">Create your free account <ArrowRight size={17} /></Link>
        </section>
      </main>
      <footer className="landing-footer">
        <Link to="/" className="brand"><span className="brand-mark"><Sparkles size={18} /></span><span>skill<span>bridge</span></span></Link>
        <span>Built for students, powered by sharing.</span>
        <div><Link to="/login">Log in</Link><Link to="/register">Get started</Link></div>
      </footer>
    </div>
  )
}
