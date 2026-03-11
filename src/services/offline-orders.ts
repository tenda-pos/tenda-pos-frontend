import { openDB, type IDBPDatabase } from "idb";
import type { CreateOrderDto } from "./orders";

const DB_NAME = "tendapos-offline";
const DB_VERSION = 2;
const STORE_NAME = "orders-queue";

export interface OfflineOrderRecord {
  id: number;
  orderData: CreateOrderDto;
  createdAt: number;
  syncAttempts: number;
  lastSyncAttempt?: number;
  lastError?: string;
}

let db: IDBPDatabase | null = null;

const openDb = async (): Promise<IDBPDatabase> => {
  if (db) return db;

  db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("createdAt", "createdAt");
        store.createIndex("syncAttempts", "syncAttempts");
      }
    },
  });

  return db;
};

export const offlineOrdersStore = {
  async enqueue(payload: CreateOrderDto): Promise<OfflineOrderRecord> {
    const database = await openDb();

    const record: Omit<OfflineOrderRecord, "id"> = {
      orderData: payload,
      createdAt: Date.now(),
      syncAttempts: 0,
    };

    const id = await database.add(STORE_NAME, record);
    return { ...record, id: id as number };
  },

  async list(): Promise<OfflineOrderRecord[]> {
    const database = await openDb();
    const records = await database.getAll(STORE_NAME);
    return records.sort((a, b) => a.createdAt - b.createdAt);
  },

  async remove(id: number): Promise<void> {
    const database = await openDb();
    await database.delete(STORE_NAME, id);
  },

  async markFailure(id: number, lastError: string): Promise<void> {
    const database = await openDb();
    const record = await database.get(STORE_NAME, id);

    if (!record) return;

    await database.put(STORE_NAME, {
      ...record,
      syncAttempts: (record.syncAttempts || 0) + 1,
      lastSyncAttempt: Date.now(),
      lastError,
    });
  },
};
