import { Award, BookOpen, BriefcaseBusiness, Cpu, FileText, GraduationCap, Orbit } from 'lucide-react'
import { portfolio, recognition } from './data/portfolio'

export function Highlights() {
  const entries = [
    { count: portfolio.projects.filter(item => item.engineering).length, label: 'Engineering Projects', href: '#projects', Icon: Cpu },
    { count: portfolio.internships.length, label: 'Internships', href: '#experience', Icon: BriefcaseBusiness },
    { count: portfolio.publications.length, label: 'Research Publication', href: '#research', Icon: FileText },
    { count: portfolio.certifications.length, label: 'Courses and Workshops', href: '#certifications', Icon: BookOpen },
    { label: 'KSCST-Sponsored Research Project', href: '#recognition', Icon: Orbit, gold: true },
    { label: 'Engineering Graduate', href: '#education', Icon: GraduationCap },
  ]
  return <section className="highlights" aria-labelledby="highlights-title">
    <h2 id="highlights-title">Professional highlights</h2>
    <div className="highlights-grid">{entries.map(({ count, label, href, Icon, gold }) =>
      <a className={`card highlight ${gold ? 'recognition' : ''}`} key={label} href={href}>
        <span className="card-icon"><Icon size={19}/></span>
        {count !== undefined && <strong>{count}</strong>}
        <span>{label}</span>
      </a>)}</div>
  </section>
}

const networkLayouts = {
  water: { core: 'Arduino', nodes: ['pH', 'Turbidity', 'TDS', 'Temperature'], caption: 'Sensor architecture · Demonstration indicators' },
  agriculture: { core: 'Monitoring', nodes: ['Field A', 'Field B', 'Field C', 'Field D'], caption: 'Illustrative agricultural monitoring dashboard' },
  home: { core: 'Wi-Fi', nodes: ['Lighting', 'Control', 'Devices', 'Interface'], caption: 'Conceptual smart home network' },
  embedded: { core: 'Controller', nodes: ['Sensors', 'Actuators', 'TWI / SPI', 'UART'], caption: 'Conceptual embedded system' },
}

export function EngineeringArt({ kind, interactive = false }: { kind: keyof typeof networkLayouts | 'fuel'; interactive?: boolean }) {
  if (kind === 'fuel') {
    const channel = 'M20 59H65V35H210V51H72V67H210V83H72V99H210V115H72V131H216V109H260'
    return <figure className="engineering-art fuel">
      <svg viewBox="0 0 280 156" role="img" aria-label="Conceptual flow field plate with inlet, serpentine channels, and outlet">
        <rect className="engineering-node" x="48" y="19" width="184" height="125" rx="13"/>
        <path d={channel} className="engineering-line"/><path d={channel} className="engineering-signal"/>
        <circle cx="20" cy="59" r="5"/><circle cx="260" cy="109" r="5"/>
        <text x="10" y="44">Inlet</text><text x="237" y="130">Outlet</text>
      </svg>
      <figcaption>Conceptual fuel cell flow field</figcaption>
      {interactive && <div className="engineering-labels">{[
        ['Reactant inlet', 'Entry point for the illustrated reactant path.'],
        ['Flow channel', 'The serpentine path illustrates how reactant can travel across the plate.'],
        ['Outlet', 'Exit point for the illustrated path.'],
      ].map(([label, detail]) => <details key={label}><summary>{label}</summary><p>{detail}</p></details>)}</div>}
    </figure>
  }
  const { core, nodes, caption } = networkLayouts[kind]
  return <figure className={`engineering-art ${kind}`}>
    <svg viewBox="0 0 280 156" role="img" aria-label={`${core} connects ${nodes.join(', ')}`}>
      {kind === 'agriculture' && <path className="field-lines" d="M10 73Q44 52 82 73M10 82Q44 61 82 82M10 91Q44 70 82 91M198 73Q236 52 270 73M198 82Q236 61 270 82M198 91Q236 70 270 91"/>}
      {nodes.map((label, index) => {
        const x = index % 2 === 0 ? 14 : 190
        const y = index < 2 ? 18 : 110
        const path = `M${x + 38} ${y + 14}L140 78`
        return <g key={label}><path d={path} className="engineering-line"/><path d={path} className="engineering-signal"/><rect className="engineering-node" x={x} y={y} width="76" height="28" rx="6"/><text x={x + 38} y={y + 18} textAnchor="middle">{label}</text></g>
      })}
      <rect className="engineering-node engineering-core" x="94" y="63" width="92" height="30" rx="7"/><text x="140" y="82" textAnchor="middle">{core}</text>
    </svg>
    {(kind === 'water' || kind === 'agriculture') && <div className="sensor-strip" aria-hidden="true">{nodes.map((node, index) => <span key={node}><svg viewBox="0 0 36 12"><path d={`M0 10L8 ${index + 2}L17 8L26 ${index + 1}L36 4`}/></svg></span>)}</div>}
    <figcaption>{caption}</figcaption>
  </figure>
}

export function Research() {
  return <section className="content-section" id="research" tabIndex={-1} aria-labelledby="research-title">
    <div className="section-heading"><h2 id="research-title">Research &amp; Publications</h2></div>
    {portfolio.publications.map(paper => <article className="card research-card" key={paper.doi}>
      <div className="document-art" aria-hidden="true"><FileText size={72}/></div>
      <div>
        <p>{paper.journal}</p><h3>{paper.title}</h3>
        <p><strong>{portfolio.name}</strong> · Research Co-author</p>
        <p>{paper.date} · Volume {paper.volume}, Issue {paper.issue} · ISSN {paper.issn}</p>
        <p>Paper ID {paper.paperId} · DOI <a className="text-link" href={`https://doi.org/${paper.doi}`}>{paper.doi}</a></p>
        <div className="tags">{paper.topics.map(topic => <span key={topic}>{topic}</span>)}</div>
        <div className="actions"><a className="button primary" href={paper.url}>View Publication</a><a className="button secondary" href={paper.pdf}>Read Research Paper</a></div>
      </div>
    </article>)}
    <article className="card recognition recognition-card" id="recognition">
      <span className="card-icon"><Award size={26}/></span><div>
        <p>{recognition.type}</p><h3>KSCST-Sponsored Engineering Research Project</h3>
        <p>{recognition.organisation} · {recognition.programme}</p>
        <p>Project reference {recognition.reference} · {portfolio.projects.find(project => project.visual === 'fuel')?.title}</p>
      </div>
    </article>
  </section>
}
