import { Film, LayoutTemplate, Palette, PanelsTopLeft } from 'lucide-react'
import { creative } from './data/portfolio'

const icons = { workspace: Palette, poster: LayoutTemplate, editor: Film, formats: PanelsTopLeft }

function Artwork({ kind }: { kind: keyof typeof icons }) {
  if (kind === 'formats') return <div className="creative-formats" aria-hidden="true">
    {['Instagram post', 'Vertical video', 'YouTube thumbnail', 'Landscape video'].map(label =>
      <div key={label}><span className="format-frame"/><span>{label}</span></div>)}
  </div>
  return <svg className="creative-svg" viewBox="0 0 400 164" aria-hidden="true">
    {kind === 'workspace' && <>
      <rect className="creative-panel" x="15" y="12" width="370" height="140" rx="9"/>
      <path className="creative-lines" d="M15 39h370M101 39v113M299 39v113"/>
      <text x="29" y="30">Design workspace</text><text x="29" y="61">Type</text><text x="29" y="84">Aa</text>
      {['#a78bfa', '#62d5c5', '#7299f5'].map((color, index) => <circle key={color} cx={34 + index * 20} cy="110" r="6" fill={color}/>)}
      <text x="314" y="61">Layers</text><path className="creative-lines" d="M314 77h51m-51 14h40m-40 14h45"/>
      <rect className="creative-purple" x="137" y="56" width="125" height="77" rx="6"/><circle className="creative-teal creative-shift" cx="198" cy="94" r="25"/><path className="creative-indigo" d="m167 123 45-66 36 66z"/>
    </>}
    {kind === 'poster' && <>
      <rect className="creative-panel" x="115" y="8" width="170" height="148" rx="7"/>
      <path className="creative-lines" d="M89 22h17m-9-8v16m200 112h17m-9-8v16"/>
      <circle className="creative-purple creative-shift" cx="207" cy="85" r="44"/><path className="creative-indigo" d="m136 126 77-96 48 96z"/><circle className="creative-teal" cx="233" cy="83" r="23"/>
      <path className="creative-lines" d="M136 29h49m-49 109h56m-56 6h40"/>
    </>}
    {kind === 'editor' && <>
      <rect className="creative-panel" x="14" y="8" width="372" height="148" rx="8"/>
      <rect className="creative-purple" x="144" y="16" width="113" height="61" rx="4"/><path className="creative-indigo" d="m145 74 43-41 46 41z"/><path className="creative-teal" d="m195 37 15 10-15 10z"/>
      <text x="28" y="104">V1</text><text x="28" y="120">V2</text><text x="28" y="138">A1</text>
      <rect className="creative-purple" x="60" y="95" width="130" height="11" rx="2"/><rect className="creative-indigo" x="194" y="95" width="174" height="11" rx="2"/>
      <rect className="creative-teal" x="105" y="111" width="160" height="11" rx="2"/><path className="creative-teal" d="m192 96 5 5-5 5-5-5z"/>
      <path className="creative-lines" d="M60 135h7l4-7 5 13 6-11 6 9 8-12 6 14 6-9h8l6-5 5 12 6-9 6 6h12l5-8 6 13 7-10 5 5h22l5-7 6 11 6-12 5 10h20l5-5 7 7 6-10 5 11 7-7h16l7-7 6 13 5-9 5 6h35"/>
      <path className="creative-playhead" d="M64 87v57m-4-57h8"/>
    </>}
  </svg>
}

export function Creative() {
  return <section className="content-section" id="creative" tabIndex={-1} aria-labelledby="creative-title">
    <div className="section-heading"><h2 id="creative-title">{creative.title}</h2><p>{creative.subtitle}</p></div>
    <div className="creative-grid">
      {creative.cards.map(({ kind, title, description }) => {
        const Icon = icons[kind]
        return <article className="card creative-card" key={kind}>
          <Artwork kind={kind}/>
          <div className="card-title"><span className="card-icon"><Icon size={19}/></span><div><h3>{title}</h3><p>{description}</p></div></div>
        </article>
      })}
    </div>
  </section>
}
