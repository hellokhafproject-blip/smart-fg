/**
 * studio-db.js
 * IndexedDB persistence & Sortir Foto -> Studio Layout handoff (Phase 4).
 */
(function (global) {
  'use strict';

  const DB_NAME = 'SmartLogStudioDB';
  const DB_VERSION = 1;
  const STORE_PROJECT = 'project';
  const STORE_MEDIA = 'media';
  const STORE_HANDOFF = 'handoff';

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

  async function saveProjectState(data) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readwrite');
      tx.objectStore(STORE_PROJECT).put({ id: 'active', ...data, updatedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadProjectState() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECT, 'readonly');
      const req = tx.objectStore(STORE_PROJECT).get('active');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveMediaItem(item) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      tx.objectStore(STORE_MEDIA).put(item);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function loadAllMedia() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function clearProject() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECT, STORE_MEDIA], 'readwrite');
      tx.objectStore(STORE_PROJECT).clear();
      tx.objectStore(STORE_MEDIA).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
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
    saveSortirHandoff,
    consumeSortirHandoff
  };
})(window);
