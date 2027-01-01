/**
 * culling-worker.js
 * Module Web Worker untuk Computer Vision Culling 100% Lokal (v4.7.0 — Accuracy-First):
 * 1. 3-Layer Hybrid Face Detection + Gamma-Lift + 2-Pass Wide-Group Crop:
 *    - Layer 1: MediaPipe Face Landmarker WASM (numFaces: 24, conf: 0.34, 2-pass upper-band crop)
 *    - Layer 2: Native Browser FaceDetector API (bila tersedia)
 *    - Layer 3: Multi-Scale Integral-Image YCbCr + Adaptive Flash Skin & Ocular/Feature Detector
 *      (tahan terhadap direct-flash, low-light, hijab, kebaya, batik, tangan, dan foto grup lebar)
 * 2. 7-Pilar Logika Fotografi Kompleks:
 *    - Ocular Band Laplacian (pita mata & alis 24%-52% tinggi wajah)
 *    - Foreground Occlusion Guard (sharpness^2 * frontalConfidence)
 *    - Group Quorum & Role Weighting (>= 3 wajah, Core Subjects >= 45%, toleransi kedip >= 80%, groupBoundingBox)
 *    - Candid / Prayer Pose Guard (EAR adaptif 0.18 -> 0.135 saat menunduk / senyum lebar)
 *    - Still-Life & Ring Object Saliency (8x8 lokal-kontras + sorotan cincin, top 3 focusHotspots)
 *    - Klasifikasi sceneType ('solo' | 'couple' | 'group' | 'object') + analysisVersion: 2
 * 3. Histogram Kecerahan + Artistic Exposure & Lighting Guard + 64-bit dHash
 *
 * Menggunakan Standard Transferable ArrayBuffer (tanpa SharedArrayBuffer).
 */

const ANALYSIS_MAX_DIM = 1280;
const EAR_CLOSED_DEFAULT = 0.18;
const EAR_CLOSED_ADAPTIVE = 0.135;
const BLINK_SCORE_CLOSED = 0.58;
const BLINK_SCORE_CLOSED_ADAPTIVE = 0.68;
const BLINK_SCORE_OPEN_OVERRIDE = 0.28;
const DECODE_TIMEOUT_MS = 15000;
const ANALYSIS_VERSION = 3;

const LEFT_EYE_IDX = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE_IDX = [362, 385, 387, 263, 373, 380];

let faceLandmarker = null;
let landmarkerInitPromise = null;
let landmarkerUnavailable = false;
let nativeDetector = null;
let nativeDetectorChecked = false;

async function ensureFaceLandmarker() {
  if (faceLandmarker) return faceLandmarker;
  if (landmarkerUnavailable) return null;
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
        numFaces: 24,
        minFaceDetectionConfidence: 0.34,
        minFacePresenceConfidence: 0.34
      });
      return faceLandmarker;
    } catch (_) {
      landmarkerUnavailable = true;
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
      nativeDetector = new self.FaceDetector({ fastMode: false, maxDetectedFaces: 20 });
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

function isHeadDownOrPrayerPose(landmarks) {
  const leftEye = landmarks[33];
  const rightEye = landmarks[263];
  const nose = landmarks[1];
  const chin = landmarks[152];
  if (!leftEye || !rightEye || !nose || !chin) return false;

  const eyeMidY = (leftEye.y + rightEye.y) * 0.5;
  const faceSpanY = Math.max(0.02, chin.y - eyeMidY);
  const noseOffsetRatio = (nose.y - eyeMidY) / faceSpanY;
  return noseOffsetRatio > 0.58 || noseOffsetRatio < 0.18;
}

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
 * Normalisasi EXIF optik untuk penalaran kontekstual (ISO noise, slow shutter, shallow DOF, flash).
 */
function parseExifContext(exifMeta) {
  const m = exifMeta || {};
  const rawIso = Number(m.iso ?? m.ISO ?? 0);
  const iso = Number.isFinite(rawIso) && rawIso > 0 ? rawIso : null;

  let exposureTime = null;
  const rawExp = m.exposureTime;
  if (typeof rawExp === 'number' && Number.isFinite(rawExp) && rawExp > 0) {
    exposureTime = rawExp;
  } else if (typeof rawExp === 'string' && rawExp.includes('/')) {
    const parts = rawExp.split('/').map(Number);
    if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) exposureTime = parts[0] / parts[1];
  } else if (Number.isFinite(Number(rawExp)) && Number(rawExp) > 0) {
    exposureTime = Number(rawExp);
  }

  const rawF = Number(m.fNumber ?? m.aperture ?? 0);
  const fNumber = Number.isFinite(rawF) && rawF > 0 ? rawF : null;
  const rawFoc = Number(m.focalLength ?? 0);
  const focalLength = Number.isFinite(rawFoc) && rawFoc > 0 ? rawFoc : null;

  return {
    iso,
    exposureTime,
    fNumber,
    focalLength,
    flashFired: m.flashFired === true,
    isHighIso: iso !== null && iso >= 1600,
    isVeryHighIso: iso !== null && iso >= 3200,
    isSlowShutter: exposureTime !== null && exposureTime >= (1 / 60),
    isShallowDof: fNumber !== null && fNumber <= 2.2,
    software: String(m.software || '')
  };
}

/**
 * Area kulit inti wajah (menghindari hijab, rambut, bayangan dagu & kerah baju).
 */
function getSkinCoreBox(box) {
  return {
    x: Math.max(0, box.x + box.w * 0.20),
    y: Math.max(0, box.y + box.h * 0.18),
    w: Math.min(1 - Math.max(0, box.x + box.w * 0.20), Math.max(0.02, box.w * 0.60)),
    h: Math.min(1 - Math.max(0, box.y + box.h * 0.18), Math.max(0.02, box.h * 0.56))
  };
}

/**
 * Estimasi noise floor sensor menggunakan sampel persentil rendah absolut Laplacian
 * agar grain ISO tinggi tidak menipu sistem sebagai ketajaman palsu.
 */
function estimateNoiseFloor(rgba, width, height) {
  if (!rgba || width < 16 || height < 16) return 0;
  const lumaAt = (px, py) => {
    const idx = (py * width + px) * 4;
    return 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
  };
  const stepX = Math.max(2, Math.floor(width / 48));
  const stepY = Math.max(2, Math.floor(height / 48));
  const samples = [];
  for (let y = 2; y < height - 2; y += stepY) {
    for (let x = 2; x < width - 2; x += stepX) {
      const c = lumaAt(x, y);
      const lap = Math.abs(
        lumaAt(x, y - 1) + lumaAt(x - 1, y) + lumaAt(x + 1, y) + lumaAt(x, y + 1) - 4 * c
      );
      samples.push(lap);
    }
  }
  if (samples.length < 16) return 0;
  samples.sort((a, b) => a - b);
  // Persentil ke-35 mewakili area datar (kulit halus / dinding / bokeh) yang didominasi noise
  const p35 = samples[Math.floor(samples.length * 0.35)] || 0;
  return Math.round(p35 * 10) / 10;
}

/**
 * Statistik persentil kecerahan & dominansi kanal warna (untuk membedakan skin exposure,
 * side-light/chiaroscuro, silhouette, matte/moody, dan neon/stage light).
 */
