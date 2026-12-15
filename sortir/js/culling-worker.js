/**
 * culling-worker.js
 * Module Web Worker untuk Computer Vision Culling 100% Lokal (v4.6.0):
 * 1. 3-Layer Hybrid Face Detection:
 *    - Layer 1: MediaPipe Face Landmarker WASM (dynamic import aman di Module Worker)
 *    - Layer 2: Native Browser FaceDetector API (bila tersedia)
 *    - Layer 3: YCbCr Skin-Tone & Ocular Contrast Finder murni JS offline (anti-kebaya/bunga)
 * 2. 7-Pilar Logika Fotografi Kompleks:
 *    - Ocular Band Laplacian (pita mata & alis 24%-52% tinggi wajah)
 *    - Foreground Occlusion Guard (sharpness^2 * frontalConfidence)
 *    - Group Quorum & Role Weighting (>= 3 wajah, Core Subjects >= 45%, toleransi kedip >= 80%, groupBoundingBox)
 *    - Candid / Prayer Pose Guard (EAR adaptif 0.18 -> 0.135 saat menunduk / senyum lebar)
 *    - Still-Life & Ring Object Saliency (8x8 grid: 2.2x tengah-atas, 0.45x tepi bawah, top 3 focusHotspots)
 *    - Klasifikasi sceneType ('solo' | 'couple' | 'group' | 'object')
 * 3. Histogram Kecerahan + Artistic Exposure & Lighting Guard + 64-bit dHash
 *
 * Menggunakan Standard Transferable ArrayBuffer (tanpa SharedArrayBuffer).
 */

const ANALYSIS_MAX_DIM = 1024;
const EAR_CLOSED_DEFAULT = 0.18;
const EAR_CLOSED_ADAPTIVE = 0.135;
const DECODE_TIMEOUT_MS = 15000;

const LEFT_EYE_IDX = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE_IDX = [362, 385, 387, 263, 373, 380];

let faceLandmarker = null;
let landmarkerInitPromise = null;
let landmarkerFailed = false;
let nativeDetector = null;
let nativeDetectorChecked = false;

async function ensureFaceLandmarker() {
  if (faceLandmarker) return faceLandmarker;
  if (landmarkerFailed) return null;
  if (landmarkerInitPromise) return landmarkerInitPromise;

  landmarkerInitPromise = (async () => {
    try {
      const visionMod = await import(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs'
      );
      const { FilesetResolver, FaceLandmarker } = visionMod;
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
      );
      faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'CPU'
        },
        outputFaceBlendshapes: true,
        runningMode: 'IMAGE',
        numFaces: 12,
        minFaceDetectionConfidence: 0.42,
        minFacePresenceConfidence: 0.42
      });
      return faceLandmarker;
    } catch (_) {
      landmarkerFailed = true;
      return null;
    }
  })();

  return landmarkerInitPromise;
}

function getNativeFaceDetector() {
  if (nativeDetectorChecked) return nativeDetector;
  nativeDetectorChecked = true;
  try {
    if (typeof self.FaceDetector === 'function') {
      nativeDetector = new self.FaceDetector({ fastMode: false, maxDetectedFaces: 12 });
    }
  } catch (_) {
    nativeDetector = null;
  }
  return nativeDetector;
}

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function computeEAR(landmarks, indices) {
  const p1 = landmarks[indices[0]];
  const p2 = landmarks[indices[1]];
  const p3 = landmarks[indices[2]];
  const p4 = landmarks[indices[3]];
  const p5 = landmarks[indices[4]];
  const p6 = landmarks[indices[5]];
  if (!p1 || !p2 || !p3 || !p4 || !p5 || !p6) return 0.3;

  const horiz = dist2D(p1, p4);
  if (horiz < 1e-5) return 0.3;
  const vert = dist2D(p2, p6) + dist2D(p3, p5);
  return vert / (2.0 * horiz);
}

