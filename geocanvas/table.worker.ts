import { parseTable } from './model'

globalThis.onmessage = async ({ data }: MessageEvent<{ source: File | string; name: string }>) => {
  try {
    let text: string
    if (typeof data.source === 'string') {
      text = data.source
    } else {
      const bytes = new Uint8Array(await data.source.arrayBuffer())
      const encoding =
        bytes[0] === 0xff && bytes[1] === 0xfe
          ? 'utf-16le'
          : bytes[0] === 0xfe && bytes[1] === 0xff
            ? 'utf-16be'
            : 'utf-8'
      try {
        text = new TextDecoder(encoding, { fatal: true }).decode(bytes)
      } catch {
        throw new Error('Could not decode this file. Save it as UTF-8 CSV or TSV and try again.')
      }
    }
    const firstLineEnd = text.search(/[\r\n]/)
    const header = firstLineEnd < 0 ? text : text.slice(0, firstLineEnd)
    const separator = /\.tsv$/i.test(data.name) || header.includes('\t') ? '\t' : ','
    globalThis.postMessage({ table: parseTable(text, separator) })
  } catch (exception) {
    globalThis.postMessage({ error: exception instanceof Error ? exception.message : 'Could not read the table.' })
  }
}
