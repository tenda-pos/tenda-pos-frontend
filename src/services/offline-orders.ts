import type { CreateOrderDto } from './orders'

const DB_NAME = 'tenda-pos-offline'
const DB_VERSION = 1
const STORE_NAME = 'offline-orders'

export interface OfflineOrderRecord {
  id: string
  payload: CreateOrderDto
  createdAt: string
  attempts: number
  lastError?: string
}

const openDb = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('createdAt', 'createdAt', { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open offline orders database'))
  })
}

const withStore = async <T>(
  mode: IDBTransactionMode,
  handler: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const db = await openDb()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode)
    const store = tx.objectStore(STORE_NAME)
    const request = handler(store)

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))

    tx.oncomplete = () => db.close()
    tx.onerror = () => {
      db.close()
      reject(tx.error ?? new Error('IndexedDB transaction failed'))
    }
  })
}

export const offlineOrdersStore = {
  async enqueue(payload: CreateOrderDto): Promise<OfflineOrderRecord> {
    const record: OfflineOrderRecord = {
      id: crypto.randomUUID(),
      payload,
      createdAt: new Date().toISOString(),
      attempts: 0,
    }

    await withStore('readwrite', (store) => store.put(record))
    return record
  },

  async list(): Promise<OfflineOrderRecord[]> {
    const records = await withStore<OfflineOrderRecord[]>('readonly', (store) => store.getAll())
    return records.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  },

  async remove(id: string): Promise<void> {
    await withStore('readwrite', (store) => store.delete(id))
  },

  async markFailure(id: string, lastError: string): Promise<void> {
    const record = await withStore<OfflineOrderRecord | undefined>('readonly', (store) =>
      store.get(id),
    )

    if (!record) return

    await withStore('readwrite', (store) =>
      store.put({
        ...record,
        attempts: record.attempts + 1,
        lastError,
      }),
    )
  },
}