function computeFaceBox(landmarks) {
  let minX = 1;
  let minY = 1;
  let maxX = 0;
  let maxY = 0;

  for (let i = 0; i < landmarks.length; i++) {
    const pt = landmarks[i];
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }

  minX = Math.max(0, minX);
  minY = Math.max(0, minY);
  maxX = Math.min(1, maxX);
  maxY = Math.min(1, maxY);

  return {
    x: minX,
    y: minY,
    w: Math.max(0.01, maxX - minX),
    h: Math.max(0.01, maxY - minY)
  };
}

function computeYawMetrics(landmarks) {
  const nose = landmarks[1];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  if (!nose || !leftCheek || !rightCheek) {
    return { isCandid: false, frontalConfidence: 0.85 };
  }

  const span = Math.abs(rightCheek.x - leftCheek.x);
  if (span < 0.02) {
    return { isCandid: true, frontalConfidence: 0.45 };
  }
  const dLeft = Math.abs(nose.x - leftCheek.x);
  const dRight = Math.abs(rightCheek.x - nose.x);
  const yawAsym = Math.abs(dLeft - dRight) / span;
  const frontalConfidence = Math.max(0.35, Math.min(1.0, 1.0 - yawAsym * 0.85));
  return {
    isCandid: yawAsym > 0.36,
    frontalConfidence: Math.round(frontalConfidence * 1000) / 1000
  };
}

/**
 * Mendeteksi pose menunduk / berdoa (pitch turun) dari rasio vertikal mata-hidung-dagu.
 */
function isHeadDownOrPrayerPose(landmarks) {
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];
  const nose = landmarks[1];
  const chin = landmarks[152];
  if (!leftEye || !rightEye || !nose || !chin) return false;

  const eyeMidY = (leftEye.y + rightEye.y) * 0.5;
  const faceSpanY = Math.max(0.02, chin.y - eyeMidY);
  const noseOffsetRatio = (nose.y - eyeMidY) / faceSpanY;
  // Saat kepala menunduk/berdoa, hidung tampak lebih rendah mendekati dagu (>0.58)
  // atau sangat terkompresi di perspektif atas
  return noseOffsetRatio > 0.58 || noseOffsetRatio < 0.18;
}

/**
 * Pita Fokus Mata (Ocular Band: 24%-52% tinggi kotak wajah).
 */
function getOcularBandBox(box) {
  return {
    x: Math.max(0, box.x + box.w * 0.1),
    y: Math.max(0, box.y + box.h * 0.24),
    w: Math.min(1 - Math.max(0, box.x + box.w * 0.1), Math.max(0.01, box.w * 0.8)),
    h: Math.min(1 - Math.max(0, box.y + box.h * 0.24), Math.max(0.01, box.h * 0.28))
  };
}

function analyzeExposure(rgba, width, height) {
  const totalPixels = width * height;
  if (!totalPixels) {
    return { meanBrightness: 128, darkClipRatio: 0, brightClipRatio: 0, exposureIssue: null };
  }

  let sumLuma = 0;
  let darkCount = 0;
  let brightCount = 0;

  for (let i = 0; i < rgba.length; i += 4) {
    const luma = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
    sumLuma += luma;
    if (luma < 14) darkCount++;
    else if (luma > 244) brightCount++;
  }

  const meanBrightness = sumLuma / totalPixels;
  const darkClipRatio = darkCount / totalPixels;
  const brightClipRatio = brightCount / totalPixels;

  let exposureIssue = null;
  if (meanBrightness < 18 && darkClipRatio > 0.82) {
    exposureIssue = 'underexposed';
  } else if (meanBrightness > 228 && brightClipRatio > 0.58) {
    exposureIssue = 'overexposed';
  }

  return {
    meanBrightness: Math.round(meanBrightness * 10) / 10,
    darkClipRatio: Math.round(darkClipRatio * 1000) / 1000,
    brightClipRatio: Math.round(brightClipRatio * 1000) / 1000,
    exposureIssue
  };
}

