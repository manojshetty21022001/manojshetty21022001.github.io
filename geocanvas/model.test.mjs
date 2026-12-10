import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { URL } from 'node:url'
import {
  csv,
  locations,
  makeProject,
  number,
  parseGeoJSON,
  parseTable,
  restore,
  scale,
} from './model.ts'

test('CSV preserves quoted newlines, BOM, blank observations and zero', () => {
  const table = parseTable('\uFEFFStation,Reading\r\n"One\nstation",0\r\nTwo,', ',')
  assert.deepEqual(table.rows, [
    ['One\nstation', '0'],
    ['Two', ''],
  ])
  assert.equal(number(table.rows[0][1]), 0)
  assert.equal(number(table.rows[1][1]), null)
  assert.throws(() => parseTable('a,b\n"open', ','))
  assert.throws(() => parseTable('a,b\na,b,c', ','))
  assert.equal(csv([['=SUM(A1)', '-1', 'a"b']]), `"'=SUM(A1)","-1","a""b"`)
})

test('Geographic matching prioritizes IDs and leaves duplicates and ambiguous names unresolved', () => {
  const features = [
    { id: '01', name: 'Bengaluru', geometry: { type: 'Point', coordinates: [77.6, 13] } },
    { id: '02', name: 'Udupi', geometry: { type: 'Point', coordinates: [74.7, 13.3] } },
    { id: '03', name: 'Udupi', geometry: { type: 'Point', coordinates: [74.8, 13.4] } },
  ]
  const project = {
    ...makeProject(false),
    mode: 'choropleth',
    features,
    rows: [
      ['Bangalore', '0'],
      ['ಉಡುಪಿ', '14'],
      ['03', ''],
    ],
  }
  assert.deepEqual(
    locations(project).map((item) => [item.row, item.value]),
    [
      [0, 0],
      [null, null],
      [2, null],
    ],
  )
  project.rows.push(['01', '2'])
  assert.equal(locations(project)[0].row, null)
})

test('GeoJSON and project validation reject malformed inputs', () => {
  const input = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [75, 13] },
        properties: { LGD_CODE: '0007', NAME: 'ಉಡುಪಿ' },
      },
    ],
  }
  assert.equal(parseGeoJSON(input)[0].id, '0007')
  input.features[0].geometry.coordinates[0] = 181
  assert.throws(() => parseGeoJSON(input))
  const project = makeProject()
  assert.deepEqual(restore(JSON.parse(JSON.stringify(project))), project)
  assert.throws(() => restore({ ...project, width: 999999 }))
})

test('All classification modes handle zero, missing, and constant observations', () => {
  const colors = ['#000000', '#777777', '#ffffff']
  for (const method of ['equal', 'quantile', 'continuous']) {
    const result = scale([0, 0], method, colors, '#aaaaaa')
    assert.equal(result.min, 0)
    assert.equal(result.max, 0)
    assert.notEqual(result.color(0), '#aaaaaa')
    assert.equal(result.color(null), '#aaaaaa')
  }
  assert.deepEqual(scale([10, 20, 30, 40, 50, 60], 'quantile', colors, '#aaaaaa').breaks, [20, 40])
})

test('Bundled Survey of India geometry retains official source codes and expected coverage', async () => {
  const load = async (file) =>
    parseGeoJSON(
      JSON.parse(await readFile(new URL(`boundaries/${file}.geojson`, import.meta.url), 'utf8')),
    )
  const states = await load('india-states')
  assert.equal(new Set(states.map((feature) => feature.id)).size, 36)
  assert.equal(states.find((feature) => feature.id === '29').name, 'Karnataka')
  assert.equal(states.find((feature) => feature.id === '01').name, 'Jammu & Kashmir')
  assert.equal(states.find((feature) => feature.id === '37').name, 'Ladakh')
  assert.equal(
    locations({
      ...makeProject(false),
      mode: 'choropleth',
      features: states,
      rows: [['KA', '15']],
    }).find((item) => item.feature.id === '29').value,
    15,
  )
  const districts = await load('karnataka-districts')
  assert.equal(new Set(districts.map((feature) => feature.id)).size, 30)
  const udupi = districts.find((feature) => feature.id === '549')
  assert.equal(udupi.name, 'Udupi')
  assert.ok(udupi.label[0] > 74.5 && udupi.label[0] < 75.4)
  assert.ok(udupi.label[1] > 13 && udupi.label[1] < 14.3)
})