function computeRegionPercentileStats(rgba, width, height, roiNorm) {
  const x0 = Math.max(0, Math.floor(roiNorm.x * width));
  const y0 = Math.max(0, Math.floor(roiNorm.y * height));
  const x1 = Math.min(width - 1, Math.ceil((roiNorm.x + roiNorm.w) * width));
  const y1 = Math.min(height - 1, Math.ceil((roiNorm.y + roiNorm.h) * height));
  const spanX = Math.max(1, x1 - x0 + 1);
  const spanY = Math.max(1, y1 - y0 + 1);
  const stride = Math.max(1, Math.floor(Math.sqrt((spanX * spanY) / 1600)));

  const lumas = [];
  let sumR = 0, sumG = 0, sumB = 0;
  let clippedHigh = 0, clippedLow = 0, count = 0;

  for (let y = y0; y <= y1; y += stride) {
    for (let x = x0; x <= x1; x += stride) {
      const idx = (y * width + x) * 4;
      const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      lumas.push(luma);
      sumR += r; sumG += g; sumB += b;
      if (luma > 244) clippedHigh++;
      if (luma < 14) clippedLow++;
      count++;
    }
  }
  if (!count) {
    return {
      brightness: 128, clipRatio: 0, darkRatio: 0,
      p10: 128, p50: 128, p75: 128, p90: 128, dynamicRange: 0,
      channelDominance: 0
    };
  }
  lumas.sort((a, b) => a - b);
  const pick = (q) => Math.round(lumas[Math.min(lumas.length - 1, Math.floor(lumas.length * q))] * 10) / 10;
  const rMean = sumR / count;
  const gMean = sumG / count;
  const bMean = sumB / count;
  const meanMax = Math.max(rMean, gMean, bMean);
  const meanMin = Math.min(rMean, gMean, bMean);
  const channelDominance = meanMax > 10 ? Math.round(((meanMax - meanMin) / meanMax) * 1000) / 1000 : 0;
  const p10 = pick(0.10);
  const p50 = pick(0.50);
  const p75 = pick(0.75);
  const p90 = pick(0.90);
  const mean = (0.299 * rMean + 0.587 * gMean + 0.114 * bMean);
  return {
    brightness: Math.round(mean * 10) / 10,
    clipRatio: Math.round((clippedHigh / count) * 1000) / 1000,
    darkRatio: Math.round((clippedLow / count) * 1000) / 1000,
    p10, p50, p75, p90,
    dynamicRange: Math.round((p90 - p10) * 10) / 10,
    channelDominance
  };
}

/**
 * Metrik ketajaman v3: Laplacian tahan-noise + Tenengrad + anisotropi arah (motion blur/panning).
 */
function computeSharpnessMetrics(rgba, width, height, roiNorm, noiseFloor = 0, exifCtx = null) {
  const x0 = Math.max(1, Math.floor(roiNorm.x * width));
  const y0 = Math.max(1, Math.floor(roiNorm.y * height));
  const x1 = Math.min(width - 2, Math.ceil((roiNorm.x + roiNorm.w) * width));
  const y1 = Math.min(height - 2, Math.ceil((roiNorm.y + roiNorm.h) * height));
  if (x1 <= x0 + 2 || y1 <= y0 + 2) {
    return { rawSharpness: 0, cleanSharpness: 0, tenengrad: 0, anisotropy: 0, motionDir: 'isotropic' };
  }

  const lumaAt = (px, py) => {
    const idx = (py * width + px) * 4;
    return 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
  };

  let lapSum = 0, lapSqSum = 0;
  let gxAbsSum = 0, gyAbsSum = 0;
  let tenSum = 0;
  let count = 0;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const c = lumaAt(x, y);
      const l = lumaAt(x - 1, y);
      const r = lumaAt(x + 1, y);
      const t = lumaAt(x, y - 1);
      const b = lumaAt(x, y + 1);
      const lap = l + r + t + b - 4 * c;
      const gx = r - l;
      const gy = b - t;
      lapSum += lap;
      lapSqSum += lap * lap;
      gxAbsSum += Math.abs(gx);
      gyAbsSum += Math.abs(gy);
      tenSum += gx * gx + gy * gy;
      count++;
    }
  }
  if (!count) {
    return { rawSharpness: 0, cleanSharpness: 0, tenengrad: 0, anisotropy: 0, motionDir: 'isotropic' };
  }

  const mean = lapSum / count;
  const rawVar = Math.max(0, lapSqSum / count - mean * mean);
  const rawSharpness = Math.round(rawVar * 1.8);

  // Redam energi noise berdasarkan noiseFloor lokal & penalti ISO tinggi agar grain tidak dianggap tajam
  const isoNoiseBoost = exifCtx?.isVeryHighIso ? 1.45 : (exifCtx?.isHighIso ? 1.2 : 1.0);
  const noiseVar = Math.pow(Math.max(0, noiseFloor) * isoNoiseBoost * 0.9, 2);
  const cleanVar = Math.max(0, rawVar - noiseVar * 0.65);

  // Normalisasi skala dimensi ringan agar 1024px dan 1280px sebanding
  const maxDim = Math.max(width, height);
  const dimFactor = maxDim > 0 ? Math.max(0.85, Math.min(1.25, 1152 / maxDim)) : 1.0;
  const cleanSharpness = Math.round(cleanVar * 1.8 * dimFactor);

  const gradTotal = gxAbsSum + gyAbsSum;
  const anisotropy = gradTotal > 1e-3 ? Math.round((Math.abs(gxAbsSum - gyAbsSum) / gradTotal) * 1000) / 1000 : 0;
  let motionDir = 'isotropic';
  if (anisotropy >= 0.30) {
    // Jika |Gy| jauh lebih besar dari |Gx|, tepi horizontal tajam -> kabur/geser horizontal
    motionDir = gyAbsSum > gxAbsSum ? 'horizontal_motion' : 'vertical_motion';
  }

  return {
    rawSharpness,
    cleanSharpness,
    tenengrad: Math.round((tenSum / count) * 10) / 10,
    anisotropy,
    motionDir
  };
}

/**
 * Statistik latar belakang di luar subjek (untuk membedakan bokeh/DOF, siluet, dan strobist).
 */
function computeBackgroundStats(rgba, width, height, subjectBox, noiseFloor = 0, exifCtx = null) {
  const zones = [
    { x: 0.02, y: 0.04, w: 0.18, h: 0.42 },
    { x: 0.80, y: 0.04, w: 0.18, h: 0.42 },
    { x: 0.25, y: 0.02, w: 0.50, h: 0.16 }
  ];
  const valid = subjectBox
    ? zones.filter((z) => boxIoU(z, subjectBox) < 0.15)
    : zones;
  const pool = valid.length ? valid : zones;

  let bSum = 0, sSum = 0, cSum = 0;
  for (const z of pool) {
    const st = computeRegionStats(rgba, width, height, z);
    const sh = computeSharpnessMetrics(rgba, width, height, z, noiseFloor, exifCtx);
    bSum += st.brightness;
    sSum += sh.cleanSharpness;
    cSum += st.clipRatio;
  }
  const n = pool.length;
  return {
    bgBrightness: Math.round((bSum / n) * 10) / 10,
    bgSharpness: Math.round(sSum / n),
    bgClipRatio: Math.round((cSum / n) * 1000) / 1000
  };
}

/**
 * Ranking wajah utama yang seimbang (P1): mengangkat bobot ketajaman & ekspresi/mata terbuka
 * agar subjek utama yang tajam tidak kalah oleh wajah depan yang besar tetapi lembut.
 */
