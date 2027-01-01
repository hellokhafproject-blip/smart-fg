/**
 * clip-grouping.js
 * Prototipe P2 (Opsional, 100% Lokal & Gratis / Tanpa API Key):
 * AI Smart Grouping berbasis CLIP (Xenova/clip-vit-base-patch32) via dynamic ESM CDN.
 *
 * - Default NONAKTIF agar fitur dasar /sortir tetap ringan & 100% offline-first.
 * - Saat diaktifkan, @huggingface/transformers dimuat on-demand dari jsDelivr CDN
 *   dan bobot model (~88 MB kuantisasi) disimpan di Cache API/IndexedDB browser.
 * - Seluruh inferensi berjalan lokal di perangkat (WebGPU/WASM). Tidak ada foto yang
 *   diunggah ke server luar, tidak ada tagihan API, dan otomatis fallback ke dHash
 *   saat offline atau perangkat belum siap.
 */

const CLIP_PREF_KEY = 'smartlog.sortir.clipGrouping';
const TRANSFORMERS_CDN_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0';
const CLIP_MODEL_ID = 'Xenova/clip-vit-base-patch32';
const DEFAULT_SIMILARITY_THRESHOLD = 0.86;

let clipExtractor = null;
let clipLoadPromise = null;
let clipLoadFailed = false;

export function isClipGroupingEnabled() {
  try {
    return localStorage.getItem(CLIP_PREF_KEY) === '1';
  } catch (_) {
    return false;
  }
}

export function setClipGroupingEnabled(enabled) {
  try {
    localStorage.setItem(CLIP_PREF_KEY, enabled ? '1' : '0');
  } catch (_) {
    // Abaikan jika storage diblokir (mode privat)
  }
  return Boolean(enabled);
}

export function getClipStatus() {
  return {
    enabled: isClipGroupingEnabled(),
    loaded: Boolean(clipExtractor),
    loading: Boolean(clipLoadPromise && !clipExtractor && !clipLoadFailed),
    failed: clipLoadFailed,
    modelId: CLIP_MODEL_ID
  };
}

/**
 * Muat pipeline ekstraksi fitur gambar CLIP secara lazy (on-demand).
 * Tidak pernah dipanggil otomatis saat halaman dibuka.
 */
export async function loadClipPipeline({ onProgress = null, forceRetry = false } = {}) {
  if (clipExtractor) return clipExtractor;
  if (clipLoadFailed && !forceRetry) return null;
  if (clipLoadPromise && !forceRetry) return clipLoadPromise;

  if (forceRetry) {
    clipLoadFailed = false;
    clipLoadPromise = null;
  }

  clipLoadPromise = (async () => {
    try {
      const mod = await import(/* @vite-ignore */ TRANSFORMERS_CDN_URL);
      const { pipeline, env } = mod;

      if (env) {
        env.allowLocalModels = false;
        env.useBrowserCache = true;
      }

      const progressCallback = typeof onProgress === 'function'
        ? (info) => {
            try {
              onProgress({
                status: info?.status || 'loading',
                file: info?.file || '',
                progress: Number.isFinite(info?.progress) ? Math.round(info.progress) : null
              });
            } catch (_) {}
          }
        : undefined;

      // Utamakan WebGPU bila tersedia, otomatis fallback ke WASM CPU
      const hasWebGpu = typeof navigator !== 'undefined' && Boolean(navigator.gpu);
      const primaryDevice = hasWebGpu ? 'webgpu' : 'wasm';

      try {
        clipExtractor = await pipeline('image-feature-extraction', CLIP_MODEL_ID, {
          device: primaryDevice,
          dtype: 'q8',
          progress_callback: progressCallback
        });
      } catch (_) {
        clipExtractor = await pipeline('image-feature-extraction', CLIP_MODEL_ID, {
          device: 'wasm',
          dtype: 'q8',
          progress_callback: progressCallback
        });
      }

      return clipExtractor;
    } catch (err) {
      clipLoadFailed = true;
      console.warn('[clip-grouping] Gagal memuat model CLIP, fallback ke dHash:', err?.message || err);
      return null;
    } finally {
      if (!clipExtractor) clipLoadPromise = null;
    }
  })();

  return clipLoadPromise;
}

/**
 * Normalisasi L2 vektor embedding agar cosine similarity cukup dot product.
 */
function normalizeVector(raw) {
  const arr = raw instanceof Float32Array ? raw : Float32Array.from(raw || []);
  let sumSq = 0;
  for (let i = 0; i < arr.length; i++) sumSq += arr[i] * arr[i];
  const norm = Math.sqrt(sumSq) || 1;
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = arr[i] / norm;
  return out;
}

