import { useId } from 'react'
import { locations, palettes, scale, type Position, type Project } from './model'
import { kannadaNames } from './karnataka'

function coordinates(geometry: ReturnType<typeof locations>[number]['feature']['geometry']): Position[] {
  if (geometry.type === 'Point') return [geometry.coordinates]
  return geometry.type === 'Polygon' ? geometry.coordinates.flat() : geometry.coordinates.flat(2)
}

export function MapArt({
  project,
  data,
  selected,
  onSelect,
  zoom = 1,
}: {
  project: Project
  data: ReturnType<typeof locations>
  selected?: number | null
  onSelect?: (row: number) => void
  zoom?: number
}) {
  const uid = useId()
  const w = 680,
    h = Math.round((w * project.height) / project.width)
  const inset = Math.min(48, w * 0.075),
    top = Math.min(128, h * 0.24),
    bottom = Math.min(98, h * 0.23)
  const areaW = w - inset * 2,
    areaH = h - top - bottom
  const items = data.filter(({ feature }) =>
    project.mode === 'point' ? feature.geometry.type === 'Point' : feature.geometry.type !== 'Point',
  )
  let west = Infinity,
    east = -Infinity,
    south = Infinity,
    north = -Infinity
  for (const { feature } of items)
    for (const [lon, lat] of coordinates(feature.geometry)) {
      west = Math.min(west, lon)
      east = Math.max(east, lon)
      south = Math.min(south, lat)
      north = Math.max(north, lat)
    }
  if (!items.length) {
    west = 70
    east = 80
    south = 10
    north = 20
  }
  const correction = Math.max(0.1, Math.cos((((north + south) / 2) * Math.PI) / 180))
  const factor =
    zoom *
    Math.min(
      (areaW - 40) / (Math.max(0.01, east - west) * correction),
      (areaH * 0.88) / Math.max(0.01, north - south),
    )
  const place = ([lon, lat]: Position): Position => [
    w / 2 + (lon - (west + east) / 2) * factor * correction,
    top + areaH / 2 - (lat - (north + south) / 2) * factor,
  ]
  const point = (position: Position) =>
    place(position)
      .map((n) => n.toFixed(2))
      .join(',')
  const values = items.flatMap(({ value }) => (value === null ? [] : [value]))
  const colors = palettes[project.palette]
  const categories = project.mode === 'categorical'
    ? [...new Set(items.flatMap(({ row }) => row === null ? [] : [project.rows[row][project.value]?.trim()]).filter(Boolean))].sort()
    : []
  const categoryColors = new Map(categories.map((category, i) => [category, colors[i] ?? `hsl(${Math.round(i * 137.508) % 360} 42% 53%)`]))
  const labelColumn = project.columns.findIndex(column => column.trim().toLowerCase() === 'label')
  const colorScale = scale(values, project.classification, colors, project.missing)
  const formatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
  const graticule = Array.from({ length: 7 }, (_, i) => i / 6)
  const labelCells = new Set<string>()
  const labelBoxes: { left: number; right: number; top: number; bottom: number }[] = []
  const renderedLabels: { key: number; x: number; y: number; name: string }[] = []
  const ticks = [colorScale.min, ...colorScale.breaks, colorScale.max]
  const allEqual = colorScale.min === colorScale.max
  const attribution = project.source
    ? `${project.source.organization} · ${project.source.license}`
    : project.sample
      ? 'Illustrative values and approximate place coordinates'
      : 'User-provided coordinates'
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={project.width}
      height={project.height}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={project.title}
      fontFamily="Geist, Noto Sans Kannada, Nirmala UI, sans-serif"
    >
      <defs>
        <clipPath id={`${uid}-area`}>
          <rect x={inset} y={top} width={areaW} height={areaH} />
        </clipPath>
        <linearGradient id={`${uid}-legend`}>
          {colors.map((color, i) => (
            <stop key={color} offset={i / (colors.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={project.background} />
      <text
        x={inset}
        y={Math.min(39, top * 0.25)}
        fontSize="10"
        letterSpacing="2.6"
        fill="#53675a"
        fontWeight="700"
      >
        {project.sample ? 'SAMPLE DATA' : 'GEOCANVAS / KARNATAKA'}
      </text>
      <text
        x={inset}
        y={top * 0.61}
        fill="#18352c"
        fontSize={Math.min(35, top * 0.28, 850 / Math.max(1, project.title.length))}
        fontWeight="700"
      >
        {project.title}
      </text>
      <text
        x={inset}
        y={top * 0.81}
        fill="#53675a"
        fontSize={Math.min(13, top * 0.14, 910 / Math.max(1, project.subtitle.length))}
      >
        {project.subtitle}
      </text>
      <rect x={inset} y={top} width={areaW} height={areaH} fill="#edf2e9" stroke="#cdd8cd" />
      <g stroke="#cdd8cd" strokeWidth=".65" strokeDasharray="3 5">
        {graticule.map((i) => (
          <path
            key={i}
            d={`M ${inset + i * areaW} ${top} v ${areaH} M ${inset} ${top + i * areaH} h ${areaW}`}
          />
        ))}
      </g>
      <g clipPath={`url(#${uid}-area)`}>
        {items.map(({ feature, value, row }, i) => {
          const g = feature.geometry
          const [x, y] =
            g.type === 'Point' ? place(g.coordinates) : place(feature.label ?? coordinates(g)[0])
          const labelKey = `${Math.floor(x / 62)}-${Math.floor(y / 18)}`
          const radius =
            value === null
              ? 5
              : 6 +
                7 *
                  Math.sqrt(
                    Math.min(
                      1,
                      Math.abs(value) /
                        (Math.max(Math.abs(colorScale.min), Math.abs(colorScale.max)) || 1),
                    ),
                  )
          const labelName = project.labelLanguage === 'kn'
            ? kannadaNames[feature.name] ?? feature.name
            : project.labelLanguage === 'custom' && row !== null
              ? project.rows[row][labelColumn]?.trim() || feature.name
              : feature.name
          const textWidth = labelName.length * 6.4
          const gap = g.type === 'Point' ? radius + 3 : 3
          const label =
            project.labels && feature.name && !labelCells.has(labelKey)
              ? [x + gap, x - gap - textWidth]
                  .map((left) => ({ left, right: left + textWidth, top: y - 7, bottom: y + 6 }))
                  .find(
                    (box) =>
                      box.left >= inset + 2 &&
                      box.right <= w - inset - 2 &&
                      box.top >= top &&
                      box.bottom <= top + areaH &&
                      !labelBoxes.some(
                        (other) =>
                          box.left < other.right + 3 &&
                          box.right + 3 > other.left &&
                          box.top < other.bottom &&
                          box.bottom > other.top,
                      ),
                  )
              : undefined
          if (label) {
            labelCells.add(labelKey)
            labelBoxes.push(label)
            renderedLabels.push({ key: i, x: label.left, y: y + 4, name: labelName })
          }
          const active = row !== null && row === selected
          const category = row === null ? '' : project.rows[row][project.value]?.trim()
          const fill = project.mode === 'boundary' ? '#c1d5c7' : project.mode === 'categorical'
            ? categoryColors.get(category) ?? project.missing : colorScale.color(value)
          const caption = `${feature.name || feature.id} · ${project.mode === 'categorical' ? category || 'No data' : value === null ? 'No data' : formatter.format(value) + (project.unit ? ' ' + project.unit : '')}`
          const attr = {
            fill,
            stroke: active ? '#d16a38' : project.border,
            strokeWidth: active ? 3 : 1,
            'data-selection': active ? '' : undefined,
          }
          return (
            <g
              key={i}
              onClick={row !== null && onSelect ? () => onSelect(row) : undefined}
              style={row !== null && onSelect ? { cursor: 'pointer' } : undefined}
            >
              <title>{caption}</title>
              {g.type === 'Point' ? (
                <circle cx={x} cy={y} r={radius} {...attr} />
              ) : (
                <path
                  d={(g.type === 'Polygon' ? g.coordinates : g.coordinates.flat())
                    .map((ring) => `M${ring.map(point).join(' L')} Z`)
                    .join(' ')}
                  fillRule="evenodd"
                  {...attr}
                />
              )}
            </g>
          )
        })}
        <g pointerEvents="none" fontSize="11" fontWeight="600" fill="#253e33" paintOrder="stroke" stroke="#edf2e9" strokeWidth="2.5">
          {renderedLabels.map(label => <text key={label.key} x={label.x} y={label.y}>{label.name}</text>)}
        </g>
        {!items.length && (
          <text x={w / 2} y={top + areaH / 2} textAnchor="middle" fontSize="15" fill="#53675a">
            Import coordinates or a boundary layer to begin.
          </text>
        )}
      </g>
      <g transform={`translate(${w - inset - 24} ${top + 20})`} fill="#2e5141" textAnchor="middle">
        <text y="0" fontSize="10" fontWeight="700">
          N
        </text>
        <path d="M0 5 -5 22 0 18 5 22Z" />
      </g>
      {project.legend && project.mode === 'categorical' && categories.length > 0 && (
        <g fontSize="10" fill="#25453e">
          {categories.slice(0, 8).map((category, index) => {
            const x = inset + (index % 4) * (areaW / 4)
            const y = h - bottom + 24 + Math.floor(index / 4) * 17
            return <g key={category}><rect x={x} y={y - 8} width="9" height="9" fill={categoryColors.get(category)}/><text x={x + 14} y={y}>{category.length > 20 ? category.slice(0, 18) + '…' : category}</text></g>
          })}
          {categories.length > 8 && <text x={inset} y={h - bottom + 58}>+{categories.length - 8} more categories</text>}
        </g>
      )}
      {project.legend && project.mode !== 'boundary' && project.mode !== 'categorical' && values.length > 0 && (
        <g transform={`translate(${inset} ${h - bottom + 14})`} fontSize="9" fill="#364e41">
          {project.classification === 'continuous' || allEqual ? (
            <rect
              width="205"
              height="8"
              fill={allEqual ? colorScale.color(colorScale.min) : `url(#${uid}-legend)`}
            />
          ) : (
            colors.map((color, i) => <rect key={color} x={41 * i} width="41" height="8" fill={color} />)
          )}
          {allEqual || project.classification === 'continuous' ? (
            <>
              <text y="21">{formatter.format(colorScale.min)}</text>
              {!allEqual && (
                <text x="205" y="21" textAnchor="end">
                  {formatter.format(colorScale.max)}
                </text>
              )}
            </>
          ) : (
            ticks.map((tick, i) => (
              <text key={i} x={i * 41} y="21" textAnchor={i === 0 ? 'start' : 'middle'}>
                {formatter.format(tick)}
              </text>
            ))
          )}
          <text x="222" y="7">
            {project.unit}
          </text>
          {items.some((item) => item.value === null) && (
            <>
              <rect x="267" width="8" height="8" fill={project.missing} />
              <text x="281" y="7">
                No data
              </text>
            </>
          )}
        </g>
      )}
      <text x={inset} y={h - 10} fontSize={Math.min(9, 1050 / attribution.length)} fill="#53675a">
        {attribution}
      </text>
    </svg>
  )
}
