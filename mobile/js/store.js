// Lessons live only on this device, in IndexedDB. Nothing is ever uploaded.
const DB = "school-llm";
const VERSION = 1;
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("lessons")) db.createObjectStore("lessons", { keyPath: "id" });
      if (!db.objectStoreNames.contains("chunks")) {
        const s = db.createObjectStore("chunks", { keyPath: "id" });
        s.createIndex("lessonId", "lessonId");
      }
      if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

function tx(stores, mode, fn) {
  return open().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(stores, mode);
    const result = fn(t);
    t.oncomplete = () => resolve(result instanceof IDBRequest ? result.result : result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error("Storage full or blocked"));
  }));
}

const all = (store) => tx([store], "readonly", (t) => t.objectStore(store).getAll());

export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export async function addLesson({ title, subject, source, pages, chunks }) {
  const id = newId();
  const lesson = {
    id, title, subject: subject || "", source, createdAt: Date.now(),
    chars: pages.reduce((a, p) => a + p.text.length, 0),
    pages: pages.length, chunkCount: chunks.length,
    text: pages.map((p) => p.text).join("\n\n"),
  };
  await tx(["lessons", "chunks"], "readwrite", (t) => {
    t.objectStore("lessons").put(lesson);
    chunks.forEach((c, i) => t.objectStore("chunks").put({ ...c, id: `${id}:${i}`, lessonId: id, lessonTitle: title }));
  });
  return lesson;
}

export async function listLessons() {
  return (await all("lessons")).sort((a, b) => b.createdAt - a.createdAt);
}

export const getLesson = (id) => tx(["lessons"], "readonly", (t) => t.objectStore("lessons").get(id));
export const allChunks = () => all("chunks");

export async function deleteLesson(id) {
  await tx(["lessons", "chunks"], "readwrite", (t) => {
    t.objectStore("lessons").delete(id);
    const idx = t.objectStore("chunks").index("lessonId");
    idx.openKeyCursor(IDBKeyRange.only(id)).onsuccess = (e) => {
      const cur = e.target.result;
      if (cur) { t.objectStore("chunks").delete(cur.primaryKey); cur.continue(); }
    };
  });
}

export const getSetting = (key) => tx(["kv"], "readonly", (t) => t.objectStore("kv").get(key));
export const setSetting = (key, value) => tx(["kv"], "readwrite", (t) => { t.objectStore("kv").put(value, key); });

export async function wipeEverything() {
  await tx(["lessons", "chunks", "kv"], "readwrite", (t) => {
    t.objectStore("lessons").clear(); t.objectStore("chunks").clear(); t.objectStore("kv").clear();
  });
}
