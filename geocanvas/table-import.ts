import type { parseTable } from './model'

export function parseDelimited(source: File | string, name: string, signal: AbortSignal) {
  return new Promise<ReturnType<typeof parseTable>>((resolve, reject) => {
    const worker = new Worker(new URL('./table.worker.ts', import.meta.url), { type: 'module' })
    const finish = (error: unknown, table?: ReturnType<typeof parseTable>) => {
      worker.terminate()
      signal.removeEventListener('abort', cancel)
      if (table) resolve(table)
      else reject(error)
    }
    const cancel = () => finish(signal.reason)
    signal.addEventListener('abort', cancel, { once: true })
    worker.onmessage = ({ data }: MessageEvent<{ table?: ReturnType<typeof parseTable>; error?: string }>) =>
      finish(new Error(data.error || 'Could not read the table.'), data.table)
    worker.onerror = () => finish(new Error('The browser could not start the table importer.'))
    if (signal.aborted) cancel()
    else worker.postMessage({ source, name })
  })
}
