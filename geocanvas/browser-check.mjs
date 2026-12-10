/* global document, innerWidth */
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { log } from 'node:console'
import { readFile, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { URL } from 'node:url'
import { deflateRawSync } from 'node:zlib'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core')
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:4175/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text())
})
page.on('requestfailed', (request) => errors.push(request.url()))
page.on('response', (response) => {
  if (response.status() >= 400) errors.push(response.url())
})
const button = (name) => page.getByRole('button', { name, exact: true })
const status = page.getByRole('status')
const art = page.locator('.art > svg')
const attach = (name, body) =>
  page
    .locator('dialog input[type=file]')
    .setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(body) })
function workbookFixture() {
  const files = new Map([
    [
      'xl/workbook.xml',
      '<workbook xmlns:r="urn:relationship"><sheets><sheet name="Readings" r:id="a"/><sheet name="Other month" r:id="b"/></sheets></workbook>',
    ],
    [
      'xl/_rels/workbook.xml.rels',
      '<Relationships><Relationship Id="a" Type="urn:test/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="b" Type="urn:test/worksheet" Target="/xl/worksheets/sheet2.xml"/></Relationships>',
    ],
    [
      'xl/sharedStrings.xml',
      '<sst><si><t>Station</t></si><si><r><t>ಉಡು</t></r><r><t>ಪಿ</t></r></si></sst>',
    ],
    ...['0', '84'].map((reading, i) => [
      `xl/worksheets/sheet${i + 1}.xml`,
      `<worksheet><sheetData>
      <row><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>Rainfall</t></is></c><c r="C1" t="inlineStr"><is><t>Ignored formula</t></is></c></row>
      <row><c r="A2" t="s"><v>1</v></c><c r="B2"><v>${reading}</v></c><c r="C2"><f>4+2</f><v>6</v></c></row>
      </sheetData></worksheet>`,
    ]),
  ])
  const local = [],
    directory = []
  let offset = 0
  for (const [path, text] of files) {
    const name = Buffer.from(path),
      content = deflateRawSync(text)
    const entry = Buffer.alloc(30),
      central = Buffer.alloc(46)
    entry.writeUInt32LE(0x04034b50)
    entry.writeUInt16LE(8, 8)
    entry.writeUInt32LE(content.length, 18)
    entry.writeUInt32LE(Buffer.byteLength(text), 22)
    entry.writeUInt16LE(name.length, 26)
    central.writeUInt32LE(0x02014b50)
    central.writeUInt16LE(8, 10)
    central.writeUInt32LE(content.length, 20)
    central.writeUInt32LE(Buffer.byteLength(text), 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt32LE(offset, 42)
    local.push(entry, name, content)
    directory.push(central, name)
    offset += entry.length + name.length + content.length
  }
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(files.size, 8)
  end.writeUInt16LE(files.size, 10)
  end.writeUInt32LE(Buffer.concat(directory).length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...local, ...directory, end])
}
async function exported(name) {
  const promise = page.waitForEvent('download')
  await button(name).click()
  const file = await promise
  return { name: file.suggestedFilename(), contents: await readFile(await file.path()) }
}

