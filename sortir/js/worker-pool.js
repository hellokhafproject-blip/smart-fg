/**
 * worker-pool.js
 * Mengelola hingga 8 Web Worker paralel untuk menganalisis ribuan foto dengan aman,
 * menjalankan Main-Thread MediaPipe Fallback bila Module Worker WASM gagal,
 * menggabungkan hasil ke dalam Burst Stacks (Pose Mirip) via 64-bit dHash Hamming Distance,
 * menyelaraskan deteksi wajah antar-foto dalam 1 Burst Stack,
 * menghitung relativeSharpness per burst, mengisolasi file korup / 0 KB & duplikat biner,
 * serta meneruskan metadata EXIF, sceneType, groupBoundingBox, dan focusHotspots.
 */

import { extractPhotoPreviewAndMeta, getAdaptiveDeviceProfile } from './raw-extractor.js';

const DEFAULT_MAX_WORKERS = 8;
const MT_LEFT_EYE_IDX = [33, 160, 158, 133, 153, 144];
const MT_RIGHT_EYE_IDX = [362, 385, 387, 263, 373, 380];

let mtFaceLandmarker = null;
let mtLandmarkerPromise = null;
let mtLandmarkerFailed = false;

async function ensureMainThreadLandmarker() {
  if (mtFaceLandmarker) return mtFaceLandmarker;
  if (mtLandmarkerFailed) return null;
  if (mtLandmarkerPromise) return mtLandmarkerPromise;

  mtLandmarkerPromise = (async () => {
    try {
      const visionMod = await import(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs'
      );
      const { FilesetResolver, FaceLandmarker } = visionMod;
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
      );
      mtFaceLandmarker = await FaceLandmarker.createFromOptions(vision, {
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
      return mtFaceLandmarker;
    } catch (_) {
      mtLandmarkerFailed = true;
      return null;
    }
  })();

  return mtLandmarkerPromise;
}

function mtDist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function mtComputeEAR(landmarks, indices) {
  const p1 = landmarks[indices[0]];
  const p2 = landmarks[indices[1]];
  const p3 = landmarks[indices[2]];
  const p4 = landmarks[indices[3]];
  const p5 = landmarks[indices[4]];
  const p6 = landmarks[indices[5]];
  if (!p1 || !p2 || !p3 || !p4 || !p5 || !p6) return 0.3;
  const horiz = mtDist2D(p1, p4);
  if (horiz < 1e-5) return 0.3;
  return (mtDist2D(p2, p6) + mtDist2D(p3, p5)) / (2.0 * horiz);
}

function mtComputeFaceBox(landmarks) {
  let minX = 1, minY = 1, maxX = 0, maxY = 0;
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
  return { x: minX, y: minY, w: Math.max(0.01, maxX - minX), h: Math.max(0.01, maxY - minY) };
}

function mtComputeYawMetrics(landmarks) {
  const nose = landmarks[1];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  if (!nose || !leftCheek || !rightCheek) return { isCandid: false, frontalConfidence: 0.85 };
  const span = Math.abs(rightCheek.x - leftCheek.x);
  if (span < 0.02) return { isCandid: true, frontalConfidence: 0.45 };
  const yawAsym = Math.abs(Math.abs(nose.x - leftCheek.x) - Math.abs(rightCheek.x - nose.x)) / span;
  const frontalConfidence = Math.max(0.35, Math.min(1.0, 1.0 - yawAsym * 0.85));
  return { isCandid: yawAsym > 0.36, frontalConfidence: Math.round(frontalConfidence * 1000) / 1000 };
}

function mtIsHeadDownOrPrayerPose(landmarks) {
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

function mtGetOcularBandBox(box) {
  const x = Math.max(0, box.x + box.w * 0.1);
  const y = Math.max(0, box.y + box.h * 0.24);
  return {
    x,
    y,
    w: Math.min(1 - x, Math.max(0.01, box.w * 0.8)),
    h: Math.min(1 - y, Math.max(0.01, box.h * 0.28))
  };
}

function mtComputeRegionStats(rgba, width, height, roiNorm) {
  const x0 = Math.max(0, Math.floor(roiNorm.x * width));
  const y0 = Math.max(0, Math.floor(roiNorm.y * height));
  const x1 = Math.min(width - 1, Math.ceil((roiNorm.x + roiNorm.w) * width));
  const y1 = Math.min(height - 1, Math.ceil((roiNorm.y + roiNorm.h) * height));
  let sum = 0, clippedHigh = 0, count = 0;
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

function mtComputeRegionLaplacianVariance(rgba, width, height, roiNorm) {
  const x0 = Math.max(1, Math.floor(roiNorm.x * width));
  const y0 = Math.max(1, Math.floor(roiNorm.y * height));
  const x1 = Math.min(width - 2, Math.ceil((roiNorm.x + roiNorm.w) * width));
  const y1 = Math.min(height - 2, Math.ceil((roiNorm.y + roiNorm.h) * height));
  if (x1 <= x0 + 2 || y1 <= y0 + 2) return 0;

  const lumaAt = (px, py) => {
    const idx = (py * width + px) * 4;
    return 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
  };

  let sum = 0, sumSq = 0, count = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const c = lumaAt(x, y);
      const lap = lumaAt(x, y - 1) + lumaAt(x - 1, y) + lumaAt(x + 1, y) + lumaAt(x, y + 1) - 4 * c;
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }
  if (!count) return 0;
  const mean = sum / count;
  return Math.round(Math.max(0, sumSq / count - mean * mean) * 10) / 10;
}

function mtBoxIoU(a, b) {
  const x0 = Math.max(a.x, b.x);
  const y0 = Math.max(a.y, b.y);
  const x1 = Math.min(a.x + a.w, b.x + b.w);
  const y1 = Math.min(a.y + a.h, b.y + b.h);
  if (x1 <= x0 || y1 <= y0) return 0;
  const inter = (x1 - x0) * (y1 - y0);
  const union = a.w * a.h + b.w * b.h - inter;
  return union > 0 ? inter / union : 0;
}

function mtComputeUnionBox(boxes) {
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

function mtComputeEyeCenter(lm, box) {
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

function mtExtractFaces(landmarksList, blendshapesList, rgba, w, h, cropOffset = null) {
  const list = [];
  if (!Array.isArray(landmarksList) || !landmarksList.length) return list;
  for (let f = 0; f < landmarksList.length; f++) {
    let lm = landmarksList[f];
    if (cropOffset) {
      lm = lm.map((pt) => ({
        x: cropOffset.x + pt.x * cropOffset.w,
        y: cropOffset.y + pt.y * cropOffset.h,
        z: pt.z
      }));
    }
    const box = mtComputeFaceBox(lm);
    const ocularBox = mtGetOcularBandBox(box);
    const eL = mtComputeEAR(lm, MT_LEFT_EYE_IDX);
    const eR = mtComputeEAR(lm, MT_RIGHT_EYE_IDX);
    const sharpness = Math.round(mtComputeRegionLaplacianVariance(rgba, w, h, ocularBox) * 1.8);
    const roiStats = mtComputeRegionStats(rgba, w, h, box);
    const yaw = mtComputeYawMetrics(lm);

    const bs = blendshapesList?.[f]?.categories || [];
    const smileL = bs.find((c) => c.categoryName === 'mouthSmileLeft')?.score || 0;
    const smileR = bs.find((c) => c.categoryName === 'mouthSmileRight')?.score || 0;
    const smile = Math.round(((smileL + smileR) / 2) * 1000) / 1000;

    const eyeCenter = mtComputeEyeCenter(lm, box);
    const facePxHeight = Math.round(box.h * h);
    const isSmallFace = facePxHeight < 65;

    const prayerOrSmile = mtIsHeadDownOrPrayerPose(lm) || smile >= 0.45;
    const earThreshold = prayerOrSmile ? 0.135 : 0.18;
    const faceEyesClosed = isSmallFace ? false : Math.min(eL, eR) < earThreshold;
    const eyeUncertain = isSmallFace;
    const _area = Math.max(0.0005, box.w * box.h);
    const _cx = box.x + box.w * 0.5;
    const _cy = box.y + box.h * 0.5;
    const _centerW = Math.max(0.45, 1.0 - Math.hypot(_cx - 0.5, _cy - 0.44) * 0.85);
    const _sizeW = Math.pow(Math.min(0.25, _area), 0.55) * 10;
    const _sharpW = Math.min(3500, Math.max(40, sharpness)) / 3500;
    const rankScore = (_sizeW * 0.46 + _centerW * 0.24 + yaw.frontalConfidence * 0.14 + _sharpW * 0.16) * 100;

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
  return list;
}

async function refineItemWithMainThreadMediaPipe(item, entry, landmarker, analysisDim = 1280) {
  if (!item || !entry || !landmarker || typeof document === 'undefined') return item;
  const file = await entry.getFile();
  const extracted = await extractPhotoPreviewAndMeta(file);
  if (!extracted || extracted.isCorrupt || !extracted.previewBlob) return item;

  let bitmap = null;
  try {
    bitmap = await createImageBitmap(extracted.previewBlob, { imageOrientation: 'from-image' });
  } catch (_) {
    try {
      bitmap = await createImageBitmap(extracted.previewBlob);
    } catch (_) {
      return item;
    }
  }

  try {
    const targetDim = Math.max(1024, Number(analysisDim) || 1280);
    const scale = Math.min(1, targetDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(16, Math.round(bitmap.width * scale));
    const h = Math.max(16, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const rgba = imgData.data;

    let surfaceCanvas = canvas;
    if (Number(item.frameBrightness) < 96) {
      const gCanvas = document.createElement('canvas');
      gCanvas.width = w;
      gCanvas.height = h;
      const gCtx = gCanvas.getContext('2d', { willReadFrequently: true });
      const gData = gCtx.createImageData(w, h);
      const lut = new Uint8ClampedArray(256);
      for (let i = 0; i < 256; i++) lut[i] = Math.min(255, Math.round(255 * Math.pow(i / 255, 0.70)));
      for (let i = 0; i < rgba.length; i += 4) {
        gData.data[i] = lut[rgba[i]];
        gData.data[i + 1] = lut[rgba[i + 1]];
        gData.data[i + 2] = lut[rgba[i + 2]];
        gData.data[i + 3] = rgba[i + 3];
      }
      gCtx.putImageData(gData, 0, 0);
      surfaceCanvas = gCanvas;
    }

    let res1 = null;
    try { res1 = landmarker.detect(surfaceCanvas); } catch (_) { res1 = null; }
    let detectedFaces = mtExtractFaces(res1?.faceLandmarks, res1?.faceBlendshapes, rgba, w, h, null);

    if (detectedFaces.length === 0 || (w > h * 1.15 && detectedFaces.length <= 2)) {
      const cropRect = { x: 0.02, y: 0.03, w: 0.96, h: 0.68 };
      const cw = Math.max(320, Math.round(w * 1.25));
      const ch = Math.max(240, Math.round(h * cropRect.h * 1.25));
      const cropCanvas = document.createElement('canvas');
      cropCanvas.width = cw;
      cropCanvas.height = ch;
      const cropCtx = cropCanvas.getContext('2d', { willReadFrequently: true });
      cropCtx.drawImage(surfaceCanvas, cropRect.x * w, cropRect.y * h, cropRect.w * w, cropRect.h * h, 0, 0, cw, ch);
      let res2 = null;
      try { res2 = landmarker.detect(cropCanvas); } catch (_) { res2 = null; }
      const pass2Faces = mtExtractFaces(res2?.faceLandmarks, res2?.faceBlendshapes, rgba, w, h, cropRect);
      for (const pf of pass2Faces) {
        if (!detectedFaces.some((ef) => mtBoxIoU(ef, pf) > 0.35)) detectedFaces.push(pf);
      }
    }

    if (detectedFaces.length === 0) {
      item.needsMainThreadVerify = false;
      return item;
    }

    detectedFaces.sort((a, b) => b.rankScore - a.rankScore);
    const facesDetected = detectedFaces.length;
    const sceneType = facesDetected === 1 ? 'solo' : facesDetected === 2 ? 'couple' : 'group';
    const primary = detectedFaces[0];

    let blurScore = primary.sharpness;
    let eyesClosed = primary.eyesClosed;
    let groupBoundingBox = facesDetected === 2 ? mtComputeUnionBox(detectedFaces) : null;

    if (facesDetected >= 3) {
      const maxFaceH = Math.max(...detectedFaces.map((fc) => fc.h));
      const coreSubjects = detectedFaces.filter((fc) => fc.h >= maxFaceH * 0.45);
      const corePool = coreSubjects.length > 0 ? coreSubjects : detectedFaces;
      blurScore = Math.round(corePool.reduce((acc, fc) => acc + fc.sharpness, 0) / corePool.length);
      const certainPool = corePool.filter((fc) => !fc.eyeUncertain);
      if (certainPool.length > 0) {
        const openRatio = certainPool.filter((fc) => !fc.eyesClosed).length / certainPool.length;
        eyesClosed = facesDetected >= 4 ? openRatio < 0.80 : openRatio < 1;
      } else {
        eyesClosed = false;
      }
      groupBoundingBox = mtComputeUnionBox(corePool);
    }

    const baseBlurThreshold = sceneType === 'group' ? 1170 : 1500;
    const effectiveBlurThreshold = item.bokehProtected
      ? Math.round(baseBlurThreshold * 0.68)
      : ((Array.isArray(item.styleFlags) && item.styleFlags.includes('silhouette')) ? Math.round(baseBlurThreshold * 0.72) : baseBlurThreshold);
    const isBlurry = blurScore < effectiveBlurThreshold && !item.intentionalMotion;
    let aiCategory = 'passed';
    if (eyesClosed) aiCategory = 'eyes_closed';
    else if (isBlurry) aiCategory = 'blurry';
    else if (item.exposureIssue && !item.exposureProtected) aiCategory = 'exposure';

    item.facesDetected = facesDetected;
    item.detectionSource = 'mediapipe-main';
    item.needsMainThreadVerify = false;
    item.sceneType = sceneType;
    item.isFallbackHotspot = false;
    item.focusHotspots = [];
    item.faceBox = {
      x: primary.x, y: primary.y, w: primary.w, h: primary.h,
      eyeCenterX: primary.eyeCenterX, eyeCenterY: primary.eyeCenterY,
      facePxHeight: primary.facePxHeight, isSmallFace: Boolean(primary.isSmallFace),
      eyeUncertain: Boolean(primary.eyeUncertain)
    };
    item.faceBoxes = detectedFaces
      .map((fc) => ({
        x: fc.x, y: fc.y, w: fc.w, h: fc.h,
        eyeCenterX: fc.eyeCenterX,
        eyeCenterY: fc.eyeCenterY,
        facePxHeight: fc.facePxHeight,
        isSmallFace: Boolean(fc.isSmallFace),
        eyeUncertain: Boolean(fc.eyeUncertain),
        isPrimary: fc === primary,
        sharpness: fc.sharpness,
        frontalConfidence: fc.frontalConfidence,
        eyesClosed: fc.eyesClosed,
        earLeft: fc.earLeft,
        earRight: fc.earRight,
        rankScore: fc.rankScore
      }))
      .sort((a, b) => a.x - b.x || a.y - b.y);
    item.primaryFaceIdx = Math.max(0, item.faceBoxes.findIndex((fb) => fb.isPrimary));
    item.groupBoundingBox = groupBoundingBox;
    item.earLeft = primary.earLeft;
    item.earRight = primary.earRight;
    item.smileScore = primary.smileScore;
    item.blurScore = blurScore;
    item.brightness = primary.brightness;
    item.faceClipRatio = primary.clipRatio;
    item.eyesClosed = eyesClosed;
    item.aiCategory = aiCategory;
    if (!item.isEditedVersion) {
      item.sceneTag = facesDetected >= 3 ? 'Group / Event' : (primary.isCandid ? 'Candid' : 'Portrait / Couple');
    }
    return item;
  } finally {
    bitmap.close();
  }
}

/**
 * Menghitung jarak Hamming antara dua 64-bit dHash (string hex 16 karakter).
 */
export function hammingDistanceHex64(hexA, hexB) {
  if (!hexA || !hexB || hexA.length !== hexB.length) return 64;
  let dist = 0;
  for (let i = 0; i < hexA.length; i++) {
    const xor = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
    if (xor & 1) dist++;
    if (xor & 2) dist++;
    if (xor & 4) dist++;
    if (xor & 8) dist++;
  }
  return dist;
}

/**
 * Skor kualitas gabungan untuk memilih Rekomendasi Terbaik di dalam sebuah burst / pose mirip.
 */
function computeQualityScore(item) {
  if (item.isCorrupt || item.aiCategory === 'corrupt') return -2000;
  if (item.isDuplicate || item.aiCategory === 'duplicate') return -1500;

  let score = 0;

  if (item.aiCategory === 'eyes_closed') score -= 500;
  if (item.aiCategory === 'blurry') score -= 350;
  if (item.aiCategory === 'exposure') score -= 220;

  score += Math.min(300, (Number(item.blurScore) || 0) * 0.8);

  if (item.earLeft != null && item.earRight != null) {
    const minEar = Math.min(item.earLeft, item.earRight);
    score += Math.min(120, minEar * 320);
  }

  if (item.smileScore != null) {
    score += item.smileScore * 140;
  }

  const b = Number(item.brightness) || 128;
  const expPenalty = Math.abs(b - 130) * 0.4;
  score -= expPenalty;

  return score;
}

/**
 * Mengelompokkan foto berpose mirip (Burst Stack) berdasarkan kedekatan dHash 64-bit & timestamp,
 * menyelaraskan deteksi wajah antar-saudara dalam 1 burst jika mayoritas berwajah,
 * menghitung relativeSharpness terhadap foto tertajam dalam burst yang sama,
 * lalu menandai pemenang tiap grup sebagai Rekomendasi Terbaik (isBestShot).
 */
export function clusterBurstPhotos(results, options = {}) {
  const maxHamming = options.maxHamming ?? 10;
  const maxTimeGapMs = options.maxTimeGapMs ?? 8000;

  if (!Array.isArray(results) || results.length === 0) return [];

  const isolated = [];
  const cleanList = [];
  for (const r of results) {
    if (r.isCorrupt || r.aiCategory === 'corrupt') {
      r.clusterId = null;
      r.isBestShot = false;
      r.relativeSharpness = 0;
      r.aiCategory = 'corrupt';
      r._qualityScore = -2000;
      isolated.push(r);
    } else if (r.isDuplicate || r.aiCategory === 'duplicate') {
      r.clusterId = null;
      r.isBestShot = false;
      r.relativeSharpness = 1;
      r.aiCategory = 'duplicate';
      r._qualityScore = -1500;
      isolated.push(r);
    } else {
      cleanList.push(r);
    }
  }

  if (cleanList.length === 0) return isolated;

  const sorted = [...cleanList].sort((a, b) => {
    const tDiff = (a.timestamp || 0) - (b.timestamp || 0);
    if (tDiff !== 0) return tDiff;
    return String(a.relativePath || a.photoId).localeCompare(
      String(b.relativePath || b.photoId),
      undefined,
      { numeric: true }
    );
  });

  const clusters = [];
  let currentCluster = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prev = currentCluster[currentCluster.length - 1];
    const curr = sorted[i];
    const timeGap = Math.abs((curr.timestamp || 0) - (prev.timestamp || 0));
    const hDist = hammingDistanceHex64(prev.dHash, curr.dHash);

    if (timeGap <= maxTimeGapMs && hDist <= maxHamming) {
      currentCluster.push(curr);
    } else {
      clusters.push(currentCluster);
      currentCluster = [curr];
    }
  }
  clusters.push(currentCluster);

  let clusterSeq = 1;
  for (const group of clusters) {
    const cId = group.length > 1 ? `CLS-${String(clusterSeq++).padStart(4, '0')}` : null;

    // Cross-Burst Face Propagation: jika >= 50% saudara burst punya wajah,
    // wariskan ROI wajah ke saudara yang sempat jatuh ke Object agar konsisten.
    if (group.length >= 2) {
      const faceSiblings = group.filter((it) => Number(it.facesDetected || 0) > 0 && Array.isArray(it.faceBoxes) && it.faceBoxes.length > 0);
      if (faceSiblings.length > 0 && faceSiblings.length >= Math.ceil(group.length * 0.5)) {
        const ref = faceSiblings[0];
        for (const it of group) {
          if (Number(it.facesDetected || 0) === 0 && it.isFallbackHotspot) {
            it.facesDetected = ref.facesDetected;
            it.sceneType = ref.sceneType;
            it.isFallbackHotspot = false;
            it.focusHotspots = [];
            it.faceBox = ref.faceBox ? { ...ref.faceBox } : null;
            it.faceBoxes = ref.faceBoxes.map((fb) => ({ ...fb, eyesClosed: false }));
            it.groupBoundingBox = ref.groupBoundingBox ? { ...ref.groupBoundingBox } : null;
            if (!it.isEditedVersion) it.sceneTag = ref.sceneTag;
            it.detectionSource = `${it.detectionSource || 'none'}+burst`;
          }
        }
      }
    }

    // Per-Burst Personal Eye Baseline (EAR P75 + Blendshape Blink Guard): cegah mata sipit alami salah divonis merem
    if (group.length >= 2) {
      const earVals = [];
      for (const it of group) {
        if (it.earLeft != null && Number(it.facesDetected || 0) > 0 && Number(it.facesDetected || 0) <= 2) {
          const eL = Number(it.earLeft);
          const eR = Number(it.earRight ?? it.earLeft);
          const earAvg = (eL + eR) * 0.5;
          if (Number.isFinite(earAvg) && earAvg > 0.04) earVals.push(earAvg);
        }
      }
      if (earVals.length >= 2) {
        earVals.sort((a, b) => a - b);
        const earMedian = earVals[Math.floor(earVals.length * 0.5)];
        const earP75 = earVals[Math.min(earVals.length - 1, Math.floor((earVals.length - 1) * 0.75))];
        for (const it of group) {
          if (it.earLeft == null) continue;
          const eL = Number(it.earLeft);
          const eR = Number(it.earRight ?? it.earLeft);
          const earAvg = (eL + eR) * 0.5;
          const blinkScore = Number.isFinite(it.eyeBlinkScore) ? it.eyeBlinkScore : null;
          it.burstEarMedian = Math.round(earMedian * 1000) / 1000;
          it.burstEarP75 = Math.round(earP75 * 1000) / 1000;
          it.relativeEar = earP75 > 0 ? Math.round((earAvg / earP75) * 1000) / 1000 : 1;
          // Jika baseline mata subjek memang sipit alami (< 0.21 pada P75), frame >= 76% dari P75, dan blendshape blink tidak tinggi -> bukan kedip
          if (
            it.eyesClosed &&
            earP75 < 0.21 &&
            earAvg >= earP75 * 0.76 &&
            (blinkScore === null || blinkScore < 0.45)
          ) {
            it.eyesClosed = false;
            it.eyeNaturalNarrow = true;
            if (it.aiCategory === 'eyes_closed') {
              it.aiCategory = 'passed';
            }
          }
        }
      }
    }

    let bestItem = null;
    let bestScore = -Infinity;
    let maxSharpness = 1;

    for (const item of group) {
      const sharp = Number(item.blurScore) || 0;
      if (sharp > maxSharpness) maxSharpness = sharp;
      item.clusterId = cId;
      item.isBestShot = false;
      item._qualityScore = computeQualityScore(item);
      if (item._qualityScore > bestScore) {
        bestScore = item._qualityScore;
        bestItem = item;
      }
    }

    for (const item of group) {
      const sharp = Number(item.blurScore) || 0;
      item.relativeSharpness = group.length > 1
        ? Math.round((sharp / maxSharpness) * 1000) / 1000
        : 1;
    }

    if (group.length > 1 && bestItem) {
      const canRescueSoftBurstBest =
        bestItem.aiCategory === 'blurry' &&
        (Number(bestItem.blurScore) || 0) >= 450 &&
        (Number(bestItem.blurAnisotropy) || 0) < 0.45 &&
        !bestItem.eyesClosed &&
        !bestItem.exposureIssue;
      const hasHardDefect =
        bestItem.isCorrupt ||
        bestItem.isDuplicate ||
        bestItem.aiCategory === 'eyes_closed' ||
        (bestItem.aiCategory === 'blurry' && !canRescueSoftBurstBest) ||
        bestItem.aiCategory === 'exposure';

      if (!hasHardDefect) {
        if (canRescueSoftBurstBest) bestItem.burstBestRescued = true;
        bestItem.isBestShot = true;
        bestItem.aiCategory = 'best';
      }

      for (const item of group) {
        if (item === bestItem) continue;
        if (item.aiCategory === 'passed') {
          if (item.relativeSharpness < 0.68) {
            item.aiCategory = 'blurry';
          } else {
            item.aiCategory = 'burst';
          }
        }
      }
    } else if (group.length === 1 && bestItem) {
      if (
        !bestItem.isCorrupt &&
        !bestItem.isDuplicate &&
        bestItem.aiCategory === 'passed' &&
        (bestItem.smileScore || 0) >= 0.35 &&
        (bestItem.blurScore || 0) >= 110
      ) {
        bestItem.isBestShot = true;
        bestItem.aiCategory = 'best';
      }
    }
  }

  return [...sorted, ...isolated];
}

export async function detectBatteryThermalGuard() {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.getBattery !== 'function') {
      return { supported: false, lowPower: false, battery: null };
    }
    const bat = await navigator.getBattery();
    const lowPower = Boolean(bat && bat.charging === false && typeof bat.level === 'number' && bat.level <= 0.20);
    return { supported: true, lowPower, battery: bat };
  } catch (_) {
    return { supported: false, lowPower: false, battery: null };
  }
}

export class CullingWorkerPool {
  constructor(workerCount = null) {
    const prof = getAdaptiveDeviceProfile();
    const hw = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    const _devMem = (typeof navigator !== 'undefined' && Number(navigator.deviceMemory)) || 0;
    const _ramCap = (_devMem > 0 && _devMem <= 4) ? 2 : DEFAULT_MAX_WORKERS;
    this.workerCount = Math.max(1, Math.min(workerCount || prof.maxWorkers || hw, _ramCap, DEFAULT_MAX_WORKERS));
    this.activeWorkerLimit = this.workerCount;
    this.lowPowerMode = false;
    this.aiAnalysisDim = Math.max(1024, prof.aiAnalysisDim || 1280);
    this.workers = [];
    this.aborted = false;
  }

  _initWorkers(countOverride = null) {
    if (this.workers.length > 0) return;
    const count = Math.max(1, Math.min(countOverride || this.activeWorkerLimit || this.workerCount, DEFAULT_MAX_WORKERS));
    const workerUrl = new URL('./culling-worker.js', import.meta.url);
    for (let i = 0; i < count; i++) {
      const w = new Worker(workerUrl, { type: 'module' });
      this.workers.push(w);
    }
  }

  abort() {
    this.aborted = true;
    this.terminate();
  }

  terminate() {
    for (const w of this.workers) {
      try {
        w.terminate();
      } catch (_) {}
    }
    this.workers = [];
  }

  async processAll(entries, callbacks = {}) {
    this.aborted = false;
    const { onProgress, onBatchReady, onPowerModeChange } = callbacks;

    const batInfo = await detectBatteryThermalGuard();
    this.lowPowerMode = batInfo.lowPower;
    this.activeWorkerLimit = this.lowPowerMode ? Math.max(1, Math.min(2, this.workerCount)) : this.workerCount;
    if (typeof onPowerModeChange === 'function') {
      try { onPowerModeChange(this.lowPowerMode); } catch (_) {}
    }

    let batListenerCleanup = null;
    if (batInfo.supported && batInfo.battery && typeof batInfo.battery.addEventListener === 'function') {
      const bat = batInfo.battery;
      const syncBat = () => {
        const nextLow = Boolean(bat.charging === false && typeof bat.level === 'number' && bat.level <= 0.20);
        if (nextLow !== this.lowPowerMode) {
          this.lowPowerMode = nextLow;
          this.activeWorkerLimit = nextLow ? Math.max(1, Math.min(2, this.workerCount)) : this.workerCount;
          if (typeof onPowerModeChange === 'function') {
            try { onPowerModeChange(this.lowPowerMode); } catch (_) {}
          }
        }
      };
      bat.addEventListener('chargingchange', syncBat);
      bat.addEventListener('levelchange', syncBat);
      batListenerCleanup = () => {
        try {
          bat.removeEventListener('chargingchange', syncBat);
          bat.removeEventListener('levelchange', syncBat);
        } catch (_) {}
      };
    }

    this._initWorkers(this.activeWorkerLimit);
    const total = entries.length;
    if (total === 0) return [];

    const entryById = new Map();
    for (const e of entries) entryById.set(e.id, e);

    const results = new Array(total);
    let nextIndex = 0;
    let completed = 0;
    let pendingBatch = [];

    const buildBaseEntryMeta = (entry) => ({
      photoId: entry.id,
      name: entry.name,
      relativePath: entry.relativePath,
      ext: entry.ext,
      isRaw: entry.isRaw,
      isPaired: Boolean(entry.isPaired),
      pairLabel: entry.pairLabel || '',
      linkedRawPath: entry.linkedRawPath || '',
      isDuplicate: Boolean(entry.isDuplicate),
      duplicateOf: entry.duplicateOf || '',
      isCorrupt: Boolean(entry.isCorrupt),
      userStatus: 'auto',
      isBestShot: false,
      clusterId: null,
      sceneType: 'object',
      groupBoundingBox: null,
      focusHotspots: [],
      relativeSharpness: 1
    });

    const runOnWorker = (worker, workerIdx) => {
      return new Promise((resolve) => {
        const step = async () => {
          if (this.aborted || nextIndex >= total || workerIdx >= this.activeWorkerLimit) {
            resolve();
            return;
          }

          const idx = nextIndex++;
          const entry = entries[idx];

          try {
            if (entry.size === 0) {
              const corruptItem = {
                ...buildBaseEntryMeta(entry),
                timestamp: entry.lastModified || 0,
                orientation: 1,
                aiCategory: 'corrupt',
                isCorrupt: true,
                blurScore: 0,
                relativeSharpness: 0,
                brightness: 0,
                frameBrightness: 0,
                earLeft: null,
                earRight: null,
                smileScore: null,
                faceBox: null,
                lightingTag: '-',
                sceneTag: 'File Rusak',
                isEditedVersion: false,
                exifMeta: {},
                dHash: '',
                extractError: 'File kosong (0 KB) atau rusak.'
              };
              results[idx] = corruptItem;
              pendingBatch.push(corruptItem);
            } else if (entry.isDuplicate) {
              const dupItem = {
                ...buildBaseEntryMeta(entry),
                timestamp: entry.lastModified || 0,
                orientation: 1,
                aiCategory: 'duplicate',
                isDuplicate: true,
                blurScore: 0,
                brightness: 128,
                frameBrightness: 128,
                earLeft: null,
                earRight: null,
                smileScore: null,
                faceBox: null,
                lightingTag: '-',
                sceneTag: 'Duplikat Biner',
                isEditedVersion: false,
                exifMeta: {},
                dHash: ''
              };
              results[idx] = dupItem;
              pendingBatch.push(dupItem);
            } else {
              const file = await entry.getFile();
              const extracted = await extractPhotoPreviewAndMeta(file);

              if (extracted.isCorrupt) {
                const corruptItem = {
                  ...buildBaseEntryMeta(entry),
                  timestamp: extracted.timestamp || entry.lastModified || 0,
                  orientation: extracted.orientation || 1,
                  aiCategory: 'corrupt',
                  isCorrupt: true,
                  blurScore: 0,
                  relativeSharpness: 0,
                  brightness: 0,
                  frameBrightness: 0,
                  earLeft: null,
                  earRight: null,
                  smileScore: null,
                  faceBox: null,
                  lightingTag: '-',
                  sceneTag: 'File Rusak',
                  isEditedVersion: false,
                  exifMeta: extracted.exifMeta || {},
                  dHash: '',
                  extractError: extracted.error || 'Gagal membaca pratinjau file'
                };
                results[idx] = corruptItem;
                pendingBatch.push(corruptItem);
              } else if (!extracted.previewBlob) {
                const autoItem = {
                  ...buildBaseEntryMeta(entry),
                  timestamp: extracted.timestamp || entry.lastModified || 0,
                  orientation: extracted.orientation || 1,
                  aiCategory: 'auto',
                  isCorrupt: false,
                  blurScore: 80,
                  brightness: 128,
                  frameBrightness: 128,
                  earLeft: null,
                  earRight: null,
                  smileScore: null,
                  faceBox: null,
                  lightingTag: 'Natural Light',
                  sceneTag: 'Scene / Detail',
                  isEditedVersion: false,
                  exifMeta: extracted.exifMeta || {},
                  dHash: '',
                  extractError: extracted.error || ''
                };
                results[idx] = autoItem;
                pendingBatch.push(autoItem);
              } else {
                const buffer = await extracted.previewBlob.arrayBuffer();

                const workerRes = await new Promise((resMsg) => {
                  const handleMsg = (ev) => {
                    worker.removeEventListener('message', handleMsg);
                    worker.removeEventListener('error', handleErr);
                    resMsg(ev.data);
                  };
                  const handleErr = (err) => {
                    worker.removeEventListener('message', handleMsg);
                    worker.removeEventListener('error', handleErr);
                    resMsg({ ok: false, isCorrupt: false, error: err?.message || 'Worker error' });
                  };
                  worker.addEventListener('message', handleMsg);
                  worker.addEventListener('error', handleErr);

                  worker.postMessage(
                    {
                      type: 'ANALYZE',
                      photoId: entry.id,
                      buffer,
                      mimeType: extracted.previewBlob.type || 'image/jpeg',
                      orientation: extracted.orientation || 1,
                      aiAnalysisDim: this.aiAnalysisDim,
                      exifMeta: extracted.exifMeta || {},
                      isDuplicate: Boolean(entry.isDuplicate)
                    },
                    [buffer]
                  );
                });

                const merged = {
                  ...buildBaseEntryMeta(entry),
                  timestamp: extracted.timestamp || entry.lastModified || 0,
                  orientation: extracted.orientation || 1,
                  ...(workerRes?.ok && workerRes.result
                    ? workerRes.result
                    : {
                        aiCategory: workerRes?.isCorrupt ? 'corrupt' : 'auto',
                        isCorrupt: Boolean(workerRes?.isCorrupt),
                        blurScore: workerRes?.isCorrupt ? 0 : 80,
                        brightness: 128,
                        frameBrightness: 128,
                        earLeft: null,
                        earRight: null,
                        smileScore: null,
                        faceBox: null,
                        lightingTag: 'Natural Light',
                        sceneTag: workerRes?.isCorrupt ? 'File Rusak' : 'Scene / Detail',
                        isEditedVersion: false,
                        exifMeta: extracted.exifMeta || {},
                        dHash: '',
                        extractError: workerRes?.error || ''
                      })
                };

                results[idx] = merged;
                pendingBatch.push(merged);
              }
            }
          } catch (err) {
            const fallbackItem = {
              ...buildBaseEntryMeta(entry),
              timestamp: entry.lastModified || 0,
              orientation: 1,
              aiCategory: entry.size === 0 ? 'corrupt' : 'auto',
              isCorrupt: entry.size === 0,
              blurScore: entry.size === 0 ? 0 : 80,
              relativeSharpness: entry.size === 0 ? 0 : 1,
              brightness: 0,
              frameBrightness: 0,
              earLeft: null,
              earRight: null,
              smileScore: null,
              faceBox: null,
              lightingTag: '-',
              sceneTag: 'File Rusak',
              isEditedVersion: false,
              exifMeta: {},
              dHash: '',
              extractError: err?.message || 'Gagal membaca pratinjau'
            };
            results[idx] = fallbackItem;
            pendingBatch.push(fallbackItem);
          }

          completed++;
          if (pendingBatch.length >= 25 || completed === total) {
            const flush = pendingBatch;
            pendingBatch = [];
            if (onBatchReady) await onBatchReady(flush);
          }
          if (onProgress) onProgress(completed, total, entry.name);

          if (this.lowPowerMode && !this.aborted && nextIndex < total) {
            await new Promise((r) => setTimeout(r, 40));
          }

          step();
        };

        step();
      });
    };

    try {
      await Promise.all(this.workers.map((w, i) => runOnWorker(w, i)));
    } finally {
      if (batListenerCleanup) batListenerCleanup();
    }

    const validResults = results.filter(Boolean);

    // Main-Thread MediaPipe Fallback: jika worker gagal memuat WASM MediaPipe
    // dan foto masih 'none' atau hanya mengandalkan Layer 3 'ycbcr', verifikasi dengan akurasi penuh.
    if (!this.aborted) {
      const verifyQueue = validResults.filter(
        (r) => !r.isCorrupt && !r.isDuplicate && (r.needsMainThreadVerify || r.detectionSource === 'ycbcr')
      );
      if (verifyQueue.length > 0) {
        const landmarker = await ensureMainThreadLandmarker();
        if (landmarker) {
          let vDone = 0;
          const vTotal = verifyQueue.length;
          for (const item of verifyQueue) {
            if (this.aborted) break;
            const entry = entryById.get(item.photoId);
            if (entry) {
              try {
                await refineItemWithMainThreadMediaPipe(item, entry, landmarker, this.aiAnalysisDim);
              } catch (_) {}
            }
            vDone++;
            if (onProgress && (vDone % 4 === 0 || vDone === vTotal)) {
              onProgress(total, total, `Verifikasi AI Wajah ${vDone}/${vTotal}: ${item.name}`);
            }
            await new Promise((r) => setTimeout(r, 0));
          }
        }
      }
    }

    const clustered = clusterBurstPhotos(validResults);
    this.terminate();
    return clustered;
  }
}