/**
 * Cosine similarity antara dua vektor embedding CLIP (-1..1).
 */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length === 0 || vecA.length !== vecB.length) return 0;
  let dot = 0;
  for (let i = 0; i < vecA.length; i++) dot += vecA[i] * vecB[i];
  return Math.max(-1, Math.min(1, dot));
}

/**
 * Hitung embedding CLIP untuk satu foto (Blob URL, Data URL, string URL, atau objek RawImage/Blob).
 */
export async function computeClipEmbedding(source, opts = {}) {
  const extractor = await loadClipPipeline(opts);
  if (!extractor || !source) return null;

  const input = source instanceof Blob ? URL.createObjectURL(source) : source;
  const shouldRevoke = source instanceof Blob;

  try {
    const output = await extractor(input, { pooling: 'mean', normalize: true });
    const data = output?.data;
    if (!data || !data.length) return null;
    return normalizeVector(data);
  } catch (_) {
    return null;
  } finally {
    if (shouldRevoke && typeof input === 'string') {
      try { URL.revokeObjectURL(input); } catch (_) {}
    }
  }
}

/**
 * Pengelompokan semantik berbasis CLIP dengan fallback mulus ke clusterBurstPhotos (dHash).
 *
 * @param {Array<object>} photos - Daftar hasil analisis foto (memiliki photoId, previewUrl/blob, dll).
 * @param {object} options
 * @param {Function} options.fallbackClusterFn - Fungsi clusterBurstPhotos dari worker-pool.js.
 * @param {Function} [options.getImageSource] - Resolver URL/Blob gambar per foto.
 * @param {number} [options.similarityThreshold=0.86] - Ambang batas cosine similarity satu grup.
 * @param {Function} [options.onProgress] - Callback progres download/inferensi.
 */
export async function groupPhotosWithClip(photos, options = {}) {
  const {
    fallbackClusterFn,
    getImageSource = (item) => item?.previewUrl || item?.thumbUrl || null,
    similarityThreshold = DEFAULT_SIMILARITY_THRESHOLD,
    onProgress = null
  } = options;

  const safeFallback = () => (typeof fallbackClusterFn === 'function' ? fallbackClusterFn(photos) : photos);

  if (!Array.isArray(photos) || photos.length < 2 || !isClipGroupingEnabled()) {
    return { mode: 'dhash', photos: safeFallback(), groupedClusters: 0 };
  }

  const extractor = await loadClipPipeline({ onProgress });
  if (!extractor) {
    return { mode: 'dhash-fallback', photos: safeFallback(), groupedClusters: 0 };
  }

  const embeddings = new Map();
  for (let i = 0; i < photos.length; i++) {
    const item = photos[i];
    if (!item || item.isCorrupt || item.isDuplicate) continue;
    const src = getImageSource(item);
    if (!src) continue;
    const vec = await computeClipEmbedding(src, { onProgress });
    if (vec) embeddings.set(item.photoId || i, vec);
    if (typeof onProgress === 'function') {
      onProgress({ status: 'embedding', current: i + 1, total: photos.length });
    }
  }

  if (embeddings.size < 2) {
    return { mode: 'dhash-fallback', photos: safeFallback(), groupedClusters: 0 };
  }

  // Greedy single-linkage ringan untuk mengelompokkan pose/angle/subjek serupa
  const used = new Set();
  let clusterSeq = 1;
  let groupedClusters = 0;

  for (let i = 0; i < photos.length; i++) {
    const keyA = photos[i]?.photoId || i;
    const vecA = embeddings.get(keyA);
    if (!vecA || used.has(keyA)) continue;

    const members = [photos[i]];
    used.add(keyA);

    for (let j = i + 1; j < photos.length; j++) {
      const keyB = photos[j]?.photoId || j;
      const vecB = embeddings.get(keyB);
      if (!vecB || used.has(keyB)) continue;
      if (cosineSimilarity(vecA, vecB) >= similarityThreshold) {
        members.push(photos[j]);
        used.add(keyB);
      }
    }

    if (members.length > 1) {
      const cId = `CLIP-${String(clusterSeq++).padStart(4, '0')}`;
      groupedClusters++;
      for (const m of members) {
        m.clusterId = cId;
        m.groupingMode = 'clip';
      }
    } else {
      photos[i].groupingMode = 'clip';
    }
  }

  return { mode: 'clip', photos, groupedClusters };
}
