import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Box, ChevronDown, Cloud, Code2, Command, Copy, Download, Github, GraduationCap, Linkedin, Mail, MapPin, Menu, Moon, Network, Search, ShieldCheck, Sparkles, Sun, Terminal, Workflow, X } from 'lucide-react'
import { portfolio, categories, type Project } from './data/portfolio'
import { HeroArt, Flow } from './Illustrations'
import { EngineeringArt, Highlights, Research } from './Professional'
import { Creative } from './Creative'
import '@fontsource-variable/geist'
import '@fontsource-variable/space-grotesk'
import './styles.css'

const Bento = lazy(() => import('./Visuals').then(module => ({ default: module.Bento })))
const sections = [['home', 'Home'], ['about', 'About'], ['education', 'Education'], ['experience', 'Experience'], ['projects', 'Projects'], ['research', 'Research & Publications'], ['skills', 'Skills'], ['creative', 'Creative Design & Digital Media'], ['certifications', 'Certifications'], ['resume', 'Resume'], ['workbench', 'Technical workbench'], ['contact', 'Contact']] as const
const resumeUrl = portfolio.resume ? `${import.meta.env.BASE_URL}${portfolio.resume.replace(/^\/+/, '')}` : ''
const icons = [Cloud, Box, Code2, Workflow, Network, Box, Terminal, Sparkles]
const wordmark = portfolio.name.toUpperCase()
const shortNavLabels: Partial<Record<typeof sections[number][0], string>> = {
  research: 'Research',
  creative: 'Creative',
  workbench: 'Workbench',
}

function SocialIcon({ platform }: { platform: 'Telegram' | 'WhatsApp' }) {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {platform === 'Telegram'
      ? <path d="M21.3 3.4 2.6 10.6c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 11-6.9c.5-.3 1-.1.6.2l-8.9 8-.3 4.8c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.6c.9.5 1.6.2 1.9-.9l3.1-14.9c.3-1.3-.5-1.9-1.4-1.4Z"/>
      : <><path fillRule="evenodd" d="M12 2a9.8 9.8 0 0 0-8.5 14.7L2 22l5.4-1.4A9.8 9.8 0 1 0 12 2Zm0 1.8a8 8 0 0 1 0 16c-1.4 0-2.9-.4-4.1-1.1l-.4-.2-3 .8.8-3-.2-.4A8 8 0 0 1 12 3.8Z"/><path d="M9 7.3c-.3-.6-.6-.6-1-.6-.5 0-1.1.4-1.1 1.4 0 1 .8 2.7 2.5 4.4 1.7 1.7 3.9 2.9 5.4 2.9 1 0 1.9-.7 2-1.5.1-.4-.1-.5-.5-.7l-1.9-.9c-.3-.1-.5-.1-.7.2l-.7.8c-.2.2-.4.2-.6.1-1.6-.7-2.6-1.7-3.3-3.2-.1-.3-.1-.4.1-.6l.5-.6c.2-.2.2-.4.1-.7L9 7.3Z"/></>}
  </svg>
}

function SocialLinks({ className }: { className: string }) {
  return <>
    <a className={className} href={portfolio.github}><Github size={16}/> GitHub</a>
    <a className={className} href={portfolio.linkedin}><Linkedin size={16}/> LinkedIn</a>
    {portfolio.socials.map(social => <a key={social.label} className={className} href={social.url} aria-label={`${social.label} ${social.username}`}><SocialIcon platform="Telegram"/> {social.label}</a>)}
  </>
}

function Monogram() {
  return <span className="brand-icon" aria-hidden="true"><svg viewBox="0 0 32 32" width="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 23V9l6 7 6-7v14m12-14h-6a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-5"/></svg></span>
}

function Resume() {
  return resumeUrl && <a className="button secondary" href={resumeUrl} download><Download size={16}/> Download Resume</a>
}

function WorkbenchContent() {
  const region = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const element = region.current
    if (!element) return
    let delay = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      delay = window.setTimeout(() => setReady(true), 850)
    }, { rootMargin: '160px' })
    observer.observe(element)
    return () => { observer.disconnect(); clearTimeout(delay) }
  }, [])
  const fallback = <div className="card loading-card"><Monogram/> Loading technical demos…</div>
  return <div ref={region}>{ready ? <Suspense fallback={fallback}><Bento/></Suspense> : fallback}</div>
}

function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === event.currentTarget) close() }}>
    <div className="dialog-body"><div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={close}><X size={19}/></button></div>{children}</div>
  </dialog>
}

