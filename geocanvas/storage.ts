import type { Project } from './model'

const database = new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open('geocanvas-studio', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('projects', { keyPath: 'id' })
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})
database.catch(() => {})

export async function projects() {
  const db = await database
  return new Promise<Project[]>((resolve, reject) => {
    const request = db.transaction('projects').objectStore('projects').getAll()
    request.onsuccess = () =>
      resolve((request.result as Project[]).sort((a, b) => b.updated - a.updated))
    request.onerror = () => reject(request.error)
  })
}

export async function save(project: Project) {
  const db = await database
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction('projects', 'readwrite')
    transaction.objectStore('projects').put(project)
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error)
  })
}
