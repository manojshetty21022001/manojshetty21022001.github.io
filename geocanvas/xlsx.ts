const MAX_ENTRY = 16 * 1024 * 1024
const decoder = new TextDecoder('utf-8', { fatal: true })

function archive(input: ArrayBuffer) {
  const bytes = new Uint8Array(input)
  const fields = new DataView(input)
  const u16 = (offset: number) => fields.getUint16(offset, true)
  const u32 = (offset: number) => fields.getUint32(offset, true)
  let end = bytes.length - 22
  while (end >= Math.max(0, bytes.length - 65557)) {
    if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === bytes.length) break
    end--
  }
  if (
    end < Math.max(0, bytes.length - 65557) ||
    u16(end + 4) ||
    u16(end + 6) ||
    u16(end + 8) !== u16(end + 10)
  ) {
    throw new Error('Invalid or split Excel archive.')
  }
  const endOfDirectory = u32(end + 16) + u32(end + 12)
  let offset = u32(end + 16)
  const count = u16(end + 10)
  if (count > 512 || endOfDirectory > end) throw new Error('Unsupported Excel archive directory.')
  const entries = new Map<
    string,
    { flags: number; method: number; compressed: number; size: number; start: number }
  >()
  for (let index = 0; index < count; index++) {
    if (offset + 46 > endOfDirectory || u32(offset) !== 0x02014b50)
      throw new Error('Invalid Excel archive directory.')
    const nameSize = u16(offset + 28)
    const next = offset + 46 + nameSize + u16(offset + 30) + u16(offset + 32)
    if (next > endOfDirectory) throw new Error('Invalid Excel archive entry.')
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameSize))
    if (entries.has(name)) throw new Error('Duplicate Excel archive entry.')
    entries.set(name, {
      flags: u16(offset + 8),
      method: u16(offset + 10),
      compressed: u32(offset + 20),
      size: u32(offset + 24),
      start: u32(offset + 42),
    })
    offset = next
  }
  return {
    async xml(name: string, optional = false) {
      const item = entries.get(name)
      if (!item && optional) return null
      if (
        !item ||
        item.flags & 1 ||
        item.size > MAX_ENTRY ||
        item.start + 30 > bytes.length ||
        u32(item.start) !== 0x04034b50 ||
        ![0, 8].includes(item.method)
      )
        throw new Error('Unsupported, encrypted or oversized Excel entry.')
      const start = item.start + 30 + u16(item.start + 26) + u16(item.start + 28)
      if (start + item.compressed > bytes.length) throw new Error('Truncated Excel entry.')
      const content = bytes.subarray(start, start + item.compressed)
      let output: Uint8Array = content
      if (item.method === 8) {
        const reader = new Blob([content])
          .stream()
          .pipeThrough(new DecompressionStream('deflate-raw'))
          .getReader()
        output = new Uint8Array(item.size)
        let cursor = 0
        try {
          for (;;) {
            const { done, value } = await reader.read()
            if (done) break
            if (cursor + value.length > output.length)
              throw new Error('Excel entry exceeds its declared size.')
            output.set(value, cursor)
            cursor += value.length
          }
          if (cursor !== item.size) throw new Error('Truncated Excel entry.')
        } finally {
          await reader.cancel().catch(() => {})
        }
      }
      if (output.length !== item.size) throw new Error('Invalid Excel entry size.')
      const text = decoder.decode(output)
      if (/<!DOCTYPE|<!ENTITY/i.test(text))
        throw new Error('Excel XML document types and entities are unsupported.')
      const xml = new DOMParser().parseFromString(text, 'application/xml')
      if (elements(xml, 'parsererror').length) throw new Error('Invalid Excel XML.')
      return xml
    },
  }
}

function elements(root: Document | Element, name: string) {
  return root.getElementsByTagNameNS('*', name)
}
function richText(node: Element) {
  return Array.from(elements(node, 't'))
    .filter((item) => item.parentElement?.localName !== 'rPh')
    .map((item) => item.textContent ?? '')
    .join('')
}
function column(cell: Element, fallback: number) {
  const ref = cell.getAttribute('r')
  if (!ref) return fallback
  const letters = /^[A-Z]+(?=[1-9]\d*$)/.exec(ref)?.[0]
  if (!letters || letters.length > 3) throw new Error('Invalid Excel cell reference.')
  return [...letters].reduce((index, char) => index * 26 + char.charCodeAt(0) - 64, 0) - 1
}

export async function openWorkbook(input: ArrayBuffer) {
  const zip = archive(input)
  const workbook = (await zip.xml('xl/workbook.xml'))!
  const relationships = (await zip.xml('xl/_rels/workbook.xml.rels'))!
  const rel = new Map(
    Array.from(elements(relationships, 'Relationship')).map((item) => [item.getAttribute('Id'), item]),
  )
  const sheets = Array.from(elements(workbook, 'sheet')).flatMap((sheet) => {
    const id = Array.from(sheet.attributes).find((attr) => attr.localName === 'id')?.value
    const entry = rel.get(id ?? null)
    const target = entry?.getAttribute('Target')
    if (
      entry?.getAttribute('TargetMode') === 'External' ||
      !entry?.getAttribute('Type')?.endsWith('/worksheet') ||
      !target
    )
      return []
    const path = target.startsWith('/') ? target.slice(1) : 'xl/' + target
    if (!/^xl\/[a-z\d_./-]+\.xml$/i.test(path) || path.split('/').some((part) => part === '..'))
      return []
    return [{ name: sheet.getAttribute('name') ?? 'Worksheet', path }]
  })
  if (!sheets.length) throw new Error('This workbook has no supported worksheets.')
  let strings: string[] | undefined
  return {
    names: sheets.map((sheet) => sheet.name),
    async table(index: number) {
      if (!sheets[index]) throw new Error('Worksheet could not be found.')
      const worksheet = (await zip.xml(sheets[index].path))!
      if (!strings) {
        const shared = await zip.xml('xl/sharedStrings.xml', true)
        strings = shared ? Array.from(elements(shared, 'si')).map(richText) : []
      }
      const rows: string[][] = []
      const xmlRows = elements(worksheet, 'row')
      if (xmlRows.length > 50001) throw new Error('Use a worksheet with up to 50,000 data rows.')
      for (const row of xmlRows) {
        const values: string[] = []
        for (const cell of elements(row, 'c')) {
          if (elements(cell, 'f').length) continue
          const raw = elements(cell, 'v')[0]?.textContent ?? ''
          const type = cell.getAttribute('t')
          const value =
            type === 's'
              ? (strings[Number(raw)] ?? '')
              : type === 'inlineStr'
                ? richText(cell)
                : type === 'e'
                  ? ''
                  : raw
          if (!value) continue
          const i = column(cell, values.length)
          if (i >= 100) throw new Error('Use a worksheet with up to 100 columns.')
          values[i] = value
        }
        if (values.some(Boolean)) rows.push(values)
      }
      const header = rows.shift()
      if (!header || !rows.length) throw new Error('The worksheet needs column headers and data rows.')
      const width = rows.reduce((max, row) => Math.max(max, row.length), header.length)
      if (width < 2) throw new Error('The worksheet needs at least two columns.')
      const columns = Array.from({ length: width }, (_, i) => header[i]?.trim() || `Column ${i + 1}`)
      return { columns, rows: rows.map((row) => columns.map((_, i) => row[i] ?? '')) }
    },
  }
}
