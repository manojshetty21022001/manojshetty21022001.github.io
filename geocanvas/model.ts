export type Position = [number, number]
export type Geometry =
  | { type: 'Point'; coordinates: Position }
  | { type: 'Polygon'; coordinates: Position[][] }
  | { type: 'MultiPolygon'; coordinates: Position[][][] }
export type Feature = {
  id: string
  name: string
  geometry: Geometry
  codes?: string[]
  label?: Position
}
export type Source = {
  organization: string
  url: string
  license: string
  year: string
  published: string
  level: string
  checked: string
}
export type Project = {
  version: 1
  id: string
  title: string
  subtitle: string
  source: Source | null
  sample: boolean
  columns: string[]
  rows: string[][]
  features: Feature[]
  key: number
  value: number
  mode: 'point' | 'choropleth' | 'boundary' | 'categorical'
  classification: 'equal' | 'quantile' | 'continuous'
  palette: string
  labels: boolean
  labelLanguage?: 'en' | 'kn' | 'custom'
  legend: boolean
  border: string
  background: string
  missing: string
  unit: string
  width: number
  height: number
  updated: number
}

export const palettes: Record<string, string[]> = {
  Fern: ['#d9eda7', '#a7cd80', '#6bad69', '#407f5c', '#184b40'],
  Tide: ['#e2f3f6', '#b2dce6', '#73b4ce', '#3a80a9', '#164467'],
  Ember: ['#fbebc0', '#f4c47b', '#e89752', '#bf603f', '#78382f'],
  Contrast: ['#a94e39', '#efbc96', '#f8f1da', '#91c3bb', '#276d75'],
}
export const sampleRows = [
  ['Karwar', '14.82', '74.13', '258', '228', '191'],
  ['Ankola', '14.66', '74.30', '233', '204', '187'],
  ['Kumta', '14.43', '74.41', '305', '259', '210'],
  ['Sirsi', '14.62', '74.84', '171', '150', '136'],
  ['Honnavar', '14.28', '74.44', '342', '285', '229'],
  ['Siddapur', '14.34', '74.89', '188', '152', '122'],
  ['Bhatkal', '13.98', '74.56', '380', '325', '307'],
  ['Bynduru', '13.87', '74.63', '401', '329', '314'],
  ['Kundapura', '13.63', '74.69', '427', '354', '343'],
  ['Agumbe', '13.50', '75.10', '481', '426', '399'],
  ['Hebri', '13.46', '74.99', '286', '282', '250'],
  ['Udupi', '13.34', '74.74', '365', '328', '294'],
  ['Karkala', '13.21', '74.99', '241', '202', '175'],
  ['Mulki', '13.09', '74.79', '', '180', '154'],
  ['Mangaluru', '12.91', '74.86', '226', '195', '0'],
  ['Moodbidri', '13.07', '74.99', '193', '160', '125'],
  ['Puttur', '12.77', '75.22', '132', '141', '93'],
  ['Sullia', '12.56', '75.39', '98', '107', '89'],
  ['Ujire', '12.99', '75.32', '156', '149', '133'],
  ['Someshwara', '13.50', '74.92', '352', '298', '254'],
]

export function makeProject(sample = true): Project {
  return {
    version: 1,
    id: crypto.randomUUID(),
    title: sample ? 'Karnataka point sample' : 'Untitled map',
    subtitle: sample ? 'Illustrative point values' : '',
    source: null,
    sample,
    columns: sample
      ? ['Place', 'Latitude', 'Longitude', 'Value A', 'Value B', 'Value C']
      : ['Region', 'Value'],
    rows: sample ? sampleRows.map((row) => [...row]) : [],
    features: [],
    key: 0,
    value: sample ? 3 : 1,
    mode: 'point',
    classification: 'equal',
    palette: 'Fern',
    labels: true,
    legend: true,
    border: '#fcfaf4',
    background: '#fcfaf4',
    missing: '#a7aba5',
    unit: '',
    width: 1080,
    height: 1080,
    updated: Date.now(),
  }
}

export const normalize = (name: string) =>
  name.normalize('NFKC').trim().toLocaleLowerCase('en').replace(/\s+/g, ' ')
const aliases = new Map(
  Object.entries({
    bangalore: 'bengaluru',
    mysore: 'mysuru',
    belgaum: 'belagavi',
    shimoga: 'shivamogga',
    bijapur: 'vijayapura',
    ಉಡುಪಿ: 'udupi',
    ಮೈಸೂರು: 'mysuru',
    ಶಿವಮೊಗ್ಗ: 'shivamogga',
    ಕುಂದಾಪುರ: 'kundapura',
    ಬೈಂದೂರು: 'bynduru',
    ಕರ್ನಾಟಕ: 'karnataka',
    'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ': 'ramanagara',
    'bengaluru south': 'ramanagara',
    ರಾಮನಗರ: 'ramanagara',
  }),
)
const alias = (value: string) => aliases.get(normalize(value)) ?? normalize(value)
export function number(value?: string) {
  if (!value?.trim()) return null
  const clean = value.trim()
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(clean)) return null
  const parsed = Number(clean)
  return Number.isFinite(parsed) ? parsed : null
}

