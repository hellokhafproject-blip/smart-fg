/**
 * studio-db.js
 * IndexedDB persistence, Multi-Draft Manager (up to 8 projects),
 * fingerprint-based blob deduplication across drafts, custom fonts storage & Sortir Foto -> Studio Layout handoff.
 */
(function (global) {
  'use strict';

  const DB_NAME = 'SmartLogStudioDB';
  const DB_VERSION = 2;
  const STORE_PROJECT = 'project';
  const STORE_MEDIA = 'media';
  const STORE_HANDOFF = 'handoff';
  const STORE_FONTS = 'fonts';
  const MAX_DRAFTS = 20;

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
        if (!db.objectStoreNames.contains(STORE_FONTS)) {
          db.createObjectStore(STORE_FONTS, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { try { db.close(); } catch (_) {} };
        resolve(db);
      };
      req.onblocked = () => reject(new Error('IndexedDB sedang digunakan tab lain'));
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

  function normalizeDbError(err, fallbackMsg) {
    const isQuota = err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message || '')));
    if (isQuota) {
      const qErr = new Error('Penyimpanan lokal browser penuh (QuotaExceededError). Hapus draf lama atau kurangi foto beresolusi besar.');
      qErr.name = 'QuotaExceededError';
      return qErr;
    }
    return err || new Error(fallbackMsg);
  }

  async function saveProjectState(data, projectId = 'active') {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readwrite');
      tx.objectStore(STORE_PROJECT).put({ ...data, id: projectId, updatedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onabort = () => reject(normalizeDbError(tx.error, 'Transaksi dibatalkan'));
      tx.onerror = () => reject(normalizeDbError(tx.error, 'Gagal menyimpan proyek'));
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
      tx.onabort = () => reject(normalizeDbError(tx.error, 'Transaksi dibatalkan'));
      tx.onerror = () => reject(normalizeDbError(tx.error, 'Gagal menyimpan media'));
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
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearProject() {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readwrite');
      tx.objectStore(STORE_PROJECT).delete('active');
      tx.oncomplete = () => resolve(true);
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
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
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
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
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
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
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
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
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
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
        tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
      tx.onerror = () => reject(tx.error);
      });
    }
    return data;
  }

  async function saveCustomFont(fontRec) {
    if (!fontRec || !fontRec.id) return false;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FONTS, 'readwrite');
      tx.objectStore(STORE_FONTS).put({
        id: String(fontRec.id),
        name: String(fontRec.name || fontRec.family || 'Custom Font'),
        family: String(fontRec.family || fontRec.name || 'Custom Font'),
        source: String(fontRec.source || 'file'),
        buffer: fontRec.buffer || null,
        createdAt: fontRec.createdAt || Date.now()
      });
      tx.oncomplete = () => resolve(true);
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadCustomFonts() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FONTS, 'readonly');
      const req = tx.objectStore(STORE_FONTS).getAll();
      req.onsuccess = () => {
        const list = (req.result || []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteCustomFont(fontId) {
    if (!fontId) return false;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FONTS, 'readwrite');
      tx.objectStore(STORE_FONTS).delete(String(fontId));
      tx.oncomplete = () => resolve(true);
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getStorageStats() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECT, STORE_MEDIA, STORE_FONTS], 'readonly');
      const pReq = tx.objectStore(STORE_PROJECT).getAll();
      const mReq = tx.objectStore(STORE_MEDIA).getAll();
      const fReq = tx.objectStore(STORE_FONTS).getAll();
      tx.oncomplete = () => {
        const projects = pReq.result || [];
        const media = mReq.result || [];
        const fonts = fReq.result || [];

        const validDraftIds = new Set(['active']);
        let projectBytes = 0;
        for (const p of projects) {
          if (p && typeof p.id === 'string' && p.id.startsWith('draft:')) validDraftIds.add(p.id);
          try { projectBytes += JSON.stringify(p).length * 2; } catch (e) {}
        }

        const referencedBlobIds = new Set();
        let mediaBytes = 0;
        let orphanCount = 0;
        let orphanBytes = 0;

        for (const m of media) {
          if (!m || m.isBlobStore) continue;
          const dId = m.draftId || 'active';
          if (validDraftIds.has(dId)) {
            if (m.blobRefId) referencedBlobIds.add(m.blobRefId);
            if (m.blob && typeof m.blob.size === 'number') mediaBytes += m.blob.size;
          } else {
            orphanCount++;
            if (m.blob && typeof m.blob.size === 'number') {
              mediaBytes += m.blob.size;
              orphanBytes += m.blob.size;
            }
          }
        }

        for (const m of media) {
          if (!m || !m.isBlobStore) continue;
          const sz = (m.blob && typeof m.blob.size === 'number') ? m.blob.size : 0;
          mediaBytes += sz;
          const refs = Array.isArray(m.draftRefs) ? m.draftRefs.filter(r => validDraftIds.has(r)) : [];
          if (!referencedBlobIds.has(m.id) && refs.length === 0) {
            orphanCount++;
            orphanBytes += sz;
          }
        }

        let fontBytes = 0;
        for (const f of fonts) {
          if (!f) continue;
          if (f.buffer && typeof f.buffer.byteLength === 'number') fontBytes += f.buffer.byteLength;
          else if (f.blob && typeof f.blob.size === 'number') fontBytes += f.blob.size;
        }

        const totalBytes = mediaBytes + fontBytes + projectBytes;
        resolve({
          totalBytes,
          totalMB: (totalBytes / (1024 * 1024)).toFixed(1),
          mediaBytes,
          fontBytes,
          projectBytes,
          orphanCount,
          orphanBytes
        });
      };
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
      tx.onerror = () => reject(tx.error);
    });
  }

  async function pruneOrphanMedia() {
    const db = await openDB();
    const { projects, media } = await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECT, STORE_MEDIA], 'readonly');
      const pReq = tx.objectStore(STORE_PROJECT).getAll();
      const mReq = tx.objectStore(STORE_MEDIA).getAll();
      tx.oncomplete = () => resolve({ projects: pReq.result || [], media: mReq.result || [] });
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
      tx.onerror = () => reject(tx.error);
    });

    const validDraftIds = new Set(['active']);
    for (const p of projects) {
      if (p && typeof p.id === 'string' && p.id.startsWith('draft:')) validDraftIds.add(p.id);
    }

    const referencedBlobIds = new Set();
    const orphanPointers = [];
    for (const m of media) {
      if (!m || m.isBlobStore) continue;
      const dId = m.draftId || 'active';
      if (validDraftIds.has(dId)) {
        if (m.blobRefId) referencedBlobIds.add(m.blobRefId);
      } else {
        orphanPointers.push(m);
      }
    }

    const orphanBlobs = [];
    const blobsToTrim = [];
    for (const m of media) {
      if (!m || !m.isBlobStore) continue;
      const origRefs = Array.isArray(m.draftRefs) ? m.draftRefs : [];
      const survivingRefs = origRefs.filter(r => validDraftIds.has(r));
      if (!referencedBlobIds.has(m.id) && survivingRefs.length === 0) {
        orphanBlobs.push(m);
      } else if (survivingRefs.length !== origRefs.length) {
        blobsToTrim.push({ ...m, draftRefs: survivingRefs });
      }
    }

    if (!orphanPointers.length && !orphanBlobs.length && !blobsToTrim.length) {
      return { deletedPointers: 0, deletedBlobs: 0, freedBytes: 0 };
    }

    let freedBytes = 0;
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      orphanPointers.forEach(p => {
        if (p.blob && typeof p.blob.size === 'number') freedBytes += p.blob.size;
        store.delete(p.id);
      });
      orphanBlobs.forEach(b => {
        if (b.blob && typeof b.blob.size === 'number') freedBytes += b.blob.size;
        store.delete(b.id);
      });
      blobsToTrim.forEach(b => store.put(b));
      tx.oncomplete = () => resolve(true);
      tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan'));
      tx.onerror = () => reject(tx.error);
    });

    return {
      deletedPointers: orphanPointers.length,
      deletedBlobs: orphanBlobs.length,
      freedBytes
    };
  }

  global.SmartLogStudioDB = {
    saveProjectState,
    loadProjectState,
    saveMediaItem,
    loadAllMedia,
    clearProject,
    listDrafts,
    MAX_DRAFTS,
    saveDraftSnapshot,
    loadDraftToActive,
    deleteDraft,
    saveSortirHandoff,
    consumeSortirHandoff,
    saveCustomFont,
    loadCustomFonts,
    deleteCustomFont,
    getStorageStats,
    pruneOrphanMedia
  };
})(window);
