import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Cloud, Code2, Database, GitBranch, Workflow, ChartNoAxesCombined, Layers3, ShieldCheck, Github, ArrowUpRight, Mail, CircleCheck } from 'lucide-react'
import { LazyMotion, domAnimation, m, useReducedMotion } from 'motion/react'
import { portfolio } from './data/portfolio'

import { Flow } from './Illustrations'

function CloudArt() {
  return <svg className="cloud-art" viewBox="0 0 560 190" role="img" aria-label="Example AWS architecture linking a VPC, EC2, S3, IAM, and CloudWatch">
    <rect x="16" y="11" width="528" height="168" rx="13" className="cloud-boundary"/>
    <text x="35" y="36" className="diagram-muted">AWS / VPC</text>
    <path d="M131 97h99m100 0h95m-145-24V54m0 67v27" className="diagram-line"/>
    <path d="M131 97h99m100 0h95m-145-24V54m0 67v27" className="diagram-packets"/>
    {[{ x: 84, y: 97, text: 'IAM' }, { x: 280, y: 97, text: 'EC2' }, { x: 475, y: 97, text: 'S3' }, { x: 280, y: 38, text: 'VPC' }, { x: 280, y: 156, text: 'CloudWatch' }].map(({ x, y, text }) => <g key={text}><rect x={x - 47} y={y - 16} width="94" height="32" rx="7" className="diagram-node"/><text x={x} y={y + 4} textAnchor="middle" className="diagram-label">{text}</text></g>)}
  </svg>
}

function Terminal() {
  return <div className="terminal" aria-label="Decorative Python terminal demonstration">
    <div className="terminal-bar"><span className="terminal-dots" aria-hidden="true"><i/><i/><i/></span><span>pipeline.py</span><span>Python</span></div>
    <pre><code><span className="code-line"><b>def</b> <em>normalize</em>(values):</span><span className="code-line">    <b>return</b> [v / <em>max</em>(values) <b>for</b> v <b>in</b> values]</span><span className="code-line"> </span><span className="code-line"><em>print</em>(normalize([<i>2, 4, 8</i>]))<span className="cursor" aria-hidden="true"/></span></code></pre>
    <div className="terminal-output"><span>[0.25, 0.5, 1.0]</span><span><CircleCheck size={13}/> Sample output</span></div>
  </div>
}

const values = [22, 34, 29, 49, 44, 62, 54, 73, 69, 86]
const points = values.map((value, index) => [15 + index * 36, 110 - value])

function Chart() {
  const [active, setActive] = useState<number | null>(null)
  const line = points.map(point => point.join(',')).join(' ')
  return <div className="chart">
    <svg viewBox="0 0 354 116" aria-hidden="true">
      <defs><linearGradient id="chart-fill" x2="0" y2="1"><stop stopColor="#8c69fa" stopOpacity=".35"/><stop offset="1" stopColor="#8c69fa" stopOpacity="0"/></linearGradient></defs>
      <path d="M0 25h354M0 50h354M0 75h354M0 100h354" className="chart-grid"/>
      <polygon points={`15,110 ${line} 339,110`} fill="url(#chart-fill)"/>
      <polyline points={line} fill="none" className="chart-line"/>
      {active !== null && <circle cx={points[active][0]} cy={points[active][1]} r="5" className="chart-point"/>}
    </svg>
    <div className="chart-controls" onPointerLeave={() => setActive(null)}>{values.map((value, index) => <button key={index} type="button" aria-label={`Sample ${index + 1}, value ${value}`} onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)} onBlur={() => setActive(null)} onClick={() => setActive(index)} />)}</div>
    <span className="chart-tooltip" role="status">{active === null ? 'Illustrative data' : `Sample ${active + 1} · ${values[active]}`}</span>
  </div>
}

export function Spotlight({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return <m.article className={`card ${className}`} initial={reduce ? false : { opacity: 0.84, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.38 }}
    onPointerMove={event => {
      if (event.pointerType !== 'mouse' || reduce) return
      const bounds = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.setProperty('--mx', `${event.clientX - bounds.left}px`)
      event.currentTarget.style.setProperty('--my', `${event.clientY - bounds.top}px`)
    }}>{children}</m.article>
}

export function Bento() {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const repositories = portfolio.projects.filter(project => project.repository)
  const credentials = portfolio.certifications
  return <LazyMotion features={domAnimation}><div className="bento" ref={ref} data-animate={inView}>
    <Spotlight className="cloud-card"><CardTitle icon={Cloud} title="Cloud infrastructure" detail="A sample AWS architecture" /><CloudArt/></Spotlight>
    <Spotlight className="development-card"><CardTitle icon={Code2} title="Development" detail="Decorative Python demonstration" /><Terminal/></Spotlight>
    <Spotlight><CardTitle icon={Workflow} title="Automation" detail="From source to output" /><Flow labels={['Data source', 'Processing', 'Automation', 'Output']}/></Spotlight>
    <Spotlight><CardTitle icon={ChartNoAxesCombined} title="Data visualization" detail="Interactive SVG chart" /><Chart/></Spotlight>
    <Spotlight><CardTitle icon={Layers3} title="Technology stack" detail="Tools used in this portfolio" /><div className="tags">{['React', 'TypeScript', 'Tailwind CSS', 'SVG'].map(tool => <span key={tool}>{tool}</span>)}</div><a className="text-link" href="#skills">Technical skills <ArrowUpRight size={14}/></a></Spotlight>
    <Spotlight><CardTitle icon={ShieldCheck} title="Professional development" detail="Courses and workshops" />{credentials.slice(0, 2).map(item => <p key={item.name}>{item.name} · {item.issuer}</p>)}<a className="text-link" href="#certifications">View courses and workshops <ArrowUpRight size={14}/></a></Spotlight>
    <Spotlight><CardTitle icon={Github} title="GitHub" detail="Public repositories" />
      <div className="repository-links">
        {portfolio.repositories.map(repository => <a className="text-link" key={repository.url} href={repository.url}><GitBranch size={15}/>{repository.name}<ArrowUpRight size={14}/></a>)}
        {repositories.filter(project => !portfolio.repositories.some(repository => repository.url === project.repository)).map(project => <a className="text-link" key={project.title} href={project.repository}><GitBranch size={15}/>{project.title}<ArrowUpRight size={14}/></a>)}
        {portfolio.github && <a className="text-link" href={portfolio.github}>GitHub profile <ArrowUpRight size={14}/></a>}
      </div>
    </Spotlight>
    <Spotlight><CardTitle icon={Mail} title="Contact" detail="Email and professional profiles" /><a className="text-link" href="#contact">Contact details <ArrowUpRight size={14}/></a></Spotlight>
  </div></LazyMotion>
}

function CardTitle({ icon: Icon, title, detail }: { icon: typeof Database; title: string; detail: string }) {
  return <div className="card-title"><div className="card-icon"><Icon size={19} aria-hidden="true"/></div><div><h3>{title}</h3><p>{detail}</p></div></div>
}
