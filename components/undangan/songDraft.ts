/** Berkas terlalu besar untuk localStorage, jadi draftnya disimpan di IndexedDB. */
export function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("alifatimah-draft", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("berkas");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("berkas", mode);
      const request = work(tx.objectStore("berkas"));
      tx.oncomplete = () => { open.result.close(); resolve(request.result as T); };
      tx.onerror = () => reject(tx.error);
    };
  });
}
// Disimpan sebagai byte, bukan File: sebagian versi Safari gagal menyimpan File di IndexedDB.
type Saved = { name: string; type: string; data: ArrayBuffer };

export async function saveSongDraft(file: File | null) {
  try {
    const saved: Saved | null = file && { name: file.name, type: file.type, data: await file.arrayBuffer() };
    await run<unknown>("readwrite", (s) => (saved ? s.put(saved, "lagu") : s.delete("lagu")));
  } catch {}
}
export async function loadSongDraft() {
  try {
    const saved = await run<Saved | undefined>("readonly", (s) => s.get("lagu"));
    return saved?.data && new File([saved.data], saved.name, { type: saved.type });
  } catch {}
}