function computeRegionStats(rgba, width, height, roiNorm) {
  const x0 = Math.max(0, Math.floor(roiNorm.x * width));
  const y0 = Math.max(0, Math.floor(roiNorm.y * height));
  const x1 = Math.min(width - 1, Math.ceil((roiNorm.x + roiNorm.w) * width));
  const y1 = Math.min(height - 1, Math.ceil((roiNorm.y + roiNorm.h) * height));
  let sum = 0;
  let clippedHigh = 0;
  let count = 0;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const idx = (y * width + x) * 4;
      const luma = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
      sum += luma;
      if (luma > 246) clippedHigh++;
      count++;
    }
  }
  return {
    brightness: count ? Math.round((sum / count) * 10) / 10 : 128,
    clipRatio: count ? Math.round((clippedHigh / count) * 1000) / 1000 : 0
  };
}

function computeRegionLaplacianVariance(rgba, width, height, roiNorm) {
  const x0 = Math.max(1, Math.floor(roiNorm.x * width));
  const y0 = Math.max(1, Math.floor(roiNorm.y * height));
  const x1 = Math.min(width - 2, Math.ceil((roiNorm.x + roiNorm.w) * width));
  const y1 = Math.min(height - 2, Math.ceil((roiNorm.y + roiNorm.h) * height));

  if (x1 <= x0 + 2 || y1 <= y0 + 2) return 0;

  const lumaAt = (px, py) => {
    const idx = (py * width + px) * 4;
    return 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
  };

  let sum = 0;
  let sumSq = 0;
  let count = 0;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const center = lumaAt(x, y);
      const lap =
        lumaAt(x, y - 1) +
        lumaAt(x - 1, y) +
        lumaAt(x + 1, y) +
        lumaAt(x, y + 1) -
        4 * center;
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }

  if (!count) return 0;
  const mean = sum / count;
  const variance = sumSq / count - mean * mean;
  return Math.round(Math.max(0, variance) * 10) / 10;
}

/**
 * Layer 3 Offline Fallback: YCbCr Skin-Tone & Ocular Contrast Finder.
 * Mendeteksi wajah manusia secara offline tanpa tertukar dengan kebaya brokat, batik, atau bunga.
 */
function detectFacesYCbCrOcular(rgba, w, h) {
  const gw = Math.min(96, Math.max(32, Math.round(w / 8)));
  const gh = Math.min(96, Math.max(32, Math.round(h / 8)));
  const mask = new Uint8Array(gw * gh);

  for (let gy = 0; gy < gh; gy++) {
    const py = Math.min(h - 1, Math.floor(((gy + 0.5) / gh) * h));
    for (let gx = 0; gx < gw; gx++) {
      const px = Math.min(w - 1, Math.floor(((gx + 0.5) / gw) * w));
      const idx = (py * w + px) * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      if (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && yVal > 35 && yVal < 245) {
        mask[gy * gw + gx] = 1;
      }
    }
  }

  const visited = new Uint8Array(gw * gh);
  const candidates = [];
  const stack = [];

  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      const start = gy * gw + gx;
      if (!mask[start] || visited[start]) continue;

      let minX = gx, maxX = gx, minY = gy, maxY = gy, count = 0;
      visited[start] = 1;
      stack.push(start);

      while (stack.length > 0) {
        const cur = stack.pop();
        const cx = cur % gw;
        const cy = (cur - cx) / gw;
        count++;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        const neighbors = [
          cx > 0 ? cur - 1 : -1,
          cx + 1 < gw ? cur + 1 : -1,
          cy > 0 ? cur - gw : -1,
          cy + 1 < gh ? cur + gw : -1
        ];
        for (let k = 0; k < 4; k++) {
          const nb = neighbors[k];
          if (nb >= 0 && mask[nb] && !visited[nb]) {
            visited[nb] = 1;
            stack.push(nb);
          }
        }
      }

      const bw = (maxX - minX + 1) / gw;
      const bh = (maxY - minY + 1) / gh;
      const bx = minX / gw;
      const by = minY / gh;
      const centerY = by + bh * 0.5;
      const aspect = bw / Math.max(1e-4, bh);
      const fillRatio = count / Math.max(1, (maxX - minX + 1) * (maxY - minY + 1));

      // Filter anatomi: zona y < 0.72, rasio kepala 0.65..1.15, ukuran wajah wajar, kepadatan kulit >= 0.38
      if (
        centerY >= 0.72 ||
        aspect < 0.65 ||
        aspect > 1.15 ||
        bw < 0.045 ||
        bh < 0.055 ||
        bw > 0.60 ||
        bh > 0.70 ||
        fillRatio < 0.38
      ) {
        continue;
      }

      // Verifikasi kontras garis mata-alis (Ocular Contrast Verification)
      const foreheadStats = computeRegionStats(rgba, w, h, {
        x: bx + bw * 0.2,
        y: by + bh * 0.08,
        w: bw * 0.6,
        h: bh * 0.16
      });
      const ocularBox = getOcularBandBox({ x: bx, y: by, w: bw, h: bh });
      const ocularStats = computeRegionStats(rgba, w, h, ocularBox);
      const cheekStats = computeRegionStats(rgba, w, h, {
        x: bx + bw * 0.2,
        y: by + bh * 0.54,
        w: bw * 0.6,
        h: bh * 0.22
      });

      const ocularSharp = Math.round(computeRegionLaplacianVariance(rgba, w, h, ocularBox) * 1.8);
      const cheekSharp = Math.round(computeRegionLaplacianVariance(rgba, w, h, {
        x: bx + bw * 0.2,
        y: by + bh * 0.55,
        w: bw * 0.6,
        h: bh * 0.22
      }) * 1.8);

      // Pita mata-alis harus lebih gelap atau lebih berfitur daripada dahi/pipi (menolak brokat datar/terang)
      const ocularDip = ((foreheadStats.brightness + cheekStats.brightness) * 0.5) - ocularStats.brightness;
      const hasOcularSignature = ocularDip >= 2.5 || ocularSharp > cheekSharp * 1.08;
      if (!hasOcularSignature) continue;

      candidates.push({
        x: bx,
        y: by,
        w: bw,
        h: bh,
        sharpness: ocularSharp,
        frontalConfidence: 0.72
      });
    }
  }

  return candidates.slice(0, 12);
}

