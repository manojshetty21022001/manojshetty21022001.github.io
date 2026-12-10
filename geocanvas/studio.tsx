import '@fontsource-variable/geist'
import '@fontsource-variable/space-grotesk'
import './studio.css'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Database,
  Eye,
  FolderOpen,
  Grid2X2,
  Layers3,
  Map as MapIcon,
  Maximize2,
  Minus,
  Moon,
  Plus,
  Redo2,
  Save,
  Search,
  SlidersHorizontal,
  Sun,
  Table2,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import {
  csv,
  locations,
  makeProject,
  number,
  palettes,
  parseGeoJSON,
  parseTable,
  restore,
  type Feature,
  type Project,
  type Source,
} from './model'
import { MapArt } from './MapArt'
import { projects, save } from './storage'
import { boundaryCatalog, fetchBoundary, type BoundaryEntry } from './catalog'
import { parseDelimited } from './table-import'
import kannadaFontUrl from './noto-kannada.woff2?url'

const sourceLinks = [
  [
    'Survey of India',
    'https://onlinemaps.surveyofindia.gov.in/AboutPortal.aspx',
    'Administrative boundaries and reference products',
  ],
  [
    'Open Government Data India',
    'https://www.data.gov.in/catalog/admin-boundaries',
    'Administrative boundary catalog',
  ],
  ['Census of India', 'https://censusindia.gov.in/', 'Population and demographic tables'],
  ['Karnataka GIS', 'https://kgis.ksrsac.in/kgis/downloads.aspx', 'Official Karnataka boundary downloads'],
]
const sections: Record<string, string> = {
  home: 'Home',
  studio: 'Map Studio',
  geography: 'Geographic Library',
  datasets: 'Dataset Explorer',
  templates: 'Template Gallery',
  boundaries: 'Boundary Explorer',
  projects: 'My Projects',
  docs: 'Documentation',
  shortcuts: 'Keyboard Shortcuts',
  sources: 'Data Sources',
  about: 'About',
  privacy: 'Privacy Policy',
  changelog: 'Changelog',
}
const panels = [
  ['Geography', MapIcon],
  ['Layers', Layers3],
  ['Data', Table2],
  ['Datasets', Database],
  ['Templates', Grid2X2],
  ['Analytics', BarChart3],
] as const
const templates = [
  { name: 'Karnataka outline', category: 'State', detail: 'State boundary · 1 region', layer: 0, thumb: new URL('./state-preview.svg', import.meta.url).href },
  { name: 'District atlas', category: 'Historical Geography', detail: 'Undated snapshot · 30 districts', layer: 1, thumb: new URL('./district-preview.svg', import.meta.url).href },
  { name: 'Udupi district', category: 'Districts', detail: 'District outline from the undated snapshot', layer: 1, region: '549', thumb: new URL('./udupi-preview.svg', import.meta.url).href },
  { name: 'Custom geography', category: 'Custom Geography', detail: 'Import your own Karnataka GeoJSON', layer: null },
]
const categories = ['State', 'Districts', 'Taluks', 'Hoblis', 'Villages', 'Elections', 'Historical Geography', 'Custom Geography']
async function boundaryProject(entry: BoundaryEntry, region?: string): Promise<Project> {
  const features = (await fetchBoundary(entry)).filter(feature => !region || feature.id === region)
  const title = region ? features[0]?.name ?? entry.name : entry.name
  return {
    ...makeProject(false), title, features, source: entry.source, mode: 'choropleth',
    subtitle: region ? 'District outline · undated Survey of India snapshot' : entry.count === 30 ? 'Undated Survey of India geometry · excludes Vijayanagara' : 'Survey of India state boundary · reference year unspecified',
    columns: ['Region', 'Value', 'Label'], rows: features.map(feature => [feature.name, '', '']),
    missing: '#bad0c5', background: '#faf6ed', border: '#faf6ed',
  }
}
const hash = () => location.hash.replace(/^#\/?/, '') || 'studio'
const nav = (page: string) => {
  location.hash = '/' + page
}
const format = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

function download(name: string, data: BlobPart | Blob, type = 'text/plain') {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }))
  const anchor = Object.assign(document.createElement('a'), { href: url, download: name })
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}

function Tool({
  label,
  icon,
  action,
  disabled,
  strong,
}: {
  label: string
  icon: ReactNode
  action: () => void
  disabled?: boolean
  strong?: boolean
}) {
  return (
    <button
      type="button"
      className={strong ? 'tool primary' : 'tool'}
      title={label}
      disabled={disabled}
      onClick={action}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}
function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <header>
        <h2>{title}</h2>
        <button className="icon" aria-label="Close dialog" onClick={close}>
          <X size={19} />
        </button>
      </header>
      {children}
    </dialog>
  )
}