function computeSmartFaceRankScore(box, sharpness, frontalConfidence, opts = {}) {
  const area = Math.max(0.0005, box.w * box.h);
  const cx = box.x + box.w * 0.5;
  const cy = box.y + box.h * 0.5;
  const distFromCenter = Math.hypot(cx - 0.5, cy - 0.44);
  const centerWeight = Math.max(0.45, 1.0 - distFromCenter * 0.85);
  const sizeWeight = Math.min(1, Math.pow(Math.min(0.22, area) / 0.22, 0.55));
  const sharpNorm = Math.min(4000, Math.max(40, sharpness)) / 4000;
  const sharpWeight = Math.sqrt(sharpNorm);
  const eyeOpenScore = Number.isFinite(opts.eyeOpenScore)
    ? Math.max(0, Math.min(1, opts.eyeOpenScore))
    : (opts.eyesClosed ? 0.1 : 0.72);
  const smileNorm = Number.isFinite(opts.smileScore)
    ? Math.max(0, Math.min(1, opts.smileScore))
    : 0.45;
  const expressionWeight = eyeOpenScore * 0.70 + smileNorm * 0.30;
  return Math.round((
    sizeWeight * 0.30 +
    sharpWeight * 0.30 +
    centerWeight * 0.18 +
    frontalConfidence * 0.10 +
    expressionWeight * 0.12
  ) * 10000) / 100;
}

/**
 * Evaluasi keterbukaan mata berbasis fusi EAR + MediaPipe eyeBlinkLeft/Right blendshapes
 * serta kalibrasi baseline EAR persentil ke-75 per burst (bila tersedia).
 */
function evaluateEyeClosure({ earLeft, earRight, blinkLeft, blinkRight, prayerOrSmile, isSmallFace, earBaselineP75 }) {
  const earMin = Math.min(earLeft, earRight);
  const earMax = Math.max(earLeft, earRight);
  const earAvg = (earLeft + earRight) * 0.5;
  const baseEarThreshold = prayerOrSmile ? EAR_CLOSED_ADAPTIVE : EAR_CLOSED_DEFAULT;
  const hasBurstBaseline = Number.isFinite(earBaselineP75) && earBaselineP75 > 0.04;
  const earThreshold = hasBurstBaseline
    ? Math.max(0.11, Math.min(baseEarThreshold, earBaselineP75 * 0.72))
    : baseEarThreshold;

  const hasBlink = Number.isFinite(blinkLeft) || Number.isFinite(blinkRight);
  const bL = Number.isFinite(blinkLeft) ? blinkLeft : (Number.isFinite(blinkRight) ? blinkRight : null);
  const bR = Number.isFinite(blinkRight) ? blinkRight : (Number.isFinite(blinkLeft) ? blinkLeft : null);
  const blinkAvg = hasBlink ? (bL + bR) * 0.5 : null;
  const blinkMax = hasBlink ? Math.max(bL, bR) : null;
  const blinkThreshold = prayerOrSmile ? BLINK_SCORE_CLOSED_ADAPTIVE : BLINK_SCORE_CLOSED;

  let eyesClosed = false;
  if (!isSmallFace) {
    if (hasBlink) {
      const bothBlinking = blinkAvg >= blinkThreshold;
      const strongSingleBlinkWithLowEar = blinkMax >= Math.min(0.92, blinkThreshold + 0.14) && earMin < earThreshold;
      const earDropConfirmedByBlink = earAvg < earThreshold * 0.92 && blinkAvg >= BLINK_SCORE_OPEN_OVERRIDE;
      const bothEyesNarrowedByEar = earMin < earThreshold && earMax < earThreshold * 1.18 && blinkAvg >= BLINK_SCORE_OPEN_OVERRIDE;
      eyesClosed = bothBlinking || strongSingleBlinkWithLowEar || earDropConfirmedByBlink || bothEyesNarrowedByEar;
    } else {
      eyesClosed = earAvg < earThreshold || (earMin < earThreshold && earMax < earThreshold * 1.15);
    }
  }

  const earNorm = Math.max(0, Math.min(1, earAvg / Math.max(0.22, hasBurstBaseline ? earBaselineP75 : 0.28)));
  const eyeOpenScore = isSmallFace
    ? 0.70
    : Math.round((hasBlink ? (earNorm * 0.45 + (1 - blinkAvg) * 0.55) : earNorm) * 1000) / 1000;

  return {
    eyesClosed,
    eyeOpenScore,
    earThreshold: Math.round(earThreshold * 1000) / 1000,
    blinkScore: blinkAvg !== null ? Math.round(blinkAvg * 1000) / 1000 : null,
    blinkLeft: bL !== null ? Math.round(bL * 1000) / 1000 : null,
    blinkRight: bR !== null ? Math.round(bR * 1000) / 1000 : null
  };
}

/**
 * Ambang batas blur adaptif: menggabungkan pelonggaran bokeh/siluet dan kalibrasi
 * relatif terhadap burstMaxSharpness (bila burstContext tersedia).
 */
function computeBurstAwareBlurThreshold(baseBlurThreshold, styleEval, burstContext) {
  let effective = styleEval.bokehProtected
    ? Math.round(baseBlurThreshold * 0.68)
    : (styleEval.styleFlags.includes('silhouette') ? Math.round(baseBlurThreshold * 0.72) : baseBlurThreshold);
  const burstMax = Number(burstContext?.burstMaxSharpness) || 0;
  const burstSize = Number(burstContext?.burstSize) || 0;
  if (burstSize >= 2 && burstMax > 0) {
    const relFloor = Math.round(burstMax * 0.62);
    effective = Math.max(Math.round(effective * 0.55), Math.min(effective, relFloor));
  }
  return effective;
}


/**
 * Buat salinan ImageData dengan angkat bayangan ringan (Gamma Lift) khusus deteksi wajah
 * pada foto malam / direct-flash kontras tinggi.
 */
function buildGammaLiftedCanvas(srcRgba, w, h, gammaInv = 0.72) {
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    lut[i] = Math.min(255, Math.round(255 * Math.pow(i / 255, gammaInv)));
  }
  const c = new OffscreenCanvas(w, h);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const imgData = ctx.createImageData(w, h);
  const dst = imgData.data;
  for (let i = 0; i < srcRgba.length; i += 4) {
    dst[i] = lut[srcRgba[i]];
    dst[i + 1] = lut[srcRgba[i + 1]];
    dst[i + 2] = lut[srcRgba[i + 2]];
    dst[i + 3] = srcRgba[i + 3];
  }
  ctx.putImageData(imgData, 0, 0);
  return { canvas: c, imageData: imgData };
}

function boxIoU(a, b) {
  const x0 = Math.max(a.x, b.x);
  const y0 = Math.max(a.y, b.y);
  const x1 = Math.min(a.x + a.w, b.x + b.w);
  const y1 = Math.min(a.y + a.h, b.y + b.h);
  if (x1 <= x0 || y1 <= y0) return 0;
  const inter = (x1 - x0) * (y1 - y0);
  const union = a.w * a.h + b.w * b.h - inter;
  return union > 0 ? inter / union : 0;
}

