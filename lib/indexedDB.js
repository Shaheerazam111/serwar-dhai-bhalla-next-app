import { openDB } from 'idb';

const DB_NAME = 'pos-db';
const STORE_NAME = 'products';

export async function initDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: '_id' });
      }
    },
  });
}

export async function saveProductToLocal(product) {
  const db = await initDB();
  await db.put(STORE_NAME, product);
}

export async function getAllLocalProducts() {
  const db = await initDB();
  return await db.getAll(STORE_NAME);
}

export async function deleteLocalProduct(id) {
  const db = await initDB();
  await db.delete(STORE_NAME, id);
}

export async function clearLocalProducts() {
  const db = await initDB();
  await db.clear(STORE_NAME);
}