export function parseTable(text: string, separator: string) {
  const rows: string[][] = []
  let row: string[] = [],
    value = '',
    quoted = false
  const input = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    if (char === '"' && (quoted || !value)) {
      if (quoted && input[i + 1] === '"') {
        value += '"'
        i++
      } else quoted = !quoted
    } else if (!quoted && (char === separator || char === '\r' || char === '\n')) {
      row.push(value)
      value = ''
      if (char !== separator) {
        if (char === '\r' && input[i + 1] === '\n') i++
        if (row.some((cell) => cell !== '')) rows.push(row)
        row = []
      }
    } else value += char
  }
  if (quoted) throw new Error('A quoted cell is incomplete.')
  row.push(value)
  if (row.some((cell) => cell !== '')) rows.push(row)
  if (rows.length < 2 || rows[0].length < 2)
    throw new Error('Include at least two columns and one data row.')
  const columns = rows.shift()!.map((cell, index) => cell.trim() || `Column ${index + 1}`)
  if (columns.length > 100 || rows.length > 50000)
    throw new Error('Use up to 100 columns and 50,000 rows.')
  if (rows.some((cells) => cells.length > columns.length))
    throw new Error('A data row has more fields than the header.')
  return { columns, rows: rows.map((cells) => columns.map((_, index) => cells[index] ?? '')) }
}

function position(value: unknown): value is Position {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number' &&
    Math.abs(value[0]) <= 180 &&
    Math.abs(value[1]) <= 90
  )
}
function polygon(value: unknown): value is Position[][] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (ring) =>
        Array.isArray(ring) &&
        ring.length >= 4 &&
        ring.every(position) &&
        ring[0][0] === ring[ring.length - 1][0] &&
        ring[0][1] === ring[ring.length - 1][1],
    )
  )
}
function geometry(value: unknown): value is Geometry {
  if (!value || typeof value !== 'object') return false
  const item = value as Geometry
  return (
    (item.type === 'Point' && position(item.coordinates)) ||
    (item.type === 'Polygon' && polygon(item.coordinates)) ||
    (item.type === 'MultiPolygon' &&
      Array.isArray(item.coordinates) &&
      item.coordinates.length > 0 &&
      item.coordinates.every(polygon))
  )
}
export function parseGeoJSON(input: unknown): Feature[] {
  const collection = input as {
    type: string
    features: {
      type: string
      id?: string | number
      properties?: Record<string, unknown>
      geometry: unknown
    }[]
  }
  if (
    collection?.type !== 'FeatureCollection' ||
    !Array.isArray(collection.features) ||
    !collection.features.length ||
    collection.features.length > 10000
  ) {
    throw new Error('Use a GeoJSON FeatureCollection with 1–10,000 features.')
  }
  return collection.features.map((item, index) => {
    if (item?.type !== 'Feature' || !geometry(item.geometry))
      throw new Error(`Feature ${index + 1} has unsupported or invalid geometry.`)
    const entries = new Map(
      Object.entries(item.properties ?? {}).map(([key, value]) => [key.toLowerCase(), value]),
    )
    const keys = ['lgd_code', 'census_code', 'iso_a3', 'code']
    const id =
      item.id ??
      keys
        .map((key) => entries.get(key))
        .find((value) => typeof value === 'string' || typeof value === 'number') ??
      String(index + 1)
    const name =
      ['name', 'district', 'state', 'station']
        .map((key) => entries.get(key))
        .find((value) => typeof value === 'string') ?? id
    const codes = entries.get('codes'),
      label = entries.get('label')
    return {
      id: String(id),
      name: String(name),
      geometry: item.geometry,
      ...(Array.isArray(codes) && codes.every((value) => typeof value === 'string') ? { codes } : {}),
      ...(position(label) ? { label } : {}),
    }
  })
}

export function locations(project: Project) {
  const lat = project.columns.findIndex((name) => ['lat', 'latitude'].includes(normalize(name)))
  const lon = project.columns.findIndex((name) =>
    ['lon', 'lng', 'long', 'longitude'].includes(normalize(name)),
  )
  if (project.mode === 'point' && lat >= 0 && lon >= 0) {
    return project.rows.flatMap((row, index) => {
      const x = number(row[lon]),
        y = number(row[lat])
      if (x === null || y === null || Math.abs(x) > 180 || Math.abs(y) > 90) return []
      return [
        {
          feature: {
            id: String(index),
            name: row[project.key],
            geometry: { type: 'Point', coordinates: [x, y] },
          } as Feature,
          row: index,
          value: number(row[project.value]),
        },
      ]
    })
  }
  const lookup = new Map<string, number[]>()
  const codes = new Map<string, number[]>(),
    names = new Map<string, number[]>()
  const index = (table: Map<string, number[]>, key: string, row: number) => {
    if (key) table.set(key, [...(table.get(key) ?? []), row])
  }
  project.rows.forEach((row, i) => index(lookup, normalize(row[project.key] ?? ''), i))
  project.features.forEach((feature, i) => {
    for (const code of new Set([feature.id, ...(feature.codes ?? [])].map(normalize)))
      index(codes, code, i)
    index(names, alias(feature.name), i)
  })
  const matched = new Map<number, number[]>()
  for (const [key, rows] of lookup) {
    const candidates = codes.get(key) ?? names.get(alias(key))
    if (candidates?.length === 1)
      matched.set(candidates[0], [...(matched.get(candidates[0]) ?? []), ...rows])
  }
  return project.features.map((feature, i) => {
    const candidates = matched.get(i)
    const row = candidates?.length === 1 ? candidates[0] : null
    return { feature, row, value: row === null ? null : number(project.rows[row][project.value]) }
  })
}