function computeEyeCenter(lm, box) {
  let ex = box.x + box.w * 0.5;
  let ey = box.y + box.h * 0.38;

  if (Array.isArray(lm)) {
    const p468 = lm[468];
    const p473 = lm[473];
    if (p468 && p473 && Number.isFinite(p468.x) && Number.isFinite(p468.y) && Number.isFinite(p473.x) && Number.isFinite(p473.y)) {
      ex = (p468.x + p473.x) * 0.5;
      ey = (p468.y + p473.y) * 0.5;
    } else {
      const cornerIdx = [33, 133, 362, 263];
      let sx = 0;
      let sy = 0;
      let cnt = 0;
      for (const idx of cornerIdx) {
        const pt = lm[idx];
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          sx += pt.x;
          sy += pt.y;
          cnt++;
        }
      }
      if (cnt > 0) {
        ex = sx / cnt;
        ey = sy / cnt;
      }
    }
  }

  return {
    eyeCenterX: Math.round(Math.max(0, Math.min(1, ex)) * 10000) / 10000,
    eyeCenterY: Math.round(Math.max(0, Math.min(1, ey)) * 10000) / 10000
  };
}

function extractMediaPipeFaces(landmarksList, blendshapesList, rgba, w, h, cropOffset = null, noiseFloor = 0, exifCtx = null, burstContext = null) {
  const list = [];
  if (!Array.isArray(landmarksList) || landmarksList.length === 0) return list;

  for (let f = 0; f < landmarksList.length; f++) {
    let lm = landmarksList[f];
    if (cropOffset) {
      lm = lm.map((pt) => ({
        x: cropOffset.x + pt.x * cropOffset.w,
        y: cropOffset.y + pt.y * cropOffset.h,
        z: pt.z
      }));
    }
    const box = computeFaceBox(lm);
    const ocularBox = getOcularBandBox(box);
    const skinBox = getSkinCoreBox(box);
    const eL = computeEAR(lm, LEFT_EYE_IDX);
    const eR = computeEAR(lm, RIGHT_EYE_IDX);
    const sharpMeta = computeSharpnessMetrics(rgba, w, h, ocularBox, noiseFloor, exifCtx);
    const sharpness = sharpMeta.cleanSharpness > 0 ? sharpMeta.cleanSharpness : sharpMeta.rawSharpness;
    const skinStats = computeRegionPercentileStats(rgba, w, h, skinBox);
    const yaw = computeYawMetrics(lm);

    const bs = blendshapesList?.[f]?.categories || [];
    const smileL = bs.find((c) => c.categoryName === 'mouthSmileLeft')?.score || 0;
    const smileR = bs.find((c) => c.categoryName === 'mouthSmileRight')?.score || 0;
    const smile = Math.round(((smileL + smileR) / 2) * 1000) / 1000;
    const blinkLObj = bs.find((c) => c.categoryName === 'eyeBlinkLeft');
    const blinkRObj = bs.find((c) => c.categoryName === 'eyeBlinkRight');
    const blinkLeftRaw = blinkLObj ? blinkLObj.score : null;
    const blinkRightRaw = blinkRObj ? blinkRObj.score : null;

    const eyeCenter = computeEyeCenter(lm, box);
    const facePxHeight = Math.round(box.h * h);
    const isSmallFace = facePxHeight < 65;

    const prayerOrSmile = isHeadDownOrPrayerPose(lm) || smile >= 0.45;
    const eyeEval = evaluateEyeClosure({
      earLeft: eL,
      earRight: eR,
      blinkLeft: blinkLeftRaw,
      blinkRight: blinkRightRaw,
      prayerOrSmile,
      isSmallFace,
      earBaselineP75: burstContext?.earBaselineP75
    });
    const faceEyesClosed = eyeEval.eyesClosed;
    const eyeUncertain = isSmallFace;
    const rankScore = computeSmartFaceRankScore(box, sharpness, yaw.frontalConfidence, {
      eyeOpenScore: eyeEval.eyeOpenScore,
      eyesClosed: faceEyesClosed,
      smileScore: smile
    });

    list.push({
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      eyeCenterX: eyeCenter.eyeCenterX,
      eyeCenterY: eyeCenter.eyeCenterY,
      facePxHeight,
      isSmallFace,
      eyeUncertain,
      sharpness,
      rawSharpness: sharpMeta.rawSharpness,
      anisotropy: sharpMeta.anisotropy,
      motionDir: sharpMeta.motionDir,
      frontalConfidence: yaw.frontalConfidence,
      eyesClosed: faceEyesClosed,
      eyeOpenScore: eyeEval.eyeOpenScore,
      eyeBlinkLeft: eyeEval.blinkLeft,
      eyeBlinkRight: eyeEval.blinkRight,
      eyeBlinkScore: eyeEval.blinkScore,
      earLeft: Math.round(eL * 1000) / 1000,
      earRight: Math.round(eR * 1000) / 1000,
      brightness: skinStats.brightness,
      clipRatio: skinStats.clipRatio,
      skinP50: skinStats.p50,
      skinP75: skinStats.p75,
      skinP90: skinStats.p90,
      skinDynamicRange: skinStats.dynamicRange,
      channelDominance: skinStats.channelDominance,
      isCandid: yaw.isCandid,
      smileScore: smile,
      rankScore
    });
  }
  return list;
}

function runLandmarkerOnSurface(landmarker, surfaceCanvas, surfaceImgData) {
  try {
    return landmarker.detect(surfaceCanvas);
  } catch (_) {
    try {
      return landmarker.detect(surfaceImgData);
    } catch (_) {
      return null;
    }
  }
}

/**
 * Layer 3 Offline Fallback: Multi-Scale Integral Image Skin-Tone & Ocular/Feature Detector.
 * Menggantikan flood-fill 96x96 agar tahan terhadap:
 * - Wajah kecil di foto grup lebar (4%..45% frame)
 * - Direct Flash highlight & low-light malam
 * - Wajah yang bersentuhan dengan tangan/leher/hijab/kebaya/batik
 */
