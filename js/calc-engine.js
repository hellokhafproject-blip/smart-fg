/**
 * js/calc-engine.js
 * Mesin Perhitungan Finansial, Depresiasi Alat & Kalkulator 5-Tier Smart Log V2.
 * Diekstrak secara modular (v2.8.17) agar terpisah dari layer UI SPA.
 */
(function (global) {
  'use strict';

  function calcGearDepr(S) {
    const ref = new Date();
    let total = 0;
    const items = (S.gearOwned || []).map((g) => {
      const bd = g.buyDate ? new Date(g.buyDate) : null;
      const moUsed = bd
        ? Math.max(0, (ref.getFullYear() - bd.getFullYear()) * 12 + (ref.getMonth() - bd.getMonth()))
        : 0;
      const expired = g.lifeMo > 0 && moUsed >= g.lifeMo;
      const depr =
        g.active && g.price > 0 && g.lifeMo > 0 && !expired
          ? (g.price * (g.photoPct || 1) * (1 - (g.resPct || 0))) / g.lifeMo
          : 0;
      total += depr;
      return { ...g, moUsed, expired, depr };
    });
    return { total, items };
  }

  function getSetupMetrics(S) {
    const c = S.cfg;
    const lv = (c.levels && c.levels[c.level]) || { factor: 1, util: 0.4 };
    const targetBulan = c.umk * lv.factor * c.faktorFreelance;
    const util =
      c.utilisasiOverride !== '' && c.utilisasiOverride !== null
        ? Number(c.utilisasiOverride)
        : lv.util;
    const jamPenuh = c.hariKerja * c.jamHari;
    const jamBillable = jamPenuh * util;
    const tarifJam = jamBillable > 0 ? targetBulan / jamBillable : 0;
    const gearInfo = calcGearDepr(S);
    const overheadLain = (S.overhead || [])
      .filter((o) => o.active)
      .reduce((a, b) => a + (+b.amount || 0), 0);
    const totalOverhead = gearInfo.total + overheadLain;
    const overheadJam = jamBillable > 0 ? totalOverhead / jamBillable : 0;
    return {
      lv,
      targetBulan,
      util,
      jamPenuh,
      jamBillable,
      tarifJam,
      gearDepr: gearInfo.total,
      gearItems: gearInfo.items,
      totalOverhead,
      overheadJam,
      upahUmkJam: jamPenuh ? c.umk / jamPenuh : 0,
      tarifLayakJam: jamPenuh ? targetBulan / jamPenuh : 0
    };
  }

  function computeMandiri(S, inp, m) {
    const c = S.cfg || {};
    const kat = Array.isArray(S.katalogLayanan) ? S.katalogLayanan : [];
    const cliList = Array.isArray(c.clientTypes) ? c.clientTypes : [];
    const svc = inp.svc ? (kat.find((x) => x.name === inp.svc) || { adm:0, surv:0, trip:0, shoot:0, deliv:0, raw:0, fin:0, editMin:0, revPct:0, dc:0, diff:'Standar' }) : { adm:0, surv:0, trip:0, shoot:0, deliv:0, raw:0, fin:0, editMin:0, revPct:0, dc:0, diff:'Standar' };
    const cli = inp.client ? (cliList.find((x) => x.name === inp.client) || { revFactor:1, addKont:0, piutang:0 }) : { revFactor:1, addKont:0, piutang:0 };
    const diffFactor = c.kesulitan[inp.diffOverride || svc.diff || 'Standar'] || 1.15;
    const val = (k, def) => (inp.ov && inp.ov[k] !== '' && inp.ov[k] !== undefined ? +inp.ov[k] : def);
    const cullingHr = (val('raw', svc.raw) * c.detikCulling) / 3600;
    const editHr = (val('fin', svc.fin) * val('editMin', svc.editMin)) / 60;
    const revHr = editHr * val('revPct', svc.revPct) * cli.revFactor;
    const totalHours =
      val('adm', svc.adm) +
      val('surv', svc.surv) +
      val('trip', svc.trip) +
      val('shoot', svc.shoot) +
      val('deliv', svc.deliv) +
      cullingHr +
      editHr +
      revHr;

    const rentPkg = (S.gearRent || []).find((r) => r.id === inp.rentId);
    const rentCost = rentPkg ? rentPkg.rate * (+inp.rentDays || 1) : 0;
    const d = inp.dc || {};
    const itemizedNonPt =
      (+d.km || 0) * c.tarifTransportKm +
      (+d.tol || 0) +
      (+d.meal || 0) +
      (+d.assistHr || 0) * c.tarifAsistenJam +
      (+d.studio || 0) +
      (+d.prop || 0) +
      (d.printPt ? 0 : +d.print || 0) +
      (d.vendorPt ? 0 : +d.vendor || 0);
    const nonPt = rentCost + (d.useStd ? (+svc.dc || 0) : itemizedNonPt);
    const passThroughBilled = d.useStd
      ? 0
      : ((d.printPt ? +d.print || 0 : 0) + (d.vendorPt ? +d.vendor || 0 : 0)) *
        (1 + c.handlingPassThrough);

    let modPct = 0;
    let modRp = 0;
    let modInt = 0;
    (inp.mods || []).forEach((s) => {
      const md = (S.modifiers || []).find((x) => x.id === s.id);
      if (!md) return;
      const q = +s.qty || 1;
      if (md.type === '%') modPct += md.val;
      else {
        modRp += md.val * q;
        modInt += (md.internalCost || 0) * q;
      }
    });

    const dcHpp = nonPt + modInt;
    const upah = totalHours * m.tarifJam * diffFactor;
    const oh = totalHours * m.overheadJam;
    const hpp = (upah + oh + dcHpp) * (1 + c.kontingensi + cli.addKont);
    const cutPct = c.feePayment + c.pajak + cli.piutang;

    const cekPasar = (price) =>
      !svc.mLow || !svc.mMid || !svc.mHigh
        ? 'Isi pasar'
        : price < svc.mLow
          ? 'Di bawah pasar'
          : price <= svc.mMid
            ? 'Pasar bawah-tengah'
            : price <= svc.mHigh
              ? 'Pasar tengah-atas'
              : 'Di atas pasar';

    const tiers = Object.entries(c.tiers).map(([name, prof]) => {
      const denom = 1 - prof - cutPct;
      const baseRound = Math.ceil((denom > 0 ? hpp / denom : hpp) / c.roundJob) * c.roundJob;
      const finalPrice = Math.ceil((baseRound * (1 + modPct) + modRp) / c.roundJob) * c.roundJob;
      const totalBill = finalPrice + passThroughBilled;
      const profitRealRp = finalPrice * (1 - cutPct) - hpp;
      return {
        name,
        finalPrice,
        totalBill,
        profitRealRp,
        profitRealPct: finalPrice ? profitRealRp / finalPrice : 0,
        effPerHr: totalHours ? (finalPrice * (1 - cutPct) - dcHpp - oh) / totalHours : 0,
        market: cekPasar(finalPrice)
      };
    });

    const plan = +inp.planPrice || 0;
    const verdict = !plan
      ? '-'
      : plan < tiers[0].finalPrice
        ? 'BONCOS (Rugi)'
        : plan < tiers[1].finalPrice
          ? 'TIPIS'
          : plan < tiers[3].finalPrice
            ? 'SEHAT'
            : 'PREMIUM';
    const planProfit = plan * (1 - cutPct) - hpp;
    const baseSub = upah + oh + dcHpp;
    const kontingensiRp = hpp - baseSub;
    return {
      svc,
      cli,
      totalHours,
      upah,
      oh,
      dcHpp,
      kontingensiRp,
      cutPct,
      passThroughBilled,
      hpp,
      tiers,
      verdict,
      planProfit,
      planMargin: plan ? planProfit / plan : 0
    };
  }

  function computeFreelance(S, inp, m) {
    const c = S.cfg || {};
    const fl = Array.isArray(S.katalogFreelance) ? S.katalogFreelance : [];
    const role = inp.role ? (fl.find((x) => x.name === inp.role) || { attend:0, trip:0, wait:0, edit:0, km:0, gearOwn:'' }) : { attend:0, trip:0, wait:0, edit:0, km:0, gearOwn:'' };
    const ov = inp.ov || {};
    const attend = ov.attend !== '' && ov.attend !== undefined ? +ov.attend : (Number(role.attend) || 0);
    const trip = ov.trip !== '' && ov.trip !== undefined ? +ov.trip : (Number(role.trip) || 0);
    const wait = ov.wait !== '' && ov.wait !== undefined ? +ov.wait : (Number(role.wait) || 0);
    const edit = ov.edit !== '' && ov.edit !== undefined ? +ov.edit : (Number(role.edit) || 0);
    const km = ov.km !== '' && ov.km !== undefined ? +ov.km : (Number(role.km) || 0);
    const totalHours = attend + trip + wait + edit;
    const dc = km * c.tarifTransportKm + (inp.meal === 'Ya' ? 0 : c.makanFreelance) + (+inp.tol || 0);
    const gearOwn = String(inp.gearOwn || role.gearOwn || '');
    const ohShare = gearOwn.startsWith('Penuh') ? 1 : gearOwn.startsWith('Sebagian') ? 0.5 : 0;
    const oh = m.overheadJam * (edit + ohShare * (attend + trip + wait));
    const totalCost = dc + oh;
    const roundF = c.roundFreelance || 5000;
    const hasOffer = inp.offer !== '' && inp.offer !== null && inp.offer !== undefined;
    const offer = hasOffer ? +inp.offer || 0 : 0;
    const premMult = Math.min(5, Math.max(1, Number(c.freelancePremiumMult) || 1.25));
    const idealMult = Math.max(premMult + 0.25, 1.5);
    const tiers = [
      ['Batas Bawah (UMK)', m.upahUmkJam],
      ['Layak (Target Penuh)', m.tarifLayakJam],
      [`Wajar Pasaran (${premMult}x)`, m.tarifLayakJam * premMult],
      [`Ideal / Premium (${idealMult}x)`, m.tarifLayakJam * idealMult]
    ].map(([label, rate]) => {
      const minFee = Math.ceil(((totalHours * rate + totalCost) / (1 - c.pajak)) / roundF) * roundF;
      return {
        label,
        minFee,
        perHour: totalHours ? minFee / totalHours : 0,
        diff: hasOffer ? offer - minFee : null
      };
    });
    const decision = !hasOffer
      ? 'MENUNGGU INPUT'
      : offer < tiers[0].minFee
        ? inp.strategic === 'Ya'
          ? 'TERIMA TERBATAS'
          : 'TOLAK'
        : offer < tiers[1].minFee
          ? inp.strategic === 'Ya'
            ? 'TERIMA TERBATAS'
            : 'TAWAR'
          : offer < tiers[2].minFee
            ? 'AMBIL BILA KOSONG'
            : 'AMBIL';
    const net = hasOffer ? offer * (1 - c.pajak) - totalCost : 0;
    const jpm = +inp.jobsPerMonth || 0;
    const projMonth = net * jpm;
    return {
      hasOffer,
      role,
      totalHours,
      dc,
      totalCost,
      tiers,
      decision,
      net,
      netPerHr: totalHours ? net / totalHours : 0,
      projMonth,
      jpm,
      pctTarget: m.targetBulan ? projMonth / m.targetBulan : 0,
      overtimeRate: Math.ceil(m.tarifLayakJam / roundF) * roundF,
      editRate: Math.ceil((m.tarifLayakJam + m.overheadJam) / roundF) * roundF
    };
  }

  function computeVolume(S, inp, m) {
    const c = S.cfg || {};
    const kv = Array.isArray(S.katalogVolume) ? S.katalogVolume : [];
    const cliList = Array.isArray(c.clientTypes) ? c.clientTypes : [];
    const svc = inp.svc ? (kv.find((x) => x.name === inp.svc) || { speed:20, fixHr:0, delivHr:0, rawPer:0, editMinPer:0, revPct:0, dcFix:0, printCost:0, packCost:0 }) : { speed:20, fixHr:0, delivHr:0, rawPer:0, editMinPer:0, revPct:0, dcFix:0, printCost:0, packCost:0 };
    const cli = inp.client ? (cliList.find((x) => x.name === inp.client) || { revFactor:1, addKont:0, piutang:0 }) : { revFactor:1, addKont:0, piutang:0 };
    const hasN = +inp.n > 0;
    const n = hasN ? +inp.n : 50;
    const avail = +inp.availHours > 0 ? +inp.availHours : 4;
    const rateHr = m.tarifJam + m.overheadJam;
    const spd = svc.speed > 0 ? svc.speed : 20;
    const shootHr = n / spd;
    const neededPhotog = Math.max(1, Math.ceil(shootHr / avail));
    const fixedHr = svc.fixHr + svc.delivHr;
    const varHrPer =
      1 / spd +
      (svc.rawPer * c.detikCulling) / 3600 +
      (svc.editMinPer / 60) * (1 + svc.revPct * cli.revFactor);
    const totalHours = fixedHr + n * varHrPer;
    const rentPkg = (S.gearRent || []).find((r) => r.id === inp.rentId);
    const rentCost = rentPkg ? rentPkg.rate * (+inp.rentDays || 1) : 0;
    const fixedCost =
      fixedHr * rateHr +
      svc.dcFix +
      (+inp.extraAssist || 0) * c.tarifAsistenJam * Math.min(avail, shootHr) +
      rentCost;
    const varCostPer = varHrPer * rateHr + svc.printCost + svc.packCost;
    const kontPct = c.kontingensi + cli.addKont;
    const cutPct = c.feePayment + c.pajak + cli.piutang;
    const hppTotal = (fixedCost + n * varCostPer) * (1 + kontPct);
    const dcTotal = svc.dcFix + rentCost + n * (svc.printCost + svc.packCost);
    const ohTotal = totalHours * m.overheadJam;

    const tiers = Object.entries(c.tiers).map(([name, prof]) => {
      const d = 1 - prof - cutPct;
      const perOrg = d > 0 ? Math.ceil(hppTotal / n / d / c.roundVolume) * c.roundVolume : 0;
      const totalJob = perOrg * n;
      return {
        name,
        perOrg,
        totalJob,
        effHr: totalHours ? (totalJob * (1 - cutPct) - dcTotal - ohTotal) / totalHours : 0
      };
    });
    const planPer = +inp.planPerPerson || 0;
    const impasDenom = planPer * (1 - cutPct) - varCostPer * (1 + kontPct);
    const minImpas = impasDenom > 0 ? Math.ceil((fixedCost * (1 + kontPct)) / impasDenom) : null;
    const matrixN = [20, 30, 50, 75, 100, 150, 200, 300, 500].map((qty) => {
      const h = (fixedCost + qty * varCostPer) * (1 + kontPct);
      const row = { qty };
      Object.entries(c.tiers).forEach(([tn, tp]) => {
        const d = 1 - tp - cutPct;
        row[tn] = d > 0 ? Math.ceil(h / qty / d / c.roundVolume) * c.roundVolume : 0;
      });
      return row;
    });
    return { hasN, svc, shootHr, neededPhotog, totalHours, hppTotal, dcTotal, tiers, minImpas, matrixN };
  }

  function computeBundling(S, inp, m) {
    inp = inp || {};
    const c = S.cfg || {};
    const kat = Array.isArray(S.katalogLayanan) ? S.katalogLayanan : [];
    const cliList = Array.isArray(c.clientTypes) ? c.clientTypes : [];
    const cli = inp.client
      ? (cliList.find((x) => x.name === inp.client) || { name: inp.client, revFactor: 1, addKont: 0, piutang: 0 })
      : { name: '', revFactor: 1, addKont: 0, piutang: 0 };

    const rawNames = Array.isArray(inp.items) ? inp.items : [];
    const selected = rawNames
      .map((nm) => String(nm || '').trim())
      .filter(Boolean)
      .slice(0, 4)
      .map((nm) => kat.find((x) => x.name === nm))
      .filter(Boolean);

    const roundJob = Math.max(1000, Number(c.roundJob) || 50000);
    const kontPct = (Number(c.kontingensi) || 0) + (Number(cli.addKont) || 0);
    const cutPct = (Number(c.feePayment) || 0) + (Number(c.pajak) || 0) + (Number(cli.piutang) || 0);
    const ohSavePct = Math.min(60, Math.max(0, Number(inp.ohSavePct != null && inp.ohSavePct !== '' ? inp.ohSavePct : 20) || 0));
    const transportSaveRp = Math.max(0, Number(inp.transportSaveRp) || 0);
    const discountPct = Math.min(80, Math.max(0, Number(inp.discountPct != null && inp.discountPct !== '' ? inp.discountPct : 10) || 0));

    let totalNormalPrice = 0;
    let totalNormalHpp = 0;
    let totalNormalHours = 0;
    let totalNormalDc = 0;
    let sumAdm = 0, sumSurv = 0, sumTrip = 0, sumShoot = 0, sumDeliv = 0, sumRaw = 0, sumFin = 0;
    let weightedEditMinNum = 0;
    let weightedRevPctNum = 0;
    let maxDiffRank = 1;
    let maxDiffName = 'Standar';
    const diffRank = { 'Mudah': 0, 'Standar': 1, 'Sulit': 2 };
    let sumUpahBase = 0;
    let sumOhBase = 0;
    let savedSharedUpah = 0;
    let savedSharedOh = 0;
    let savedSharedHours = 0;

    const itemDetails = selected.map((svc) => {
      const ind = computeMandiri(S, { svc: svc.name, client: inp.client || '', mods: [], dc: { useStd: true } }, m);
      const normPrice = Number(svc.publicPrice) > 0 ? Number(svc.publicPrice) : (ind.tiers[2] ? ind.tiers[2].finalPrice : ind.tiers[0].finalPrice);
      const diffFactor = (c.kesulitan && c.kesulitan[svc.diff || 'Standar']) || 1.15;
      const adm = Number(svc.adm) || 0;
      const surv = Number(svc.surv) || 0;
      const trip = Number(svc.trip) || 0;
      const shoot = Number(svc.shoot) || 0;
      const deliv = Number(svc.deliv) || 0;
      const raw = Number(svc.raw) || 0;
      const fin = Number(svc.fin) || 0;
      const editMin = Number(svc.editMin) || 0;
      const revPct = Number(svc.revPct) || 0;

      totalNormalPrice += normPrice;
      totalNormalHpp += ind.hpp;
      totalNormalHours += ind.totalHours;
      totalNormalDc += ind.dcHpp;
      sumAdm += adm;
      sumSurv += surv;
      sumTrip += trip;
      sumShoot += shoot;
      sumDeliv += deliv;
      sumRaw += raw;
      sumFin += fin;
      weightedEditMinNum += fin * editMin;
      weightedRevPctNum += fin * revPct;

      const rk = diffRank[svc.diff || 'Standar'];
      if (rk != null && rk > maxDiffRank) {
        maxDiffRank = rk;
        maxDiffName = svc.diff;
      }

      const itemUpah = ind.totalHours * m.tarifJam * diffFactor;
      const itemOh = ind.totalHours * m.overheadJam;
      sumUpahBase += itemUpah;
      sumOhBase += itemOh;

      const sharedHr = (adm + surv + trip) * (ohSavePct / 100);
      savedSharedHours += sharedHr;
      savedSharedUpah += sharedHr * m.tarifJam * diffFactor;
      savedSharedOh += sharedHr * m.overheadJam;

      return {
        name: svc.name,
        category: svc.category || 'Lainnya',
        normalPrice: normPrice,
        hpp: ind.hpp,
        hours: ind.totalHours,
        dc: ind.dcHpp,
        diff: svc.diff || 'Standar'
      };
    });

    const isValid = selected.length >= 2;
    const savedTransportEffective = Math.min(totalNormalDc, transportSaveRp);
    const savedOverheadRp = savedSharedUpah + savedSharedOh;
    const bundleHours = Math.max(0, totalNormalHours - savedSharedHours);
    const bundleDc = Math.max(0, totalNormalDc - savedTransportEffective);
    const bundleUpah = Math.max(0, sumUpahBase - savedSharedUpah);
    const bundleOh = Math.max(0, sumOhBase - savedSharedOh);
    const bundleHpp = selected.length ? (bundleUpah + bundleOh + bundleDc) * (1 + kontPct) : 0;
    const totalSavings = Math.max(0, totalNormalHpp - bundleHpp);

    const tierEntries = Object.entries(c.tiers || { 'Batas Bawah': 0, 'Aman': 0.15, 'Standar': 0.25, 'Premium': 0.38, 'Prestige': 0.50 });
    const tiers = tierEntries.map(([name, prof]) => {
      const denom = 1 - prof - cutPct;
      const finalPrice = bundleHpp > 0 ? Math.ceil((denom > 0 ? bundleHpp / denom : bundleHpp) / roundJob) * roundJob : 0;
      const netRp = finalPrice * (1 - cutPct) - bundleHpp;
      const maxDisc = totalNormalPrice > 0 ? Math.max(0, Math.floor(((totalNormalPrice - finalPrice) / totalNormalPrice) * 1000) / 10) : 0;
      return {
        name,
        targetMargin: prof,
        finalPrice,
        netRp,
        profitRealPct: finalPrice > 0 ? netRp / finalPrice : 0,
        effPerHr: bundleHours > 0 ? (finalPrice * (1 - cutPct) - bundleDc - bundleOh) / bundleHours : 0,
        maxDiscountPct: maxDisc
      };
    });

    const amanTier = tiers.find((t) => /aman/i.test(t.name)) || tiers[1] || tiers[0] || { finalPrice: 0, targetMargin: 0.15, maxDiscountPct: 0 };
    const stdTier = tiers.find((t) => /standar/i.test(t.name)) || tiers[2] || amanTier;
    const maxSafeDiscountPct = totalNormalPrice > 0
      ? Math.max(0, Math.floor(((totalNormalPrice - amanTier.finalPrice) / totalNormalPrice) * 1000) / 10)
      : 0;

    const bundleOfferPrice = totalNormalPrice > 0
      ? Math.ceil((totalNormalPrice * (1 - discountPct / 100)) / roundJob) * roundJob
      : 0;
    const bundleNetProfit = bundleOfferPrice * (1 - cutPct) - bundleHpp;
    const bundleMarginPct = bundleOfferPrice > 0 ? bundleNetProfit / bundleOfferPrice : 0;
    const isSafe = isValid && bundleOfferPrice >= amanTier.finalPrice && bundleMarginPct >= (amanTier.targetMargin || 0);
    const verdict = !isValid
      ? 'PILIH MIN. 2 PAKET'
      : bundleNetProfit < 0
        ? 'BONCOS (Rugi)'
        : bundleOfferPrice < amanTier.finalPrice
          ? 'TIPIS (< Aman)'
          : bundleOfferPrice < stdTier.finalPrice
            ? 'AMAN (Tier 1)'
            : 'SEHAT';

    const autoTitle = selected.map((x) => x.name).join(' + ');
    const suggestedName = String(inp.title || '').trim() || (selected.length ? ('Bundling: ' + autoTitle) : '');
    const suggestedDeliverables = selected.map((x) => x.name + (x.deliverables ? ' (' + x.deliverables + ')' : '')).join(' + ');
    const avgEditMin = sumFin > 0 ? Math.round((weightedEditMinNum / sumFin) * 10) / 10 : 5;
    const avgRevPct = sumFin > 0 ? Math.round((weightedRevPctNum / sumFin) * 100) / 100 : 0.2;
    const scaleFactor = 1 - ohSavePct / 100;

    const combinedServiceObj = {
      category: 'Bundling',
      name: suggestedName,
      adm: Math.round(sumAdm * scaleFactor * 10) / 10,
      surv: Math.round(sumSurv * scaleFactor * 10) / 10,
      trip: Math.round(sumTrip * scaleFactor * 10) / 10,
      shoot: Math.round(sumShoot * 10) / 10,
      deliv: Math.round(sumDeliv * 10) / 10,
      raw: Math.round(sumRaw),
      fin: Math.round(sumFin),
      editMin: avgEditMin,
      revPct: avgRevPct,
      dc: Math.round(bundleDc),
      diff: maxDiffName,
      publicPrice: bundleOfferPrice || stdTier.finalPrice,
      mLow: amanTier.finalPrice,
      mMid: stdTier.finalPrice,
      mHigh: (tiers[3] || stdTier).finalPrice,
      deliverables: suggestedDeliverables,
      showPublic: true,
      featuredMode: 'auto'
    };

    return {
      isValid,
      items: itemDetails,
      count: selected.length,
      totalNormalPrice,
      totalNormalHpp,
      totalNormalHours,
      totalNormalDc,
      ohSavePct,
      transportSaveRp: savedTransportEffective,
      savedSharedHours,
      savedOverheadRp,
      totalSavings,
      bundleHours,
      bundleDc,
      bundleHpp,
      tiers,
      amanTier,
      stdTier,
      maxSafeDiscountPct,
      discountPct,
      bundleOfferPrice,
      bundleNetProfit,
      bundleMarginPct,
      isSafe,
      verdict,
      suggestedName,
      suggestedDeliverables,
      combinedServiceObj
    };
  }

  global.SmartLogCalc = {
    calcGearDepr,
    getSetupMetrics,
    computeMandiri,
    computeFreelance,
    computeVolume,
    computeBundling
  };
})(typeof window !== 'undefined' ? window : globalThis);