/**
 * Still-Life & Ring Object Saliency (8x8 Grid):
 * Zona tengah & sepertiga atas (x: 0.22..0.78, y: 0.22..0.68) = 2.2x
 * Tepi bawah (y > 0.72) = 0.45x
 * Mengembalikan top 3 focusHotspots.
 */
function computeSaliency8x8(rgba, w, h) {
  const cols = 8;
  const rows = 8;
  const cellW = 1 / cols;
  const cellH = 1 / rows;
  const cells = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = { x: c * cellW, y: r * cellH, w: cellW, h: cellH };
      const cx = cell.x + cellW * 0.5;
      const cy = cell.y + cellH * 0.5;

      let weight = 1.0;
      if (cx >= 0.22 && cx <= 0.78 && cy >= 0.22 && cy <= 0.68) {
        weight = 2.2;
      } else if (cy > 0.72) {
        weight = 0.45;
      }

      const rawSharp = Math.round(computeRegionLaplacianVariance(rgba, w, h, cell) * 1.8);
      const weightedScore = Math.round(rawSharp * weight * 10) / 10;
      cells.push({
        x: Math.round(cell.x * 10000) / 10000,
        y: Math.round(cell.y * 10000) / 10000,
        w: Math.round(cell.w * 10000) / 10000,
        h: Math.round(cell.h * 10000) / 10000,
        sharpness: rawSharp,
        score: weightedScore
      });
    }
  }

  cells.sort((a, b) => b.score - a.score);
  return cells.slice(0, 3);
}

function computeDHash64(bitmap) {
  const w = 9;
  const h = 8;
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  let hex = '';
  let nibble = 0;
  let bitCount = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w - 1; x++) {
      const i1 = (y * w + x) * 4;
      const i2 = (y * w + x + 1) * 4;
      const l1 = 0.299 * data[i1] + 0.587 * data[i1 + 1] + 0.114 * data[i1 + 2];
      const l2 = 0.299 * data[i2] + 0.587 * data[i2 + 1] + 0.114 * data[i2 + 2];

      nibble = (nibble << 1) | (l1 > l2 ? 1 : 0);
      bitCount++;
      if (bitCount === 4) {
        hex += nibble.toString(16);
        nibble = 0;
        bitCount = 0;
      }
    }
  }
  return hex;
}