function detectFacesMultiScaleIntegral(rgba, w, h) {
  const maxDim = 192;
  const scale = Math.min(1, maxDim / Math.max(w, h));
  const gw = Math.max(48, Math.round(w * scale));
  const gh = Math.max(48, Math.round(h * scale));

  const lumaGrid = new Float32Array(gw * gh);
  const skinSat = new Int32Array((gw + 1) * (gh + 1));
  const lumaSat = new Float64Array((gw + 1) * (gh + 1));
  const gradSat = new Float64Array((gw + 1) * (gh + 1));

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

      const isClassicSkin = cb >= 73 && cb <= 132 && cr >= 130 && cr <= 180 && yVal >= 24 && yVal <= 250;
      const isFlashSkin =
        yVal >= 120 &&
        r > 125 &&
        g > 85 &&
        b > 55 &&
        r >= g &&
        g >= b * 0.92 &&
        (r - b) >= 12 &&
        (r - b) <= 105 &&
        cb >= 70 &&
        cb <= 134 &&
        cr >= 126 &&
        cr <= 182;

      const isSkin = (isClassicSkin || isFlashSkin) ? 1 : 0;
      lumaGrid[gy * gw + gx] = yVal;

      let grad = 0;
      if (gx > 0 && gy > 0) {
        const leftL = lumaGrid[gy * gw + (gx - 1)];
        const topL = lumaGrid[(gy - 1) * gw + gx];
        grad = Math.abs(yVal - leftL) + Math.abs(yVal - topL);
      }

      const satIdx = (gy + 1) * (gw + 1) + (gx + 1);
      const topSat = gy * (gw + 1) + (gx + 1);
      const leftSat = (gy + 1) * (gw + 1) + gx;
      const diagSat = gy * (gw + 1) + gx;

      skinSat[satIdx] = isSkin + skinSat[topSat] + skinSat[leftSat] - skinSat[diagSat];
      lumaSat[satIdx] = yVal + lumaSat[topSat] + lumaSat[leftSat] - lumaSat[diagSat];
      gradSat[satIdx] = grad + gradSat[topSat] + gradSat[leftSat] - gradSat[diagSat];
    }
  }

  const querySat = (sat, x0, y0, x1, y1) => {
    const cx0 = Math.max(0, Math.min(gw, x0));
    const cy0 = Math.max(0, Math.min(gh, y0));
    const cx1 = Math.max(cx0, Math.min(gw, x1));
    const cy1 = Math.max(cy0, Math.min(gh, y1));
    const stride = gw + 1;
    return (
      sat[cy1 * stride + cx1] -
      sat[cy0 * stride + cx1] -
      sat[cy1 * stride + cx0] +
      sat[cy0 * stride + cx0]
    );
  };

  const rawCandidates = [];
  const scalesH = [0.055, 0.08, 0.115, 0.16, 0.22, 0.30, 0.40, 0.50];
  const aspectRatios = [0.76, 0.90];

  for (const normH of scalesH) {
    const winH = Math.max(7, Math.round(normH * gh));
    if (winH >= gh - 2) continue;

    for (const ar of aspectRatios) {
      const winW = Math.max(6, Math.round(winH * (w >= h ? ar * (h / w) : ar)));
      const pixW = Math.max(6, Math.round((normH * gh * ar) * (gw / gh) * (h / w)));
      const boxW = Math.max(6, Math.min(gw - 2, pixW));
      const stepX = Math.max(2, Math.floor(boxW * 0.25));
      const stepY = Math.max(2, Math.floor(winH * 0.25));

      for (let y = 1; y + winH < gh * 0.90; y += stepY) {
        const cyNorm = (y + winH * 0.5) / gh;
        if (cyNorm > 0.84) continue;

        for (let x = 1; x + boxW < gw - 1; x += stepX) {
          // Area inti wajah (hindari tepi rambut/hijab)
          const coreX0 = x + Math.floor(boxW * 0.18);
          const coreX1 = x + Math.ceil(boxW * 0.82);
          const coreY0 = y + Math.floor(winH * 0.14);
          const coreY1 = y + Math.ceil(winH * 0.88);
          const coreArea = Math.max(1, (coreX1 - coreX0) * (coreY1 - coreY0));
          const coreSkin = querySat(skinSat, coreX0, coreY0, coreX1, coreY1) / coreArea;
          if (coreSkin < 0.38) continue;

          // Cek bagian tengah hidung/pipi harus lebih dominan kulit daripada tepi luar (pemisah dari leher/background)
          const midX0 = x + Math.floor(boxW * 0.25);
          const midX1 = x + Math.ceil(boxW * 0.75);
          const midY0 = y + Math.floor(winH * 0.30);
          const midY1 = y + Math.ceil(winH * 0.72);
          const midArea = Math.max(1, (midX1 - midX0) * (midY1 - midY0));
          const midSkin = querySat(skinSat, midX0, midY0, midX1, midY1) / midArea;
          if (midSkin < 0.45) continue;

          // Zona dahi, mata, pipi
          const fhY0 = y + Math.floor(winH * 0.08);
          const fhY1 = y + Math.max(fhY0 + 1, Math.floor(winH * 0.24));
          const eyeY0 = y + Math.floor(winH * 0.24);
          const eyeY1 = y + Math.max(eyeY0 + 1, Math.floor(winH * 0.48));
          const chkY0 = y + Math.floor(winH * 0.52);
          const chkY1 = y + Math.max(chkY0 + 1, Math.floor(winH * 0.74));

          const bandX0 = x + Math.floor(boxW * 0.15);
          const bandX1 = x + Math.ceil(boxW * 0.85);
          const fhArea = Math.max(1, (bandX1 - bandX0) * (fhY1 - fhY0));
          const eyeArea = Math.max(1, (bandX1 - bandX0) * (eyeY1 - eyeY0));
          const chkArea = Math.max(1, (bandX1 - bandX0) * (chkY1 - chkY0));

          const fhLuma = querySat(lumaSat, bandX0, fhY0, bandX1, fhY1) / fhArea;
          const eyeLuma = querySat(lumaSat, bandX0, eyeY0, bandX1, eyeY1) / eyeArea;
          const chkLuma = querySat(lumaSat, bandX0, chkY0, bandX1, chkY1) / chkArea;

          const eyeGrad = querySat(gradSat, bandX0, eyeY0, bandX1, eyeY1) / eyeArea;
          const chkGrad = querySat(gradSat, bandX0, chkY0, bandX1, chkY1) / chkArea;

          const ocularDip = ((fhLuma + chkLuma) * 0.5) - eyeLuma;
          // Tolak tekstur kain/brokat yang terlalu kasar merata di pipi tanpa fitur mata
          if (chkGrad > eyeGrad * 1.48 && ocularDip < 2.0) continue;

          const hasFacialFeature =
            ocularDip >= 1.2 ||
            (eyeGrad >= 5.5 && eyeGrad >= chkGrad * 0.88);
          if (!hasFacialFeature) continue;

          // Penalti jika seluruh kotak menyambung dengan area kulit sangat luas di bawahnya (tangan/dada)
          const belowY0 = y + winH;
          const belowY1 = Math.min(gh, belowY0 + Math.max(2, Math.floor(winH * 0.35)));
          let nonSkinBelowBonus = 1.0;
          if (belowY1 > belowY0) {
            const belowArea = Math.max(1, (bandX1 - bandX0) * (belowY1 - belowY0));
            const belowSkin = querySat(skinSat, bandX0, belowY0, bandX1, belowY1) / belowArea;
            if (belowSkin > 0.78 && ocularDip < 2.5) {
              nonSkinBelowBonus = 0.65;
            }
          }

          const centerBonus = cyNorm >= 0.10 && cyNorm <= 0.68 ? 1.15 : 0.92;
          const score =
            (coreSkin * 40 + midSkin * 35 + Math.max(0, ocularDip) * 2.2 + Math.min(25, eyeGrad * 0.8)) *
            nonSkinBelowBonus *
            centerBonus;

          rawCandidates.push({
            x: x / gw,
            y: y / gh,
            w: boxW / gw,
            h: winH / gh,
            score
          });
        }
      }
    }
  }

  rawCandidates.sort((a, b) => b.score - a.score);
  const picked = [];
  for (const cand of rawCandidates) {
    if (picked.length >= 16) break;
    let overlaps = false;
    for (const kept of picked) {
      if (boxIoU(cand, kept) > 0.30) {
        overlaps = true;
        break;
      }
    }
    if (!overlaps) {
      const ocularBox = getOcularBandBox(cand);
      const ocularSharp = Math.round(computeRegionLaplacianVariance(rgba, w, h, ocularBox) * 1.8);
      const cheekSharp = Math.round(computeRegionLaplacianVariance(rgba, w, h, {
        x: cand.x + cand.w * 0.2,
        y: cand.y + cand.h * 0.55,
        w: cand.w * 0.6,
        h: cand.h * 0.22
      }) * 1.8);

      // Verifikasi resolusi penuh: pastikan area mata bukan kebaya/brokat datar atau noise acak
      if (ocularSharp > 0 || cheekSharp > 0) {
        picked.push({
          x: Math.round(cand.x * 10000) / 10000,
          y: Math.round(cand.y * 10000) / 10000,
          w: Math.round(cand.w * 10000) / 10000,
          h: Math.round(cand.h * 10000) / 10000,
          sharpness: ocularSharp,
          frontalConfidence: 0.72
        });
      }
    }
  }

  return picked;
}

