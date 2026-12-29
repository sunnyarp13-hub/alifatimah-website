/** File MP3 terlalu besar untuk localStorage, jadi draftnya disimpan di IndexedDB. */
function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest) {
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
export const saveSongDraft = (file: File | null) => run<unknown>("readwrite", (s) => (file ? s.put(file, "lagu") : s.delete("lagu"))).catch(() => {});
export const loadSongDraft = () => run<File | undefined>("readonly", (s) => s.get("lagu")).catch(() => undefined);
