/**
 * studio-db.js
 * IndexedDB persistence, Multi-Draft Manager (up to 8 projects) & Sortir Foto -> Studio Layout handoff.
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
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      tx.objectStore(STORE_MEDIA).put({ draftId: 'active', ...item });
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
        resolve(all.filter(m => (m.draftId || 'active') === draftId));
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
    const targets = all.filter(m => (m.draftId || 'active') === draftId);
    if (!targets.length) return true;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      targets.forEach(m => store.delete(m.id));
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
        mStore.put({ ...m, id: draftId + '::' + m.id, origId: m.origId || m.id, draftId });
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
    await new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECT, STORE_MEDIA], 'readwrite');
      const cleanProj = { ...draft, id: 'active', updatedAt: Date.now() };
      delete cleanProj.draftName;
      delete cleanProj.photoCount;
      tx.objectStore(STORE_PROJECT).put(cleanProj);
      const mStore = tx.objectStore(STORE_MEDIA);
      draftMedia.forEach(m => {
        const restId = m.origId || m.id.replace(key + '::', '');
        mStore.put({ ...m, id: restId, draftId: 'active' });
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