export function scale(
  values: number[],
  method: Project['classification'],
  colors: string[],
  missing: string,
) {
  const sorted = [...values].sort((a, b) => a - b)
  const min = sorted[0] ?? 0,
    max = sorted.at(-1) ?? 0
  const breaks = Array.from({ length: colors.length - 1 }, (_, index) => {
    const fraction = (index + 1) / colors.length
    return method === 'quantile'
      ? (sorted[Math.ceil(fraction * sorted.length) - 1] ?? 0)
      : min * (1 - fraction) + max * fraction
  })
  const color = (value: number | null) => {
    if (value === null) return missing
    if (method === 'continuous') {
      const t = min === max ? 0.5 : (value / 2 - min / 2) / (max / 2 - min / 2)
      const cursor = Math.max(0, Math.min(colors.length - 1, t * (colors.length - 1)))
      const low = Math.floor(cursor),
        high = Math.ceil(cursor)
      const mix = [1, 3, 5].map((offset) => {
        const a = parseInt(colors[low].slice(offset, offset + 2), 16)
        const b = parseInt(colors[high].slice(offset, offset + 2), 16)
        return Math.round(a + (b - a) * (cursor - low))
      })
      return `rgb(${mix.join(',')})`
    }
    return colors[breaks.filter((bound) => value > bound).length]
  }
  return { min, max, breaks, color }
}

export function csv(rows: string[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const first = [...cell].find((char) => char.charCodeAt(0) > 31 && char.trim())
          const safe = first && '=+-@'.includes(first) && number(cell) === null ? `'${cell}` : cell
          return `"${safe.replaceAll('"', '""')}"`
        })
        .join(','),
    )
    .join('\r\n')
}

export function restore(input: unknown): Project {
  if (!input || typeof input !== 'object') throw new Error('Invalid project file.')
  const p = input as Project
  const stringKeys = ['id', 'title', 'subtitle', 'unit'] as const
  const validColor = (color: unknown) => typeof color === 'string' && /^#[a-f\d]{6}$/i.test(color)
  if (
    p.version !== 1 ||
    !stringKeys.every((key) => typeof p[key] === 'string') ||
    !Array.isArray(p.columns) ||
    !p.columns.length ||
    p.columns.length > 100 ||
    !p.columns.every((v) => typeof v === 'string') ||
    !Array.isArray(p.rows) ||
    p.rows.length > 50000 ||
    !p.rows.every(
      (row) =>
        Array.isArray(row) && row.length === p.columns.length && row.every((v) => typeof v === 'string'),
    ) ||
    ![p.key, p.value].every((i) => Number.isInteger(i) && i >= 0 && i < p.columns.length) ||
    !Array.isArray(p.features) ||
    p.features.length > 10000 ||
    !p.features.every(
      (f) =>
        f &&
        typeof f.id === 'string' &&
        typeof f.name === 'string' &&
        geometry(f.geometry) &&
        (f.codes === undefined ||
          (Array.isArray(f.codes) && f.codes.every((code) => typeof code === 'string'))) &&
        (f.label === undefined || position(f.label)),
    ) ||
    !['point', 'choropleth', 'boundary', 'categorical'].includes(p.mode) ||
    (p.labelLanguage !== undefined && !['en', 'kn', 'custom'].includes(p.labelLanguage)) ||
    !['equal', 'quantile', 'continuous'].includes(p.classification) ||
    !Object.hasOwn(palettes, p.palette) ||
    ![p.border, p.background, p.missing].every(validColor) ||
    ![p.width, p.height].every((v) => Number.isInteger(v) && v >= 320 && v <= 4096) ||
    ![p.sample, p.labels, p.legend].every((v) => typeof v === 'boolean') ||
    !Number.isFinite(p.updated) ||
    (p.source !== null &&
      (!p.source ||
        !['organization', 'url', 'license', 'year', 'published', 'level', 'checked'].every(
          (key) =>
            typeof p.source?.[key as keyof Source] === 'string' &&
            !!p.source[key as keyof Source].trim(),
        )))
  )
    throw new Error('Invalid or unsupported project settings.')
  return p
}
