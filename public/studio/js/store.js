"use strict";
(() => {
  const GL = window.GL;
  let dbp = null;
  const open = () => {
    if (!dbp) {
      dbp = new Promise((res, rej) => {
        if (!window.indexedDB) return rej(new Error("IndexedDB indisponible"));
        const r = indexedDB.open("gratlab-studio", 1);
        r.onupgradeneeded = () => {
          const db = r.result;
          db.createObjectStore("projects", { keyPath: "id" });
          const v = db.createObjectStore("versions", { keyPath: "vid", autoIncrement: true });
          v.createIndex("pid", "pid");
        };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error || new Error("Ouverture impossible"));
      });
    }
    return dbp;
  };
  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      let out;
      Promise.resolve(fn(t.objectStore(store))).then((v) => (out = v));
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error("Transaction annulée"));
    });
  };
  const wrap = (req) => new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
  GL.store = {
    available: async () => { try { await open(); return true; } catch { return false; } },
    put: (p) => tx("projects", "readwrite", (s) => wrap(s.put(p))),
    get: (id) => tx("projects", "readonly", (s) => wrap(s.get(id))),
    remove: async (id) => {
      await tx("projects", "readwrite", (s) => wrap(s.delete(id)));
      const vs = await GL.store.versions(id);
      await tx("versions", "readwrite", (s) => Promise.all(vs.map((v) => wrap(s.delete(v.vid)))));
    },
    list: async () => (await tx("projects", "readonly", (s) => wrap(s.getAll()))).sort((a, b) => b.updatedAt - a.updatedAt),
    addVersion: async (pid, doc, label) => {
      await tx("versions", "readwrite", (s) => wrap(s.add({ pid, at: Date.now(), label, doc })));
      const vs = await GL.store.versions(pid);
      const extra = vs.slice(30);
      if (extra.length) await tx("versions", "readwrite", (s) => Promise.all(extra.map((v) => wrap(s.delete(v.vid)))));
    },
    versions: async (pid) => (await tx("versions", "readonly", (s) => wrap(s.index("pid").getAll(pid)))).sort((a, b) => b.at - a.at),
    persist: () => (navigator.storage && navigator.storage.persist ? navigator.storage.persist().catch(() => false) : Promise.resolve(false))
  };
})();
