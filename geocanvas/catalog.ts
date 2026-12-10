import { parseGeoJSON, type Source } from './model'

const assets = import.meta.glob<string>('./boundaries/*.geojson', {
  eager: true,
  query: '?url',
  import: 'default',
})
const license = 'NWDP Other (Open), attribution required'
const sources = [
  {
    name: 'India · states and union territories',
    file: 'india-states',
    count: 36,
    source: {
      organization: 'Survey of India via National Water Data Portal',
      url: 'https://nwdp.nwic.gov.in/dataset/state-boundary/resource/f039e721-132c-4a24-9e5e-07af03064b4d',
      license,
      year: 'Unspecified by publisher',
      published: 'Resource updated 2025-05-01',
      level: 'States and union territories',
      checked: '2026-12-10',
    },
  },
  {
    name: 'Karnataka · 30-district snapshot',
    file: 'karnataka-districts',
    count: 30,
    source: {
      organization: 'Survey of India via National Water Data Portal',
      url: 'https://nwdp.nwic.gov.in/dataset/district-boundary/resource/8d9aa2e9-9806-4f26-a4ac-48ba21e9b96d',
      license,
      year: 'Unspecified by publisher',
      published: 'Resource updated 2025-05-01',
      level: 'Districts · source snapshot',
      checked: '2026-12-10',
    },
  },
] satisfies { name: string; file: string; count: number | null; source: Source }[]

export const boundaryCatalog = sources.filter((entry) => assets[`./boundaries/${entry.file}.geojson`])
export type BoundaryEntry = (typeof sources)[number]

export async function fetchBoundary(entry: BoundaryEntry) {
  const response = await fetch(assets[`./boundaries/${entry.file}.geojson`])
  if (!response.ok) throw new Error('Could not load this geographic layer.')
  const features = parseGeoJSON(await response.json())
  if (entry.count !== null && features.length !== entry.count)
    throw new Error('The geographic layer is incomplete.')
  return features
}