function App() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'dark')
  const [active, setActive] = useState<string>('home')
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [palette, setPalette] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All')
  const [courseCategory, setCourseCategory] = useState('All')
  const [project, setProject] = useState<Project | null>(null)
  const [copyStatus, setCopyStatus] = useState('')
  const hero = useRef<HTMLElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f6f5fb' : '#09090F')
    try { localStorage.setItem('portfolio-theme', theme) } catch { /* Browser storage can be disabled. */ }
  }, [theme])

  useEffect(() => {
    const progress = document.querySelector<HTMLElement>('.scroll-progress')
    const elements = sections.map(([id]) => document.getElementById(id))
    let frame = 0
    const measure = () => {
      const root = document.documentElement
      const max = root.scrollHeight - innerHeight
      progress?.style.setProperty('--progress', String(max > 0 ? scrollY / max : 0))
      setScrolled(scrollY > 320)
      const current = elements.filter(element => element && element.getBoundingClientRect().top <= 160).at(-1)
      setActive(max > 0 && scrollY >= max - 2 ? 'contact' : current?.id || 'home')
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const observer = new IntersectionObserver(([entry]) => { if (hero.current) hero.current.dataset.animate = String(entry.isIntersecting) })
    if (hero.current) observer.observe(hero.current)
    const sizeObserver = new ResizeObserver(schedule)
    sizeObserver.observe(document.body)
    addEventListener('scroll', schedule, { passive: true })
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setProject(null)
        setMenu(false)
        setQuery('')
        setPalette(previous => !previous)
      }
    }
    addEventListener('keydown', shortcut)
    measure()
    return () => { observer.disconnect(); sizeObserver.disconnect(); cancelAnimationFrame(frame); removeEventListener('scroll', schedule); removeEventListener('keydown', shortcut) }
  }, [])

  const visibleProjects = portfolio.projects.filter(item => category === 'All' || item.category === category)
  const education = portfolio.education.filter(item => item.institution && item.qualification)
  const certifications = portfolio.certifications.filter(item => courseCategory === 'All' || item.category === courseCategory)
  const courseCategories = Array.from(new Set(portfolio.certifications.flatMap(item => item.category ? [item.category] : [])))
  const commands = sections.filter(([, label]) => label.toLowerCase().includes(query.trim().toLowerCase()))
  const githubCommand = portfolio.github && 'github'.includes(query.trim().toLowerCase())

  function goTo(id: string) {
    setPalette(false)
    location.hash = id
    requestAnimationFrame(() => {
      const target = document.getElementById(id)
      target?.scrollIntoView()
      target?.focus({ preventScroll: true })
    })
  }

  function submitCommand(event: FormEvent) {
    event.preventDefault()
    if (commands[0]) goTo(commands[0][0])
    else if (githubCommand) location.assign(portfolio.github)
  }

  async function copyContact(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopyStatus(`${label} copied`)
    } catch {
      setCopyStatus(`Clipboard unavailable. Copy ${value} manually.`)
    }
  }

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="scroll-progress" aria-hidden="true"/>
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <a className="wordmark" href="#home" onClick={() => setMenu(false)}><Monogram/><span>{wordmark}</span></a>
        <div className={`nav-links ${menu ? 'is-open' : ''}`} id="nav-links">{sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-label={shortNavLabels[id] ? label : undefined} aria-current={active === id ? 'location' : undefined} onClick={() => setMenu(false)}>{shortNavLabels[id] || label}</a>)}</div>
        <div className="nav-actions">
          <button className="icon-button command-button" onClick={() => { setQuery(''); setPalette(true); setMenu(false) }} aria-label="Open command palette"><Command size={16}/><span>K</span></button>
          <button className="icon-button" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
          {portfolio.github && <a className="icon-button" href={portfolio.github} aria-label="GitHub"><Github size={18}/></a>}
          <button className="icon-button menu-button" aria-expanded={menu} aria-controls="nav-links" aria-label={menu ? 'Close navigation' : 'Open navigation'} onClick={() => setMenu(!menu)}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
        </div>
      </nav>
    </header>
    <main id="main" className="container" tabIndex={-1}>
      <section className="hero" id="home" ref={hero} tabIndex={-1}>
        <div className="hero-content">
          <p className="eyebrow"><span/> {portfolio.designation || 'Technology portfolio'}</p>
          <p className="hero-name">{wordmark}</p>
          <h1>{portfolio.headline[0]}<br/> <span>{portfolio.headline[1]}</span></h1>
          <p className="hero-description">{portfolio.introduction || 'Exploring how cloud infrastructure, code, and automation fit together to solve practical problems.'}</p>
          <div className="tags hero-tags">{portfolio.heroTags.map(tag => <span key={tag}>{tag}</span>)}</div>
          {portfolio.available && <p className="availability"><span className="pulse"/> Available for opportunities</p>}
          <div className="actions"><a className="button primary" href="#projects">Explore My Work <ArrowDown size={16}/></a><a className="button secondary" href="#contact">Contact</a><Resume/></div>
          <div className="actions hero-socials"><SocialLinks className="text-link"/></div>
        </div>
        <HeroArt/>
      </section>
      <Highlights/>
      <section className="content-section" id="about" tabIndex={-1} aria-labelledby="about-title">
        <SectionTitle id="about-title" title="About me"/>
        <div className="about-layout"><div className="card about-card">
          <div className="biography">{portfolio.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
          <h3 className="hero-tags">Professional interests</h3>
          <div className="tags hero-tags">{portfolio.interests.map(interest => <span key={interest}>{interest}</span>)}</div>
          <div className="tags hero-tags" aria-label="Languages">{portfolio.languages.map(language => <span key={language}>{language}</span>)}</div>
        </div><div className="card about-graphic" aria-hidden="true"><Code2 size={56}/></div></div>
      </section>
      <section className="content-section" id="education" tabIndex={-1} aria-labelledby="education-title">
        <SectionTitle id="education-title" title="Education"/>
        <ol className="timeline">{education.map(item => <li className="card academic-card" key={item.qualification}>
          <span className="card-icon"><GraduationCap size={20}/></span><div>{item.duration && <p>{item.duration}</p>}<h3>{item.qualification}</h3><p>{item.institution}</p>{item.specialisation && <p>{item.specialisation}</p>}{item.classes && <p>{item.classes}</p>}{item.location && <p>{item.location}</p>}</div>
          {item.score && <strong>{item.score}</strong>}
        </li>)}</ol>
      </section>
      <section className="content-section" id="experience" tabIndex={-1} aria-labelledby="experience-title">
        <SectionTitle id="experience-title" title="Experience & Internships"/>
        <ol className="timeline">{portfolio.internships.map(item => <li className="card experience-card" key={item.organisation}>
          <div><p>{item.duration}</p><h3>{item.role}</h3><p>{item.organisation}</p>
            <details><summary>Experience and skills</summary><ul>{item.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
              <div className="tags">{item.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
            </details>
          </div><EngineeringArt kind={item.visual}/>
        </li>)}</ol>
      </section>
      <section className="content-section" id="projects" tabIndex={-1} aria-labelledby="projects-title">
        <SectionTitle id="projects-title" title="Projects"/>
        <div className="filters" role="group" aria-label="Filter projects">{['All', ...categories.filter(label => portfolio.projects.some(item => item.category === label))].map(label => <button key={label} type="button" aria-pressed={category === label} onClick={() => setCategory(label)}>{label}</button>)}</div>
        <div className="project-grid">{visibleProjects.map(item => <article className="card project-card" key={item.title}>
          {item.visual ? <EngineeringArt kind={item.visual}/> : <div className="project-art"><Box size={38}/></div>}
          <p className="project-status">{item.status}</p><h3>{item.title}</h3><p>{item.description}</p>
          <div className="tags">{item.technologies.map(technology => <span key={technology}>{technology}</span>)}</div>
          <button className="text-link" onClick={() => setProject(item)}>Project details <ArrowUpRight size={14}/></button>
        </article>)}</div>
      </section>
      <Research/>
      <section className="content-section" id="skills" tabIndex={-1} aria-labelledby="skills-title">
        <SectionTitle id="skills-title" title="Technical skills" detail={portfolio.skills.length ? undefined : 'Skill details are pending.'}/>
        <div className="skills-grid">{portfolio.skills.map((skill, index) => {
          const Icon = icons[index % icons.length]
          return <details className="card skill" key={skill.category}><summary><Icon size={19}/><span>{skill.category}</span><ChevronDown size={17}/></summary><p>{skill.details}</p>{skill.topics.length > 0 && <div className="tags">{skill.topics.map(topic => <span key={topic}>{topic}</span>)}</div>}</details>
        })}</div>
      </section>
      <Creative/>
      <section className="content-section" id="certifications" tabIndex={-1} aria-labelledby="certifications-title">
        <SectionTitle id="certifications-title" title="Courses, Certifications & Workshops"/>
        <div className="filters" role="group" aria-label="Filter professional development">{['All', ...courseCategories].map(label => <button key={label} type="button" aria-pressed={courseCategory === label} onClick={() => setCourseCategory(label)}>{label}</button>)}</div>
        <div className="project-grid">{certifications.map(item => <article className="card course-card" key={item.name}>
          <span className="card-icon"><ShieldCheck size={20}/></span><p>{item.date} · {item.type || 'Course'}</p>
          <h3>{item.name}</h3><p>{[item.issuer, item.platform].filter(Boolean).join(' · ')}</p>
          {item.category && <div className="tags"><span>{item.category}</span></div>}
          {item.url && <a className="text-link" href={item.url}>Verify credential <ArrowUpRight size={14}/></a>}
        </article>)}</div>
      </section>
      <section className="content-section" id="resume" tabIndex={-1} aria-labelledby="resume-title">
        <SectionTitle id="resume-title" title="Resume"/>
        <div className="card about-card">
          <div className="resume-links">{sections.slice(2, -3).map(([id, label]) => <a className="text-link" key={id} href={`#${id}`}>{label}<ArrowUpRight size={14}/></a>)}</div>
          {resumeUrl && <div className="actions"><a className="button primary" href={resumeUrl}>View Resume</a><Resume/></div>}
        </div>
      </section>
      <section className="content-section workbench" id="workbench" tabIndex={-1} aria-labelledby="workbench-title">
        <SectionTitle id="workbench-title" title="Technical workbench" detail="Interactive demos in cloud, code, automation and data."/>
        <WorkbenchContent/>
      </section>
      <section className="content-section contact-section" id="contact" tabIndex={-1} aria-labelledby="contact-title">
        <div className="card contact-panel"><div className="card-icon"><Mail size={21}/></div><SectionTitle id="contact-title" title="Get in touch"/>
          <p>{portfolio.name}</p>
          {portfolio.email && <p className="contact-email">{portfolio.email}</p>}
          {portfolio.location && <p className="location"><MapPin size={16}/> {portfolio.location}</p>}
          <div className="actions">
            <a className="button primary" href={`mailto:${portfolio.email}`}><Mail size={16}/> Send Email</a>
            <button className="button secondary" onClick={() => copyContact(portfolio.email, 'Email')}><Copy size={16}/> Copy Email</button>
            <SocialLinks className="button secondary"/>
            <button className="button secondary" aria-label="WhatsApp, copy username" onClick={() => copyContact(portfolio.whatsapp.username, 'WhatsApp username')}><SocialIcon platform="WhatsApp"/> WhatsApp</button>
            <Resume/>
          </div>
          <p className="copy-status" role="status">{copyStatus}</p>
        </div>
      </section>
    </main>
    <footer className="container footer"><div><a className="wordmark" href="#home"><Monogram/>{wordmark}</a><p>© {new Date().getFullYear()} {portfolio.name}. All rights reserved.</p><p>Designed with precision. Built with code.</p></div><div className="footer-links">{portfolio.github && <a className="text-link" href={portfolio.github}><Github size={16}/> GitHub</a>}<a className="text-link" href="#home">Back to top <ArrowUp size={15}/></a></div></footer>
    {scrolled && <a className="icon-button top-button" href="#home" aria-label="Back to top"><ArrowUp size={19}/></a>}
    {palette && <Dialog title="Jump to section" close={() => setPalette(false)}>
      <form onSubmit={submitCommand}><label className="command-search"><Search size={18}/><input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search sections…" aria-label="Search sections"/></label></form>
      <div className="command-results" onKeyDown={event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
        const step = event.key === 'ArrowDown' ? 1 : -1
        if (current < 0 || !buttons.length) return
        event.preventDefault()
        buttons[(current + step + buttons.length) % buttons.length]?.focus()
      }}>{commands.map(([id, label]) => <button key={id} onClick={() => goTo(id)}>{label}<ArrowRight size={16}/></button>)}{githubCommand && <button onClick={() => location.assign(portfolio.github)}>GitHub <ArrowUpRight size={16}/></button>}{commands.length === 0 && !githubCommand && <p className="muted">No sections match.</p>}</div>
    </Dialog>}
    {project && <Dialog title={project.title} close={() => setProject(null)}>
      <p>{project.status} · {project.category}</p><p>{project.description}</p>
      {project.facts && <dl className="project-facts">{project.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>}
      {project.visual && <EngineeringArt kind={project.visual} interactive/>}
      <h3>Problem</h3><p>{project.problem}</p><h3>Approach</h3><p>{project.solution}</p>
      {project.features.length > 0 && <><h3>{project.visual === 'fuel' ? 'Research focus' : 'Features'}</h3><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></>}
      {project.sections?.map(section => <div key={section.title}><h3>{section.title}</h3><ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul></div>)}
      {project.architecture.length > 0 && <><h3>Architecture</h3><Flow labels={project.architecture}/></>}
      <div className="actions">{project.repository && <a className="button secondary" href={project.repository}><Github size={16}/> Repository</a>}{project.demo && <a className="button primary" href={project.demo}>Live demo <ArrowUpRight size={15}/></a>}</div>
    </Dialog>}
  </>
}

function SectionTitle({ id, title, detail }: { id: string; title: string; detail?: string }) {
  return <div className="section-heading"><h2 id={id}>{title}</h2>{detail && <p>{detail}</p>}</div>
}

createRoot(document.getElementById('root')!).render(<App/>)
