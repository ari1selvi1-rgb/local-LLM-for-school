// Lessons live only on this device, in IndexedDB. Nothing is ever uploaded.
const DB = "school-llm";
const VERSION = 2;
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
      // v0.5 books: one small record per book, and the text of every page stored separately (so a 600-page book never sits in one record)
      if (!db.objectStoreNames.contains("books")) db.createObjectStore("books", { keyPath: "id" });
      if (!db.objectStoreNames.contains("bookpages")) {
        const s = db.createObjectStore("bookpages", { keyPath: "key" });
        s.createIndex("bookId", "bookId");
      }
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

export async function addLesson({ title, subject, source, pages, chunks, textLimit = 0 }) {
  const id = newId();
  const lesson = {
    id, title, subject: subject || "", source, createdAt: Date.now(),
    chars: pages.reduce((a, p) => a + p.text.length, 0),
    pages: pages.length, chunkCount: chunks.length,
    text: textLimit ? pages.map((p) => p.text).join("\n\n").slice(0, textLimit) : pages.map((p) => p.text).join("\n\n"),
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
  const book = (await listBooks()).find((b) => b.lessonId === id);
  if (book) await deleteBook(book.id);
  await tx(["lessons", "chunks"], "readwrite", (t) => {
    t.objectStore("lessons").delete(id);
    const idx = t.objectStore("chunks").index("lessonId");
    idx.openKeyCursor(IDBKeyRange.only(id)).onsuccess = (e) => {
      const cur = e.target.result;
      if (cur) { t.objectStore("chunks").delete(cur.primaryKey); cur.continue(); }
    };
  });
}

// ---------- books ----------
export const listBooks = () => all("books").then((l) => l.sort((a, b) => b.createdAt - a.createdAt));
export const getBook = (id) => tx(["books"], "readonly", (t) => t.objectStore("books").get(id));
export const putBook = (book) => tx(["books"], "readwrite", (t) => { t.objectStore("books").put(book); });
/** Store a batch of pages [{page, text}] for a book (called every few pages while reading, to keep memory low). */
export const putBookPages = (bookId, pages) => tx(["bookpages"], "readwrite", (t) => { for (const p of pages) t.objectStore("bookpages").put({ key: `${bookId}:${String(p.page).padStart(6, "0")}`, bookId, page: p.page, text: p.text }); });
export async function getBookPages(bookId) {
  const rows = await tx(["bookpages"], "readonly", (t) => t.objectStore("bookpages").index("bookId").getAll(IDBKeyRange.only(bookId)));
  return rows.sort((a, b) => a.page - b.page);
}
export async function deleteBook(id) {
  await tx(["books", "bookpages"], "readwrite", (t) => {
    t.objectStore("books").delete(id);
    t.objectStore("bookpages").index("bookId").openKeyCursor(IDBKeyRange.only(id)).onsuccess = (e) => {
      const cur = e.target.result;
      if (cur) { t.objectStore("bookpages").delete(cur.primaryKey); cur.continue(); }
    };
  });
}

export const getSetting = (key) => tx(["kv"], "readonly", (t) => t.objectStore("kv").get(key));
export const setSetting = (key, value) => tx(["kv"], "readwrite", (t) => { t.objectStore("kv").put(value, key); });

export async function wipeEverything() {
  await tx(["lessons", "chunks", "kv", "books", "bookpages"], "readwrite", (t) => {
    t.objectStore("lessons").clear(); t.objectStore("chunks").clear(); t.objectStore("kv").clear(); t.objectStore("books").clear(); t.objectStore("bookpages").clear();
  });
}