try {
  await page.goto(origin)
  const card = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'GeoCanvas Studio', exact: true }) })
  await card.getByRole('button', { name: 'Project details' }).click()
  assert.equal(
    new URL('geocanvas/', origin).pathname,
    await page.locator('a[href="./geocanvas/"]').evaluate((link) => new URL(link.href).pathname),
  )
  await page.goto(new URL('geocanvas/', origin).href)
  await status.getByText('Changes are saved on this device', { exact: false }).waitFor()
  assert.equal(await art.locator('g[clip-path] title').count(), 30)
  assert.equal(await page.locator('link[rel=canonical]').count(), 1)
  assert.equal((await page.request.get(new URL('geocanvas/social.png', origin).href)).ok(), true)
  if (process.env.GEOCANVAS_SCREENSHOT) await page.screenshot({ path: process.env.GEOCANVAS_SCREENSHOT })
  await button('New').click()
  await button('Open sample').click()
  assert.equal(await art.locator('circle').count(), 20)
  const sampleFill = await art.locator('circle').first().getAttribute('fill')
  await button('Tide palette').click()
  assert.notEqual(await art.locator('circle').first().getAttribute('fill'), sampleFill)
  await page.getByLabel('Classification').selectOption('continuous')
  await page.getByLabel('Show legend').uncheck()
  await button('Labels').click()
  await page.getByLabel('Map labels').selectOption('off')
  assert.equal(await art.getByText('Karwar', { exact: true }).count(), 0)
  await button('Import').click()
  await attach('rainfall.xlsx', workbookFixture())
  await page.getByRole('cell', { name: '0', exact: true }).waitFor()
  await page.getByLabel('Worksheet').selectOption('1')
  await page.getByRole('cell', { name: '84', exact: true }).waitFor()
  await page.getByRole('cell', { name: 'ಉಡುಪಿ', exact: true }).waitFor()
  assert.equal(await page.getByRole('dialog').getByRole('cell', { name: '6', exact: true }).count(), 0)
  await attach('broken.csv', 'name,value\n"missing closing quote')
  await page.getByRole('alert').getByText('A quoted cell is incomplete.').waitFor()
  await attach(
    'unicode.tsv',
    Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Station\tRainfall\nಉಡುಪಿ\t0', 'utf16le')]),
  )
  await page.getByRole('dialog').getByRole('cell', { name: 'ಉಡುಪಿ', exact: true }).waitFor()
  await attach(
    'data.csv',
    'Station,Latitude,Longitude,Rainfall\nಉಡುಪಿ,13.34,74.74,0\nAgumbe,13.50,75.10,\nUnmapped,,,3',
  )
  await button('Apply table').click()
  assert.equal(await art.locator('circle').count(), 2)
  assert.match(await art.locator('title').first().textContent(), /ಉಡುಪಿ.*0/)
  assert.match(await art.locator('title').nth(1).textContent(), /No data/)
  await page.getByLabel('Row 2, Rainfall', { exact: true }).fill('120')
  await page.getByLabel('Row 2, Rainfall', { exact: true }).press('Enter')
  assert.match(await art.locator('title').nth(1).textContent(), /120/)
  await button('Undo').click()
  assert.match(await art.locator('title').nth(1).textContent(), /No data/)
  await button('Redo').click()
  await button('Import').click()
  const polygon = [
    [74, 13],
    [75, 13],
    [75, 14],
    [74, 14],
    [74, 13],
  ]
  await attach(
    'fixture.geojson',
    JSON.stringify({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          id: '7',
          properties: { name: 'Udupi' },
          geometry: { type: 'Polygon', coordinates: [polygon] },
        },
      ],
    }),
  )
  for (const [name, value] of Object.entries({
    'Source organization': 'Test fixture',
    'Source URL': 'https://example.test/',
    License: 'Test only',
    'Boundary reference year': '2025',
    'Publication date': '2025-01-01',
    'Administrative level': 'Test polygon',
    'Last verification date': '2025-01-02',
  }))
    await page.getByLabel(name, { exact: true }).fill(value)
  await button('Add geographic layer').click()
  assert.match(await art.locator('g[clip-path] title').textContent(), /Udupi.*0/)
  const unmatched = page.locator('.status').getByText('1 matched · 2 unmatched')
  await unmatched.waitFor()
  await page.getByLabel('Row 1, Station', { exact: true }).fill('7')
  await page.getByLabel('Row 1, Station', { exact: true }).press('Enter')
  await page.getByLabel('Row 2, Station', { exact: true }).fill('7')
  await page.getByLabel('Row 2, Station', { exact: true }).press('Enter')
  await page.locator('.status').getByText('0 matched · 3 unmatched').waitFor()
  await button('Undo').click()
  await unmatched.waitFor()
  await button('Labels').click()
  await page.getByLabel('Title', { exact: true }).fill('ಉಡುಪಿ ಮಳೆ ಮತ್ತು ಕೃಷಿ')
  await page.getByLabel('Title', { exact: true }).press('Tab')
  await page.keyboard.press('Control+s')
  await status.getByText('Saved on this device', { exact: false }).waitFor()
  await page.reload()
  await status.getByText('Recovered local project', { exact: false }).waitFor()
  await art.getByText('ಉಡುಪಿ ಮಳೆ ಮತ್ತು ಕೃಷಿ').waitFor()
  await button('Export').click()
  const svg = await exported('SVG vector')
  assert.match(svg.contents.toString(), /@font-face/)
  assert.match(svg.contents.toString(), /SIL OPEN FONT LICENSE/i)
  assert.match(svg.contents.toString(), /ಉಡುಪಿ ಮಳೆ ಮತ್ತು ಕೃಷಿ/)
  assert.match(svg.contents.toString(), /Test fixture/)
  const png = await exported('PNG image')
  if (process.env.GEOCANVAS_EXPORT_SCREENSHOT) await writeFile(process.env.GEOCANVAS_EXPORT_SCREENSHOT, png.contents)
  assert.deepEqual([...png.contents.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  const data = await exported('Data CSV')
  assert.match(data.contents.toString(), /"7","13.34","74.74","0"/)
  const saved = await exported('Editable project JSON')
  await page.keyboard.press('Escape')
  await button('New').click()
  await button('Create blank map').click()
  await button('Open').click()
  await attach('recovered.json', saved.contents)
  await art.getByText('ಉಡುಪಿ ಮಳೆ ಮತ್ತು ಕೃಷಿ').waitFor()
  await button('Toggle theme').click()
  await page.locator('.app.dark').waitFor()
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
      `Overflow at ${width}px`,
    )
  }
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.getByRole('link', { name: 'Library', exact: true }).click()
  await page.getByRole('button', { name: /Karnataka state outline/ }).click()
  await art.getByText('Karnataka state outline', { exact: true }).waitFor()
  assert.equal(await art.locator('g[clip-path] title').count(), 1)
  await page.getByRole('link', { name: 'Library', exact: true }).click()
  await page.getByLabel('Find a boundary layer').fill('Karnataka')
  await page.getByRole('button', { name: /Karnataka · 30-district snapshot/ }).click()
  await art.getByText('Karnataka · 30-district snapshot', { exact: true }).waitFor()
  assert.equal(await art.locator('g[clip-path] title').count(), 30)
  await art.getByText(/Udupi · No data/).waitFor({ state: 'attached' })
  await page.getByRole('link', { name: 'GeoCanvas Studio', exact: true }).click()
  await page.locator('.template-preview img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  if (process.env.GEOCANVAS_GALLERY_SCREENSHOT) await page.screenshot({ path: process.env.GEOCANVAS_GALLERY_SCREENSHOT })
  await page.getByRole('button', { name: /Udupi district/ }).click()
  await art.getByText('Udupi', { exact: true }).first().waitFor()
  assert.equal(await art.locator('g[clip-path] title').count(), 1)
  await page.getByLabel('Row 1, Value').fill('Priority A')
  await page.getByLabel('Row 1, Value').press('Enter')
  await page.getByLabel('Map type').selectOption('categorical')
  await art.getByText('Udupi · Priority A').waitFor({state: 'attached'})
  await button('Labels').click()
  await page.getByLabel('Map labels').selectOption('kn')
  await art.getByText('ಉಡುಪಿ', { exact: true }).waitFor()
  await button('Export').click()
  const districtArt = await exported('PNG image')
  if (process.env.GEOCANVAS_EXPORT_SCREENSHOT) await writeFile(process.env.GEOCANVAS_EXPORT_SCREENSHOT, districtArt.contents)
  assert.deepEqual(errors, [])
  log(
    'Browser checks passed for portfolio, import, matching, editing, styles, persistence, exports, themes, responsive layout, and boundary catalogs.',
  )
} finally {
  await browser.close()
}