function App() {
  const [page, setPage] = useState(hash)
  const [project, setProject] = useState(() => makeProject(false))
  const [past, setPast] = useState<Project[]>([]),
    [future, setFuture] = useState<Project[]>([])
  const [ready, setReady] = useState(false),
    [saved, setSaved] = useState<Project[]>([])
  const [dirty, setDirty] = useState(false),
    [status, setStatus] = useState('Opening local workspace…')
  const [tab, setTab] = useState('Geography'),
    [inspector, setInspector] = useState('Style')
  const [modal, setModal] = useState(''),
    [dark, setDark] = useState(() => localStorage.getItem('geo-theme') === 'dark')
  const [left, setLeft] = useState(true),
    [right, setRight] = useState(true),
    [table, setTable] = useState(true)
  const [preview, setPreview] = useState(false),
    [zoom, setZoom] = useState(1)
  const [selected, setSelected] = useState<number | null>(null),
    [query, setQuery] = useState(''),
    [sheetPage, setSheetPage] = useState(0)
  const [text, setText] = useState(''),
    [fileName, setFileName] = useState(''),
    [error, setError] = useState('')
  const [pending, setPending] = useState<ReturnType<typeof parseTable> | null>(null)
  const [workbook, setWorkbook] = useState<Awaited<
    ReturnType<typeof import('./xlsx').openWorkbook>
  > | null>(null)
  const [worksheet, setWorksheet] = useState(0)
  const [reading, setReading] = useState(false)
  const importToken = useRef(0)
  const tableImport = useRef<AbortController | null>(null)
  const [geo, setGeo] = useState<Feature[] | null>(null)
  const [geoQuery, setGeoQuery] = useState('')
  const [layerLoading, setLayerLoading] = useState(false)
  const [layerError, setLayerError] = useState('')
  const [category, setCategory] = useState('All')
  const [districts, setDistricts] = useState<Feature[]>([])
  const [districtId, setDistrictId] = useState('549')
  const [source, setSource] = useState<Source>({
    organization: '',
    url: '',
    license: '',
    year: '',
    published: '',
    level: '',
    checked: '',
  })
  const canvas = useRef<HTMLDivElement>(null),
    shell = useRef<HTMLDivElement>(null)
  const data = useMemo(() => locations(project), [project])
  const matches = useMemo(
    () => new Set(data.filter((item) => item.row !== null).map((item) => item.row)),
    [data],
  )
  const values = useMemo(
    () =>
      project.rows.flatMap((row) => {
        const value = number(row[project.value])
        return value === null ? [] : [value]
      }),
    [project.rows, project.value],
  )
  const filtered = useMemo(
    () =>
      project.rows
        .map((row, index) => ({ row, index }))
        .filter(
          ({ row }) => !query || row.some((cell) => cell.toLowerCase().includes(query.toLowerCase())),
        ),
    [project.rows, query],
  )
  const studio = page === 'studio'
  const close = () => {
    importToken.current++
    tableImport.current?.abort()
    setReading(false)
    setWorkbook(null)
    setModal('')
    setError('')
  }
  const show = (name: string) => {
    importToken.current++
    tableImport.current?.abort()
    setReading(false)
    setWorkbook(null)
    setModal(name)
    setError('')
    setPending(null)
    setGeo(null)
    setText('')
    setFileName('')
  }
  useEffect(() => {
    const sync = () => {
      setPage(hash())
      setPreview(false)
    }
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (page !== 'templates') return
    let active = true
    fetchBoundary(boundaryCatalog[1]).then(items => { if (active) setDistricts(items) }).catch(() => {
      if (active) setLayerError('Could not load the district index.')
    })
    return () => { active = false }
  }, [page])
  useEffect(() => {
    document.title = `${sections[page] ?? 'Page unavailable'} · GeoCanvas Studio`
  }, [page])
  useEffect(() => {
    let active = true
    projects()
      .then(async (list) => {
        const initial = list[0] ? restore(list[0]) : await boundaryProject(boundaryCatalog[1])
        if (!active) return
        setSaved(list)
        setProject(initial)
        setStatus(list.length ? 'Recovered local project' : 'Changes are saved on this device')
      })
      .catch(() => {
        if (active) setStatus('Local storage is unavailable')
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])
  useEffect(() => {
    if (!ready || !dirty) return
    const timer = setTimeout(() => {
      save(project)
        .then(() => projects())
        .then((list) => {
          setSaved(list)
          setStatus('Saved on this device')
        })
        .catch(() => setStatus('Local save failed. Export project JSON to keep a copy.'))
    }, 550)
    return () => clearTimeout(timer)
  }, [ready, dirty, project])
  useEffect(() => {
    localStorage.setItem('geo-theme', dark ? 'dark' : 'light')
  }, [dark])

  function update(next: Partial<Project>) {
    setPast((history) => [...history.slice(-14), project])
    setFuture([])
    setProject({ ...project, ...next, updated: Date.now() })
    setDirty(true)
    setStatus('Saving changes…')
  }
  function openProject(next: Project) {
    setProject({ ...next, updated: Date.now() })
    setPast([])
    setFuture([])
    setDirty(true)
    setSelected(null)
    setSheetPage(0)
    setQuery('')
    setZoom(1)
    close()
    nav('studio')
  }
  function undo() {
    const previous = past.at(-1)
    if (!previous) return
    setFuture([project, ...future])
    setPast(past.slice(0, -1))
    setProject({ ...previous, updated: Date.now() })
    setDirty(true)
  }
  function redo() {
    if (!future[0]) return
    setPast([...past, project])
    setProject({ ...future[0], updated: Date.now() })
    setFuture(future.slice(1))
    setDirty(true)
  }
  async function saveNow() {
    try {
      await save(project)
      setSaved(await projects())
      setStatus('Saved on this device')
    } catch {
      setStatus('Local save failed. Export project JSON to keep a copy.')
    }
  }
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || !studio || modal) return
      if (event.key.toLowerCase() === 's') {
        event.preventDefault()
        void saveNow()
      }
      if (
        event.key.toLowerCase() === 'z' &&
        !['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement).tagName)
      ) {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  async function readTable(input: File | string, name: string, token: number) {
    const controller = new AbortController()
    tableImport.current = controller
    const result = await parseDelimited(input, name, controller.signal)
    if (importToken.current === token) {
      setPending(result)
      setGeo(null)
      setFileName(name)
    }
  }
  async function previewPastedTable() {
    const token = ++importToken.current
    setError('')
    setReading(true)
    try {
      await readTable(text, 'Pasted data', token)
    } catch (exception) {
      if (importToken.current === token)
        setError(exception instanceof Error ? exception.message : 'Could not read the pasted data.')
    } finally {
      if (importToken.current === token) setReading(false)
    }
  }
  async function readFile(file?: File) {
    if (!file) return
    const token = ++importToken.current
    tableImport.current?.abort()
    setError('')
    setPending(null)
    setGeo(null)
    setWorkbook(null)
    setReading(true)
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error('The import limit is 12 MB.')
      if (modal === 'import' && /\.xlsx$/i.test(file.name)) {
        const { openWorkbook } = await import('./xlsx')
        const book = await openWorkbook(await file.arrayBuffer())
        if (importToken.current !== token) return
        setWorkbook(book)
        setWorksheet(0)
        setFileName(file.name)
        const preview = await book.table(0)
        if (importToken.current === token) setPending(preview)
        return
      }
      if (/\.(json|geojson)$/i.test(file.name)) {
        const content = await file.text()
        if (importToken.current !== token) return
        const input = JSON.parse(content)
        if (input?.version === 1) {
          if (modal === 'open') openProject(restore(input))
          else throw new Error('Use Open to load editable project JSON.')
        } else if (modal === 'open') throw new Error('Choose an editable GeoCanvas project file.')
        else {
          setGeo(parseGeoJSON(input))
          setFileName(file.name)
        }
      } else if (modal === 'open' || !/\.(csv|tsv)$/i.test(file.name))
        throw new Error('Choose a supported CSV, TSV, XLSX, GeoJSON or project JSON file.')
      else await readTable(file, file.name, token)
    } catch (exception) {
      if (importToken.current === token)
        setError(exception instanceof Error ? exception.message : 'Could not read file.')
    } finally {
      if (importToken.current === token) setReading(false)
    }
  }
  async function selectWorksheet(index: number) {
    if (!workbook) return
    const token = ++importToken.current
    setWorksheet(index)
    setError('')
    setPending(null)
    setReading(true)
    try {
      const preview = await workbook.table(index)
      if (importToken.current === token) setPending(preview)
    } catch (exception) {
      if (importToken.current === token)
        setError(exception instanceof Error ? exception.message : 'Could not read worksheet.')
    } finally {
      if (importToken.current === token) setReading(false)
    }
  }
  async function exportArt(kind: string) {
    setError('')
    try {
      const name =
        project.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'geocanvas-map'
      if (kind === 'csv')
        return download(name + '.csv', csv([project.columns, ...project.rows]), 'text/csv;charset=utf-8')
      if (kind === 'report')
        return download(
          name + '-matches.csv',
          csv([
            ['Source row', 'Input', 'Status'],
            ...project.rows.map((row, i) => [
              String(i + 2),
              row[project.key],
              matches.has(i) ? 'Matched' : 'Unmatched or ambiguous',
            ]),
          ]),
          'text/csv;charset=utf-8',
        )
      if (kind === 'json') return download(name + '.json', JSON.stringify(project), 'application/json')
      const svg = canvas.current?.querySelector('svg')
      if (!svg) throw new Error('Open the map canvas before exporting.')
      const artifact = svg.cloneNode(true) as SVGSVGElement
      for (const region of artifact.querySelectorAll('[data-selection]')) {
        region.removeAttribute('data-selection')
        region.setAttribute('stroke', project.border)
        region.setAttribute('stroke-width', '1')
      }
      if (/[\u0C80-\u0CFF]/u.test(artifact.textContent ?? '')) {
        const response = await fetch(kannadaFontUrl)
        if (!response.ok) throw new Error('Could not load the Kannada font for export.')
        const font = await response.blob()
        const embedded = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = () => reject(reader.error)
          reader.readAsDataURL(font)
        })
        const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
        style.textContent = `@font-face{font-family:'Noto Sans Kannada';src:url('${embedded}') format('woff2');font-weight:100 900;unicode-range:U+0C80-0CFF,U+200C-200D}`
        const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'metadata')
        metadata.textContent = (await import('./NOTO-KANNADA-LICENSE.txt?raw')).default
        artifact.prepend(metadata, style)
      }
      const xml = new XMLSerializer().serializeToString(artifact)
      const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' })
      if (kind === 'svg') return download(name + '.svg', blob)
      const url = URL.createObjectURL(blob)
      try {
        const image = new Image()
        image.src = url
        await image.decode()
        const raster = document.createElement('canvas')
        raster.width = project.width
        raster.height = project.height
        const context = raster.getContext('2d')
        if (!context) throw new Error('Image rendering is unavailable.')
        context.drawImage(image, 0, 0, raster.width, raster.height)
        const png = await new Promise<Blob | null>((resolve) => raster.toBlob(resolve))
        if (!png) throw new Error('Unable to encode image.')
        download(name + '.png', png)
      } finally {
        URL.revokeObjectURL(url)
      }
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : 'Export failed.')
    }
  }
  function editCell(row: number, column: number, value: string) {
    if (project.rows[row][column] === value) return
    update({
      rows: project.rows.map((cells, i) =>
        i === row ? cells.map((cell, j) => (j === column ? value : cell)) : cells,
      ),
    })
  }
  async function loadBoundary(entry: BoundaryEntry, region?: string) {
    setLayerLoading(true)
    setLayerError('')
    try {
      openProject(await boundaryProject(entry, region))
      setStatus('Geographic layer loaded')
    } catch (exception) {
      setLayerError(exception instanceof Error ? exception.message : 'Could not load geography.')
    } finally {
      setLayerLoading(false)
    }
  }
  function applyTemplate(item: typeof templates[number]) {
    if (item.layer !== null) void loadBoundary(boundaryCatalog[item.layer], item.region)
    else {
      nav('studio')
      show('import')
    }
  }
  const projectList = (
    <div className="resource-list">
      {saved.length ? (
        saved.map((item) => (
          <button key={item.id} onClick={() => openProject(restore(item))}>
            <FolderOpen size={18} />
            {item.title}
            <ArrowRight size={16} />
          </button>
        ))
      ) : (
        <p>Saved projects will appear here.</p>
      )}
    </div>
  )
  const visibleTemplates = templates.filter(item => category === 'All' || category === item.category)
  const templateList = (
    <>
      {['home', 'templates'].includes(page) && <div className="template-filters" aria-label="Template categories">
        {['All', ...categories].map(name => <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
      </div>}
      <div className="template-grid">
        {visibleTemplates.map(item => <button className="template-card" key={item.name} onClick={() => applyTemplate(item)} disabled={layerLoading}>
          <div className="template-preview">{item.thumb ? <img src={item.thumb} alt="" loading="lazy"/> : <Layers3 size={38}/>}</div>
          <div className="template-copy"><small>{item.category}</small><strong>{item.name}</strong><span>{item.detail}</span></div>
          <ArrowRight size={17} />
        </button>)}
      </div>
      {!visibleTemplates.length && <p>No verified boundary template is available for this category.</p>}
      {layerError && <p role="alert">{layerError}</p>}
    </>
  )
  const links = (
    <div className="resource-list">
      {sourceLinks.map(([name, url, description]) => (
        <a key={name} href={url} target="_blank" rel="noreferrer">
          <BookOpen size={17} />
          <span>
            {name}
            <small>{description}</small>
          </span>
          <ArrowRight size={16} />
        </a>
      ))}
    </div>
  )
  const availableLayers = boundaryCatalog.filter((entry) =>
    entry.name.toLowerCase().includes(geoQuery.trim().toLowerCase()),
  )
  const library = boundaryCatalog.length > 0 && (
    <>
      <Field label="Find a boundary layer">
        <input
          type="search"
          placeholder="Search geography"
          value={geoQuery}
          onChange={(e) => setGeoQuery(e.target.value)}
        />
      </Field>
      <div className="resource-list">
        {availableLayers.map((entry) => (
          <div className="catalog-item" key={entry.file}>
            <button onClick={() => void loadBoundary(entry)} disabled={layerLoading}>
              <MapIcon size={18} />
              <span>
                {entry.name}
                <small>{entry.source.level}</small>
              </span>
              <ArrowRight size={16} />
            </button>
            <a href={entry.source.url} target="_blank" rel="noreferrer">
              Source metadata
            </a>
          </div>
        ))}
      </div>
      {!availableLayers.length && <p>No boundary layers match your search.</p>}
      {layerLoading && <p role="status">Loading geographic layer…</p>}
      {layerError && (
        <p className="error" role="alert">
          {layerError}
        </p>
      )}
    </>
  )

  return (
    <div className={`app ${dark ? 'dark' : ''}`} ref={shell}>
      <header className="mast">
        <a className="brand" href="#/home">
          <span className="brand-mark">
            <Layers3 size={22} />
          </span>
          <span>
            GeoCanvas<span className="brand-studio"> Studio</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          {[
            ['studio', 'Studio'],
            ['geography', 'Library'],
            ['templates', 'Templates'],
            ['projects', 'My projects'],
          ].map(([route, name]) => (
            <a key={route} href={`#/${route}`} aria-current={page === route ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <div className="mast-actions">
          <button
            className="icon"
            title="Toggle theme"
            aria-label="Toggle theme"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <a className="icon" href="#/docs" title="Documentation" aria-label="Documentation">
            <BookOpen size={18} />
          </a>
        </div>
      </header>
      {studio ? (
        <>
          <div className="toolbar">
            <div className="document">
              <span className="document-icon">
                <MapIcon size={18} />
              </span>
              <div>
                <strong>{project.title}</strong>
                <small>{'Karnataka map workspace'}</small>
              </div>
            </div>
            <div className="tools">
              <Tool label="New" icon={<Plus />} action={() => show('new')} />
              <Tool label="Open" icon={<FolderOpen />} action={() => show('open')} />
              <Tool label="Import" icon={<Upload />} action={() => show('import')} />
              <Tool label="Save" icon={<Save />} action={() => void saveNow()} />
              <span className="divider" />
              <Tool label="Undo" icon={<Undo2 />} action={undo} disabled={!past.length} />
              <Tool label="Redo" icon={<Redo2 />} action={redo} disabled={!future.length} />
            </div>
            <div className="tools last">
              <Tool
                label={preview ? 'Edit' : 'Preview'}
                icon={<Eye />}
                action={() => setPreview(!preview)}
              />
              <Tool
                label="Full screen"
                icon={<Maximize2 />}
                action={() => {
                  const result = document.fullscreenElement
                    ? document.exitFullscreen()
                    : shell.current?.requestFullscreen()
                  result?.catch(() => setStatus('Fullscreen is unavailable.'))
                }}
              />
              <Tool label="Settings" icon={<SlidersHorizontal />} action={() => show('settings')} />
              <Tool label="Export" icon={<ArrowDownToLine />} action={() => show('export')} strong />
            </div>
          </div>
          <main
            className={`workspace ${!left || preview ? 'no-left' : ''} ${!right || preview ? 'no-right' : ''}`}
          >
            {!preview && (
              <aside className="left-panel">
                <nav aria-label="Editor panels" className="rail">
                  {panels.map(([name, Icon]) => (
                    <button
                      key={name}
                      title={name}
                      aria-pressed={left && tab === name}
                      onClick={() => {
                        setLeft(tab === name ? !left : true)
                        setTab(name)
                      }}
                    >
                      <Icon size={18} />
                      <span>{name}</span>
                    </button>
                  ))}
                </nav>
                {left && (
                  <section className="side-content">
                    <div className="side-heading">
                      <h2>{tab}</h2>
                      <button
                        className="icon"
                        aria-label="Collapse left panel"
                        onClick={() => setLeft(false)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                    {tab === 'Geography' && (
                      <>
                        <p>Choose a Karnataka boundary or import your own geography.</p>
                        <div className="layer-card">
                          <span className="layer-icon">
                            <MapIcon size={19} />
                          </span>
                          <span>
                            <strong>
                              {project.features.length
                                ? (project.source?.level ?? 'Imported geography')
                                : project.sample
                                  ? 'Coastal Karnataka'
                                  : 'Coordinate data'}
                            </strong>
                            <small>
                              {project.sample
                                ? 'Sample station locations'
                                : `${data.length} mapped features`}
                            </small>
                          </span>
                        </div>
                        <button className="outline wide" onClick={() => show('import')}>
                          <Upload size={15} /> Import geography
                        </button>
                        <a className="text-link" href="#/templates">
                          Browse Karnataka templates <ArrowRight size={13} />
                        </a>
                        {project.sample && (
                          <div className="callout">
                            Sample readings show how the editor works. Open the library to use
                            administrative boundaries.
                          </div>
                        )}
                      </>
                    )}
                    {tab === 'Layers' && (
                      <>
                        <p>Active geometry</p>
                        <div className="layer-card">
                          <Layers3 size={18} />
                          {project.mode === 'point' ? 'Coordinate points' : 'Boundary polygons'}
                        </div>
                        <button className="outline wide" onClick={() => show('import')}>
                          Replace layer
                        </button>
                      </>
                    )}
                    {tab === 'Data' && (
                      <>
                        <Field label="Geographic key">
                          <select
                            value={project.key}
                            onChange={(e) => update({ key: Number(e.target.value) })}
                          >
                            {project.columns.map((col, i) => (
                              <option key={i} value={i}>
                                {col}
                              </option>
                            ))}
                          </select>
                        </Field>
                        <Field label="Value column">
                          <select
                            value={project.value}
                            onChange={(e) => update({ value: Number(e.target.value) })}
                          >
                            {project.columns.map((col, i) => (
                              <option key={i} value={i}>
                                {col}
                              </option>
                            ))}
                          </select>
                        </Field>
                        <p>
                          {matches.size} matched · {project.rows.length - matches.size} unmatched or
                          ambiguous
                        </p>
                        <button className="outline wide" onClick={() => void exportArt('report')}>
                          Download match report
                        </button>
                        <button className="outline wide" onClick={() => show('import')}>
                          Import table
                        </button>
                      </>
                    )}
                    {tab === 'Datasets' && (
                      <>
                        <a className="text-link" href="#/datasets">
                          Explore data sources <ArrowRight size={13} />
                        </a>
                      </>
                    )}
                    {tab === 'Templates' && templateList}
                    {tab === 'Analytics' && (
                      <>
                        <dl className="stats">
                          {Object.entries({
                            Valid: values.length,
                            Missing: project.rows.length - values.length,
                            Total: values.reduce((a, b) => a + b, 0),
                            Mean: values.length
                              ? values.reduce((a, b) => a + b / values.length, 0)
                              : null,
                            Median: (() => {
                              if (!values.length) return null
                              const sorted = [...values].sort((a, b) => a - b)
                              return (
                                sorted[Math.floor((sorted.length - 1) / 2)] / 2 +
                                sorted[Math.ceil((sorted.length - 1) / 2)] / 2
                              )
                            })(),
                          }).map(([name, value]) => (
                            <div key={name}>
                              <dt>{name}</dt>
                              <dd>{value === null ? '—' : format.format(value)}</dd>
                            </div>
                          ))}
                        </dl>
                        <h3>Top readings</h3>
                        <ol className="ranking">
                          {project.rows
                            .map((row, i) => ({
                              i,
                              name: row[project.key],
                              n: number(row[project.value]),
                            }))
                            .filter((item) => item.n !== null)
                            .sort((a, b) => b.n! - a.n!)
                            .slice(0, 10)
                            .map((item) => (
                              <li key={item.i}>
                                <button onClick={() => setSelected(item.i)}>
                                  {item.name || 'Unnamed'} <b>{format.format(item.n!)}</b>
                                </button>
                              </li>
                            ))}
                        </ol>
                      </>
                    )}
                  </section>
                )}
              </aside>
            )}
            <section className="center">
              <div className="canvas-bar">
                <div>
                  <span className="green-dot" />
                  {project.sample ? 'Sample map' : 'Live canvas'}
                  <span className="canvas-dim">
                    {project.width} × {project.height}
                  </span>
                </div>
                {!preview && (
                  <label className="canvas-column">
                    <span>Map column</span>
                    <select aria-label="Canvas data column" value={project.value} onChange={e => update({ value: Number(e.target.value) })}>
                      {project.columns.map((column, i) => <option value={i} key={i}>{column}</option>)}
                    </select>
                  </label>
                )}
                <div className="zoom">
                  <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}>
                    <Minus size={15} />
                  </button>
                  <button title="Reset zoom" aria-label="Reset zoom" onClick={() => setZoom(1)}>
                    {Math.round(zoom * 100)}%
                  </button>
                  <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}>
                    <Plus size={15} />
                  </button>
                </div>
              </div>
              <div className="canvas-stage">
                <div
                  className="art"
                  ref={canvas}
                  style={{
                    width: `min(100%, ${Math.min(640, (490 * project.width) / project.height)}px)`,
                  }}
                >
                  <MapArt
                    project={project}
                    data={data}
                    selected={selected}
                    onSelect={(row) => {
                      setSelected(row)
                      if (!preview) {
                        setTable(true)
                        setQuery('')
                        setSheetPage(Math.floor(row / 40))
                      }
                    }}
                    zoom={zoom}
                  />
                </div>
              </div>
              {!preview && (
                <div className="spreadsheet">
                  <div className="sheet-head">
                    <button onClick={() => setTable(!table)} aria-expanded={table}>
                      <Table2 size={16} /> Data table{' '}
                      {table ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                    </button>
                    <span>{project.rows.length} rows</span>
                    {table && (
                      <>
                        <label className="search">
                          <Search size={14} />
                          <input
                            aria-label="Search table"
                            placeholder="Search rows"
                            value={query}
                            onChange={(e) => {
                              setQuery(e.target.value)
                              setSheetPage(0)
                            }}
                          />
                        </label>
                        <button
                          title="Add row"
                          onClick={() => {
                            update({ rows: [...project.rows, project.columns.map(() => '')] })
                            setQuery('')
                            setSheetPage(Math.floor(project.rows.length / 40))
                          }}
                        >
                          <Plus size={15} /> Row
                        </button>
                        <button title="Add column" onClick={() => show('column')}>
                          <Plus size={15} /> Column
                        </button>
                      </>
                    )}
                  </div>
                  {table && (
                    <>
                      <div className="table-scroll">
                        <table>
                          <thead>
                            <tr>
                              <th scope="col">#</th>
                              {project.columns.map((col, i) => (
                                <th scope="col" key={i}>
                                  {col}
                                </th>
                              ))}
                              <th scope="col">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filtered
                              .slice(sheetPage * 40, sheetPage * 40 + 40)
                              .map(({ row, index }) => (
                                <tr key={index} className={selected === index ? 'selected' : ''}>
                                  <th scope="row">
                                    <button
                                      title={
                                        matches.has(index)
                                          ? 'Highlight matched feature'
                                          : 'Unmatched row'
                                      }
                                      onClick={() => setSelected(index)}
                                    >
                                      {index + 1}
                                      {!matches.has(index) && <span className="unmatched"> !</span>}
                                    </button>
                                  </th>
                                  {row.map((cell, col) => (
                                    <td key={col} className={cell.trim() ? '' : 'missing'}>
                                      <input
                                        key={cell}
                                        aria-label={`Row ${index + 1}, ${project.columns[col]}`}
                                        defaultValue={cell}
                                        onBlur={(e) => editCell(index, col, e.target.value)}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') e.currentTarget.blur()
                                        }}
                                      />
                                    </td>
                                  ))}
                                  <td>
                                    <button
                                      aria-label={`Delete row ${index + 1}`}
                                      onClick={() => {
                                        update({ rows: project.rows.filter((_, i) => i !== index) })
                                        setSelected(null)
                                        setSheetPage(
                                          Math.max(
                                            0,
                                            Math.min(sheetPage, Math.floor((filtered.length - 2) / 40)),
                                          ),
                                        )
                                      }}
                                    >
                                      <X size={13} />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                      {filtered.length > 40 && (
                        <div className="pagination">
                          <button disabled={!sheetPage} onClick={() => setSheetPage(sheetPage - 1)}>
                            Previous
                          </button>
                          <span>
                            {sheetPage + 1} / {Math.ceil(filtered.length / 40)}
                          </span>
                          <button
                            disabled={(sheetPage + 1) * 40 >= filtered.length}
                            onClick={() => setSheetPage(sheetPage + 1)}
                          >
                            Next
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </section>
            {!preview && right && (
              <aside className="right-panel">
                <div className="side-heading">
                  <h2>Map inspector</h2>
                  <button
                    className="icon"
                    aria-label="Collapse inspector"
                    onClick={() => setRight(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="tabs">
                  {['Style', 'Labels', 'Layout'].map((name) => (
                    <button
                      key={name}
                      aria-pressed={inspector === name}
                      onClick={() => setInspector(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                {inspector === 'Style' && (
                  <>
                    <Field label="Map type">
                      <select
                        value={project.mode}
                        onChange={(e) => update({ mode: e.target.value as Project['mode'] })}
                      >
                        <option value="point">Proportional symbols</option>
                        <option
                          value="choropleth"
                          disabled={!project.features.some((f) => f.geometry.type !== 'Point')}
                        >
                          Choropleth
                        </option>
                        <option value="categorical" disabled={!project.features.some(f => f.geometry.type !== 'Point')}>Categorical</option>
                        <option
                          value="boundary"
                          disabled={!project.features.some((f) => f.geometry.type !== 'Point')}
                        >
                          Boundary
                        </option>
                      </select>
                    </Field>
                    <h3>Color palette</h3>
                    <div className="palettes">
                      {Object.entries(palettes).map(([name, colors]) => (
                        <button
                          key={name}
                          aria-label={name + ' palette'}
                          aria-pressed={project.palette === name}
                          onClick={() => update({ palette: name })}
                        >
                          <span>
                            {colors.map((color) => (
                              <i key={color} style={{ background: color }} />
                            ))}
                          </span>
                          <small>{name}</small>
                        </button>
                      ))}
                    </div>
                    <Field label="Classification">
                      <select
                        value={project.classification}
                        onChange={(e) =>
                          update({ classification: e.target.value as Project['classification'] })
                        }
                      >
                        <option value="equal">Equal interval</option>
                        <option value="quantile">Quantile</option>
                        <option value="continuous">Continuous</option>
                      </select>
                    </Field>
                    <div className="swatches">
                      <Field label="Missing data">
                        <input
                          type="color"
                          value={project.missing}
                          onChange={(e) => update({ missing: e.target.value })}
                        />
                      </Field>
                      <Field label="Border">
                        <input
                          type="color"
                          value={project.border}
                          onChange={(e) => update({ border: e.target.value })}
                        />
                      </Field>
                    </div>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={project.legend}
                        onChange={(e) => update({ legend: e.target.checked })}
                      />{' '}
                      Show legend
                    </label>
                  </>
                )}
                {inspector === 'Labels' && (
                  <>
                    <Field label="Title">
                      <input
                        key={project.title}
                        defaultValue={project.title}
                        maxLength={100}
                        onBlur={(e) => {
                          if (e.target.value && e.target.value !== project.title)
                            update({ title: e.target.value })
                        }}
                      />
                    </Field>
                    <Field label="Subtitle">
                      <input
                        key={project.subtitle}
                        defaultValue={project.subtitle}
                        maxLength={130}
                        onBlur={(e) => {
                          if (e.target.value !== project.subtitle) update({ subtitle: e.target.value })
                        }}
                      />
                    </Field>
                    <Field label="Units">
                      <input
                        key={project.unit}
                        defaultValue={project.unit}
                        maxLength={12}
                        onBlur={(e) => {
                          if (e.target.value !== project.unit) update({ unit: e.target.value })
                        }}
                      />
                    </Field>
                    <Field label="Map labels">
                      <select value={project.labels ? project.labelLanguage ?? 'en' : 'off'} onChange={e => {
                        const language = e.target.value as 'en' | 'kn' | 'custom' | 'off'
                        update(language === 'off' ? { labels: false } : { labels: true, labelLanguage: language })
                      }}>
                        <option value="en">English</option>
                        <option value="kn">Kannada (where verified)</option>
                        <option value="custom">Custom (from Label column)</option>
                        <option value="off">No labels</option>
                      </select>
                    </Field>
                  </>
                )}
                {inspector === 'Layout' && (
                  <>
                    <Field label="Canvas preset">
                      <select
                        value={`${project.width}x${project.height}`}
                        onChange={(e) => {
                          const [width, height] = e.target.value.split('x').map(Number)
                          if (width && height) update({ width, height })
                        }}
                      >
                        <option value="1080x1080">Square · 1080 × 1080</option>
                        <option value="1080x1350">Portrait · 1080 × 1350</option>
                        <option value="1080x1440">Portrait · 1080 × 1440</option>
                        <option value="1080x1920">Vertical video · 1080 × 1920</option>
                        <option value="1920x1080">Landscape · 1920 × 1080</option>
                        <option value="3840x2160">4K · 3840 × 2160</option>
                        <option value="2480x3508">A4 portrait · 2480 × 3508</option>
                        <option value="3508x2480">A4 landscape · 3508 × 2480</option>
                      </select>
                    </Field>
                    <Field label="Paper color">
                      <input
                        type="color"
                        value={project.background}
                        onChange={(e) => update({ background: e.target.value })}
                      />
                    </Field>
                  </>
                )}
              </aside>
            )}
          </main>
          <footer className="status">
            <span role="status">
              <span className="green-dot" /> {status}
            </span>
            <span>
              {matches.size} matched · {project.rows.length - matches.size} unmatched
            </span>
            {!right && !preview && <button onClick={() => setRight(true)}>Show inspector</button>}
          </footer>
        </>
      ) : (
        <main className="page">
          <a className="text-link" href="#/studio">
            <ArrowLeft size={16} /> Back to Studio
          </a>
          <h1>{page === 'home' ? 'Map Karnataka.' : (sections[page] ?? 'Page unavailable')}</h1>
          {page === 'home' && (
            <>
              <p className="lead">
                Import geographic data, design a map, and export it from your browser.
              </p>
              <button className="primary outline" onClick={() => openProject(makeProject(false))}>
                <Plus size={16} /> Create map
              </button>
              <h2>Karnataka templates</h2>
              {templateList}
            </>
          )}
          {page === 'projects' && projectList}
          {page === 'templates' && <>
            <p className="lead">Start with a Karnataka boundary and open it with an editable table.</p>
            {templateList}
            {!!districts.length && <div className="district-picker">
              <Field label="Karnataka › District (undated snapshot)">
                <select value={districtId} onChange={e => setDistrictId(e.target.value)}>
                  {districts.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </Field>
              <button className="outline" disabled={layerLoading} onClick={() => void loadBoundary(boundaryCatalog[1], districtId)}>Open district</button>
            </div>}
          </>}
          {['geography', 'boundaries'].includes(page) && (
            <>
              <p className="lead">
                Open a published boundary layer or import WGS 84 Polygon, MultiPolygon or Point GeoJSON
                with its source metadata.
              </p>
              {library}
              <button
                className="outline"
                onClick={() => {
                  nav('studio')
                  show('import')
                }}
              >
                <Upload size={16} /> Import GeoJSON
              </button>
              {links}
            </>
          )}
          {page === 'datasets' && (
            <>
              <p className="lead">
                Explore Karnataka data publishers or import your own numeric and categorical data.
              </p>
              {templateList}
              {links}
            </>
          )}
          {page === 'sources' && (
            <>
              <p>
                Bundled point values and approximate place locations are sample inputs. Imported
                geography retains the source fields entered during import.
              </p>
              {links}
            </>
          )}
          {page === 'docs' && (
            <>
              <p className="lead">
                Open Import to preview delimited data or add a boundary layer. Set the match key and
                value column under Data. Use the inspector to style the map and Export to download a
                copy.
              </p>
              <p>
                For point maps, provide Latitude and Longitude columns. For polygons, use the feature ID
                or an unambiguous region name in the geographic key column.
              </p>
              <div className="resource-list">
                {['shortcuts', 'sources', 'privacy', 'about', 'changelog'].map((route) => (
                  <a key={route} href={`#/${route}`}>
                    {sections[route]} <ArrowRight size={16} />
                  </a>
                ))}
              </div>
            </>
          )}
          {page === 'shortcuts' && (
            <dl className="stats">
              <div>
                <dt>Ctrl or Cmd + S</dt>
                <dd>Save project</dd>
              </div>
              <div>
                <dt>Ctrl or Cmd + Z</dt>
                <dd>Undo edit</dd>
              </div>
              <div>
                <dt>Ctrl or Cmd + Shift + Z</dt>
                <dd>Redo edit</dd>
              </div>
              <div>
                <dt>Escape</dt>
                <dd>Close dialog</dd>
              </div>
            </dl>
          )}
          {page === 'privacy' && (
            <p className="lead">
              Project contents and imports are processed in your browser. Projects are saved in IndexedDB
              on this device. Clearing browser storage deletes these copies. Links to data publishers
              open external sites.
            </p>
          )}
          {page === 'about' && (
            <p className="lead">
              GeoCanvas Studio is a geographic data editor built for local work, with a focus on regional
              data and thematic mapping.
            </p>
          )}
          {page === 'changelog' && (
            <p>
              0.1 · Point and polygon maps, tabular import, basic styling, project recovery and image
              export.
            </p>
          )}
          {!sections[page] && <p>Choose a section in the navigation or return to the studio.</p>}
        </main>
      )}
      {modal && (
        <Dialog
          title={
            {
              open: 'Open project',
              new: 'Create a new map',
              import: 'Import data',
              export: 'Export map',
              settings: 'Workspace settings',
              column: 'Add a column',
            }[modal] ?? modal
          }
          close={close}
        >
          {modal === 'new' && (
            <div className="dialog-actions">
              <button className="outline" onClick={() => openProject(makeProject())}>
                Open sample
              </button>
              <button className="primary outline" onClick={() => openProject(makeProject(false))}>
                Create blank map
              </button>
            </div>
          )}
          {modal === 'open' && (
            <>
              {projectList}
              <Field label="Project JSON">
                <input type="file" accept=".json" onChange={(e) => void readFile(e.target.files?.[0])} />
              </Field>
            </>
          )}
          {modal === 'import' && (
            <>
              <label
                className="drop"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  void readFile(e.dataTransfer.files[0])
                }}
              >
                <Upload size={23} />
                <strong>Drop a file or browse</strong>
                <small>CSV, TSV, XLSX or GeoJSON · up to 12 MB</small>
                <input
                  type="file"
                  accept=".csv,.tsv,.xlsx,.json,.geojson"
                  onChange={(e) => void readFile(e.target.files?.[0])}
                />
              </label>
              {reading && <p role="status">Reading file…</p>}
              {workbook && (
                <Field label="Worksheet">
                  <select
                    value={worksheet}
                    onChange={(e) => void selectWorksheet(Number(e.target.value))}
                  >
                    {workbook.names.map((name, i) => (
                      <option key={i} value={i}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              {!pending && !geo && !workbook && !reading && (
                <>
                  <Field label="Or paste CSV or spreadsheet cells">
                    <textarea
                      rows={4}
                      maxLength={2_000_000}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder={'Place,Latitude,Longitude,Value\nUdupi,13.34,74.74,120'}
                    />
                  </Field>
                  <button
                    className="outline"
                    disabled={!text.trim()}
                    onClick={() => void previewPastedTable()}
                  >
                    Preview pasted data
                  </button>
                </>
              )}
              {pending && (
                <>
                  <p>
                    {fileName} · {pending.rows.length} rows
                  </p>
                  <div className="import-preview">
                    <table>
                      <thead>
                        <tr>
                          {pending.columns.map((name, i) => (
                            <th key={i}>{name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {pending.rows.slice(0, 5).map((row, i) => (
                          <tr key={i}>
                            {row.map((cell, j) => (
                              <td key={j}>{cell || '—'}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button
                    className="outline primary"
                    onClick={() => {
                      const coordinateData =
                        pending.columns.some((c) => /^(lat|latitude)$/i.test(c)) &&
                        pending.columns.some((c) => /^(lon|lng|long|longitude)$/i.test(c))
                      const numeric = pending.columns.findIndex(
                        (col, i) =>
                          !/^(lat|latitude|lon|lng|long|longitude)$/i.test(col) &&
                          i > 0 &&
                          pending.rows.slice(0, 50).some((row) => number(row[i]) !== null),
                      )
                      update({
                        ...pending,
                        key: 0,
                        value: numeric < 0 ? 1 : numeric,
                        mode: coordinateData
                          ? 'point'
                          : project.features.some((f) => f.geometry.type !== 'Point')
                            ? 'choropleth'
                            : 'point',
                        sample: false,
                        ...(project.sample ? { title: 'Imported data', subtitle: '', unit: '' } : {}),
                      })
                      setTab('Data')
                      setQuery('')
                      setSheetPage(0)
                      setSelected(null)
                      close()
                    }}
                  >
                    Apply table
                  </button>
                </>
              )}
              {geo && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const polygons = geo.some((f) => f.geometry.type !== 'Point')
                    const useExisting = project.rows.length > 0 && !project.sample
                    update({
                      source,
                      features: geo,
                      mode: polygons ? 'choropleth' : 'point',
                      sample: false,
                      ...(useExisting
                        ? {}
                        : {
                            columns: ['Region', 'Value'],
                            key: 0,
                            value: 1,
                            rows: geo.map((f) => [f.id, '']),
                            title: 'Imported geography',
                            subtitle: source.level,
                            unit: '',
                          }),
                    })
                    setTab('Data')
                    setQuery('')
                    setSheetPage(0)
                    setZoom(1)
                    close()
                  }}
                >
                  <p>
                    {fileName} · {geo.length} features. Enter the publisher’s metadata.
                  </p>
                  <div className="source-form">
                    {Object.entries({
                      organization: 'Source organization',
                      url: 'Source URL',
                      license: 'License',
                      year: 'Boundary reference year',
                      published: 'Publication date',
                      level: 'Administrative level',
                      checked: 'Last verification date',
                    }).map(([key, label]) => (
                      <Field key={key} label={label}>
                        <input
                          required
                          type={
                            key === 'url'
                              ? 'url'
                              : ['published', 'checked'].includes(key)
                                ? 'date'
                                : 'text'
                          }
                          value={source[key as keyof Source]}
                          onChange={(e) => setSource({ ...source, [key]: e.target.value })}
                        />
                      </Field>
                    ))}
                  </div>
                  <button className="outline primary">Add geographic layer</button>
                </form>
              )}
            </>
          )}
          {modal === 'export' && (
            <>
              <p>
                {project.title} · {project.width} × {project.height}
              </p>
              <div className="resource-list">
                {[
                  ['png', 'PNG image'],
                  ['svg', 'SVG vector'],
                  ['csv', 'Data CSV'],
                  ['json', 'Editable project JSON'],
                  ['report', 'Matching report CSV'],
                ].map(([kind, name]) => (
                  <button key={kind} onClick={() => void exportArt(kind)}>
                    <ArrowDownToLine size={17} />
                    {name}
                  </button>
                ))}
              </div>
            </>
          )}
          {modal === 'settings' && (
            <>
              <label className="check">
                <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> Dark
                theme
              </label>
              <label className="check">
                <input type="checkbox" checked={right} onChange={(e) => setRight(e.target.checked)} />{' '}
                Show inspector
              </label>
              <a href="#/shortcuts" onClick={close} className="text-link">
                Keyboard shortcuts <ArrowRight size={15} />
              </a>
              <p>
                Local browser storage keeps your projects. Export a project file to keep a separate copy.
              </p>
            </>
          )}
          {modal === 'column' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!text.trim() || project.columns.length >= 100) return
                update({
                  columns: [...project.columns, text.trim()],
                  rows: project.rows.map((row) => [...row, '']),
                })
                close()
              }}
            >
              <Field label="Column name">
                <input required maxLength={80} value={text} onChange={(e) => setText(e.target.value)} />
              </Field>
              <button className="outline primary" disabled={project.columns.length >= 100}>
                Add column
              </button>
            </form>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </Dialog>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
