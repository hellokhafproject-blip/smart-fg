/**
 * studio-db.js
 * IndexedDB persistence, Multi-Draft Manager (up to 8 projects),
 * fingerprint-based blob deduplication across drafts & Sortir Foto -> Studio Layout handoff.
 */
(function (global) {
  'use strict';

  const DB_NAME = 'SmartLogStudioDB';
  const DB_VERSION = 1;
  const STORE_PROJECT = 'project';
  const STORE_MEDIA = 'media';
  const STORE_HANDOFF = 'handoff';
  const MAX_DRAFTS = 8;

  function openDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        return reject(new Error('IndexedDB tidak tersedia'));
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_PROJECT)) {
          db.createObjectStore(STORE_PROJECT, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_HANDOFF)) {
          db.createObjectStore(STORE_HANDOFF, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB'));
    });
  }

  function computeMediaFingerprint(item) {
    if (!item) return '';
    if (item.fingerprint) return String(item.fingerprint);
    const name = String(item.name || 'media').trim();
    const size = item.blob && typeof item.blob.size === 'number' ? item.blob.size : (Number(item.size) || 0);
    const lm = item.blob && typeof item.blob.lastModified === 'number'
      ? item.blob.lastModified
      : (Number(item.lastModified) || 0);
    const dims = (item.w || 0) + 'x' + (item.h || 0);
    return `${name}|${size}|${lm}|${dims}`;
  }

  async function saveProjectState(data, projectId = 'active') {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readwrite');
      tx.objectStore(STORE_PROJECT).put({ ...data, id: projectId, updatedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadProjectState(projectId = 'active') {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readonly');
      const req = tx.objectStore(STORE_PROJECT).get(projectId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveMediaItem(item) {
    const db = await openDB();
    const draftId = item.draftId || 'active';
    const fp = computeMediaFingerprint(item);
    const blobRefId = item.blob && fp ? ('blob::' + fp) : (item.blobRefId || null);

    let existingBlobRec = null;
    if (blobRefId) {
      existingBlobRec = await new Promise((resolve) => {
        const tx = db.transaction(STORE_MEDIA, 'readonly');
        const req = tx.objectStore(STORE_MEDIA).get(blobRefId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    }

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      if (blobRefId && item.blob) {
        const refs = Array.isArray(existingBlobRec && existingBlobRec.draftRefs)
          ? [...existingBlobRec.draftRefs]
          : [];
        if (!refs.includes(draftId)) refs.push(draftId);
        store.put({
          id: blobRefId,
          isBlobStore: true,
          fingerprint: fp,
          blob: (existingBlobRec && existingBlobRec.blob) ? existingBlobRec.blob : item.blob,
          draftRefs: refs
        });
        const pointer = { ...item, draftId, fingerprint: fp, blobRefId };
        delete pointer.blob;
        store.put(pointer);
      } else {
        store.put({ draftId, ...item, fingerprint: fp || undefined });
      }
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadAllMedia(draftId = 'active') {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).getAll();
      req.onsuccess = () => {
        const all = req.result || [];
        const blobMap = new Map();
        for (const rec of all) {
          if (rec && rec.isBlobStore && rec.blob) {
            blobMap.set(rec.id, rec.blob);
          }
        }
        const out = all
          .filter(m => m && !m.isBlobStore && (m.draftId || 'active') === draftId)
          .map(m => {
            if (m.blob) return m;
            const resolvedBlob = m.blobRefId ? blobMap.get(m.blobRefId) : null;
            return resolvedBlob ? { ...m, blob: resolvedBlob } : m;
          });
        resolve(out);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function clearMediaByDraft(draftId) {
    const db = await openDB();
    const all = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    const targets = all.filter(m => m && !m.isBlobStore && (m.draftId || 'active') === draftId);
    const blobStores = all.filter(m => m && m.isBlobStore);
    if (!targets.length && !blobStores.some(b => Array.isArray(b.draftRefs) && b.draftRefs.includes(draftId))) {
      return true;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      targets.forEach(m => store.delete(m.id));
      blobStores.forEach(b => {
        if (!Array.isArray(b.draftRefs) || !b.draftRefs.includes(draftId)) return;
        const nextRefs = b.draftRefs.filter(r => r !== draftId);
        if (nextRefs.length === 0) {
          store.delete(b.id);
        } else {
          store.put({ ...b, draftRefs: nextRefs });
        }
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearProject() {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readwrite');
      tx.objectStore(STORE_PROJECT).delete('active');
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
    await clearMediaByDraft('active');
    return true;
  }

  async function listDrafts() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readonly');
      const req = tx.objectStore(STORE_PROJECT).getAll();
      req.onsuccess = () => {
        const drafts = (req.result || [])
          .filter(p => p && typeof p.id === 'string' && p.id.startsWith('draft:'))
          .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        resolve(drafts);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteDraft(draftId) {
    const key = draftId.startsWith('draft:') ? draftId : ('draft:' + draftId);
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readwrite');
      tx.objectStore(STORE_PROJECT).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
    await clearMediaByDraft(key);
    return true;
  }

  async function saveDraftSnapshot(draftName, projectData) {
    const draftId = 'draft:' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const activeMedia = await loadAllMedia('active');
    const db = await openDB();
    const existingAll = await new Promise((resolve) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
    const blobStoreMap = new Map();
    for (const rec of existingAll) {
      if (rec && rec.isBlobStore) blobStoreMap.set(rec.id, rec);
    }

    await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECT, STORE_MEDIA], 'readwrite');
      tx.objectStore(STORE_PROJECT).put({
        ...projectData,
        id: draftId,
        draftName: draftName || 'Draft Studio',
        photoCount: activeMedia.filter(m => m.kind !== 'sticker').length,
        updatedAt: Date.now()
      });
      const mStore = tx.objectStore(STORE_MEDIA);
      activeMedia.forEach(m => {
        const fp = computeMediaFingerprint(m);
        const blobRefId = m.blobRefId || (m.blob && fp ? ('blob::' + fp) : null);
        if (blobRefId && m.blob) {
          const prevBlobRec = blobStoreMap.get(blobRefId);
          const refs = Array.isArray(prevBlobRec && prevBlobRec.draftRefs)
            ? [...prevBlobRec.draftRefs]
            : ['active'];
          if (!refs.includes(draftId)) refs.push(draftId);
          const updatedBlobRec = {
            id: blobRefId,
            isBlobStore: true,
            fingerprint: fp,
            blob: (prevBlobRec && prevBlobRec.blob) ? prevBlobRec.blob : m.blob,
            draftRefs: refs
          };
          blobStoreMap.set(blobRefId, updatedBlobRec);
          mStore.put(updatedBlobRec);
        }
        const ptr = {
          ...m,
          id: draftId + '::' + m.id,
          origId: m.origId || m.id,
          draftId,
          fingerprint: fp || undefined,
          blobRefId: blobRefId || undefined
        };
        if (blobRefId) delete ptr.blob;
        mStore.put(ptr);
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
    const drafts = await listDrafts();
    if (drafts.length > MAX_DRAFTS) {
      for (const old of drafts.slice(MAX_DRAFTS)) {
        await deleteDraft(old.id).catch(() => {});
      }
    }
    return draftId;
  }

  async function loadDraftToActive(draftId) {
    const key = draftId.startsWith('draft:') ? draftId : ('draft:' + draftId);
    const draft = await loadProjectState(key);
    if (!draft) return null;
    const draftMedia = await loadAllMedia(key);
    await clearProject();
    const db = await openDB();
    const existingAll = await new Promise((resolve) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
    const blobStoreMap = new Map();
    for (const rec of existingAll) {
      if (rec && rec.isBlobStore) blobStoreMap.set(rec.id, rec);
    }

    await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECT, STORE_MEDIA], 'readwrite');
      const cleanProj = { ...draft, id: 'active', updatedAt: Date.now() };
      delete cleanProj.draftName;
      delete cleanProj.photoCount;
      tx.objectStore(STORE_PROJECT).put(cleanProj);
      const mStore = tx.objectStore(STORE_MEDIA);
      draftMedia.forEach(m => {
        const restId = m.origId || m.id.replace(key + '::', '');
        const fp = computeMediaFingerprint(m);
        const blobRefId = m.blobRefId || (m.blob && fp ? ('blob::' + fp) : null);
        if (blobRefId && m.blob) {
          const prevBlobRec = blobStoreMap.get(blobRefId);
          const refs = Array.isArray(prevBlobRec && prevBlobRec.draftRefs)
            ? [...prevBlobRec.draftRefs]
            : [key];
          if (!refs.includes('active')) refs.push('active');
          const updatedBlobRec = {
            id: blobRefId,
            isBlobStore: true,
            fingerprint: fp,
            blob: (prevBlobRec && prevBlobRec.blob) ? prevBlobRec.blob : m.blob,
            draftRefs: refs
          };
          blobStoreMap.set(blobRefId, updatedBlobRec);
          mStore.put(updatedBlobRec);
        }
        const ptr = {
          ...m,
          id: restId,
          draftId: 'active',
          fingerprint: fp || undefined,
          blobRefId: blobRefId || undefined
        };
        if (blobRefId) delete ptr.blob;
        mStore.put(ptr);
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
    return draft;
  }

  async function saveSortirHandoff(projectName, items) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_HANDOFF, 'readwrite');
      tx.objectStore(STORE_HANDOFF).put({
        id: 'sortir_pending',
        projectName: projectName || '',
        items: items || [],
        createdAt: Date.now()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function consumeSortirHandoff() {
    const db = await openDB();
    const data = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_HANDOFF, 'readonly');
      const req = tx.objectStore(STORE_HANDOFF).get('sortir_pending');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (data) {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_HANDOFF, 'readwrite');
        tx.objectStore(STORE_HANDOFF).delete('sortir_pending');
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    }
    return data;
  }

  global.SmartLogStudioDB = {
    saveProjectState,
    loadProjectState,
    saveMediaItem,
    loadAllMedia,
    clearProject,
    listDrafts,
    saveDraftSnapshot,
    loadDraftToActive,
    deleteDraft,
    saveSortirHandoff,
    consumeSortirHandoff
  };
})(window);
