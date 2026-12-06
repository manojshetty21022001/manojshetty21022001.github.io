export function HeroArt() {
  return <div className="hero-art" aria-hidden="true">
    <svg viewBox="0 0 520 390" fill="none">
      <defs>
        <linearGradient id="cube" x1="145" y1="95" x2="400" y2="310" gradientUnits="userSpaceOnUse"><stop stopColor="#b9a7ff"/><stop offset="1" stopColor="#5b45bd"/></linearGradient>
        <radialGradient id="halo"><stop stopColor="#6f4eff" stopOpacity=".29"/><stop offset="1" stopColor="#6f4eff" stopOpacity="0"/></radialGradient>
        <pattern id="hero-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#9c8def" strokeOpacity=".16"/></pattern>
        <radialGradient id="mask-fade"><stop stopColor="white"/><stop offset="1" stopColor="black"/></radialGradient>
        <mask id="grid-mask"><ellipse cx="260" cy="187" rx="260" ry="193" fill="url(#mask-fade)"/></mask>
      </defs>
      <ellipse cx="260" cy="195" rx="242" ry="173" fill="url(#halo)"/>
      <path d="M0 0h520v390H0z" fill="url(#hero-grid)" mask="url(#grid-mask)"/>
      <g stroke="#8d76ee" opacity=".34"><ellipse cx="260" cy="203" rx="202" ry="76" transform="rotate(-14 260 203)"/><ellipse cx="260" cy="203" rx="175" ry="104" transform="rotate(26 260 203)" strokeDasharray="3 7"/><circle cx="260" cy="191" r="147" strokeDasharray="2 8"/></g>
      <g className="cube-float" stroke="url(#cube)" strokeLinejoin="round">
        <path d="m260 82 104 58v116l-104 59-104-59V140z" fill="#352570" fillOpacity=".17"/>
        <path d="m260 82 104 58-104 60-104-60z" fill="#9a7aff" fillOpacity=".17"/>
        <path d="m260 200 104-60v116l-104 59z" fill="#7052df" fillOpacity=".12"/>
        <path d="M260 200v115m0-115-104-60m104-58v116m-104 58 104-58 104 58" strokeDasharray="4 5" opacity=".52"/>
        <path d="m260 130 63 36v72l-63 36-63-36v-72zm0 0v72m63-36-63 36-63-36m63 36v72" strokeOpacity=".85" fill="#8a6eff" fillOpacity=".10"/>
        <path d="m260 170 29 17v33l-29 17-29-17v-33zm0 0v33m29-16-29 16-29-16m29 16v34" fill="#9f83ff" fillOpacity=".33"/>
      </g>
      <g transform="rotate(-14 260 203)"><circle className="orbit-point" cx="462" cy="203" r="3.5" fill="#b39aff"/></g>
      <circle className="pulse" cx="91" cy="254" r="3" fill="#83e5eb"/><circle cx="332" cy="306" r="3" fill="#b39aff"/><circle cx="132" cy="108" r="2" fill="#a899f7"/>
      <g stroke="#a896fa" strokeOpacity=".65"><path d="M86 146h14m-7-7v14m325 88h14m-7-7v14M332 64h10m-5-5v10M133 303h10m-5-5v10"/><path d="m400 85 7-4 7 4v8l-7 4-7-4zm-292 91 8 5v9l-8 5-8-5v-9z"/></g>
    </svg>
  </div>
}

export function Flow({ labels }: { labels: string[] }) {
  return <ol className="flow">{labels.map((label, index) => <li key={index}><span>{label}</span>{index < labels.length - 1 && <span className="flow-connector" aria-hidden="true">→</span>}</li>)}</ol>
}