function evaluateExposureAndStyle({ exposure, faceBrightness, faceClipRatio, facesDetected, isCandid, exifMeta }) {
  const frameB = exposure.meanBrightness;
  let finalIssue = exposure.exposureIssue;
  let isLowKey = false;
  let isHighKey = false;

  if ((frameB < 35 || exposure.darkClipRatio > 0.65) && faceBrightness >= 72 && faceBrightness <= 185) {
    finalIssue = null;
    isLowKey = true;
  }

  if ((frameB > 220 || exposure.brightClipRatio > 0.48) && faceBrightness <= 220 && faceClipRatio < 0.18) {
    finalIssue = null;
    isHighKey = true;
  }

  if (!isLowKey && !isHighKey) {
    if (faceBrightness < 30 && frameB < 35) {
      finalIssue = 'underexposed';
    } else if (faceBrightness > 236 && faceClipRatio > 0.42) {
      finalIssue = 'overexposed';
    }
  }

  const meta = exifMeta || {};
  let lightingTag = 'Natural Light';
  if (isLowKey || (frameB < 42 && faceBrightness >= 72)) {
    lightingTag = 'Low-Key / Strobist';
  } else if (isHighKey || (frameB > 215 && faceBrightness >= 115 && faceClipRatio < 0.2)) {
    lightingTag = 'High-Key / Studio';
  } else if (meta.flashFired === true) {
    lightingTag = 'Direct Flash';
  } else if (meta.exposureTime !== null && meta.exposureTime >= 0.05) {
    lightingTag = 'Slow Shutter';
  }

  const sw = String(meta.software || '');
  const isEditedVersion = /(lightroom|photoshop|snapseed|capture one|luminar|darktable|vsco|affinity)/i.test(sw);

  let sceneTag = 'Scene / Detail';
  if (isEditedVersion) {
    sceneTag = 'Versi Edit';
  } else if (facesDetected >= 3) {
    sceneTag = 'Group / Event';
  } else if (facesDetected === 1 || facesDetected === 2) {
    sceneTag = isCandid ? 'Candid' : 'Portrait / Couple';
  }

  return {
    exposureIssue: finalIssue,
    lightingTag,
    sceneTag,
    isEditedVersion
  };
}

function computeUnionBox(boxes) {
  if (!boxes || !boxes.length) return null;
  let minX = 1, minY = 1, maxX = 0, maxY = 0;
  for (const b of boxes) {
    if (b.x < minX) minX = b.x;
    if (b.y < minY) minY = b.y;
    if (b.x + b.w > maxX) maxX = b.x + b.w;
    if (b.y + b.h > maxY) maxY = b.y + b.h;
  }
  const padX = Math.max(0.02, (maxX - minX) * 0.06);
  const padY = Math.max(0.02, (maxY - minY) * 0.06);
  const x = Math.max(0, minX - padX);
  const y = Math.max(0, minY - padY);
  const rx = Math.min(1, maxX + padX);
  const ry = Math.min(1, maxY + padY);
  return {
    x: Math.round(x * 10000) / 10000,
    y: Math.round(y * 10000) / 10000,
    w: Math.round(Math.max(0.01, rx - x) * 10000) / 10000,
    h: Math.round(Math.max(0.01, ry - y) * 10000) / 10000
  };
}

async function decodeOrientedBitmap(blob) {
  const opts = { imageOrientation: 'from-image' };
  const decodeTask = (async () => {
    try {
      return await createImageBitmap(blob, opts);
    } catch (_) {
      try {
        return await createImageBitmap(blob);
      } catch (decodeErr) {
        const err = new Error(decodeErr?.message || 'Browser gagal merender gambar');
        err.isDecodeFailure = true;
        throw err;
      }
    }
  })();

  const timeoutTask = new Promise((_, reject) => {
    setTimeout(() => {
      const err = new Error('Decode timeout > 15000ms');
      err.isTimeout = true;
      reject(err);
    }, DECODE_TIMEOUT_MS);
  });

  return Promise.race([decodeTask, timeoutTask]);
}