/**
 * Still-Life & Ring Object Saliency (8x8 Grid):
 * Menggabungkan ketajaman lokal, prioritas zona tengah-atas, kontras terhadap sel tetangga
 * (menekan latar baju/batik yang bising merata), serta sorotan kilau cincin/perhiasan.
 */
function computeSaliency8x8(rgba, w, h) {
  const cols = 8;
  const rows = 8;
  const cellW = 1 / cols;
  const cellH = 1 / rows;
  const sharpGrid = new Float64Array(cols * rows);
  const brightGrid = new Float64Array(cols * rows);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = { x: c * cellW, y: r * cellH, w: cellW, h: cellH };
      sharpGrid[r * cols + c] = Math.round(computeRegionLaplacianVariance(rgba, w, h, cell) * 1.8);
      const st = computeRegionStats(rgba, w, h, cell);
      brightGrid[r * cols + c] = st.brightness;
    }
  }

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellW;
      const y = r * cellH;
      const cx = x + cellW * 0.5;
      const cy = y + cellH * 0.5;
      const rawSharp = sharpGrid[r * cols + c];
      const cellBright = brightGrid[r * cols + c];

      let nbSum = 0;
      let nbCount = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            nbSum += sharpGrid[nr * cols + nc];
            nbCount++;
          }
        }
      }
      const nbAvg = nbCount > 0 ? nbSum / nbCount : rawSharp;
      // Sel yang menonjol lokal dibanding tetangganya (cincin/buket/produk) mendapat bonus,
      // sedangkan pola tekstur repetitif merata di pinggir (kain kebaya/brokat/daun latar) ditekan kuat
      const localContrastRatio = rawSharp / Math.max(40, nbAvg);
      const isCenterZone = cx >= 0.25 && cx <= 0.75 && cy >= 0.22 && cy <= 0.65;
      const isEdgeZone = cx < 0.20 || cx > 0.80 || cy < 0.16 || cy > 0.72;
      const isolationBoost = Math.max(0.55, Math.min(2.2, Math.pow(Math.max(0.1, localContrastRatio), 1.25)));
      const repetitiveEdgePenalty = (isEdgeZone && localContrastRatio < 1.25) ? 0.42 : 1.0;

      let weight = 1.0;
      if (isCenterZone) {
        weight = 2.8;
      } else if (cy > 0.74) {
        weight = 0.35;
      } else if (cx < 0.16 || cx > 0.84) {
        weight = 0.55;
      }

      const sparkleBonus = (cellBright >= 135 && cellBright <= 235 && isCenterZone) ? 1.18 : 1.0;
      const weightedScore = Math.round(rawSharp * weight * isolationBoost * repetitiveEdgePenalty * sparkleBonus * 10) / 10;

      cells.push({
        x: Math.round(x * 10000) / 10000,
        y: Math.round(y * 10000) / 10000,
        w: Math.round(cellW * 10000) / 10000,
        h: Math.round(cellH * 10000) / 10000,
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

function evaluateExposureAndStyle({
  exposure,
  faceBrightness,
  faceClipRatio,
  skinStats = null,
  bgStats = null,
  subjectBgSharpRatio = 1.0,
  anisotropy = 0,
  motionDir = 'isotropic',
  facesDetected = 0,
  isCandid = false,
  exifMeta = {},
  exifCtx = null
}) {
  const frameB = exposure.meanBrightness;
  const ex = exifCtx || parseExifContext(exifMeta);
  const bgB = bgStats ? bgStats.bgBrightness : frameB;
  const sP50 = skinStats ? skinStats.p50 : faceBrightness;
  const sP75 = skinStats ? skinStats.p75 : faceBrightness;
  const sP90 = skinStats ? skinStats.p90 : faceBrightness;
  const sDR = skinStats ? skinStats.dynamicRange : 40;
  const sChanDom = skinStats ? skinStats.channelDominance : 0;

  let finalIssue = exposure.exposureIssue;
  let lightingTag = 'Natural Light';
  let exposureProtected = false;
  const styleFlags = [];

  const subjectToBgRatio = bgB > 4 ? sP75 / bgB : (sP75 >= 70 ? 4.0 : 1.0);
  const isStrobistLowKey =
    (frameB < 58 && sP75 >= 74 && sP90 <= 245 && subjectToBgRatio >= 1.85) ||
    (ex.flashFired && bgB < 68 && sP75 >= 68);
  const isSilhouette =
    facesDetected > 0 && sP75 < 62 && bgB >= 132 && (bgB - sP75 >= 78);
  const isChiaroscuro =
    facesDetected > 0 && sP90 >= 95 && sP50 < 66 && sDR >= 52;
  const isRimBacklight =
    facesDetected > 0 && bgB >= 145 && sP75 >= 58 && sP75 <= 185 && (bgB - sP50 >= 42);
  const isHighKey =
    frameB > 208 && sP50 <= 228 && faceClipRatio < 0.22;
  const isDirectFlash =
    ex.flashFired || (frameB < 95 && sP75 > frameB + 26 && sP90 <= 250);
  const isMoodyMatte =
    exposure.darkClipRatio < 0.08 && frameB >= 34 && frameB <= 95 && sP75 >= 55 && sDR <= 68;
  const isNeonStage =
    sChanDom >= 0.42 && sP90 >= 58 && frameB < 105;

  if (isSilhouette) {
    finalIssue = null;
    exposureProtected = true;
    lightingTag = 'Silhouette';
    styleFlags.push('silhouette');
  } else if (isStrobistLowKey) {
    finalIssue = null;
    exposureProtected = true;
    lightingTag = 'Low-Key / Strobist';
    styleFlags.push('strobist_low_key');
  } else if (isHighKey) {
    finalIssue = null;
    exposureProtected = true;
    lightingTag = 'High-Key / Studio';
    styleFlags.push('high_key');
  } else if (isChiaroscuro) {
    finalIssue = null;
    exposureProtected = true;
    lightingTag = 'Chiaroscuro / Side Light';
    styleFlags.push('chiaroscuro');
  } else if (isNeonStage) {
    finalIssue = null;
    exposureProtected = true;
    lightingTag = 'Neon / Stage Light';
    styleFlags.push('neon_stage');
  } else if (isRimBacklight) {
    finalIssue = null;
    exposureProtected = true;
    lightingTag = 'Rim Light / Backlight';
    styleFlags.push('rim_backlight');
  } else if (isDirectFlash) {
    exposureProtected = true;
    lightingTag = 'Direct Flash';
    styleFlags.push('direct_flash');
    if (sP50 > 240 && faceClipRatio > 0.35) finalIssue = 'overexposed';
    else finalIssue = null;
  } else if (isMoodyMatte) {
    finalIssue = null;
    exposureProtected = true;
    lightingTag = 'Moody / Matte';
    styleFlags.push('moody_matte');
  }

  // Blur / Optics Style Flags
  const bokehProtected = (subjectBgSharpRatio >= 1.80) || (ex.isShallowDof && subjectBgSharpRatio >= 1.35);
  const intentionalMotion = anisotropy >= 0.30 && (ex.isSlowShutter || motionDir === 'horizontal_motion');
  if (bokehProtected) styleFlags.push('bokeh_shallow_dof');
  if (intentionalMotion) styleFlags.push('panning_motion');

  // Final strict exposure check hanya jika tidak dilindungi oleh style artistik
  if (facesDetected > 0 && !finalIssue && !exposureProtected) {
    if (sP75 < 34 && sP90 < 48) finalIssue = 'underexposed';
    else if (sP50 > 236 && faceClipRatio > 0.34) finalIssue = 'overexposed';
  }

  const sw = String(ex.software || '').toLowerCase();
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
    exposureProtected,
    lightingTag,
    sceneTag,
    styleFlags,
    bokehProtected,
    intentionalMotion,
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
  const { photoId, buffer, mimeType, exifMeta, isDuplicate, burstContext } = msg;
  const blob = new Blob([buffer], { type: mimeType || 'image/jpeg' });
  const bitmap = await decodeOrientedBitmap(blob);

  try {
    const requestedDim = Math.max(768, Number(msg.aiAnalysisDim) || ANALYSIS_MAX_DIM);
    const analysisMaxDim = Math.max(requestedDim, 1024);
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

    const exifCtx = parseExifContext(exifMeta);
    const exposure = analyzeExposure(rgba, w, h);
    const noiseFloor = estimateNoiseFloor(rgba, w, h);
    const dHash = computeDHash64(bitmap);

    const needsGammaLift =
      exposure.meanBrightness < 96 ||
      (exposure.meanBrightness < 130 && exposure.darkClipRatio > 0.24);
    const gammaSurface = needsGammaLift ? buildGammaLiftedCanvas(rgba, w, h, 0.70) : null;
    const detectRgba = gammaSurface ? gammaSurface.imageData.data : rgba;

    let detectedFaces = [];
    let detectionSource = 'none';

    // Layer 1: MediaPipe Face Landmarker WASM (dengan Gamma-Lift & 2-Pass Wide-Group Crop)
    const landmarker = await ensureFaceLandmarker();
    if (landmarker) {
      const primarySurface = gammaSurface || { canvas, imageData };
      const res1 = runLandmarkerOnSurface(landmarker, primarySurface.canvas, primarySurface.imageData);
      detectedFaces = extractMediaPipeFaces(
        res1?.faceLandmarks,
        res1?.faceBlendshapes,
        rgba,
        w,
        h,
        null,
        noiseFloor,
        exifCtx,
        burstContext
      );

      // Pass 2: Jika masih 0 wajah (atau foto landscape berpotensi grup jauh), pindai pita atas-tengah
      if (detectedFaces.length === 0 || (w > h * 1.15 && detectedFaces.length <= 2)) {
        const cropRect = { x: 0.02, y: 0.03, w: 0.96, h: 0.68 };
        const cw = Math.max(320, Math.round(w * 1.25));
        const ch = Math.max(240, Math.round(h * cropRect.h * 1.25));
        const cropCanvas = new OffscreenCanvas(cw, ch);
        const cropCtx = cropCanvas.getContext('2d', { willReadFrequently: true });
        cropCtx.drawImage(
          primarySurface.canvas,
          cropRect.x * w,
          cropRect.y * h,
          cropRect.w * w,
          cropRect.h * h,
          0,
          0,
          cw,
          ch
        );
        const cropImgData = cropCtx.getImageData(0, 0, cw, ch);
        const res2 = runLandmarkerOnSurface(landmarker, cropCanvas, cropImgData);
        const pass2Faces = extractMediaPipeFaces(
          res2?.faceLandmarks,
          res2?.faceBlendshapes,
          rgba,
          w,
          h,
          cropRect,
          noiseFloor,
          exifCtx
        );
        for (const pf of pass2Faces) {
          const dup = detectedFaces.some((ef) => boxIoU(ef, pf) > 0.35);
          if (!dup) detectedFaces.push(pf);
        }
      }

      if (detectedFaces.length > 0) {
        detectionSource = 'mediapipe';
      }
    }

    // Layer 2: Native Browser FaceDetector API (bila MediaPipe gagal / 0 wajah)
    if (detectedFaces.length === 0) {
      const nativeDet = getNativeFaceDetector();
      if (nativeDet) {
        try {
          const nativeRes = await nativeDet.detect(gammaSurface ? gammaSurface.canvas : canvas);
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
              const sharpMeta = computeSharpnessMetrics(rgba, w, h, ocularBox, noiseFloor, exifCtx);
              const sharpness = sharpMeta.cleanSharpness > 0 ? sharpMeta.cleanSharpness : sharpMeta.rawSharpness;
              const roiStats = computeRegionPercentileStats(rgba, w, h, getSkinCoreBox(box));
              const frontalConfidence = 0.85;
              const rankScore = computeSmartFaceRankScore(box, sharpness, frontalConfidence);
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

    // Layer 3: Multi-Scale Integral Image Skin-Tone & Ocular/Feature Finder murni JS offline
    if (detectedFaces.length === 0) {
      const ycbcrFaces = detectFacesMultiScaleIntegral(detectRgba, w, h);
      if (ycbcrFaces.length > 0) {
        detectionSource = 'ycbcr';
        for (const yf of ycbcrFaces) {
          const ocularBox = getOcularBandBox(yf);
          const sharpMeta = computeSharpnessMetrics(rgba, w, h, ocularBox, noiseFloor, exifCtx);
          const realSharpness = sharpMeta.cleanSharpness > 0 ? sharpMeta.cleanSharpness : sharpMeta.rawSharpness;
          const roiStats = computeRegionPercentileStats(rgba, w, h, getSkinCoreBox(yf));
          const rankScore = computeSmartFaceRankScore(yf, realSharpness, yf.frontalConfidence);
          detectedFaces.push({
            x: yf.x,
            y: yf.y,
            w: yf.w,
            h: yf.h,
            sharpness: realSharpness,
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
    let eyeBlinkLeft = null;
    let eyeBlinkRight = null;
    let eyeBlinkScore = null;
    let eyeOpenScore = null;
    let smileScore = null;
    let faceBox = null;
    let faceBoxes = [];
    let primaryFaceIdx = 0;
    let groupBoundingBox = null;
    let focusHotspots = [];
    let eyesClosed = false;
    let isCandid = false;
    let blurScore = 0;
    let faceBrightness = exposure.meanBrightness;
    let faceClipRatio = exposure.brightClipRatio;
    let isFallbackHotspot = false;

    if (facesDetected > 0) {
      detectedFaces.sort((a, b) => b.rankScore - a.rankScore);
      const primaryFaceBox = detectedFaces[0];

      // Urutkan spasial kiri-ke-kanan untuk navigasi Tab yang alami sambil menyimpan primaryFaceIdx
      faceBoxes = detectedFaces
        .map((fc) => ({
          x: fc.x,
          y: fc.y,
          w: fc.w,
          h: fc.h,
          eyeCenterX: fc.eyeCenterX,
          eyeCenterY: fc.eyeCenterY,
          facePxHeight: fc.facePxHeight,
          isSmallFace: Boolean(fc.isSmallFace),
          eyeUncertain: Boolean(fc.eyeUncertain),
          isPrimary: fc === primaryFaceBox,
          sharpness: fc.sharpness,
          frontalConfidence: fc.frontalConfidence,
          eyesClosed: fc.eyesClosed,
          eyeOpenScore: fc.eyeOpenScore ?? null,
          eyeBlinkLeft: fc.eyeBlinkLeft ?? null,
          eyeBlinkRight: fc.eyeBlinkRight ?? null,
          eyeBlinkScore: fc.eyeBlinkScore ?? null,
          earLeft: fc.earLeft,
          earRight: fc.earRight,
          rankScore: fc.rankScore
        }))
        .sort((a, b) => a.x - b.x || a.y - b.y);
      primaryFaceIdx = Math.max(0, faceBoxes.findIndex((fb) => fb.isPrimary));

      faceBox = {
        x: primaryFaceBox.x,
        y: primaryFaceBox.y,
        w: primaryFaceBox.w,
        h: primaryFaceBox.h,
        eyeCenterX: primaryFaceBox.eyeCenterX,
        eyeCenterY: primaryFaceBox.eyeCenterY,
        facePxHeight: primaryFaceBox.facePxHeight,
        isSmallFace: Boolean(primaryFaceBox.isSmallFace),
        eyeUncertain: Boolean(primaryFaceBox.eyeUncertain)
      };

      if (facesDetected >= 3) {
        const maxFaceH = Math.max(...detectedFaces.map((fc) => fc.h));
        const coreSubjects = detectedFaces.filter((fc) => fc.h >= maxFaceH * 0.45);
        const corePool = coreSubjects.length > 0 ? coreSubjects : detectedFaces;

        const coreSharpSum = corePool.reduce((acc, fc) => acc + fc.sharpness, 0);
        blurScore = Math.round(coreSharpSum / corePool.length);

        const certainPool = corePool.filter((fc) => !fc.eyeUncertain);
        if (certainPool.length > 0) {
          const openCount = certainPool.filter((fc) => !fc.eyesClosed).length;
          const openRatio = openCount / certainPool.length;
          eyesClosed = facesDetected >= 4 ? openRatio < 0.80 : openCount < certainPool.length;
        } else {
          eyesClosed = false;
        }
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
      eyeBlinkLeft = primaryFaceBox.eyeBlinkLeft ?? null;
      eyeBlinkRight = primaryFaceBox.eyeBlinkRight ?? null;
      eyeBlinkScore = primaryFaceBox.eyeBlinkScore ?? null;
      eyeOpenScore = primaryFaceBox.eyeOpenScore ?? null;
      isCandid = primaryFaceBox.isCandid;
      smileScore = primaryFaceBox.smileScore;
    } else {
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

    const subjectBoxForBg = groupBoundingBox || faceBox || null;
    const bgStats = computeBackgroundStats(rgba, w, h, subjectBoxForBg, noiseFloor, exifCtx);
    const primarySkinBox = (facesDetected > 0 && faceBox) ? getSkinCoreBox(faceBox) : (faceBox || { x: 0.25, y: 0.25, w: 0.5, h: 0.5 });
    const skinStats = computeRegionPercentileStats(rgba, w, h, primarySkinBox);
    const primarySharpMeta = faceBox
      ? computeSharpnessMetrics(rgba, w, h, facesDetected > 0 ? getOcularBandBox(faceBox) : faceBox, noiseFloor, exifCtx)
      : { rawSharpness: blurScore, cleanSharpness: blurScore, anisotropy: 0, motionDir: 'isotropic' };
    const subjectBgSharpRatio = bgStats.bgSharpness > 20
      ? Math.round((Math.max(1, blurScore) / bgStats.bgSharpness) * 100) / 100
      : (blurScore >= 600 ? 3.0 : 1.0);

    const styleEval = evaluateExposureAndStyle({
      exposure,
      faceBrightness,
      faceClipRatio,
      skinStats,
      bgStats,
      subjectBgSharpRatio,
      anisotropy: primarySharpMeta.anisotropy,
      motionDir: primarySharpMeta.motionDir,
      facesDetected,
      isCandid,
      exifMeta,
      exifCtx
    });

    const baseBlurThreshold = sceneType === 'group' ? 1170 : (sceneType === 'object' ? 1200 : 1500);
    // Longgarkan ambang batas secara terkendali untuk shallow DOF / bokeh, siluet, atau kalibrasi relatif burst
    const effectiveBlurThreshold = computeBurstAwareBlurThreshold(baseBlurThreshold, styleEval, burstContext);
    const rawIsBlurry = blurScore < effectiveBlurThreshold;
    const isBlurry = rawIsBlurry && !styleEval.intentionalMotion;

    let blurType = 'sharp';
    if (styleEval.intentionalMotion && rawIsBlurry) {
      blurType = 'intentional_motion';
    } else if (styleEval.bokehProtected && !isBlurry) {
      blurType = 'bokeh_protected';
    } else if (isBlurry) {
      blurType = primarySharpMeta.anisotropy >= 0.28 ? 'camera_shake' : 'missed_focus';
    }

    let aiCategory = 'passed';
    if (eyesClosed) {
      aiCategory = 'eyes_closed';
    } else if (isBlurry) {
      aiCategory = 'blurry';
    } else if (styleEval.exposureIssue) {
      aiCategory = 'exposure';
    }

    const aiReasonDetail = aiCategory === 'passed'
      ? (styleEval.styleFlags.length ? `Lolos (${styleEval.lightingTag}${styleEval.intentionalMotion ? ' · Motion' : ''})` : 'Lolos teknis')
      : (aiCategory === 'eyes_closed' ? 'Mata terpejam' : (aiCategory === 'blurry' ? (blurType === 'camera_shake' ? 'Blur / shake' : 'Fokus lembut') : `Exposure (${styleEval.exposureIssue})`));

    return {
      photoId,
      analysisVersion: ANALYSIS_VERSION,
      width: srcW,
      height: srcH,
      facesDetected,
      detectionSource,
      needsMainThreadVerify: !landmarker && facesDetected === 0,
      sceneType,
      isFallbackHotspot,
      faceBox,
      faceBoxes,
      primaryFaceIdx,
      groupBoundingBox,
      focusHotspots,
      earLeft,
      earRight,
      eyeBlinkLeft,
      eyeBlinkRight,
      eyeBlinkScore,
      eyeOpenScore,
      smileScore,
      blurScore,
      brightness: faceBrightness,
      frameBrightness: exposure.meanBrightness,
      faceClipRatio,
      eyesClosed,
      exposureIssue: styleEval.exposureIssue,
      exposureProtected: Boolean(styleEval.exposureProtected),
      lightingTag: styleEval.lightingTag,
      sceneTag: styleEval.sceneTag,
      styleFlags: styleEval.styleFlags,
      bokehProtected: Boolean(styleEval.bokehProtected),
      intentionalMotion: Boolean(styleEval.intentionalMotion),
      blurType,
      blurAnisotropy: primarySharpMeta.anisotropy,
      rawBlurScore: primarySharpMeta.rawSharpness,
      noiseFloor,
      subjectBgSharpRatio,
      skinP50: skinStats.p50,
      skinP75: skinStats.p75,
      skinP90: skinStats.p90,
      bgBrightness: bgStats.bgBrightness,
      aiReasonDetail,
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