async function analyzePhotoBuffer(msg) {
  const { photoId, buffer, mimeType, exifMeta, isDuplicate } = msg;
  const blob = new Blob([buffer], { type: mimeType || 'image/jpeg' });
  const bitmap = await decodeOrientedBitmap(blob);

  try {
    const analysisMaxDim = Math.max(320, Number(msg.aiAnalysisDim) || ANALYSIS_MAX_DIM);
    const srcW = bitmap.width;
    const srcH = bitmap.height;
    const scale = Math.min(1, analysisMaxDim / Math.max(srcW, srcH));
    const w = Math.max(16, Math.round(srcW * scale));
    const h = Math.max(16, Math.round(srcH * scale));

    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const rgba = imageData.data;

    const exposure = analyzeExposure(rgba, w, h);
    const dHash = computeDHash64(bitmap);

    let detectedFaces = [];
    let detectionSource = 'none';

    // Layer 1: MediaPipe Face Landmarker WASM
    const landmarker = await ensureFaceLandmarker();
    if (landmarker) {
      let result = null;
      try {
        result = landmarker.detect(canvas);
      } catch (_) {
        try {
          result = landmarker.detect(imageData);
        } catch (_) {
          result = null;
        }
      }

      const landmarksList = result?.faceLandmarks || [];
      const blendshapesList = result?.faceBlendshapes || [];

      if (landmarksList.length > 0) {
        detectionSource = 'mediapipe';
        for (let f = 0; f < landmarksList.length; f++) {
          const lm = landmarksList[f];
          const box = computeFaceBox(lm);
          const ocularBox = getOcularBandBox(box);
          const eL = computeEAR(lm, LEFT_EYE_IDX);
          const eR = computeEAR(lm, RIGHT_EYE_IDX);
          const sharpness = Math.round(computeRegionLaplacianVariance(rgba, w, h, ocularBox) * 1.8);
          const roiStats = computeRegionStats(rgba, w, h, box);
          const yaw = computeYawMetrics(lm);

          const bs = blendshapesList[f]?.categories || [];
          const smileL = bs.find((c) => c.categoryName === 'mouthSmileLeft')?.score || 0;
          const smileR = bs.find((c) => c.categoryName === 'mouthSmileRight')?.score || 0;
          const smile = Math.round(((smileL + smileR) / 2) * 1000) / 1000;

          // Candid / Prayer Pose Guard: turunkan ambang kedip adaptif (0.18 -> 0.135)
          const prayerOrSmile = isHeadDownOrPrayerPose(lm) || smile >= 0.45;
          const earThreshold = prayerOrSmile ? EAR_CLOSED_ADAPTIVE : EAR_CLOSED_DEFAULT;
          const faceEyesClosed = Math.min(eL, eR) < earThreshold;

          // Foreground Occlusion Guard: sharpness^2 * frontalConfidence
          const rankScore = (sharpness * sharpness) * yaw.frontalConfidence;

          detectedFaces.push({
            x: box.x,
            y: box.y,
            w: box.w,
            h: box.h,
            sharpness,
            frontalConfidence: yaw.frontalConfidence,
            eyesClosed: faceEyesClosed,
            earLeft: Math.round(eL * 1000) / 1000,
            earRight: Math.round(eR * 1000) / 1000,
            brightness: roiStats.brightness,
            clipRatio: roiStats.clipRatio,
            isCandid: yaw.isCandid,
            smileScore: smile,
            rankScore: Math.round(rankScore * 100) / 100
          });
        }
      }
    }

    // Layer 2: Native Browser FaceDetector API (bila MediaPipe gagal / 0 wajah)
    if (detectedFaces.length === 0) {
      const nativeDet = getNativeFaceDetector();
      if (nativeDet) {
        try {
          const nativeRes = await nativeDet.detect(canvas);
          if (Array.isArray(nativeRes) && nativeRes.length > 0) {
            detectionSource = 'native';
            for (const nf of nativeRes) {
              const bb = nf.boundingBox;
              if (!bb || bb.width <= 0 || bb.height <= 0) continue;
              const box = {
                x: Math.max(0, bb.x / w),
                y: Math.max(0, bb.y / h),
                w: Math.min(1, bb.width / w),
                h: Math.min(1, bb.height / h)
              };
              const ocularBox = getOcularBandBox(box);
              const sharpness = Math.round(computeRegionLaplacianVariance(rgba, w, h, ocularBox) * 1.8);
              const roiStats = computeRegionStats(rgba, w, h, box);
              const frontalConfidence = 0.85;
              const rankScore = (sharpness * sharpness) * frontalConfidence;
              detectedFaces.push({
                x: box.x,
                y: box.y,
                w: box.w,
                h: box.h,
                sharpness,
                frontalConfidence,
                eyesClosed: false,
                earLeft: null,
                earRight: null,
                brightness: roiStats.brightness,
                clipRatio: roiStats.clipRatio,
                isCandid: false,
                smileScore: null,
                rankScore: Math.round(rankScore * 100) / 100
              });
            }
          }
        } catch (_) {}
      }
    }

    // Layer 3: YCbCr Skin-Tone & Ocular Contrast Finder murni JS offline
    if (detectedFaces.length === 0) {
      const ycbcrFaces = detectFacesYCbCrOcular(rgba, w, h);
      if (ycbcrFaces.length > 0) {
        detectionSource = 'ycbcr';
        for (const yf of ycbcrFaces) {
          const roiStats = computeRegionStats(rgba, w, h, yf);
          const rankScore = (yf.sharpness * yf.sharpness) * yf.frontalConfidence;
          detectedFaces.push({
            x: yf.x,
            y: yf.y,
            w: yf.w,
            h: yf.h,
            sharpness: yf.sharpness,
            frontalConfidence: yf.frontalConfidence,
            eyesClosed: false,
            earLeft: null,
            earRight: null,
            brightness: roiStats.brightness,
            clipRatio: roiStats.clipRatio,
            isCandid: false,
            smileScore: null,
            rankScore: Math.round(rankScore * 100) / 100
          });
        }
      }
    }

    const facesDetected = detectedFaces.length;
    let sceneType = 'object';
    if (facesDetected === 1) sceneType = 'solo';
    else if (facesDetected === 2) sceneType = 'couple';
    else if (facesDetected >= 3) sceneType = 'group';

    let earLeft = null;
    let earRight = null;
    let smileScore = null;
    let faceBox = null;
    let faceBoxes = [];
    let groupBoundingBox = null;
    let focusHotspots = [];
    let eyesClosed = false;
    let isCandid = false;
    let blurScore = 0;
    let faceBrightness = exposure.meanBrightness;
    let faceClipRatio = exposure.brightClipRatio;
    let isFallbackHotspot = false;

    if (facesDetected > 0) {
      // Foreground Occlusion Guard sorting
      detectedFaces.sort((a, b) => b.rankScore - a.rankScore);
      faceBoxes = detectedFaces.map((fc) => ({
        x: fc.x,
        y: fc.y,
        w: fc.w,
        h: fc.h,
        sharpness: fc.sharpness,
        frontalConfidence: fc.frontalConfidence,
        eyesClosed: fc.eyesClosed,
        earLeft: fc.earLeft,
        earRight: fc.earRight,
        rankScore: fc.rankScore
      }));

      const primaryFaceBox = detectedFaces[0];
      faceBox = {
        x: primaryFaceBox.x,
        y: primaryFaceBox.y,
        w: primaryFaceBox.w,
        h: primaryFaceBox.h
      };

      if (facesDetected >= 3) {
        // Group Quorum & Role Weighting: Core Subjects (tinggi >= 45% wajah terbesar)
        const maxFaceH = Math.max(...detectedFaces.map((fc) => fc.h));
        const coreSubjects = detectedFaces.filter((fc) => fc.h >= maxFaceH * 0.45);
        const corePool = coreSubjects.length > 0 ? coreSubjects : detectedFaces;

        const coreSharpSum = corePool.reduce((acc, fc) => acc + fc.sharpness, 0);
        blurScore = Math.round(coreSharpSum / corePool.length);

        const openCount = corePool.filter((fc) => !fc.eyesClosed).length;
        const openRatio = openCount / corePool.length;
        // Toleransi kedipan grup >= 4 orang: lolos jika >= 80% mata terbuka
        eyesClosed = facesDetected >= 4 ? openRatio < 0.80 : openCount < corePool.length;
        groupBoundingBox = computeUnionBox(corePool);
      } else {
        blurScore = primaryFaceBox.sharpness;
        eyesClosed = primaryFaceBox.eyesClosed;
        if (facesDetected === 2) {
          groupBoundingBox = computeUnionBox(detectedFaces);
        }
      }

      faceBrightness = primaryFaceBox.brightness;
      faceClipRatio = primaryFaceBox.clipRatio;
      earLeft = primaryFaceBox.earLeft;
      earRight = primaryFaceBox.earRight;
      isCandid = primaryFaceBox.isCandid;
      smileScore = primaryFaceBox.smileScore;
    } else {
      // Still-Life & Ring Object Saliency (8x8 Grid)
      isFallbackHotspot = true;
      focusHotspots = computeSaliency8x8(rgba, w, h);
      const topSpot = focusHotspots[0] || { x: 0.25, y: 0.25, w: 0.125, h: 0.125, sharpness: 0, score: 0 };
      faceBox = { x: topSpot.x, y: topSpot.y, w: topSpot.w, h: topSpot.h, isFallbackHotspot: true };
      faceBoxes = focusHotspots.map((spot) => ({
        x: spot.x,
        y: spot.y,
        w: spot.w,
        h: spot.h,
        sharpness: spot.sharpness,
        eyesClosed: false,
        earLeft: null,
        earRight: null,
        rankScore: spot.score,
        isFallbackHotspot: true
      }));
      blurScore = topSpot.sharpness;
      const hotspotStats = computeRegionStats(rgba, w, h, topSpot);
      faceBrightness = hotspotStats.brightness;
      faceClipRatio = hotspotStats.clipRatio;
    }

    const styleEval = evaluateExposureAndStyle({
      exposure,
      faceBrightness,
      faceClipRatio,
      facesDetected,
      isCandid,
      exifMeta
    });

    const isBlurry = blurScore < 1500;
    let aiCategory = 'passed';
    if (eyesClosed) {
      aiCategory = 'eyes_closed';
    } else if (isBlurry) {
      aiCategory = 'blurry';
    } else if (styleEval.exposureIssue) {
      aiCategory = 'exposure';
    }

    return {
      photoId,
      width: srcW,
      height: srcH,
      facesDetected,
      detectionSource,
      sceneType,
      isFallbackHotspot,
      faceBox,
      faceBoxes,
      groupBoundingBox,
      focusHotspots,
      earLeft,
      earRight,
      smileScore,
      blurScore,
      brightness: faceBrightness,
      frameBrightness: exposure.meanBrightness,
      faceClipRatio,
      eyesClosed,
      exposureIssue: styleEval.exposureIssue,
      lightingTag: styleEval.lightingTag,
      sceneTag: styleEval.sceneTag,
      isEditedVersion: styleEval.isEditedVersion,
      exifMeta: exifMeta || {},
      isCorrupt: false,
      isDuplicate: Boolean(isDuplicate),
      dHash,
      aiCategory
    };
  } finally {
    bitmap.close();
  }
}

self.onmessage = async (ev) => {
  const msg = ev.data;
  if (!msg || msg.type !== 'ANALYZE') return;

  try {
    const analysis = await analyzePhotoBuffer(msg);
    self.postMessage({ type: 'RESULT', ok: true, result: analysis });
  } catch (err) {
    const genuineCorrupt = Boolean(err?.isDecodeFailure);
    self.postMessage({
      type: 'RESULT',
      ok: false,
      photoId: msg.photoId,
      isCorrupt: genuineCorrupt,
      isTimeout: Boolean(err?.isTimeout),
      error: err?.message || 'Analisis AI dilewati'
    });
  }
};
