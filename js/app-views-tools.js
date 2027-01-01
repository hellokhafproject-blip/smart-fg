/* Smart FG V2 — Operational Views, Assistant, Summary, Settings & Modals (v4.5.6) */
(function (global) {
  'use strict';

  function init(ctx) {
    const {
      $, ic, L, t, tStatus, tm, rp, hp, pct, esc, fmtNum, fmtInvDate, parseRp, localDateStr,
      normCat, emptyState, getBrand, renderBrandBadgeHtml, ACCENT_PALETTE, HERO_GRADS,
      MOODBOARDS, MOOD_ALIASES, BRAND_PRESET_ICONS, BRAND_REC_DOTS, STD_CATS,
      UMK_REGIONS, FEE_PRESETS, GL_DATA, glLabel, glText, APP_VERSION, AUTH_KEY,
      INV_WAVE_SRC, Validate, defaultInv, getDeviceProf, getSystemAlertsAndSOPs,
      getSetupMetrics, computeMandiri, computeJobOhShare, getSvcsForMode, computeSopState,
      getClientCtrl, applyThemeTokens, applyTabBranding, renderSide, renderTabbar,
      renderTop, renderHome, renderCalc, renderCatalog, renderCatat, renderLogView,
      renderSopAdminPanel, patchCalcResult, patchCatatPreview, hydrateTableLabels,
      openSearchModal, closeSearchModal, updateSaveBadge, updateConnBadge, safeStorageGet,
      sanitizeDiagText, copyDiagReport, pushStack, logDiag, save, load, setExportingGuard,
      canvasesToPdfDownload, canvasToPdfDownload, isGuest, isClient, isBioGlobal,
      isPrivacyActive, getDeviceId, Chart, SmartLogAI, SmartLogCanvas
    } = ctx;

/* Schedule, Tasks, Invoice, Summary, Smart Assistant, Notifications, Help */
function renderSchedule() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const selD = new Date(SCHED_DATE + 'T00:00:00'), yr = selD.getFullYear(), mo = selD.getMonth();
  const firstDay = new Date(yr, mo, 1).getDay(), daysInMonth = new Date(yr, mo + 1, 0).getDate(), todayStr = localDateStr();
  const evList = [];
  const visBookings = isClient() ? (ACTIVE_PID ? S.bookings.filter(b => b.id === ACTIVE_PID && (!b.accessKey || b.accessKey === ACTIVE_KEY)) : (ACTIVE_CLIENT_ID ? S.bookings.filter(b => String(b.client||'').toLowerCase().includes(ACTIVE_CLIENT_ID.toLowerCase()) || String(b.title||'').toLowerCase().includes(ACTIVE_CLIENT_ID.toLowerCase())) : S.bookings)) : S.bookings;
  const maskClientCal = isClient() && !ACTIVE_PID && !ACTIVE_CLIENT_ID;
  if (SCHED_FILTER.bookings) visBookings.forEach(b => evList.push({ id:b.id, kind:'booking', title:maskClientCal ? L('Terisi / Booked','Booked Slot') : b.title, date:b.date, time:b.time||'09:00', sub:maskClientCal ? L('Sesi Terjadwal','Scheduled Session') : b.client, loc:maskClientCal ? '' : (b.loc||'') }));
  if (!isGuest() && SCHED_FILTER.tasks) S.tasks.filter(tk=>!tk.done&&tk.due).forEach(tk => evList.push({ id:tk.id, kind:'task', title:L('Tugas: ','Task: ')+tk.title, date:tk.due, time:'17:00', sub:tk.jobTitle, loc:'' }));
  if (!isGuest() && SCHED_FILTER.drafts) S.jobs.filter(j=>j.status==='Draft'&&j.eventDate).forEach(j => evList.push({ id:j.id, kind:'draft', title:'Draft: '+j.title, date:j.eventDate, time:'10:00', sub:j.client, loc:'' }));
  evList.sort((a,b) => (String(a.date||'')+'T'+String(a.time||'00:00')).localeCompare(String(b.date||'')+'T'+String(b.time||'00:00')));
  const evDates = new Set(evList.map(e=>e.date)), mcCells = [];
  for (let i=0;i<firstDay;i++) mcCells.push('<span></span>');
  for (let d=1;d<=daysInMonth;d++) { const ds=`${yr}-${String(mo+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`; mcCells.push(`<button type="button" class="mc-day ${ds===SCHED_DATE?'on':''} ${ds===todayStr?'today':''} ${evDates.has(ds)?'has-ev':''}" data-a="pickSchedDate" data-v="${ds}">${d}</button>`); }
  const remEv = evList.find(e=>e.date===SCHED_DATE) || evList.find(e=>e.date>=todayStr) || evList[0];
  const dayNames = S.lang==='en' ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] : ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
  const moPrefix = `${yr}-${String(mo+1).padStart(2,'0')}`;
  const mainPrevVal = SCHED_VIEW==='monthly' ? 'prevMo' : (SCHED_VIEW==='daily' ? '-1' : '-7');
  const mainNextVal = SCHED_VIEW==='monthly' ? 'nextMo' : (SCHED_VIEW==='daily' ? '1' : '7');
  const _schedCf = (!isClient() && window.SmartLogCalc && typeof window.SmartLogCalc.findScheduleConflicts === 'function')
    ? window.SmartLogCalc.findScheduleConflicts(S.bookings || [], S.jobs || [])
    : { pairs: [], byBookingId: {} };
  const conflictHtml = _schedCf.pairs.length
    ? `<div class="pv er" style="margin:0 0 12px;font-size:12.5px;line-height:1.45"><b>⚠ ${L(`${_schedCf.pairs.length} Bentrok Jadwal Terdeteksi`,`${_schedCf.pairs.length} Schedule Conflict(s) Detected`)}</b><div style="margin-top:4px">${_schedCf.pairs.slice(0,4).map(p=>`• <b>${esc(p.date)}</b>: ${esc(p.a.title)} (${esc(p.a.time||'09:00')}) × ${esc(p.b.title)} (${esc(p.b.time||'09:00')}) — <span class="bdg s-er" style="font-size:10px">${esc((p.who||[]).join(', '))}</span>`).join('<br>')}</div></div>`
    : '';
  let mainCalHtml = '';
  if (SCHED_VIEW === 'weekly') {
    const startOfWk = new Date(selD); startOfWk.setDate(selD.getDate() - selD.getDay());
    const wkDays = Array.from({length:7}, (_,i) => { const dt=new Date(startOfWk); dt.setDate(startOfWk.getDate()+i); return dt; });
    const hours = ['08:00','09:00','10:00','11:00','13:00','15:00','17:00','19:00'];
    mainCalHtml = `<div class="wk-wrap"><div class="wk-grid"><div class="wk-hd" style="border-left:0">GMT+7</div>${wkDays.map(dt=>{const ds=localDateStr(dt);return `<div class="wk-hd ${ds===SCHED_DATE?'on':''}" data-a="pickSchedDate" data-v="${ds}" style="cursor:pointer">${dayNames[dt.getDay()]}<br><span style="font-size:15px">${dt.getDate()}</span></div>`;}).join('')}${hours.map(hr=>{const hpfx=hr.slice(0,2);return `<div class="wk-tm">${hr}</div>`+wkDays.map(dt=>{const ds=localDateStr(dt);const se=evList.filter(e=>e.date===ds&&((e.time||'09:00').slice(0,2)===hpfx||(hpfx==='09'&&!hours.some(x=>x.slice(0,2)===(e.time||'09:00').slice(0,2)))));return `<div class="wk-slot">${se.map(e=>`<div class="ev-card ${e.kind==='task'?'task':e.kind==='draft'?'draft':''}"><b>${esc(e.title)}</b><span>${esc(e.time)} · ${esc(e.sub)}</span></div>`).join('')}</div>`;}).join('');}).join('')}</div></div>`;
  } else if (SCHED_VIEW === 'daily') {
    const dayEvs = evList.filter(e=>e.date===SCHED_DATE);
    mainCalHtml = `<div class="pv" style="margin:0"><b>${selD.toLocaleDateString(S.lang==='en'?'en-US':'id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</b></div><ul style="margin-top:8px">${dayEvs.map(e=>`<li class="row"><span class="bdg s-${e.kind==='task'?'wn':e.kind==='draft'?'ok':'mu'}" style="flex:none">${esc(e.time)}</span><div class="rb"><b>${esc(e.title)}</b><small>${esc(e.sub)}${e.loc?' · '+esc(e.loc):''}</small></div></li>`).join('')||`<li class="mu">${L('Tidak ada agenda pada tanggal ini.','No events on this date.')}</li>`}</ul>`;
  } else {
    const mCells = []; for (let i=0;i<firstDay;i++) mCells.push('<div class="cal-cell" style="opacity:.35"></div>');
    for (let d=1;d<=daysInMonth;d++) { const ds=`${yr}-${String(mo+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`, evs=evList.filter(b=>b.date===ds); mCells.push(`<div class="cal-cell ${ds===todayStr?'today':''} ${ds===SCHED_DATE?'selected':''}" data-a="pickSchedDate" data-v="${ds}" style="cursor:pointer"><b>${d}</b>${evs.map(e=>`<div class="cal-ev" style="${e.kind==='task'?'background:var(--wn);color:#111':e.kind==='draft'?'background:var(--ok)':''}">${esc(e.title)}</div>`).join('')}</div>`); }
    const mobDayEvs = evList.filter(e=>e.date===SCHED_DATE);
    const mobMonthEvs = evList.filter(e=>String(e.date||'').startsWith(moPrefix));
    mainCalHtml = `<div class="cal-grid cal-grid-desk-only">${dayNames.map(h=>`<div class="cal-hd">${h}</div>`).join('')}${mCells.join('')}</div>
      <div class="cal-mob-hint">
        <div class="pv" style="margin:0 0 8px"><b>${selD.toLocaleDateString(S.lang==='en'?'en-US':'id-ID',{weekday:'long',day:'numeric',month:'long'})}</b></div>
        <ul>${mobDayEvs.map(e=>`<li class="row"><span class="bdg s-${e.kind==='task'?'wn':e.kind==='draft'?'ok':'mu'}" style="flex:none">${esc(e.time)}</span><div class="rb"><b>${esc(e.title)}</b><small>${esc(e.sub)}</small></div></li>`).join('')||`<li class="mu">${L('Tidak ada agenda pada tanggal ini.','No events on this date.')}</li>`}</ul>
        ${mobMonthEvs.length ? `<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--ln)"><small class="mu" style="display:block;margin-bottom:6px;font-weight:700">${L('Semua Agenda Bulan Ini','All Events This Month')} (${mobMonthEvs.length})</small><ul>${mobMonthEvs.map(e=>`<li class="row" style="cursor:pointer" data-a="pickSchedDate" data-v="${e.date}"><span class="bdg s-${e.kind==='task'?'wn':e.kind==='draft'?'ok':'mu'}" style="flex:none">${esc(e.date.slice(8))} · ${esc(e.time)}</span><div class="rb"><b>${esc(e.title)}</b><small>${esc(e.sub)}</small></div></li>`).join('')}</ul></div>` : ''}
      </div>`;
  }
  const sortedBookings = S.bookings.slice().sort((a,b) => (String(a.date||'')+'T'+String(a.time||'09:00')).localeCompare(String(b.date||'')+'T'+String(b.time||'09:00')));
  return conflictHtml + `<div class="guide-box">${L('<b>Jadwal & Booking Terintegrasi:</b> Pilih tanggal di kalender mini untuk memantau jadwal Harian/Mingguan/Bulanan, filter Booking & Tenggat Tugas, lalu sinkronkan ke Google Calendar.','<b>Integrated Schedule & Booking:</b> Pick a date on the mini calendar to inspect Daily/Weekly/Monthly slots and sync to Google Calendar.')}</div>
    <div class="sched-shell"><div class="sched-side"><div class="card mini-cal" style="margin:0"><div class="mc-head"><span>${selD.toLocaleString(S.lang==='en'?'en-US':'id-ID',{month:'long',year:'numeric'})}</span><div style="display:flex;gap:4px"><button type="button" class="ib" style="width:28px;height:28px" data-a="shiftSched" data-v="prevMo" aria-label="${L('Bulan sebelumnya','Previous month')}">&lsaquo;</button><button type="button" class="ib" style="width:28px;height:28px" data-a="shiftSched" data-v="nextMo" aria-label="${L('Bulan berikutnya','Next month')}">&rsaquo;</button></div></div><div class="mc-grid">${dayNames.map(d=>`<div class="mc-hd">${d.slice(0,1)}</div>`).join('')}${mcCells.join('')}</div></div><div class="sched-rem"><small>${L('Pengingat Jadwal Terdekat','Next Schedule Reminder')}</small><b>${remEv?esc(remEv.title):L('Belum ada agenda','No upcoming events')}</b><div style="font-size:12px;opacity:.9">${remEv?`${esc(remEv.date)} · ${esc(remEv.time)} · ${esc(remEv.sub)}`:(isClient()?L('Pilih tanggal untuk mengajukan booking.','Select a date to request a booking.'):L('Tambahkan booking di form bawah.','Add a booking below.'))}</div></div><div class="card" style="margin:0"><h3 style="font-size:14px">${L('Filter Kalender','Calendar Filters')}</h3><label class="srow" style="margin:0;padding:6px 0"><span>${L('Booking & Liputan','Bookings')}</span><input type="checkbox" data-sflt="bookings" ${SCHED_FILTER.bookings?'checked':''} style="width:18px;min-height:18px;margin:0"></label>${isGuest()?'':`<label class="srow" style="margin:0;padding:6px 0"><span>${L('Tenggat Tugas','Task Deadlines')}</span><input type="checkbox" data-sflt="tasks" ${SCHED_FILTER.tasks?'checked':''} style="width:18px;min-height:18px;margin:0"></label><label class="srow" style="margin:0;padding:6px 0"><span>${L('Job Status Draft','Draft Jobs')}</span><input type="checkbox" data-sflt="drafts" ${SCHED_FILTER.drafts?'checked':''} style="width:18px;min-height:18px;margin:0"></label>`}</div></div><div class="card" style="margin:0"><div class="sched-main-head"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><button type="button" class="ib" style="width:32px;height:32px" data-a="shiftSched" data-v="${mainPrevVal}">&lsaquo;</button><b>${SCHED_VIEW==='monthly'?selD.toLocaleDateString(S.lang==='en'?'en-US':'id-ID',{month:'long',year:'numeric'}):selD.toLocaleDateString(S.lang==='en'?'en-US':'id-ID',{day:'numeric',month:'long',year:'numeric'})}</b><button type="button" class="ib" style="width:32px;height:32px" data-a="shiftSched" data-v="${mainNextVal}">&rsaquo;</button><button type="button" class="btn sm ghost" data-a="pickSchedDate" data-v="${todayStr}">${L('Hari Ini','Today')}</button></div><div class="sched-ctrl-row"><div class="pills" style="margin:0"><button type="button" class="pill ${SCHED_VIEW==='daily'?'on':''}" data-a="schedView" data-v="daily">${L('Harian','Daily')}</button><button type="button" class="pill ${SCHED_VIEW==='weekly'?'on':''}" data-a="schedView" data-v="weekly">${L('Mingguan','Weekly')}</button><button type="button" class="pill ${SCHED_VIEW==='monthly'?'on':''}" data-a="schedView" data-v="monthly">${L('Bulanan','Monthly')}</button></div>${isClient()?'':`<button type="button" class="btn sm sched-add-btn" data-a="focusBookForm">${ic('plus',14)} ${L('Buat Jadwal','Create Event')}</button>`}</div></div>${mainCalHtml}</div></div>
    ${(()=>{if (isClient()) { return `<div class="cols"><div class="card"><h3>${L('Booking Jadwal Studio','Book Studio Schedule')}</h3><p class="mu" style="font-size:13px;margin:0 0 12px">${L('Tanggal pada kalender di atas yang bertanda terisi sudah dipesan. Silakan ajukan tanggal pilihan Anda melalui WhatsApp resmi studio.','Dates marked booked above are reserved. Send your preferred date via official Studio WhatsApp.')}</p><button type="button" class="btn sm" style="width:100%;justify-content:center" data-a="bookSchedWa" data-v="${esc(SCHED_DATE)}">${L('Ajukan Booking Tanggal','Request Date via WhatsApp')} (${esc(SCHED_DATE)})</button></div><div class="card"><h3>${L('Ketersediaan Jadwal','Schedule Availability')} (${sortedBookings.length})</h3>${sortedBookings.length ? `<ul style="padding:0;margin:0">${sortedBookings.map(b=>`<li class="sched-item"><div class="sched-item-top"><div class="rb" style="min-width:0"><b>${esc(b.date)}</b><small style="display:block;margin-top:2px">${esc(b.time||L('Sesi Terjadwal','Scheduled Session'))}</small></div><span class="bdg s-${b.status==='DP Masuk'?'wn':'mu'}" style="font-size:10.5px">${esc(tStatus(b.status||'Booked'))}</span></div></li>`).join('')}</ul>` : `<p class="mu">${L('Semua tanggal terdekat masih tersedia untuk booking.','Upcoming dates are currently open for booking.')}</p>`}</div></div>`; } const eb = EDIT_BOOKING_ID ? S.bookings.find(x=>x.id===EDIT_BOOKING_ID) : null; return `<div class="cols"><form class="card" id="bookForm"><h3>${eb?L('Edit Jadwal / Booking','Edit Schedule / Booking'):L('Tambah Jadwal / Booking','Add Schedule / Booking')}</h3><label>${L('Nama Acara','Event Title')}<input id="bf_title" name="title" required value="${esc(eb?eb.title:'')}" placeholder="${L('Contoh: Akad Nikah Rina & Adi','e.g. Wedding Rina & Adi')}"></label><div class="g2"><label>${L('Klien','Client')}<input name="client" value="${esc(eb?eb.client:'')}" placeholder="${L('Contoh: Kak Rina','e.g. Client Name')}"></label><label>${L('Lokasi','Location')}<input name="loc" value="${esc(eb?eb.loc:'')}" placeholder="${L('Contoh: Gedung Graha Kudus','e.g. Studio / Venue')}"></label></div><div class="g3"><label>${L('Tanggal','Date')}<input name="date" type="date" required value="${esc(eb?eb.date:SCHED_DATE)}"></label><label>${L('Jam','Time')}<input name="time" type="time" value="${esc(eb?eb.time:'09:00')}"></label><label>Status<select name="status">${['Booked','DP Masuk','Selesai','Batal'].map(st=>`<option ${(eb?eb.status:'Booked')===st?'selected':''}>${st}</option>`).join('')}</select></label></div><div class="${eb?'mob-btn-2':''}" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px"><button type="submit" class="btn sm" style="flex:1;justify-content:center">${ic(eb?'check':'plus',14)} ${eb?L('Simpan Perubahan','Save Changes'):L('Simpan Jadwal','Save Schedule')}</button>${eb?`<button type="button" class="btn sm ghost" data-a="cancelEditBooking">${L('Batal Edit','Cancel')}</button>`:''}</div></form><div class="card"><h3>${L('Agenda & Google Calendar','Agenda & Google Calendar')} (${sortedBookings.length}) ${hp('jadwalBentrok')}</h3><p class="mu" style="font-size:12px;margin:-4px 0 10px">${L('Jadwal tidak masuk otomatis ke Google Calendar — klik tombol + Google Cal atau Sync GCal untuk konfirmasi manual.','Events are not auto-added to Google Calendar — click + Google Cal or Sync GCal to confirm manually.')}</p>${sortedBookings.length ? `<ul style="padding:0;margin:0">${sortedBookings.map(b=>{const dt=b.date.replace(/-/g,'')+'T'+(b.time||'09:00').replace(':','')+'00';const gcal=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(b.title)}&dates=${dt}/${dt}&details=${encodeURIComponent('Klien: '+b.client)}&location=${encodeURIComponent(b.loc||'')}`;return `<li class="sched-item"><div class="sched-item-top"><div class="rb" style="min-width:0"><b>${esc(b.title)}</b>${b.delegated?` <span class="bdg s-wn" style="font-size:10px">${L('Delegasi','Delegated')}</span>`:''}${(_schedCf.byBookingId[b.id]&&_schedCf.byBookingId[b.id].length)?` <span class="bdg s-er" style="font-size:10px">${L('Bentrok','Conflict')}: ${esc(_schedCf.byBookingId[b.id].join(', '))}</span>`:''}<small style="display:block;margin-top:2px">${esc(b.date)} · ${esc(b.time||'09:00')} · ${esc(b.client)}${b.loc&&b.loc!=='-'?' · '+esc(b.loc):''}</small></div><div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap"><span class="bdg s-${b.status==='Selesai'?'ok':b.status==='Batal'?'er':b.status==='DP Masuk'?'wn':'mu'}" style="font-size:10.5px">${esc(b.status||'Booked')}</span>${b.gcalSynced?`<span class="bdg s-ok" style="font-size:10.5px">✓ GCal</span>`:''}</div></div><div class="sched-acts"><div class="sched-acts-gcal"><a class="btn sm ghost" href="${gcal}" target="_blank" rel="noopener noreferrer">+ Google Cal</a>${(!isGuest()&&S.cfg.gasUrl)?`<button type="button" class="btn sm ghost" data-a="confirmGcalPush" data-v="${b.id}">${b.gcalSynced?L('Kirim Ulang GCal','Resend GCal'):L('Sync GCal','Sync GCal')}</button>`:''}</div><div class="sched-acts-sub"><button type="button" class="btn sm ghost" data-a="editBooking" data-v="${b.id}">${L('Edit','Edit')}</button><button type="button" class="btn sm ghost" data-a="dlIcs" data-v="${b.id}">.ics</button><button type="button" class="ib" style="width:34px;height:34px;flex:none" data-a="delBooking" data-v="${b.id}" aria-label="${L('Hapus','Delete')}">${ic('trash',14)}</button></div></div></li>`;}).join('')}</ul>` : emptyState('cal', L('Belum Ada Agenda Booking','No Scheduled Bookings'), L('Tambahkan jadwal liputan di formulir sebelah kiri untuk memantau bentrok & Google Calendar.','Add a booking on the left form to track conflicts & Google Calendar.'), 'focusBookForm', '', L('Buat Jadwal Pertama','Create First Schedule'))}</div></div>`;})()}`;
}
function taskDiffDays(due) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (!due) return 999;
  const t0 = new Date(localDateStr() + 'T00:00:00').getTime();
  const t1 = new Date(String(due).slice(0,10) + 'T00:00:00').getTime();
  return isNaN(t1) ? 999 : Math.round((t1 - t0) / 86400000);
}
function renderTasks() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const openAll = S.tasks.filter(x=>!x.done), doneAll = S.tasks.filter(x=>x.done);
  const q = String(TASK_Q || '').trim().toLowerCase();
  const matchQ = tk => !q || String(tk.title||'').toLowerCase().includes(q) || String(tk.jobTitle||'').toLowerCase().includes(q) || String(tk.pic||'').toLowerCase().includes(q);
  const priRank = { urgent:0, high:1, normal:2 };
  const open = openAll.filter(matchQ).slice().sort((a,b)=>(priRank[a.priority||'normal']-priRank[b.priority||'normal']) || String(a.due||'').localeCompare(String(b.due||'')));
  const done = doneAll.filter(matchQ);
  const overdueCount = openAll.filter(x => taskDiffDays(x.due) < 0).length;
  const soonCount = openAll.filter(x => { const d = taskDiffDays(x.due); return d >= 0 && d <= 3; }).length;
  const totalTasks = S.tasks.length, donePct = totalTasks ? Math.round((doneAll.length / totalTasks) * 100) : 0;
  const et = EDIT_TASK_ID ? S.tasks.find(x=>x.id===EDIT_TASK_ID) : null;
  const jobOpts = [...new Set([...S.jobs.map(j=>j.title), 'Umum', ...(et&&et.jobTitle?[et.jobTitle]:[])])];
  const presets = [
    L('Cek Baterai, SD Card & Flash','Check Battery, SD & Flash'),
    L('Backup File Mentah ke Harddisk','Backup RAWs to Drive'),
    L('Edit & Cek Resolusi Ekspor','Edit & Check Export Res'),
    L('Revisi Klien','Client Revision'),
    L('Kirim Link Drive ke Klien','Send Drive Link to Client'),
    L('Cetak & Packing Album','Print & Pack Album')
  ];
  const dueBadge = tk => {
    const d = taskDiffDays(tk.due);
    if (d < 0) return `<span class="bdg s-er">${L('Terlambat','Overdue')} ${Math.abs(d)} ${L('hr','d')}</span>`;
    if (d === 0) return `<span class="bdg s-wn">${L('Hari Ini','Today')}</span>`;
    if (d === 1) return `<span class="bdg s-wn">${L('Besok','Tomorrow')}</span>`;
    if (d <= 3) return `<span class="bdg s-ok">H-${d}</span>`;
    return '';
  };
  const priBadge = tk => {
    if (tk.priority === 'urgent') return `<span class="bdg s-er">${L('Mendesak','Urgent')}</span>`;
    if (tk.priority === 'high') return `<span class="bdg s-wn">${L('Penting','High')}</span>`;
    return '';
  };
  return `
    <div class="guide-box"><b>${L('Manajemen Tugas & Tenggat Studio:','Studio Task & Deadline Manager:')}</b> ${L('Kelola daftar tugas produksi, prioritas, PIC, dan tenggat per job agar seluruh tim tetap sinkron tepat waktu.','Track production tasks, priorities, assignees, and deadlines per job so your team stays on schedule.')}</div>
    <div class="stats" style="margin-bottom:14px">
      <div class="st"><small>${L('Tugas Aktif','Active Tasks')}</small><b>${openAll.length}</b><span class="mu">${L('Dalam antrean','In queue')}</span></div>
      <div class="st"><small>${L('Terlambat','Overdue')}</small><b class="${overdueCount?'er':'ok'}">${overdueCount}</b><span class="mu">${overdueCount?L('Perlu segera ditangani','Needs attention'):L('Semua aman','All on track')}</span></div>
      <div class="st"><small>${L('Tenggat Dekat (≤ 3 hr)','Due Soon (≤ 3d)')}</small><b class="${soonCount?'wn':''}">${soonCount}</b><span class="mu">${L('Hari ini s/d H+3','Today to +3 days')}</span></div>
      <div class="st"><small>${L('Selesai','Completed')}</small><b>${doneAll.length}/${totalTasks}</b><div style="height:5px;border-radius:99px;background:var(--ln);overflow:hidden;margin-top:6px"><div style="height:100%;width:${donePct}%;background:var(--ok);border-radius:99px"></div></div></div>
    </div>
    <div class="cols">
      <form class="card" id="taskForm">
        <h3>${et?L('Edit Tugas','Edit Task'):L('Tambah Tugas','Add Task')} ${hp('tugasOtomatis')}</h3>
        ${!et?`<div style="margin-bottom:8px"><small class="mu" style="display:block;margin-bottom:6px">${L('Template Cepat (1 klik):','Quick Presets (1 tap):')}</small><div class="pills tpl-scroll" style="margin:0">${presets.map(pr=>`<button type="button" class="pill" style="font-size:11.5px;padding:5px 10px" data-a="fillTaskTpl" data-v="${esc(pr)}">${esc(pr)}</button>`).join('')}</div></div>`:''}
        <label>${L('Nama Tugas','Task Title')}<input id="tf_title" name="title" required value="${esc(et?et.title:'')}" placeholder="${L('Contoh: Seleksi & Backup RAW 500 foto...','e.g. Cull & Backup 500 RAW photos...')}"></label>
        <div class="g2">
          <label>${L('Terkait Job','Related Job')}<select name="jobTitle">${jobOpts.map(jn=>`<option ${(et?et.jobTitle:'')===jn?'selected':''}>${esc(jn)}</option>`).join('')}</select></label>
          <label>${L('Tenggat','Due Date')}<input name="due" type="date" value="${esc(et?et.due:localDateStr())}"></label>
        </div>
        <div class="g2">
          <label>${L('Prioritas','Priority')}<select name="priority"><option value="normal" ${(et?.priority||'normal')==='normal'?'selected':''}>${L('Normal','Normal')}</option><option value="high" ${et?.priority==='high'?'selected':''}>${L('Penting','High')}</option><option value="urgent" ${et?.priority==='urgent'?'selected':''}>${L('Mendesak','Urgent')}</option></select></label>
          <label>${L('Penanggung Jawab (Opsional)','Assignee (Optional)')}<input name="pic" value="${esc(et?et.pic||'':'')}" placeholder="${L('Contoh: Editor / Asisten','e.g. Editor / Assistant')}"></label>
        </div>
        <div class="${et?'mob-btn-2':''}" style="display:flex;gap:8px;margin-top:4px">
          <button type="submit" class="btn sm" style="flex:1;justify-content:center">${ic(et?'check':'plus',15)} ${et?L('Simpan Perubahan','Save Changes'):L('Tambah Tugas','Add Task')}</button>
          ${et?`<button type="button" class="btn sm ghost" data-a="cancelEditTask">${L('Batal','Cancel')}</button>`:''}
        </div>
      </form>
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <div class="pills" style="margin:0">${[['all',L('Semua','All')],['open',`${L('Proses','Open')} (${openAll.length})`],['done',`${L('Selesai','Done')} (${doneAll.length})`]].map(([fk,fl])=>`<button type="button" class="pill ${TASK_FILTER===fk?'on':''}" data-a="taskFilter" data-v="${fk}">${fl}</button>`).join('')}</div>
          ${doneAll.length?`<button type="button" class="btn sm ghost" data-a="clearDoneTasks">${ic('trash',13)} ${L('Bersihkan Selesai','Clear Done')}</button>`:''}
        </div>
        <input id="taskSearch" value="${esc(TASK_Q)}" placeholder="${L('Cari tugas, nama job, atau PIC...','Search task, job, or assignee...')}" style="margin:0 0 12px;min-height:36px">
        ${TASK_FILTER!=='done'?`<h3>${L('Dalam Proses','In Progress')} (${open.length})</h3>${open.length ? `<ul>${open.map(tk=>`<li class="row" style="align-items:flex-start;gap:10px"><input type="checkbox" data-tkdone="${tk.id}" style="width:18px;min-height:18px;margin:3px 0 0;flex:none"><div class="rb" style="min-width:0"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b>${esc(tk.title)}</b>${priBadge(tk)}${dueBadge(tk)}</div><small><b style="color:var(--pr)">${esc(tk.jobTitle)}</b> · ${L('Tenggat','Due')}: ${fmtInvDate(tk.due)}${tk.pic?` · ${esc(tk.pic)}`:''}</small></div><div style="display:flex;align-items:center;gap:6px;flex:none"><button type="button" class="btn sm ghost" data-a="editTask" data-v="${tk.id}">${L('Edit','Edit')}</button><button type="button" class="ib" style="width:32px;height:32px" data-a="delTask" data-v="${tk.id}" aria-label="${L('Hapus','Delete')}">${ic('trash',14)}</button></div></li>`).join('')}</ul>` : emptyState('tasks', L('Tidak Ada Tugas Aktif','No Active Tasks'), q?L('Tidak ada tugas yang cocok dengan pencarian Anda.','No tasks match your search.'):L('Semua tugas sudah beres, atau tambahkan tugas baru di formulir.','All tasks are done, or add a new task in the form.'))}`:''}
        ${(TASK_FILTER==='done' || (TASK_FILTER==='all' && done.length > 0))?`<h3 style="margin-top:14px">${L('Selesai','Completed')} (${done.length})</h3>${done.length?`<ul>${done.map(tk=>`<li class="row" style="opacity:.68;align-items:center;gap:10px"><input type="checkbox" data-tkdone="${tk.id}" checked style="width:18px;min-height:18px;margin:0;flex:none"><div class="rb"><b style="text-decoration:line-through">${esc(tk.title)}</b><small>${esc(tk.jobTitle)}${tk.pic?` · PIC: ${esc(tk.pic)}`:''}</small></div><button type="button" class="ib" style="width:32px;height:32px;flex:none" data-a="delTask" data-v="${tk.id}" aria-label="${L('Hapus','Delete')}">${ic('trash',14)}</button></li>`).join('')}</ul>`:emptyState('tasks', L('Belum Ada Tugas Selesai','No Completed Tasks'), L('Centang tugas yang sudah beres untuk melihatnya di sini.','Check off completed tasks to see them here.'))}`:''}
      </div>
    </div>`;
}

function calcInvTotals() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const sub = INV.items.reduce((a,b)=>a+(+b.qty||0)*(+b.rate||0), 0);
  const disc = +INV.discount || 0, dp = +INV.dp || 0;
  const due = Math.max(0, sub - disc - dp);
  return { sub, disc, dp, due };
}
function buildInvPreviewHtml() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const { sub, disc, dp, due } = calcInvTotals(), v = S.vendor;
  return `<div class="inv-sheet"><img class="inv-wave" src="${INV_WAVE_SRC}" alt="Wave"><div class="inv-body">${v.logoImg?`<img src="${v.logoImg}" alt="Logo" style="max-height:64px;max-width:220px;width:auto;height:auto;object-fit:contain;margin-bottom:10px;display:block">`:`<div class="inv-logo-box">${esc(v.logoText).replace(/\n/g,'<br>')}</div>`}<div class="inv-title">INVOICE</div><div class="inv-meta"><div><small>FROM</small><b>${esc(v.name)}</b><br><span style="color:#a1a1b5">${esc(v.email)}<br>${esc(v.ig)}<br>${esc(v.addr)}</span></div><div><small>BILL TO</small><b>${esc(INV.clientName||'-')}</b><br><span style="color:#a1a1b5">${esc(INV.clientWa)}${INV.clientIg?'<br>'+esc(INV.clientIg):''}${INV.clientAddr?'<br>'+esc(INV.clientAddr):''}</span></div><div><small>DETAILS</small><b>No Invoice:</b> ${esc(INV.no)}<br><b>${L('Tanggal','Date')}:</b> ${esc(fmtInvDate(INV.date))}<br><b>${L('Jatuh Tempo','Due Date')}:</b> ${esc(fmtInvDate(INV.due))}</div></div><table class="inv-tbl"><thead><tr><th>DESCRIPTION</th><th>QTY</th><th>RATE</th><th style="text-align:right">AMOUNT</th></tr></thead><tbody>${INV.items.length ? INV.items.map(it=>`<tr><td>${esc(it.desc||'-')}</td><td>${String(it.qty).padStart(2,'0')}</td><td>${rp(it.rate)}</td><td style="text-align:right"><b>${rp((+it.qty||0)*(+it.rate||0))}</b></td></tr>`).join('') : `<tr><td colspan="4" style="color:#8e8ea0;text-align:center">${L('Belum ada item tagihan. Klik + Tambah Item.','No invoice items yet. Click + Add Item.')}</td></tr>`}</tbody></table><div class="inv-foot"><div><small style="color:#8e8ea0;text-transform:uppercase;font-size:10px">PAYMENT DETAILS</small><br><b>Payment Method : BANK / E-WALLET</b><br><span style="color:#a1a1b5;white-space:pre-line">${esc(v.bank)}</span></div><div style="text-align:right;font-size:13px">${(disc>0||dp>0)?`<span style="color:#8e8ea0">Subtotal: ${rp(sub)}</span><br>`:''}${disc>0?`<span style="color:#f59e0b">${L('Diskon','Discount')}: -${rp(disc)}</span><br>`:''}${dp>0?`<span style="color:#10b981">DP: -${rp(dp)}</span><br>`:''}<span style="color:#8e8ea0">${dp>0?L('Sisa Tagihan','Balance Due'):'Total Price'}</span><br><b style="font-size:20px">${rp(due)}</b></div></div><div class="inv-quote">"${esc(INV.quote)}"</div></div></div>`;
}
function patchInvPreview() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;
 const w = $('#invPreviewWrap'); if (w) w.innerHTML = buildInvPreviewHtml(); }

function renderInvoice() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (isClient()) {
    const tot = calcInvTotals(), v = S.vendor;
    return `
      <div class="guide-box">${L('<b>Invoice Resmi Studio:</b> Periksa rincian tagihan Anda di bawah, lalu unduh salinan JPEG/PDF atau konfirmasi pembayaran melalui WhatsApp resmi studio.','<b>Official Studio Invoice:</b> Review your billing details below, then download a JPEG/PDF copy or confirm payment via official Studio WhatsApp.')}</div>
      <div class="cols">
        <div class="card">
          <h3>${L('Ringkasan Tagihan & Pembayaran','Billing & Payment Summary')}</h3>
          <div class="pv" style="margin:0 0 12px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <b>No. ${esc(INV.no)}</b>
              <span class="bdg ${tot.due<=0?'s-ok':'s-wn'}">${tot.due<=0?L('Lunas','Paid'):L('Menunggu Pembayaran','Balance Due')}</span>
            </div>
            <div style="font-size:20px;font-weight:800;margin:4px 0">${rp(tot.due)}</div>
            <small class="mu">${L('Klien','Client')}: <b>${esc(INV.clientName||'-')}</b> · ${L('Jatuh Tempo','Due Date')}: ${esc(fmtInvDate(INV.due))}</small>
          </div>
          <div style="margin-bottom:14px">
            <small class="mu" style="display:block;font-weight:700;margin-bottom:4px">${L('Rekening Pembayaran Resmi','Official Payment Account')}</small>
            <div class="pv" style="margin:0;white-space:pre-line;font-size:13px">${esc(v.bank||'-')}</div>
          </div>
          <div class="mob-btn-2" style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn sm" data-a="exportInvJpg">${ic('dl',15)} ${L('Ekspor JPEG','Export JPEG')}</button>
            <button type="button" class="btn sm ghost" data-a="exportInvPdf">${ic('file',15)} ${L('Ekspor PDF','Export PDF')}</button>
            <button type="button" class="btn sm ghost" style="flex:1" data-a="contactStudioWa">${ic('msg',15)} ${L('Konfirmasi Bayar (WA)','Confirm Payment (WA)')}</button>
          </div>
        </div>
        <div id="invPreviewWrap">${buildInvPreviewHtml()}</div>
      </div>`;
  }
  return `
    <div class="guide-box">${L('<b>Editor Invoice (JPEG & PDF):</b> Isi data klien & item tagihan (atau tarik dari job tercatat), lalu ekspor ke JPEG atau PDF.','<b>Invoice Builder (JPEG & PDF):</b> Fill client & billing items (or pull from a logged job), then export to JPEG or PDF.')}</div>
    <div class="cols">
      <div class="card" id="invEditorPane">
        <h3>${L('Editor Invoice (Ekspor JPEG & PDF)','Invoice Editor (Export JPEG & PDF)')} ${hp('invoiceDp')}</h3>
        ${isGuest()?'':`<label>${L('Tarik Data Job','Pull From Job')}<select id="invFromJob"><option value="">-- ${L('Pilih job','Select job')} --</option>${S.jobs.map(j=>`<option value="${j.id}">${esc(j.title)} (${rp(j.income)})</option>`).join('')}</select></label>`}
        <div class="g3"><label>No. Invoice<input id="inv_no" value="${esc(INV.no)}" placeholder="Contoh: KP-041226"></label><label>${L('Tanggal','Date')}<input id="inv_date" type="date" value="${esc(INV.date)}"></label><label>${L('Jatuh Tempo','Due Date')}<input id="inv_due" type="date" value="${esc(INV.due)}"></label></div>
        <div class="g3"><label>${L('Nama Klien','Client Name')}<input id="inv_cn" value="${esc(INV.clientName)}" placeholder="Contoh: Budi & Sari"></label><label>${L('No. WA Klien','Client WA')}<input id="inv_cwa" value="${esc(INV.clientWa)}" placeholder="0812-3456-7890"></label><label>${L('IG Klien','Client IG')}<input id="inv_cig" value="${esc(INV.clientIg)}" placeholder="@budisari"></label></div>
        <label>${L('Alamat Klien','Client Address')}<input id="inv_caddr" value="${esc(INV.clientAddr||'')}" placeholder="Contoh: Jl. Pemuda No. 45, Kab. Kudus"></label>
        ${INV.items.map((it,i)=>`<div class="g3" style="margin-bottom:8px;align-items:center"><input value="${esc(it.desc)}" data-invi="${i}:desc" placeholder="Contoh: Paket Foto Lamaran" style="margin:0"><input type="number" min="1" value="${it.qty}" data-invi="${i}:qty" style="margin:0"><div style="display:flex;gap:6px"><input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(it.rate)}" data-invi="${i}:rate" placeholder="1.500.000" style="margin:0"><button type="button" class="ib" style="width:44px;height:44px" data-a="delInvItem" data-v="${i}" aria-label="${L('Hapus Item Tagihan','Delete Invoice Item')}" title="${L('Hapus Item Tagihan','Delete Invoice Item')}">${ic('trash',14)}</button></div></div>`).join('')}
        <button type="button" class="btn sm ghost" data-a="addInvItem">${ic('plus',14)} ${L('Tambah Item','Add Item')}</button>
        <details class="adv" style="margin-top:10px" ${window.innerWidth>=768?'open':''}><summary>${L('Diskon, DP & Catatan Footer (Opsional)','Discount, DP & Footer Note (Optional)')}</summary>
        <div class="g2" style="margin-top:6px"><label>${L('Diskon (Rp)','Discount (Rp)')}<input id="inv_disc" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(INV.discount||0)}"></label><label>${L('DP Sudah Dibayar (Rp)','DP Paid (Rp)')}<input id="inv_dp" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(INV.dp||0)}"></label></div>
        <label style="margin-top:6px">${L('Ucapan Footer','Footer Note')}<textarea id="inv_quote" rows="2">${esc(INV.quote)}</textarea></label>
        </details>
        <div class="mob-btn-2" style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn sm" data-a="exportInvJpg">${ic('dl',15)} ${L('Ekspor JPEG','Export JPEG')}</button>
          <button type="button" class="btn sm ghost" data-a="exportInvPdf">${ic('file',15)} ${L('Ekspor PDF','Export PDF')}</button>
          ${isGuest()?'':`<button type="button" class="btn sm ghost" data-a="saveInvArchive">${L('Simpan ke Arsip','Save Archive')}</button><button type="button" class="btn sm ghost" data-a="newInv">${L('Invoice Baru','New Invoice')}</button>`}
        </div>
        ${isGuest()?'':`<div style="margin-top:16px;border-top:1px solid var(--ln);padding-top:12px"><h4 style="margin:0 0 8px;font-size:13.5px">${L('Arsip Invoice','Invoice Archive')} (${(S.invoices||[]).length})</h4><ul>${(S.invoices||[]).slice(0,12).map((ai,idx)=>`<li class="row clickable" data-a="loadInvArchive" data-v="${idx}"><div class="rb"><b>${esc(ai.no)} · ${esc(ai.clientName||'-')}</b><small>${esc(ai.date)} · ${rp(ai.total||0)}</small></div><button type="button" class="btn sm ghost" data-a="loadInvArchive" data-v="${idx}">${L('Buka','Open')}</button><button type="button" class="ib" style="width:30px;height:30px" data-a="delInvArchive" data-v="${idx}" aria-label="${L('Hapus Arsip Invoice','Delete Invoice Archive')}" title="${L('Hapus Arsip Invoice','Delete Invoice Archive')}">${ic('trash',13)}</button></li>`).join('')||`<li class="mu">${L('Belum ada arsip invoice.','No archived invoices yet.')}</li>`}</ul></div>`}
      </div>
      <div id="invPreviewWrap">${buildInvPreviewHtml()}</div>
    </div>`;
}

function scaleInvoiceCanvasForDevice(srcCanvas) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const exportScale = Number(getDeviceProf().canvasExportScale) || 2.0;
  const ratio = exportScale / 2.0;
  if (!srcCanvas || Math.abs(ratio - 1) < 0.02) return srcCanvas;
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(srcCanvas.width * ratio));
  out.height = Math.max(1, Math.round(srcCanvas.height * ratio));
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(srcCanvas, 0, 0, out.width, out.height);
    return out;
  }
  return srcCanvas;
}

const renderInvoiceCanvas = (cb) => window.SmartLogCanvas.renderInvoiceCanvas({ S, INV, defaultInv, rp, fmtInvDate, localDateStr, INV_WAVE_SRC, $ }, cb);
function triggerCanvasJpgDownload(canvas, filename) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const a = document.createElement('a');
  a.download = filename;
  a.href = canvas.toDataURL('image/jpeg', 0.94);
  a.style.display = 'none';
  if (document.body) document.body.appendChild(a);
  a.click();
  if (a.parentNode) a.parentNode.removeChild(a);
}
function downloadInvoiceJpg() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  setExportingGuard(true);
  try {
    renderInvoiceCanvas(c => {
      try {
        const scaled = scaleInvoiceCanvasForDevice(c);
        const fn = `${INV.no||'Invoice'}.jpg`;
        triggerCanvasJpgDownload(scaled, fn);
        pushStack(L('Invoice JPEG Diunduh','Invoice JPEG Downloaded'), fn, 'ok');
      } catch (err) {
        if (typeof logDiag === 'function') logDiag('er', 'ExportInvJpg', err && err.message ? err.message : String(err));
        pushStack(L('Gagal Ekspor Invoice JPEG','Failed to Export Invoice JPEG'), err && err.message ? err.message : 'Error', 'er', 5000);
      } finally {
        setExportingGuard(false);
      }
    });
  } catch (err) {
    setExportingGuard(false);
    if (typeof logDiag === 'function') logDiag('er', 'ExportInvJpg', err && err.message ? err.message : String(err));
    pushStack(L('Gagal Ekspor Invoice JPEG','Failed to Export Invoice JPEG'), err && err.message ? err.message : 'Error', 'er', 5000);
  }
}

function downloadInvoicePdf() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  setExportingGuard(true);
  const allItems = Array.isArray(INV.items) ? INV.items.slice() : [];
  const handlePdfErr = err => {
    INV.items = allItems;
    setExportingGuard(false);
    if (typeof logDiag === 'function') logDiag('er', 'ExportInvPdf', err && err.message ? err.message : String(err));
    pushStack(L('Gagal Ekspor Invoice PDF','Failed to Export Invoice PDF'), err && err.message ? err.message : 'Error', 'er', 5000);
  };
  try {
    if (allItems.length <= 8) {
      renderInvoiceCanvas(c => {
        try {
          const fn = `${INV.no||'Invoice'}.pdf`;
          canvasToPdfDownload(scaleInvoiceCanvasForDevice(c), fn);
          pushStack(L('Invoice PDF Diunduh','Invoice PDF Downloaded'), fn, 'ok');
          setExportingGuard(false);
        } catch (err) {
          handlePdfErr(err);
        }
      });
      return;
    }
    const perPage = 8, pages = [];
    for (let i = 0; i < allItems.length; i += perPage) pages.push(allItems.slice(i, i + perPage));
    const canvases = [];
    const next = idx => {
      if (idx >= pages.length) {
        try {
          INV.items = allItems;
          const fn = `${INV.no||'Invoice'}.pdf`;
          canvasesToPdfDownload(canvases, fn);
          pushStack(L(`Invoice PDF (${pages.length} Hal) Diunduh`,`Invoice PDF (${pages.length} Pages) Downloaded`), fn, 'ok');
          setExportingGuard(false);
        } catch (err) {
          handlePdfErr(err);
        }
        return;
      }
      INV.items = pages[idx];
      renderInvoiceCanvas(c => {
        try {
          canvases.push(scaleInvoiceCanvasForDevice(c));
          next(idx + 1);
        } catch (err) {
          handlePdfErr(err);
        }
      });
    };
    next(0);
  } catch (err) {
    handlePdfErr(err);
  }
}

/* Smart Assistant (Real Local Analytics & Copywriter) */
const FAQ_KB = [
  // 1. Informasi Umum & Profil Usaha
  { id:'who', kw:['siapa','layanan apa','tentang usaha','profil usaha'], ans:()=>[
    `Halo! Ini asisten resmi dari ${S.vendor.name} (${S.vendor.addr}). Kami menyediakan layanan fotografi & produksi visual (${S.katalogLayanan.map(x=>x.name).slice(0,3).join(', ')}) sekaligus sistem manajemen harga & log studio.`,
    `Selamat datang di ${S.vendor.name}! Kami melayani jasa dokumentasi foto/video acara serta pengelolaan jadwal, invoice, dan kalkulasi harga profesional.`
  ]},
  { id:'suitable', kw:['siapa saja yang cocok','cocok untuk','target pengguna'], ans:()=>[
    `Layanan & aplikasi ini cocok untuk klien acara (lamaran, wedding, wisuda, keluarga, sekolah/kampus) maupun fotografer/WCC/freelancer yang ingin menghitung harga jual aman tanpa rugi.`
  ]},
  { id:'addr', kw:['lokasi','alamat','kantor','posisi','daerah mana'], ans:()=>[
    `Basis operasional ${S.vendor.name} berada di ${S.vendor.addr} (wilayah patokan ${S.cfg.wilayah}). Untuk liputan luar kota tetap bisa dibicarakan sesuai biaya transport & akomodasi.`,
    `Alamat studio kami tercatat di ${S.vendor.addr}. Mau cek ketersediaan jadwal atau jarak lokasi acara?`
  ]},
  { id:'area', kw:['seluruh indonesia','luar kota','area tertentu','jangkauan'], ans:()=>[
    `Fokus utama kami di area ${S.cfg.wilayah} (${S.vendor.addr}) dan sekitarnya, namun tetap terbuka untuk luar kota maupun seluruh Indonesia dengan penyesuaian biaya perjalanan (${rp(S.cfg.tarifTransportKm)}/km).`
  ]},
  { id:'hours', kw:['jam berapa','jam operasional','customer service','sabtu','minggu','tanggal merah','buka','online sekarang','di luar jam kerja'], ans:()=>[
    L(`Untuk pemotretan & acara, tim kami justru aktif melayani di hari Sabtu, Minggu, dan tanggal merah (sesuai booking). Layanan chat admin aktif setiap hari pukul 08.00–20.00 WIB; pesan di luar jam kerja tetap boleh ditinggalkan dan akan dibalas secepatnya.`, `For photoshoots & events, our team actively serves Saturdays, Sundays, and public holidays (by booking). Admin chat is open daily from 08:00–20:00 WIB; after-hours messages are welcome and will be answered as soon as possible.`),
    L(`Admin online di jam kerja 08.00–20.00 WIB, sedangkan jadwal liputan tetap buka di akhir pekan & hari libur. Silakan tinggalkan detail tanggal & kebutuhan acaramu ya!`, `Admin is online from 08:00–20:00 WIB, while event coverage remains open on weekends & holidays. Feel free to leave your date & event details!`)
  ]},
  { id:'portfolio', kw:['portofolio','contoh hasil','hasil pekerjaan','berapa lama berjalan'], ans:()=>[
    `Contoh hasil karya & update terbaru ${S.vendor.name} bisa dilihat langsung di Instagram ${S.vendor.ig} atau hubungi ${S.vendor.email}. Saat ini ada ${S.jobs.length} proyek aktif tercatat di sistem kami.`
  ]},
  { id:'contact_human', kw:['admin manusia','hubungi admin','sales','marketing','telepon','whatsapp langsung'], ans:()=>[
    `Untuk berbicara langsung dengan admin manusia / bagian penawaran ${S.vendor.name}, silakan hubungi email ${S.vendor.email} atau DM Instagram ${S.vendor.ig} (lokasi: ${S.vendor.addr}).`
  ]},

  // 2. Harga, Paket & Penawaran
  { id:'pricelist_all', kw:['daftar harga','masing-masing layanan','paket basic','enterprise','rekomendasikan','bingung memilih'], ans:()=>[
    `Berikut daftar paket utama ${S.vendor.name}:\n` + S.katalogLayanan.map(k=>`• ${k.name}: ${rp(k.publicPrice)} (${k.deliverables})`).join('\n') + `\nKalau masih bingung memilih, sebutkan jenis acara & estimasi jamnya agar saya pilihkan yang paling pas!`
  ]},
  { id:'umkm_custom', kw:['pemula','umkm','custom price','penawaran khusus','nego','jumlah banyak','diskon','promo','voucher'], ans:()=>[
    `Kami sangat fleksibel untuk UMKM, pemesanan massal (paket Volume seperti sekolah/kampus mulai ${rp(S.katalogVolume[0]?.printCost||3000)}/cetak), maupun penawaran *custom* sesuai budget—caranya dengan menyesuaikan durasi jam & jumlah output tanpa mengorbankan kualitas.`
  ]},
  { id:'tax_included', kw:['termasuk pajak','biaya tambahan','perpanjangan tahunan','minimal order','durasi kontrak','free trial','gratis'], ans:()=>[
    `Aplikasi Smart FG ini 100% gratis dipakai tanpa biaya langganan tahunan/bulanan! Untuk pemesanan jasa foto, pajak saat ini diset ${pct(S.cfg.pajak)} dan potensi biaya tambahan hanya jika ada request luar kota/overtime/ekstra cetak sesuai kesepakatan awal.`
  ]},

  // 3. Pemesanan & Alur Kerja
  { id:'order_flow', kw:['langkah','mulai memesan','cara pesan','data atau dokumen','siapkan sebelum order','estimasi waktu pengerjaan','pemantauan progres','tracking','laporan berkala'], ans:()=>[
    `Alur pemesanan di ${S.vendor.name} praktis:\n1. Konsultasi tanggal, lokasi, & konsep (gratis).\n2. Terima Invoice & kunci slot dengan DP 30%–50%.\n3. Pelaksanaan liputan sesuai jadwal.\n4. Proses seleksi & editing (estimasi 3–14 hari kerja, bisa dipercepat dengan layanan Express +35%).\nProgres tugas pasca-liputan selalu terpantau di Task Manager kami.`
  ]},
  { id:'consult_mou', kw:['konsultasi','meeting','gratis','molor','surat perjanjian','mou','kontrak'], ans:()=>[
    `Konsultasi awal 100% gratis (bisa via chat atau janjian jadwal di menu Jadwal & Booking). Untuk proyek besar/instansi kami sediakan perjanjian kerja (T&C/MoU) resmi yang mengatur jadwal, revisi, dan jaminan ketepatan waktu.`
  ]},

  // 4. Pembayaran, Tagihan & Refund
  { id:'pay_methods', kw:['metode pembayaran','transfer bank','qris','kartu kredit','lunas di depan','minimal dp','konfirmasi','terverifikasi','faktur'], ans:()=>[
    `Kami menerima pembayaran via:\n${S.vendor.bank}\n(QRIS dikenai biaya standar BI ${pct(S.cfg.feePayment)}, Transfer Bank 0%). Tidak harus lunas di depan—cukup DP 30%–50% untuk mengunci jadwal, dan pelunasan saat acara/sebelum file final dikirim. Invoice resmi PDF/JPEG otomatis kami terbitkan.`
  ]},
  { id:'cancel_refund', kw:['membatalkan','cancel','refund','dikembalikan','pencairan','auto-debit','hentikan langganan'], ans:()=>[
    `Aplikasi ini tidak memakai sistem auto-debit/langganan berbayar. Untuk pembatalan jasa foto yang sudah DP, kebijakan standar studio adalah DP bersifat *non-refundable* karena mengunci slot tanggal (namun bisa *reschedule* 1× dengan konfirmasi H-7 selama jadwal tersedia).`
  ]},

  // 5 & 6. Penggunaan Web, Akun, Teknis & Troubleshooting
  { id:'account_app', kw:['daftar akun','otp','lupa password','ubah alamat email','android','play store','ios','app store','hapus akun'], ans:()=>[
    L(`Smart FG V2 dirancang berjalan langsung di browser HP maupun Laptop (tanpa perlu install dari Play Store/App Store dan tanpa registrasi OTP/password yang ribet!). Data tersimpan aman di perangkatmu dan mode Owner bisa dikunci dengan PIN di Pengaturan → Profil.`, `Smart FG V2 runs directly in mobile and desktop browsers (no Play Store/App Store install or OTP/password signup required!). Your data stays safely on your device, and Owner mode can be PIN-locked under Settings → Profile.`)
  ]},
  { id:'offline_backup', kw:['offline','tanpa internet','hilang','pulihkan','restore','backup','cadangan','riwayat transaksi','unduh bukti'], ans:()=>[
    L(`Ya, aplikasi ini **100% bisa dipakai offline** karena data disimpan di cache lokal browser! Jika ada job yang terhapus, kamu bisa memulihkannya lewat **Pengaturan → Kelola Data & Cloud → Trash (Recycle Bin)** (${S.trash.length} item di sampah), atau melakukan Export/Import JSON, Excel (.xls), CSV, dan sinkronisasi Google Sheets.`, `Yes, this app works **100% offline** because data is stored in your browser's local cache! Deleted jobs can be restored via **Settings → Data & Cloud → Trash (Recycle Bin)** (${S.trash.length} items in trash), or via JSON, Excel (.xls), CSV export/import and Google Sheets sync.`)
  ]},
  { id:'troubleshoot', kw:['error','login','upload gagal','ukuran file','loading','lambat','berantakan','notifikasi','browser','maintenance','laporkan bug','panduan','tutorial'], ans:()=>[
    L(`Tips Troubleshooting Cepat:\n• Gunakan browser modern (Chrome, Edge, atau Safari terbaru).\n• Gambar unggahan otomatis dikompres agar ringan di penyimpanan lokal (maks. ~5 MB total cache).\n• Cek panduan langkah demi langkah & kamus istilah lengkap di menu **Pusat Bantuan**, atau jalankan **Self-Check** di **Pengaturan → Kelola Data & Cloud**.`, `Quick Troubleshooting Tips:\n• Use an up-to-date modern browser (Chrome, Edge, or Safari).\n• Uploaded images are automatically compressed to keep local storage light (~5 MB total cache limit).\n• Check the step-by-step guide & glossary under **Help Center**, or run **Self-Check** in **Settings → Data & Cloud**.`)
  ]},

  // 7. Revisi, Garansi & Hak Cipta
  { id:'revision_warranty', kw:['revisi','garansi','maintenance','pelatihan','training','hak cipta','kepemilikan','file mentah','raw'], ans:()=>[
    `Setiap paket foto sudah termasuk jatah **revisi minor gratis maksimal 2×** (penyesuaian warna/pencahayaan). File hasil edit beresolusi penuh menjadi hak pakai klien untuk keperluan pribadi/komersial sesuai kesepakatan, sedangkan file mentah (RAW) dan masa simpan arsip (30 hari) mengikuti kesepakatan paket.`
  ]},

  // 8. Keamanan Data & Privasi
  { id:'privacy_sec', kw:['aman','privasi','pihak ketiga','nda','terenkripsi','2fa','diretas','server mana','penghapusan seluruh data'], ans:()=>[
    L(`Privasi datamu sangat terjaga karena seluruh catatan keuangan & klien tersimpan **langsung di perangkatmu sendiri** (dan jika kamu aktifkan sinkronisasi Google Sheets, tersimpan di Google Drive pribadimu sendiri—tidak dijual atau dikirim ke server pihak ketiga mana pun). Kamu bisa menghapus seluruh data kapan saja lewat **Pengaturan → Reset Data**.`, `Your privacy is well protected because all financial & client records stay **directly on your own device** (and if you enable Google Sheets sync, they stay inside your own Google Drive—never sold or sent to third-party servers). You can erase all data anytime via **Settings → Reset Data**.`)
  ]},

  // 9. Kemitraan, Reseller & Karir
  { id:'partner_career', kw:['afiliasi','affiliate','komisi','mitra','reseller','b2b','kolaborasi','proposal','lowongan','magang','melamar','freelancer','white-label'], ans:()=>[
    `Kami sangat terbuka untuk kolaborasi vendor B2B, *second shooter*, WCC, maupun *freelancer* proyek! Kirimkan portofolio atau proposal kerja sama ke ${S.vendor.email} atau DM ${S.vendor.ig}.`
  ]},

  // 10. Interaksi Harian & Meta
  { id:'meta_chat', kw:['ringkaskan','3 poin','robot','manusia asli','belum dijawab','ulasan','review','testimoni','keluhan','komplain'], ans:()=>[
    `Saya adalah **Smart Assistant** berbasis data usaha ${S.vendor.name} (bukan manusia, tapi terhubung langsung ke kalkulator & catatan studionya!).\nRingkasan 3 Poin Layanan:\n1. Paket foto terukur (${S.katalogLayanan.length} reguler, ${S.katalogVolume.length} volume, ${S.katalogFreelance.length} freelance).\n2. Transparansi harga berbasis HPP & margin aman.\n3. Jadwal, Task Manager, & Invoice JPEG/PDF dalam satu tempat.\nUlasan atau masukan resmi bisa dikirim ke ${S.vendor.email}.`
  ]}
];

const DEFAULT_AI_MODELS = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Default Utama)' },
  { id: 'gemini-helium', label: 'Gemini Helium (Fallback Cepat)' },
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Cepat & Stabil)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Super Ringan)' },
  { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Penalaran Tinggi)' }
];

function getAvailableAiModels() {
  const S = ctx.S;
  const cached = (S && S.cfg && Array.isArray(S.cfg.geminiModelsCache)) ? S.cfg.geminiModelsCache.filter(m => m && m.id) : [];
  return cached.length ? cached : DEFAULT_AI_MODELS;
}

function getActiveAiModel() {
  const S = ctx.S;
  const sel = String((S && S.cfg && S.cfg.geminiModel) || 'auto').trim();
  if (sel === 'custom') return String((S && S.cfg && S.cfg.geminiCustomModel) || 'gemini-4-hydrogen').trim();
  if (sel === 'auto' || !sel) {
    const avail = getAvailableAiModels();
    const preferred = avail.find(m => /hydrogen/i.test(m.id)) || avail.find(m => /helium/i.test(m.id)) || avail.find(m => /3\.8-flash|flash/i.test(m.id)) || avail[0];
    return (preferred && preferred.id) || 'gemini-4-hydrogen';
  }
  return sel;
}

function detectAdaptivePersona(qText) {
  const q = String(qText || '').toLowerCase();
  if (/(capek|lelah|burnout|stres|stress|bingung|pusing|semangat|curhat|komplain|marah|revisi\s*berat|tip\s*sehat|istirahat|kewalahan|takut|ragu)/.test(q)) return 'buddy';
  if (/(profit|laba|rugi|margin|hpp|modal|diskon|roi|target|omzet|omset|strategi|audit|biaya|overhead|break\s*even|harga\s*layak|naik\s*harga|pajak|analisa|analisis)/.test(q)) return 'strategist';
  return 'tactical_copilot';
}

function getPersonaLabel(p) {
  if (p === 'auto') return L('Otomatis (Adaptif)', 'Auto (Adaptive)');
  if (p === 'strategist') return 'Sharp Business Strategist';
  if (p === 'buddy') return 'Empathetic Studio Buddy';
  return 'Tactical Co-Pilot';
}

function getPersonaShort(p) {
  if (p === 'strategist') return 'Strategist';
  if (p === 'buddy') return 'Buddy';
  return 'Co-Pilot';
}

function getPersonaDesc(p) {
  if (p === 'auto') return L('Mendeteksi topik chat secara otomatis: pindah ke Strategist untuk profit/HPP/diskon, Buddy untuk situasi stres/komplain klien, dan Co-Pilot untuk draf WA/jadwal/teknis.', 'Automatically matches each chat topic: Strategist for profit/COGS/discounts, Buddy for stress or tense client moments, and Co-Pilot for WA drafts, schedules, and technical tasks.');
  if (p === 'strategist') return L('Tajam, analitis, berorientasi angka Rupiah, margin bersih, risiko biaya tersembunyi, dan ROI keputusan bisnis.', 'Sharp, analytical, focused on exact numbers, net margin, hidden cost risks, and business ROI.');
  if (p === 'buddy') return L('Hangat, suportif, tenang, membantu meredakan tekanan proyek dan menjaga ritme kerja sehat anti-burnout.', 'Warm, supportive, calm, helping defuse project pressure and maintain a sustainable anti-burnout pace.');
  return L('Ringkas, taktis, langsung bisa dieksekusi: cocok untuk draf WhatsApp, cek jadwal, SOP, dan panduan cepat Studio.', 'Concise, tactical, action-ready: ideal for WhatsApp drafts, schedule checks, SOPs, and quick Studio guidance.');
}

function buildPersonaInstruction(p) {
  if (p === 'strategist') return 'GAYA PERSONA — SHARP BUSINESS STRATEGIST: Gunakan nada tegas, objektif, analitis, dan berbasis angka. Soroti margin bersih, rasio pendapatan per jam, risiko biaya tersembunyi (gear overhead, revisi ekstra, transport), dan berikan 2–3 rekomendasi strategis berurutan berdasarkan dampak ROI tertinggi.';
  if (p === 'buddy') return 'GAYA PERSONA — EMPATHETIC STUDIO BUDDY: Gunakan nada hangat, tenang, suportif, dan membumi tanpa menggurui. Validasi beban kerja/situasi klien terlebih dahulu dalam 1 kalimat tulus, lalu pecah masalah menjadi langkah kecil yang ringan, realistis, dan ramah ritme kerja anti-burnout.';
  return 'GAYA PERSONA — TACTICAL CO-PILOT: Gunakan nada profesional-ramah, ringkas, dan langsung bisa dieksekusi. Mulai dari inti jawaban/angka paling penting, lanjutkan dengan langkah konkret atau draf siap kirim, dan arahkan ke menu tepat di Smart FG.';
}

function formatAiMsgHtml(raw) {
  const safe = esc(String(raw || ''));
  const lines = safe.split(/\r?\n/);
  let out = '', inList = false;
  const inlineFmt = (s) => s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const mBullet = ln.match(/^\s*[-*•]\s+(.+)$/);
    if (mBullet) {
      if (!inList) { out += '<ul>'; inList = true; }
      out += `<li>${inlineFmt(mBullet[1])}</li>`;
    } else {
      if (inList) { out += '</ul>'; inList = false; }
      if (ln.trim()) out += `<p>${inlineFmt(ln)}</p>`;
    }
  }
  if (inList) out += '</ul>';
  return out || `<p>${inlineFmt(safe)}</p>`;
}

let AI_MODELS_LOADING = false;
let AI_MODELS_STATUS = '';
async function refreshAiModelsFromApi() {
  if (AI_MODELS_LOADING) return;
  const S = ctx.S;
  const key = (S.cfg.geminiKey || '').trim();
  const gasUrl = Validate.gasUrl(S.cfg.gasUrl);
  const tok = getAppToken();
  if (!key && !gasUrl) {
    AI_MODELS_STATUS = L('Isi Gemini API Key atau Apps Script URL dulu.', 'Enter a Gemini API Key or Apps Script URL first.');
    render();
    return;
  }
  AI_MODELS_LOADING = true;
  AI_MODELS_STATUS = L('Memuat daftar model live dari Google AI Studio...', 'Fetching live model list from Google AI Studio...');
  render();
  let rawModels = [];
  let errTxt = '';
  try {
    if (key && navigator.onLine) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tmr = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
      try {
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key), { signal: ctrl ? ctrl.signal : undefined });
        const data = await res.json();
        if (res.ok && Array.isArray(data.models)) rawModels = data.models;
        else errTxt = (data && data.error && data.error.message) || ('HTTP ' + res.status);
      } finally { if (tmr) clearTimeout(tmr); }
    }
    if (!rawModels.length && gasUrl && navigator.onLine) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tmr = ctrl ? setTimeout(() => ctrl.abort(), 15000) : null;
      try {
        const res = await fetch(gasUrl, {
          method: 'POST',
          signal: ctrl ? ctrl.signal : undefined,
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'LIST_MODELS', role: S.roleMode, ownerPin: S.ownerPin, appToken: tok, token: tok, apiKey: key })
        });
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.models)) rawModels = data.models;
        else if (!errTxt) errTxt = (data && (data.error || data.message)) || ('HTTP ' + res.status);
      } finally { if (tmr) clearTimeout(tmr); }
    }
  } catch (e) {
    errTxt = (e && e.name === 'AbortError') ? L('Timeout saat menghubungi Google AI Studio.', 'Timed out contacting Google AI Studio.') : sanitizeDiagText(e && e.message ? e.message : e);
  }
  AI_MODELS_LOADING = false;
  if (rawModels.length) {
    const filtered = rawModels
      .filter(m => {
        const id = String((m && (m.id || m.name)) || '').replace(/^models\//, '');
        const methods = m.supportedGenerationMethods || ['generateContent'];
        if (!id || !/gemini/i.test(id)) return false;
        if (!methods.includes('generateContent')) return false;
        if (/(embedding|imagen|veo|tts|live|transcribe|aqa|robotics|audio|image|nano-banana|computer-use|customtools|omni|decision|cyber)/i.test(id)) return false;
        return true;
      })
      .map(m => {
        const id = String(m.id || m.name).replace(/^models\//, '');
        const disp = String(m.displayName || id).trim();
        const label = disp && disp !== id ? disp : id;
        return { id, label };
      })
      .sort((a, b) => {
        const score = (id) => {
          let sc = 0;
          if (/gemini-4/i.test(id)) sc += 400;
          else if (/gemini-3\.8/i.test(id)) sc += 380;
          else if (/gemini-3\.7/i.test(id)) sc += 370;
          else if (/gemini-3\.6/i.test(id)) sc += 360;
          else if (/gemini-3\.5/i.test(id)) sc += 350;
          else if (/gemini-3/i.test(id)) sc += 300;
          else if (/gemini-2\.5/i.test(id)) sc += 250;
          if (/hydrogen/i.test(id)) sc += 40;
          if (/flash/i.test(id)) sc += 25;
          if (/neon|pro|argon/i.test(id)) sc += 15;
          if (/lite/i.test(id)) sc += 5;
          if (/cyber|preview/i.test(id)) sc -= 15;
          return sc;
        };
        return score(b.id) - score(a.id);
      });
    const uniq = [];
    const seen = new Set();
    filtered.forEach(m => { if (!seen.has(m.id)) { seen.add(m.id); uniq.push(m); } });
    if (uniq.length) {
      S.cfg.geminiModelsCache = uniq.slice(0, 30);
      S.cfg.geminiModelsFetchedAt = new Date().toLocaleTimeString(S.lang === 'en' ? 'en-US' : 'id-ID', { hour: '2-digit', minute: '2-digit' });
      save('ai_models_sync');
      AI_MODELS_STATUS = L(`${uniq.length} model aktif disinkronkan dari AI Studio (${S.cfg.geminiModelsFetchedAt}).`, `${uniq.length} active models synced from AI Studio (${S.cfg.geminiModelsFetchedAt}).`);
      pushStack(L('Model Gemini Diperbarui','Gemini Models Updated'), `${uniq.length} model aktif`, 'ok');
    } else {
      AI_MODELS_STATUS = L('Tidak ada model teks generateContent ditemukan.', 'No generateContent text models found.');
    }
  } else {
    AI_MODELS_STATUS = errTxt ? L(`Gagal memuat model: ${errTxt}`, `Failed to load models: ${errTxt}`) : L('Gagal memuat daftar model.', 'Failed to fetch model list.');
  }
  render();
}

let AI_LAST_OPENERS = [], AI_LAST_TONE = 'soft', AI_ACTIVE_MODEL = '';
function getAppToken() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;
 const au = safeStorageGet(AUTH_KEY, null); return String((S.cfg && S.cfg.appToken) || (au && au.appToken) || '').trim(); }
function isDraftOrClientMsg(txt) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;
 const s = String(txt||''); if (s.startsWith('⚠️')) return false; return /(variasi hangat|variasi tegas|versi ringkas 1 paragraf|draf pesan|draf wa|balasan klien|plan b|permisi|selamat pagi\/siang|halo\s+[a-z0-9]+)/i.test(s); }
function isInvoiceRelevant(txt) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;
 const s = String(txt||''); if (s.startsWith('⚠️')) return false; return /(invoice|tagihan|pelunasan|penawaran|rp\s*[0-9]{3,})/i.test(s); }
function stripMdForCopy(txt) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  return String(txt || '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
function trackAiOpener(replyText) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const first = String(replyText || '').split(/[\n.!?]/)[0].trim().slice(0, 90);
  if (first) { AI_LAST_OPENERS.push(first); if (AI_LAST_OPENERS.length > 5) AI_LAST_OPENERS.shift(); }
}
function buildAiLiveContext() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  return window.SmartLogAI.buildAiLiveContext({
    S, APP_VERSION, ACTIVE_CLIENT_ID, isClient, computeSopState, rp, localDateStr, getSetupMetrics
  });
}
function answerAssistantRichLocal(qText, opts = {}) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  return window.SmartLogAI.answerAssistantRichLocal({
    S, APP_VERSION, ACTIVE_CLIENT_ID, isClient, computeSopState,
    AI_LAST_OPENERS, AI_LAST_TONE, rp, localDateStr, getSetupMetrics
  }, qText, opts);
}

async function sendAiQuery(qText, opts = {}) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const histSnap = AI_MSGS.filter(m => !m.typing && m.text).slice(-10).map(m => ({ role: m.role === 'usr' ? 'user' : 'model', text: m.text }));
  AI_MSGS.push({ role:'usr', text:qText });
  const gasUrl = Validate.gasUrl(S.cfg.gasUrl);
  const key = (S.cfg.geminiKey || '').trim();
  const mdl = getActiveAiModel();
  const personaMode = S.cfg.aiPersona || 'auto';
  const persona = personaMode === 'auto' ? detectAdaptivePersona(qText) : personaMode;
  const curHr = new Date().getHours();
  const tok = getAppToken();
  const aiTimeoutMs = Math.min(60, Math.max(12, Number(S.cfg && S.cfg.aiTimeoutSec) || 35)) * 1000;
  let gasErrMsg = '';
  if (opts.refineMode === 'tone_toggle') AI_LAST_TONE = AI_LAST_TONE === 'soft' ? 'firm' : 'soft';

  if (!AI_FALLBACK_MODE && gasUrl && navigator.onLine) {
    AI_MSGS.push({ role:'bot', typing:true, personaUsed:persona, personaMode, text:L('Menyusun jawaban...','Thinking...') });
    render();
    const _gasCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const _gasTmr = _gasCtrl ? setTimeout(() => _gasCtrl.abort(), aiTimeoutMs) : null;
    try {
      const ctxStr = buildAiLiveContext();
      const res = await fetch(gasUrl, {
        method:'POST',
        signal:_gasCtrl ? _gasCtrl.signal : undefined,
        headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify({
          action:'ASK_ASSISTANT',
          role:S.roleMode,
          ownerPin:S.ownerPin,
          appToken:tok,
          token:tok,
          apiKey:key,
          model:mdl,
          persona,
          personaMode,
          context:ctxStr,
          history:histSnap,
          avoidOpenings:AI_LAST_OPENERS,
          currentHour:curHr,
          refineMode:opts.refineMode||'',
          question:qText
        })
      });
      const data = await res.json();
      if (data && data.ok && data.reply) {
        trackAiOpener(data.reply);
        AI_ACTIVE_MODEL = data.modelUsed || mdl;
        AI_MSGS[AI_MSGS.length-1] = { role:'bot', text:data.reply, modelUsed:AI_ACTIVE_MODEL, personaUsed:persona, personaMode, engine:'gemini' };
        render(); const box=$('.ai-box'); if(box)box.scrollTop=box.scrollHeight; return;
      }
      gasErrMsg = sanitizeDiagText((data && (data.error || data.message)) || ('HTTP ' + res.status + ' dari Apps Script'));
      logDiag('er','GAS_AI',gasErrMsg);
    } catch (e) {
      gasErrMsg = (e && e.name === 'AbortError')
        ? L(`Timeout (${Math.round(aiTimeoutMs/1000)}d) ke Apps Script`,`Timeout (${Math.round(aiTimeoutMs/1000)}s) reaching Apps Script`)
        : sanitizeDiagText((e && e.message) ? e.message : 'Gagal terhubung ke Apps Script');
      logDiag('er','GAS_AI',gasErrMsg);
    } finally {
      if (_gasTmr) clearTimeout(_gasTmr);
    }
    AI_MSGS.pop();
  }

  if (!AI_FALLBACK_MODE && key && navigator.onLine) {
    AI_MSGS.push({ role:'bot', typing:true, personaUsed:persona, personaMode, text:L('Menyusun jawaban...','Thinking...') });
    render();
    const ctxStr = buildAiLiveContext();
    let reply = null;
    const sysText = `${buildPersonaInstruction(persona)}\nBahasa: ${S.lang==='en'?'English':'Indonesian'}. Jam lokal: ${curHr}:00. Hindari pembuka: ${AI_LAST_OPENERS.join(' | ')}.`;
    const contents = histSnap.map(h => ({ role: h.role, parts: [{ text: h.text }] }));
    contents.push({ role: 'user', parts: [{ text: `TELEMETRI STUDIO:\n${ctxStr}\n\nPERTANYAAN:\n${qText}` }] });
    let usedDirectMdl = mdl;
    const liveIds = getAvailableAiModels().map(m => m.id);
    const tryChain = [mdl, 'gemini-4-hydrogen', 'gemini-helium', 'gemini-3.8-flash', 'gemini-3.5-flash-lite', ...liveIds.slice(0, 2)].filter((v,i,a)=>v&&a.indexOf(v)===i);
    for (const tryMdl of tryChain) {
      const _dirCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const _dirTmr = _dirCtrl ? setTimeout(() => _dirCtrl.abort(), Math.min(aiTimeoutMs, 20000)) : null;
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(tryMdl)}:generateContent?key=${encodeURIComponent(key)}`, {
          method:'POST',
          signal:_dirCtrl ? _dirCtrl.signal : undefined,
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({ systemInstruction: { parts: [{ text: sysText }] }, contents, generationConfig: { temperature: persona === 'strategist' ? 0.55 : (persona === 'buddy' ? 0.85 : 0.72), topP: 0.92, maxOutputTokens: 2048 } })
        });
        const data = await res.json();
        if (data?.candidates?.[0]?.content?.parts?.[0]?.text) { reply = data.candidates[0].content.parts[0].text; usedDirectMdl = tryMdl; break; }
      } catch (_) {} finally {
        if (_dirTmr) clearTimeout(_dirTmr);
      }
    }
    if (reply) {
      trackAiOpener(reply);
      AI_ACTIVE_MODEL = usedDirectMdl;
      AI_MSGS[AI_MSGS.length - 1] = { role:'bot', text:reply, modelUsed:usedDirectMdl, personaUsed:persona, personaMode, engine:'gemini' };
      render(); const box=$('.ai-box'); if(box)box.scrollTop=box.scrollHeight; return;
    }
    AI_MSGS.pop();
  }

  const locReply = answerAssistantRichLocal(qText, Object.assign({}, opts, { history: histSnap }));
  const errPrefix = gasErrMsg ? `⚠️ ${L('Gemini API Gagal','Gemini API Failed')}: ${gasErrMsg}\n\n` : '';
  trackAiOpener(locReply);
  AI_ACTIVE_MODEL = 'Local Smart Engine';
  AI_MSGS.push({ role:'bot', text: errPrefix + locReply, modelUsed:'Local Smart Engine' });
  render();
  const box = $('.ai-box'); if (box) box.scrollTop = box.scrollHeight;
}

function renderAssistant() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (isGuest()) return `<div class="card"><div class="pv wn">${t('maskedNotice')}</div></div>`;
  const clientMode = isClient();
  const activeJobs = clientMode ? [] : (S.jobs||[]).filter(j => !j.isDeleted);
  const now = new Date(), revMo = clientMode ? 0 : activeJobs.filter(j => new Date(j.ts).getMonth()===now.getMonth() && new Date(j.ts).getFullYear()===now.getFullYear()).reduce((a,b)=>a+(+b.income||0),0);
  const unpaidCnt = clientMode ? 0 : activeJobs.filter(j => j.status==='Draft').length;
  const pubPkgCnt = (S.katalogLayanan||[]).filter(k => k.showPublic !== false).length;
  const aiOnline = !AI_FALLBACK_MODE && navigator.onLine && (!!(S.cfg.geminiKey||'').trim() || !!S.cfg.hasBackendAiKey || !!Validate.gasUrl(S.cfg.gasUrl));
  const mdlName = AI_ACTIVE_MODEL || getActiveAiModel();
  const isLocalFallback = mdlName === 'Local Smart Engine';
  const shortcuts = clientMode ? [
    [L('Paket & Harga Publik','Public Packages'), L('Lihat daftar layanan resmi','View official services'), L('Apa saja paket dan harga layanan publik yang tersedia?','What public service packages and prices are available?')],
    [L('Cek Status Pesanan','Order Status'), L('Progres SOP & kuota foto','SOP progress & photo quota'), L('Cek status pesanan dan progres SOP saya saat ini','Check my current order status and SOP progress')],
    [L('Panduan Pilih Foto','Photo Selection'), L('Cara memilih foto favorit','How to pick favorite photos'), L('Bagaimana cara memilih foto favorit dari galeri proofing?','How do I select favorite photos from the proofing gallery?')],
    [L('Revisi & Proofing','Revision & Proofing'), L('Alur revisi & pengiriman final','Revision & final delivery flow'), L('Bagaimana alur revisi dan pengiriman file final tanpa watermark?','How do revisions and watermark-free final delivery work?')]
  ] : [
    [L('Diagnosa Profit & Target','Profit & Target Diag'), L('Tren bulanan & sisa target','MoM trend & remaining target'), L('Kenapa profit bulan ini turun dan cek sisa target hidup serta butuh berapa job lagi','Diagnose this month profit trend, remaining living target, and jobs needed')],
    [L('Simulasi Harga & Diskon','Price & Discount'), L('Uji batas aman diskon modal','Test safe discount margin'), L('Simulasi harga dan batas aman diskon 15% berdasarkan direct cost dan gear overhead','Simulate pricing and 15% discount safety based on direct cost and gear overhead')],
    [L('Draf WA & Negosiasi','WA Draft & Nego'), L('Pricelist, DP & penagihan','Pricelist, deposit & billing'), L('Buatkan draf pesan WhatsApp untuk kirim pricelist, negosiasi DP, dan penagihan pelunasan sopan','Draft WhatsApp messages for pricelist, deposit negotiation, and polite final billing')],
    [L('Radar Tagihan & Jadwal','Billing & Schedule'), L('Invoice belum lunas & jadwal','Unpaid invoices & busy week'), L('Jalankan radar tagihan invoice belum lunas dan kepadatan jadwal serta task minggu ini','Check unpaid invoices, schedule density, and open tasks this week')],
    [L('Panduan Studio & Ekspor','Studio & Export Guide'), L('Layout, font, bleed & PDF/PSD','Layout, fonts, bleed & exports'), L('Jelaskan fitur Studio Layout v6.3.9 dan cara ekspor proofing watermark PDF ke WA klien','Explain Studio Layout v6.3.9 features and watermarked proofing PDF export to WA')],
    [L('Audit Waktu & Sync','Time, SOP & Sync Audit'), L('Overrun jam, SLA 30j & storage','Overrun, 30h SLA & storage'), L('Audit waktu dan biaya serta cek status sinkronisasi dan kuota storage','Audit time/cost ratio and check sync queue and storage quota status')]
  ];
  const curPersonaCfg = (S.cfg && S.cfg.aiPersona) || 'auto';
  const expandSvg = AI_EXPANDED
    ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>`
    : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`;
  const sendSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`;
  return `<div class="ai-workspace">
    <div class="ai-shell ${AI_EXPANDED?'expanded':''}">
      <div class="card ai-chat-card" style="margin:0">
        <div class="ai-head">
          <div class="ai-head-left">
            <div class="ai-head-ico">${ic('bot',18)}</div>
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
                <h3 style="margin:0;font-size:15px">Smart Assistant ${hp('aiAssistant')}</h3>
                <span class="ai-status-pill ${aiOnline && !isLocalFallback ? 'is-live' : ''}">${aiOnline && !isLocalFallback ? `${esc(mdlName)}` : L('Mesin Lokal','Local Engine')}</span>
              </div>
              <div class="mu" style="font-size:11px;margin-top:1px">${L('Persona','Persona')}: <b>${esc(getPersonaLabel(curPersonaCfg))}</b></div>
            </div>
          </div>
          <div class="ai-head-acts">
            <button type="button" class="btn sm ghost ai-drawer-btn" data-a="toggleAiDrawer">${ic('list',14)} ${L('Pintasan','Shortcuts')}</button>
            <button type="button" class="btn sm ghost" data-a="clearAiChat">${ic('trash',14)} ${L('Bersihkan','Clear')}</button>
            <button type="button" class="btn sm ghost ai-expand-btn" data-a="toggleAiExpand">${expandSvg} ${AI_EXPANDED?L('Panel Kanan','Side Panel'):L('Perluas','Expand')}</button>
          </div>
        </div>
        <div class="ai-live-strip">
          ${clientMode
            ? `<span><b>${esc(S.vendor.name)}</b></span><span>·</span><span>${L('Paket Publik','Public Pkg')}: <b>${pubPkgCnt}</b></span><span>·</span><span>${navigator.onLine ? L('Online','Online') : L('Offline','Offline')}</span>`
            : `<span><b>${activeJobs.length}</b> ${L('Job','Jobs')}</span><span>·</span><span>${L('Omzet Bln','Monthly Rev')}: <b>${rp(revMo)}</b></span><span>·</span><span>Draft: <b>${unpaidCnt}</b></span><span>·</span><span>${L('Paket','Packages')}: <b>${S.katalogLayanan.length}</b></span>`}
        </div>
        <div class="ai-box">${(() => {
          const isOnlyWelcome = AI_MSGS.length === 1 && AI_MSGS[0].role === 'bot' && (!!AI_MSGS[0].isWelcome || /^Halo! Saya Smart Assistant/i.test(AI_MSGS[0].text || ''));
          if (isOnlyWelcome) {
            const heroIcos = [
              `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
              `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>`,
              `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
              `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
              `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`,
              `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`
            ];
            const heroTones = ['t-pr', 't-ok', 't-bl', 't-wn', 't-pr', 't-ok'];
            return `<div class="ai-hero">
              <div class="ai-hero-orb">${ic('bot', 26)}</div>
              <h2 class="ai-hero-title">${clientMode ? L('Ada yang bisa kami bantu?', 'How can we help you today?') : L('Mau analisa atau racik apa hari ini?', 'What should we analyze or draft today?')}</h2>
              <p class="ai-hero-sub">${clientMode
                ? L('Tanyakan daftar paket resmi, status SOP pesanan, atau panduan memilih foto favorit Anda.', 'Ask about official packages, your order SOP status, or how to pick your favorite photos.')
                : L('Terhubung langsung dengan data profit, paket, jadwal, dan alat studio Anda. Pilih pintasan di bawah atau ketik pertanyaan bebas.', 'Connected live to your profit, packages, schedule, and gear data. Pick a starter card below or type anything.')}</p>
              <div class="ai-hero-grid">${shortcuts.map((sc, idx) => `<button type="button" class="ai-hero-card" data-a="askAi" data-v="${esc(sc[2])}"><span class="ai-hero-cico ${heroTones[idx % heroTones.length]}">${heroIcos[idx % heroIcos.length]}</span><span class="ai-hero-ctxt"><b>${esc(sc[0])}</b><small>${esc(sc[1])}</small></span></button>`).join('')}</div>
            </div>`;
          }
          return AI_MSGS.map((m,i)=>{
            const isBot = m.role==='bot';
            const isWelc = !!m.isWelcome || (i === 0 && isBot && /^Halo! Saya Smart Assistant/i.test(m.text||''));
            const dispTxt = isWelc ? L('Halo! Saya Smart Assistant berbasis data bisnis Anda. Tanyakan soal profit bulan ini, layanan paling cuan, invoice belum lunas, atau draf WhatsApp klien.', 'Hi! I am Smart Assistant connected to your studio data. Ask about monthly profit, top services, unpaid invoices, or client WhatsApp drafts.') : m.text;
            const isDraft = isBot && !m.typing && !isWelc && isDraftOrClientMsg(m.text);
            const isInv = isBot && !m.typing && !isWelc && isInvoiceRelevant(m.text);
            const metaTag = isBot && !m.typing && !isWelc && (m.modelUsed || m.personaUsed)
              ? `<div class="ai-msg-meta">${m.modelUsed?`<span class="ai-meta-tag">${esc(m.modelUsed)}</span>`:''}${m.personaUsed?`<span class="ai-meta-tag">${m.personaMode==='auto'?'Auto · ':''}${esc(getPersonaShort(m.personaUsed))}</span>`:''}</div>`
              : '';
            const actsBar = (isDraft || isInv)
              ? `<div class="ai-acts-bar">${isDraft?`<button type="button" class="ai-act-btn" data-a="copyAiIdx" data-v="${i}">${ic('copy',12)} ${L('Salin Draf','Copy Draft')}</button><button type="button" class="ai-act-btn" data-a="aiRefine" data-v="${i}:compact1p">${ic('list',12)} ${L('Padatkan 1 Paragraf','Compact 1-Para')}</button><button type="button" class="ai-act-btn" data-a="aiRefine" data-v="${i}:tone_toggle">${ic('sliders',12)} ${L('Ubah Nada','Tone')}</button><button type="button" class="ai-act-btn" data-a="aiRefine" data-v="${i}:variation">${ic('sparkles',12)} ${L('Variasi Baru','Variation')}</button>`:''}${isInv?`<button type="button" class="ai-act-btn" data-a="aiToInv" data-v="${i}">${ic('file',12)} ${L('Ke Invoice','To Invoice')}</button>`:''}</div>`
              : '';
            const inner = m.typing
              ? `<div class="ai-typing-wrap"><div class="ai-typing"><span></span><span></span><span></span></div><span class="ai-typing-lbl">${esc(m.text || L('Menyusun jawaban...','Thinking...'))}${m.personaMode==='auto' && m.personaUsed ? ` (${esc(getPersonaShort(m.personaUsed))})` : ''}</span></div>`
              : (isBot ? `<div class="ai-md">${formatAiMsgHtml(dispTxt)}</div>` : `<div>${esc(dispTxt)}</div>`);
            return `<div class="ai-msg-row ${m.role}">${isBot?`<div class="ai-avatar">${ic('bot',14)}</div>`:''}<div class="ai-msg ${m.role}">${inner}${actsBar}${metaTag}</div></div>`;
          }).join('');
        })()}</div>
        ${AI_MSGS.length > 1 ? `<div class="ai-quick-chips">${shortcuts.map(sc=>`<button type="button" class="ai-chip" data-a="askAi" data-v="${esc(sc[2])}">${esc(sc[0])}</button>`).join('')}</div>` : ''}
        <form id="aiForm" class="ai-composer">
          <input id="aiInp" placeholder="${L('Tanya target profit, simulasi harga, atau draf WA...','Ask profit targets, pricing, or WA drafts...')}">
          <button type="submit" class="btn sm ai-send-btn">${sendSvg}<span>${L('Kirim','Send')}</span></button>
        </form>
      </div>
      <div class="ai-rail ${AI_DRAWER_OPEN?'open':''}">
        ${AI_DRAWER_OPEN?`<div style="display:flex;justify-content:flex-end;margin-bottom:8px"><button type="button" class="btn sm ghost" data-a="toggleAiDrawer">✕ ${L('Tutup','Close')}</button></div>`:''}
        <div class="card ai-rail-card" style="margin:0">
          <div class="ai-rail-head">
            <h3 style="font-size:13.5px;margin:0">${L('Konteks Data Langsung','Live Knowledge Context')}</h3>
            <span class="ai-status-pill ${aiOnline && !isLocalFallback ? 'is-live' : ''}" style="font-size:10px;padding:2px 7px">${aiOnline && !isLocalFallback ? 'Live' : 'Local'}</span>
          </div>
          ${clientMode
            ? `<div class="ai-kpi-grid"><div class="ai-kpi"><small>${L('Paket','Packages')}</small><b>${pubPkgCnt}</b></div><div class="ai-kpi"><small>Role</small><b>Client</b></div><div class="ai-kpi"><small>Status</small><b>${navigator.onLine?'Online':'Local'}</b></div></div>`
            : `<div class="ai-kpi-grid">
                <div class="ai-kpi"><small>Jobs</small><b>${activeJobs.length}</b></div>
                <div class="ai-kpi"><small>${L('Paket','Packages')}</small><b>${S.katalogLayanan.length}</b></div>
                <div class="ai-kpi"><small>${L('Alat','Gear')}</small><b>${S.gearOwned.length}</b></div>
                <div class="ai-kpi"><small>Draft</small><b>${unpaidCnt}</b></div>
                <div class="ai-kpi"><small>Booking</small><b>${S.bookings.length}</b></div>
                <div class="ai-kpi"><small>Tasks</small><b>${S.tasks.filter(t=>!t.done).length}</b></div>
              </div>`}
        </div>
        ${!clientMode ? `<div class="card ai-rail-card" style="margin:0">
          <div class="ai-rail-head"><h3 style="font-size:13.5px;margin:0">${L('Mesin & Persona Aktif','Active Engine & Persona')}</h3></div>
          <div class="ai-engine-box">
            <div class="ai-eng-row"><span>${L('Model','Model')}</span><b>${esc(mdlName)}</b></div>
            <div class="ai-eng-row"><span>${L('Persona','Persona')}</span><b>${esc(getPersonaLabel(curPersonaCfg))}</b></div>
          </div>
          <button type="button" class="btn sm ghost" style="width:100%;justify-content:center;margin-top:8px" data-a="goSettingsData">${ic('sliders',13)} ${L('Atur Model & Persona','Configure Model & Persona')}</button>
        </div>` : ''}
        <div class="card ai-rail-card" style="margin:0">
          <h3 style="font-size:13.5px;margin:0 0 10px">${clientMode ? L('Panduan Layanan Cepat','Quick Service Guide') : L('Sinyal Prioritas & Navigasi','Studio Pulse & Quick Jump')}</h3>
          ${clientMode
            ? `<div class="ai-pulse-list">
                <div class="ai-pulse-row"><span>${L('Paket Publik','Public Packages')}</span><b>${pubPkgCnt}</b></div>
                <div class="ai-pulse-row"><span>${L('Koneksi','Connection')}</span><b style="color:${navigator.onLine?'var(--ok)':'var(--wn)'}">${navigator.onLine?'Online':'Offline'}</b></div>
                <button type="button" class="btn sm ghost" style="width:100%;justify-content:center;margin-top:4px" data-a="go" data-v="catalog">${L('Buka Katalog Paket','Open Service Catalog')}</button>
              </div>`
            : (() => {
                const openTasks = (S.tasks||[]).filter(t => !t.done).length;
                const targetVal = (typeof calcMetrics === 'function' ? (calcMetrics(S.cfg).targetBulan || 0) : 0) || (+S.cfg.targetOmzet || 0);
                const pctGoal = targetVal > 0 ? Math.min(100, Math.round((revMo / targetVal) * 100)) : 0;
                return `<div class="ai-pulse-box">
                  <div class="ai-pulse-top">
                    <span>${L('Omzet Bulan Ini','Monthly Revenue')}</span>
                    <b>${rp(revMo)}</b>
                  </div>
                  ${targetVal > 0 ? `<div class="ai-pulse-bar"><i style="width:${pctGoal}%"></i></div><small class="mu">${pctGoal}% ${L('dari target','of target')} ${rp(targetVal)}</small>` : `<small class="mu">${L('Atur target bulanan di Settings > Pricing','Set monthly target in Settings > Pricing')}</small>`}
                </div>
                <div class="ai-pulse-list">
                  <div class="ai-pulse-row"><span>${L('Draft / Belum Lunas','Draft / Unpaid')}</span><span class="ai-pulse-pill ${unpaidCnt>0?'is-wn':'is-ok'}">${unpaidCnt > 0 ? unpaidCnt + ' ' + L('item','item(s)') : L('Aman','Clear')}</span></div>
                  <div class="ai-pulse-row"><span>${L('Booking Aktif','Active Bookings')}</span><b>${(S.bookings||[]).length}</b></div>
                  <div class="ai-pulse-row"><span>${L('Tugas Terbuka','Open Tasks')}</span><b>${openTasks}</b></div>
                </div>
                <div class="ai-jump-grid">
                  <button type="button" class="ai-jump-btn" data-a="go" data-v="inv">${ic('doc',13)} ${L('Invoice','Invoice')}</button>
                  <button type="button" class="ai-jump-btn" data-a="go" data-v="sched">${ic('cal',13)} ${L('Jadwal','Schedule')}</button>
                  <button type="button" class="ai-jump-btn" data-a="go" data-v="tasks">${ic('chk',13)} ${L('Tugas','Tasks')}</button>
                  <button type="button" class="ai-jump-btn" data-a="go" data-v="sum">${ic('chart',13)} ${L('Laporan','Reports')}</button>
                </div>`;
              })()}
        </div>
      </div>
    </div>
  </div>`;
}

function getPeriodJobs() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const now = new Date();
  return S.jobs.filter(j => {
    const d = new Date(j.ts);
    if (SUM_PERIOD === 'month') return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear();
    if (SUM_PERIOD === 'quarter') return Math.floor(d.getMonth()/3)===Math.floor(now.getMonth()/3) && d.getFullYear()===now.getFullYear();
    if (SUM_PERIOD === 'year') return d.getFullYear()===now.getFullYear();
    if (SUM_PERIOD === 'custom') {
      const ds = (j.eventDate || new Date(j.ts).toISOString().slice(0,10));
      return (!SUM_START || ds >= SUM_START) && (!SUM_END || ds <= SUM_END);
    }
    return true;
  });
}

function renderSummary() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (isGuest()) return `<div class="card"><div class="pv wn">${t('maskedNotice')}</div></div>`;
  const J = getPeriodJobs(), sum = (a,f)=>a.reduce((x,y)=>x+f(y),0);
  const totRev = sum(J,j=>j.income), totNet = sum(J,j=>j.net), totCost = sum(J,j=>j.cost), totHr = sum(J,j=>j.hours);
  const marginPct = totRev > 0 ? Math.min(100, Math.max(0, Math.round((totNet / totRev) * 100))) : 0;
  const avgNj = totHr > 0 ? totNet / totHr : 0, avgTicket = J.length ? totRev / J.length : 0;
  const mJ = J.filter(j=>j.mode==='Mandiri'||j.mode==='Volume'), fJ = J.filter(j=>j.mode==='Freelance'), dJ = J.filter(j=>j.status==='Draft');
  const r = 68, semi = Math.PI * r, dashOff = semi - (marginPct / 100) * semi;
  const bySvc = {}; J.forEach(j => { if(!bySvc[j.svc]) bySvc[j.svc]={rev:0,net:0,cnt:0}; bySvc[j.svc].rev+=j.income; bySvc[j.svc].net+=j.net; bySvc[j.svc].cnt++; });
  const svcList = Object.entries(bySvc).sort((a,b)=>b[1].rev-a[1].rev);
  const svcNames = [...new Set(J.map(j => j.svc))];
  const overrunRows = svcNames.map(name => { const sj=J.filter(j=>j.svc===name); const ovH=sum(sj,x=>x.estHours>0?(x.hours-x.estHours)/x.estHours:0)/sj.length; const ovC=sum(sj,x=>x.estCost>0?(x.cost-x.estCost)/x.estCost:0)/sj.length; const h=sum(sj,x=>x.hours); return { name, count:sj.length, ovH, ovC, nj:h>0?sum(sj,x=>x.net)/h:0 }; });
  return `<div class="guide-box">${L('<b>Laporan & Analitik Performa:</b> Pantau kesehatan margin laba (Gauge), arus kas per job, kontribusi layanan, dan Overrun.','<b>Performance Reports & Analytics:</b> Track profit margin health, cash flow, service share, and overruns.')} · ${L('Kapasitas','Capacity')}: <b>${Math.round((+(S.cfg&&S.cfg.hariKerja)||22)*(+(S.cfg&&S.cfg.jamHari)||8))}</b> ${L('jam/bln','hrs/mo')} · ${L('Kontingensi','Contingency')}: <b>${Math.round(((+(S.cfg&&S.cfg.kontingensi)||0)*100))}%</b>${isPrivacyActive()?` · <span class="bdg s-wn">${L('Privacy Mode Aktif','Privacy Mode On')}</span>`:''}</div>
    <div class="pills"><button type="button" class="pill ${SUM_PERIOD==='month'?'on':''}" data-a="sumPeriod" data-v="month">${t('periodMonth')}</button><button type="button" class="pill ${SUM_PERIOD==='quarter'?'on':''}" data-a="sumPeriod" data-v="quarter">${t('periodQuarter')}</button><button type="button" class="pill ${SUM_PERIOD==='year'?'on':''}" data-a="sumPeriod" data-v="year">${t('periodYear')}</button><button type="button" class="pill ${SUM_PERIOD==='all'?'on':''}" data-a="sumPeriod" data-v="all">${t('periodAll')}</button><button type="button" class="pill ${SUM_PERIOD==='custom'?'on':''}" data-a="sumPeriod" data-v="custom">${L('Rentang Custom','Custom Range')}</button></div>${SUM_PERIOD==='custom'?`<div class="card" style="margin:0 0 12px;padding:12px"><div class="g2"><label>${L('Dari Tanggal','From Date')}<input id="sumStart" type="date" value="${SUM_START}"></label><label>${L('Sampai Tanggal','To Date')}<input id="sumEnd" type="date" value="${SUM_END}"></label></div></div>`:''}
    ${(()=>{
      const nowD = new Date();
      const ymCur = nowD.getFullYear() + '-' + String(nowD.getMonth()+1).padStart(2,'0');
      const prevD = new Date(nowD.getFullYear(), nowD.getMonth()-1, 1);
      const ymPrev = prevD.getFullYear() + '-' + String(prevD.getMonth()+1).padStart(2,'0');
      const allJ = Array.isArray(S.jobs) ? S.jobs : [];
      const curRev = allJ.filter(x => String(x.eventDate||'').slice(0,7)===ymCur).reduce((a,b)=>a+(+b.income||0),0);
      const prevRev = allJ.filter(x => String(x.eventDate||'').slice(0,7)===ymPrev).reduce((a,b)=>a+(+b.income||0),0);
      const daysInMo = new Date(nowD.getFullYear(), nowD.getMonth()+1, 0).getDate();
      const dayNow = Math.max(1, nowD.getDate());
      const runRate = Math.round((curRev / dayNow) * daysInMo);
      const goalRev = Math.max(1, +(S.cfg && S.cfg.goalRevenue) || 5000000);
      const goalPct = Math.round((runRate / goalRev) * 100);
      const momPct = prevRev > 0 ? Math.round(((curRev - prevRev) / prevRev) * 100) : null;
      const momTxt = momPct === null ? L('Belum ada data bln lalu','No prior month data') : ((momPct >= 0 ? '+' : '') + momPct + '%');
      const momCls = momPct === null ? 's-mu' : (momPct >= 0 ? 's-ok' : 's-wn');
      return `<div class="card" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">
        <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center">
          <div><small class="mu">${L('Proyeksi Akhir Bulan (Run-Rate)','Month-End Run-Rate Projection')}</small><div style="font-size:16px;font-weight:700">${rp(runRate)} <span class="bdg ${goalPct>=100?'s-ok':'s-mu'}" style="font-size:10.5px">${goalPct}% ${L('target','goal')}</span></div></div>
          <div><small class="mu">${L('Tren vs Bulan Lalu (MoM)','Month-over-Month (MoM)')}</small><div style="font-size:15px;font-weight:700"><span class="bdg ${momCls}">${momTxt}</span></div></div>
        </div>
        <button type="button" class="btn sm ghost" data-a="exportReportCsv">${L('Ekspor Laporan CSV','Export Report CSV')}</button>
      </div>`;
    })()}
    ${(()=>{
      const cs = (window.SmartLogCalc && typeof window.SmartLogCalc.summarizeCashVsRevenue === 'function')
        ? window.SmartLogCalc.summarizeCashVsRevenue(S.payments || [], S.bookings || [], S.jobs || [])
        : { cashIn: 0, deferredDp: 0, omzetRecognized: 0, receivable: 0 };
      const payList = Array.isArray(S.payments) ? S.payments : [];
      const bkOpts = (Array.isArray(S.bookings) ? S.bookings : []).filter(b => b && b.status !== 'Batal');
      const tpLbl = tp => tp==='dp' ? 'DP' : tp==='installment' ? L('Cicilan','Installment') : tp==='final' ? L('Pelunasan','Final') : 'Refund';
      return `<div class="card" style="margin-bottom:14px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px">
          <h3 style="margin:0">${L('Uang Masuk, Uang Muka & Omzet','Cash-In, Deposits & Revenue')} ${hp('accrualCashSplit')}</h3>
          <span class="bdg s-mu" style="font-size:10.5px">${payList.length} ${L('transaksi','entries')}</span>
        </div>
        <div class="g4" style="gap:8px;margin-bottom:10px">
          <div class="mini-box"><small>${L('Uang Masuk (Kas)','Cash In')}</small><b>${rp(cs.cashIn)}</b></div>
          <div class="mini-box"><small>${L('Uang Muka Diterima','Deferred Deposits')}</small><b class="wn">${rp(cs.deferredDp)}</b></div>
          <div class="mini-box"><small>${L('Omzet Diakui','Recognized Revenue')}</small><b class="ok">${rp(cs.omzetRecognized)}</b></div>
          <div class="mini-box"><small>${L('Piutang Selesai','Receivables')}</small><b class="${cs.receivable>0?'er':'ok'}">${rp(cs.receivable)}</b></div>
        </div>
        ${bkOpts.length ? `<div class="g4" style="align-items:end;gap:8px">
          <label style="margin:0">${L('Booking','Booking')}<select id="payBookingId" style="margin:4px 0 0">${bkOpts.map(b=>`<option value="${esc(b.id)}">${esc(b.date)} · ${esc(b.title)}</option>`).join('')}</select></label>
          <label style="margin:0">${L('Jenis & Metode','Type & Method')}<div style="display:flex;gap:4px;margin-top:4px"><select id="payType" style="margin:0"><option value="dp">DP</option><option value="installment">${L('Cicilan','Installment')}</option><option value="final">${L('Pelunasan','Final')}</option><option value="refund">Refund</option></select><select id="payMethod" style="margin:0"><option>Transfer</option><option>QRIS</option><option>${L('Tunai','Cash')}</option></select></div></label>
          <label style="margin:0">${L('Nominal (Rp)','Amount (Rp)')}<div style="display:flex;gap:4px;margin-top:4px"><input id="payDate" type="date" value="${localDateStr()}" style="width:128px;margin:0"><input id="payAmount" class="rp-inp" type="text" inputmode="numeric" placeholder="500.000" style="flex:1;margin:0"></div></label>
          <button type="button" class="btn sm" style="width:100%" data-a="addPayment">${ic('plus',14)} ${L('Catat Bayar','Log Payment')}</button>
        </div>` : `<small class="mu">${L('Tambahkan booking terlebih dahulu untuk mencatat DP, cicilan, atau pelunasan.','Add a booking first to record deposits, installments, or final payments.')}</small>`}
        ${payList.length ? `<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--ln)">
          <small class="mu" style="display:block;margin-bottom:4px;font-weight:700">${L('Transaksi Terbaru','Recent Entries')}</small>
          ${payList.slice(0,5).map(p=>{
            const bk = (S.bookings||[]).find(x=>x && x.id===p.bookingId);
            return `<div class="srow" style="gap:6px;padding:4px 0;flex-wrap:wrap">
              <div style="flex:1;min-width:150px"><b>${esc(bk ? bk.title : p.bookingId)}</b> <small class="mu">${esc(p.date||'')} · ${tpLbl(p.type)} · ${esc(p.method||'')}</small></div>
              <b class="${p.type==='refund'?'er':'ok'}">${p.type==='refund'?'-':''}${rp(p.amount||0)}</b>
              <button type="button" class="ib" style="width:28px;height:28px" data-a="delPayment" data-v="${esc(p.id)}" aria-label="${L('Hapus','Delete')}">${ic('trash',13)}</button>
            </div>`;
          }).join('')}
        </div>` : ''}
      </div>`;
    })()}
    <div class="rep-top" style="margin-bottom:14px">
      <div class="card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">${L('Kesehatan Margin','Margin Health')} ${hp('marginLaba')}</h3><span class="bdg s-ok">${J.length} ${L('Job','Jobs')}</span></div><div class="arc-wrap"><svg width="180" height="100" viewBox="0 0 180 100"><path d="M 22 86 A 68 68 0 0 1 158 86" fill="none" stroke="var(--ln)" stroke-width="14" stroke-linecap="round"/><path d="M 22 86 A 68 68 0 0 1 158 86" fill="none" stroke="var(--pr)" stroke-width="14" stroke-linecap="round" style="stroke-dasharray:${semi.toFixed(1)};stroke-dashoffset:${dashOff.toFixed(1)}"/></svg><div class="arc-val"><b>${marginPct}%</b><small>${L('Margin Bersih','Net Margin')}</small></div></div><div class="mini-3"><div class="mini-box"><small>Mandiri</small><b>${rp(sum(mJ,x=>x.income))}</b></div><div class="mini-box"><small>Freelance</small><b>${rp(sum(fJ,x=>x.income))}</b></div><div class="mini-box"><small>Draft</small><b class="wn">${rp(sum(dJ,x=>x.income))}</b></div></div></div>
      <div class="card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><div><small class="mu">${L('Arus Kas Periode Ini','Period Cash Flow')}</small><div style="font-size:22px;font-weight:800">${rp(SUM_METRIC==='net'?totNet:SUM_METRIC==='cost'?totCost:totRev)}</div></div><div class="pills" style="margin:0"><button type="button" class="pill ${SUM_METRIC==='income'?'on':''}" data-a="sumMetric" data-v="income">${L('Omzet','Revenue')}</button><button type="button" class="pill ${SUM_METRIC==='net'?'on':''}" data-a="sumMetric" data-v="net">${L('Laba','Profit')}</button><button type="button" class="pill ${SUM_METRIC==='cost'?'on':''}" data-a="sumMetric" data-v="cost">${L('Biaya','Cost')}</button></div></div><div class="chart-box" style="height:210px"><canvas id="chMode"></canvas></div></div>
    </div>
    <div class="cols-eq" style="gap:14px">
      <div class="card" style="margin:0"><h3>${L('Kontribusi Omzet per Layanan','Revenue Share by Service')}</h3>${svcList.map(([nm,st])=>{const p=totRev>0?Math.round(st.rev/totRev*100):0;return `<div class="svc-bar"><div class="svc-bar-top"><b>${esc(nm)} <span class="mu">(${st.cnt})</span></b><span><b>${rp(st.rev)}</b> <small class="mu">(${p}%)</small></span></div><div class="prog"><i style="transform:scaleX(${(p/100).toFixed(3)})"></i></div></div>`;}).join('')||`<p class="mu">${L('Kosong.','Empty.')}</p>`}<div class="mini-3" style="margin-top:14px"><div class="mini-box"><small>${L('Rata-rata/Job','Avg/Job')}</small><b>${rp(avgTicket)}</b></div><div class="mini-box"><small>${L('Total Jam','Hours')}</small><b>${totHr.toFixed(1)}</b></div><div class="mini-box"><small>${L('Laba/Jam','Net/Hr')}</small><b class="ok">${rp(avgNj)}</b></div></div></div>
      <div class="card" style="margin:0"><h3>${L('Komposisi Modal vs Laba','Cost vs Profit Split')}</h3><div class="chart-box" style="height:220px"><canvas id="chComp"></canvas></div></div>
    </div>
    ${(()=>{
    const moMap = {};
    J.forEach(j => {
      const ym = String(j.eventDate || '').slice(0, 7) || 'Lainnya';
      if (!moMap[ym]) moMap[ym] = { ym, cnt:0, inc:0, net:0 };
      moMap[ym].cnt++; moMap[ym].inc += (+j.income||0); moMap[ym].net += (+j.net||0);
    });
    const moRows = Object.values(moMap).sort((a,b)=>b.ym.localeCompare(a.ym)).slice(0, 12);
    const avgInc = moRows.length ? moRows.reduce((a,b)=>a+b.inc,0)/moRows.length : 0;
    return `<div class="card"><h3>${L('Tren Bulanan (Pola Sepi vs Ramai)','Monthly Trend (Low vs Peak Season)')}</h3><div class="tbl-wrap"><table class="dt"><thead><tr><th>${L('Bulan','Month')}</th><th>${L('Job','Jobs')}</th><th>${L('Omzet','Revenue')}</th><th>${L('Laba Bersih','Net Profit')}</th><th>${L('Musim','Season')}</th></tr></thead><tbody>${moRows.map(r=>{
      const st = r.inc >= avgInc*1.2 ? ['s-ok',L('Ramai','Peak')] : r.inc <= avgInc*0.7 ? ['s-wn',L('Sepi','Low')] : ['s-mu',L('Normal','Normal')];
      return `<tr><td><b>${esc(r.ym)}</b></td><td class="num">${r.cnt}</td><td class="num">${rp(r.inc)}</td><td class="num">${rp(r.net)}</td><td><span class="bdg ${st[0]}">${st[1]}</span></td></tr>`;
    }).join('')||`<tr><td colspan="5" class="mu">${L('Belum ada data bulanan.','No monthly data yet.')}</td></tr>`}</tbody></table></div></div>`;
  })()}
    ${(()=>{
      const m = (typeof getSetupMetrics === 'function' ? getSetupMetrics() : null) || { totalOverhead: 0, gearDepr: 0 };
      const ohOnly = (S.overhead || []).filter(o => o && o.active).reduce((a, b) => a + (+b.amount || 0), 0);
      const deprMo = Number(m.gearDepr) || 0;
      const bepMo = ohOnly + deprMo;
      const allJ = Array.isArray(S.jobs) ? S.jobs : [];
      const allB = Array.isArray(S.bookings) ? S.bookings : [];
      const kat = Array.isArray(S.katalogLayanan) ? S.katalogLayanan : [];
      const jobIdSet = new Set(allJ.map(j => j && j.id).filter(Boolean));
      const estBookingVal = (b) => {
        const direct = Number(b.income || b.price || b.total || b.amount || 0);
        if (direct > 0) return direct;
        const svcNm = String(b.svc || '').trim().toLowerCase();
        if (svcNm) {
          const hit = kat.find(k => String(k.name || '').trim().toLowerCase() === svcNm);
          if (hit && Number(hit.publicPrice) > 0) return Number(hit.publicPrice);
        }
        const tl = String(b.title || '').toLowerCase();
        const hitTitle = kat.find(k => k.name && tl.includes(String(k.name).toLowerCase()));
        return hitTitle ? (Number(hitTitle.publicPrice) || 0) : 0;
      };
      const nowD = new Date();
      const locale = S.lang === 'en' ? 'en-US' : 'id-ID';
      const months = [];
      for (let i = 0; i < 12; i++) {
        const dt = new Date(nowD.getFullYear(), nowD.getMonth() + i, 1);
        const ym = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
        const lbl = dt.toLocaleDateString(locale, { month: 'short', year: '2-digit' });
        const realized = allJ
          .filter(j => j && String(j.eventDate || '').slice(0, 7) === ym)
          .reduce((a, b) => a + (+b.income || 0), 0);
        const projected = allB
          .filter(b => b && String(b.date || '').slice(0, 7) === ym && b.status !== 'Batal' && b.status !== 'Dibayar' && !(b.jobId && jobIdSet.has(b.jobId)))
          .reduce((a, b) => a + estBookingVal(b), 0);
        const total = realized + projected;
        const diffBep = total - bepMo;
        const isLow = bepMo > 0 ? total < bepMo : total === 0;
        const isPeak = bepMo > 0 ? total >= bepMo * 1.5 : total > 0;
        months.push({ ym, lbl, realized, projected, total, diffBep, isLow, isPeak });
      }
      const tot12Real = months.reduce((a, b) => a + b.realized, 0);
      const tot12Proj = months.reduce((a, b) => a + b.projected, 0);
      const tot12All = tot12Real + tot12Proj;
      const lowMonths = months.filter(x => x.isLow);
      const peakMonths = months.filter(x => x.isPeak);
      const maxVal = Math.max(bepMo * 1.25, ...months.map(x => x.total), 1);
      const bepLinePct = bepMo > 0 ? Math.min(92, Math.max(6, Math.round((bepMo / maxVal) * 100))) : 0;
      const lowNames = lowMonths.slice(0, 6).map(x => x.lbl).join(', ');
      const promoPayload = lowMonths.length
        ? `${lowNames} (${lowMonths.length} ${L('bulan di bawah BEP','months below BEP')})`
        : L('bulan sepi mendatang','upcoming slow months');
      return `<div class="card" id="cf12Card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <div>
            <h3 style="margin:0">${L('Proyeksi Cashflow 12 Bulan (Peak vs Low Season) &amp; BEP','12-Month Cashflow Projection (Peak vs Low Season) &amp; BEP')}</h3>
            <small class="mu">${L('Target Impas Bulanan (BEP) = Overhead Tetap Bulanan + Penyusutan Alat Bulanan','Monthly Break-Even (BEP) = Monthly Overhead + Monthly Gear Depreciation')}</small>
          </div>
          <button type="button" class="btn sm" data-a="askLowSeasonPromo" data-v="${esc(promoPayload)}" data-bep="${Math.round(bepMo)}">${ic('sparkles',14)} ${L('Buat Promo AI','Create AI Promo')}</button>
        </div>
        <div class="mini-3" style="margin-bottom:12px">
          <div class="mini-box"><small>${L('Target BEP / Bln','Monthly BEP')}</small><b>${rp(bepMo, true)}</b><div class="mu" style="font-size:10px">${L('Overhead','Overhead')}: ${rp(ohOnly, true)} · ${L('Susut','Depr')}: ${rp(deprMo, true)}</div></div>
          <div class="mini-box"><small>${L('Total 12 Bulan','12-Mo Total')}</small><b>${rp(tot12All, true)}</b><div class="mu" style="font-size:10px">${L('Real','Real')}: ${rp(tot12Real, true)} · ${L('Proyeksi','Proj')}: ${rp(tot12Proj, true)}</div></div>
          <div class="mini-box"><small>Low Season / Peak</small><b><span class="${lowMonths.length?'wn':'ok'}">${lowMonths.length}</span> ${L('Low','Low')} · <span class="ok">${peakMonths.length}</span> Peak</b><div class="mu" style="font-size:10px">${lowMonths.length ? L('Perlu promo pengisi jadwal','Needs filler promos') : L('Semua bulan di atas BEP','All months above BEP')}</div></div>
        </div>
        <div style="position:relative;height:150px;padding:12px 6px 24px;border:1px solid var(--bd);border-radius:12px;background:var(--pn2);margin-bottom:12px;display:flex;align-items:flex-end;gap:4px">
          ${bepMo > 0 ? `<div style="position:absolute;left:0;right:0;bottom:${24 + Math.round(bepLinePct * 1.04)}px;border-top:1.5px dashed #f59e0b;z-index:2;pointer-events:none"><span style="position:absolute;right:6px;top:-15px;font-size:10px;font-weight:700;color:#d97706;background:var(--pn2);padding:0 4px;border-radius:4px">BEP ${rp(bepMo, true)}</span></div>` : ''}
          ${months.map(x => {
            const hReal = Math.round((x.realized / maxVal) * 100);
            const hProj = Math.round((x.projected / maxVal) * 100);
            const tip = `${x.lbl}: ${rp(x.total, true)} (${L('Real','Real')}: ${rp(x.realized, true)}, ${L('Proy','Proj')}: ${rp(x.projected, true)})`;
            return `<div title="${esc(tip)}" style="flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;position:relative;min-width:0">
              <div style="width:100%;max-width:28px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;gap:1px">
                ${hProj > 0 ? `<div style="height:${Math.min(100, hProj)}%;background:${x.isLow?'#f59e0b':'#8b5cf6'};opacity:.75;border-radius:4px 4px 0 0"></div>` : ''}
                ${hReal > 0 ? `<div style="height:${Math.min(100, hReal)}%;background:${x.isLow?'#ef4444':'#10b981'};border-radius:${hProj>0?'0':'4px 4px 0 0'}"></div>` : ''}
                ${hReal === 0 && hProj === 0 ? `<div style="height:2px;background:var(--ln);border-radius:2px"></div>` : ''}
              </div>
              <span style="position:absolute;bottom:-20px;font-size:9.5px;color:${x.isLow?'#d97706':'var(--mu)'};font-weight:${x.isLow?'700':'500'};white-space:nowrap">${esc(x.lbl)}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="tbl-wrap"><table class="dt"><thead><tr><th>${L('Bulan','Month')}</th><th>${L('Terrealisasi (Jobs)','Realized (Jobs)')}</th><th>${L('Proyeksi (Bookings)','Projected (Bookings)')}</th><th>${L('Total','Total')}</th><th>${L('vs BEP','vs BEP')}</th><th>Status</th></tr></thead><tbody>${months.map(x => {
          const stCls = x.isLow ? 's-wn' : (x.isPeak ? 's-ok' : 's-mu');
          const stLbl = x.isLow ? L('Low Season Alert','Low Season Alert') : (x.isPeak ? L('Peak Season','Peak Season') : L('Normal / Aman','Normal / Safe'));
          return `<tr><td><b>${esc(x.lbl)}</b></td><td class="num">${rp(x.realized, true)}</td><td class="num">${rp(x.projected, true)}</td><td class="num"><b>${rp(x.total, true)}</b></td><td class="num ${x.diffBep<0?'er':'ok'}">${x.diffBep>=0?'+':''}${rp(x.diffBep, true)}</td><td><span class="bdg ${stCls}">${stLbl}</span></td></tr>`;
        }).join('')}</tbody></table></div>
      </div>`;
    })()}
    <div class="card"><h3>${L('Overrun per Layanan / Peran','Overrun by Service / Role')} ${hp('overrun')}</h3><div class="tbl-wrap"><table class="dt"><thead><tr><th>${L('Layanan','Service')}</th><th>${L('Job','Jobs')}</th><th>${L('Overrun Jam','Hr Overrun')}</th><th>${L('Overrun Biaya','Cost Overrun')}</th><th>${L('Laba/Jam','Net/Hr')}</th><th>${L('Saran','Advice')}</th></tr></thead><tbody>${overrunRows.map(r=>`<tr><td><b>${esc(r.name)}</b></td><td class="num">${r.count}</td><td class="num ${r.ovH>0.2?'er':'ok'}">${pct(r.ovH)}</td><td class="num ${r.ovC>0.2?'er':'ok'}">${pct(r.ovC)}</td><td class="num">${rp(r.nj)}</td><td><span class="bdg s-${r.ovH>0.2?'wn':'ok'}">${r.ovH>0.2?L('Naikkan estimasi','Raise est.'):'OK'}</span></td></tr>`).join('')||`<tr><td colspan="6" class="mu">${L('Belum ada data job pada periode ini.','No jobs in this period.')}</td></tr>`}</tbody></table></div></div>`;
}
function initCharts() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  Object.values(CHARTS).forEach(ch => { try { ch.destroy(); } catch (e) {} }); CHARTS = {}; ctx.CHARTS = CHARTS;
  if (isGuest()) return;
  if (typeof Chart === 'undefined') {
    const Jf = getPeriodJobs().slice(0, 6).reverse();
    const c1p = $('#chMode')?.parentElement, c2p = $('#chComp')?.parentElement;
    if (c1p) {
      const mx = Math.max(1, ...Jf.map(j => +j[SUM_METRIC] || 0));
      c1p.innerHTML = Jf.length ? `<svg viewBox="0 0 320 130" style="width:100%;height:auto">${Jf.map((j,i)=>{const v=Math.max(0,+j[SUM_METRIC]||0),h=Math.round((v/mx)*88),x=16+i*50;return `<rect x="${x}" y="${102-h}" width="32" height="${h}" rx="5" fill="var(--pr,#7c5dfa)" opacity=".85"/><text x="${x+16}" y="120" text-anchor="middle" fill="var(--mu,#999)" font-size="9">${esc(j.title.slice(0,6))}</text>`;}).join('')}</svg>` : `<p class="mu">${L('Belum ada data grafik.','No chart data.')}</p>`;
    }
    if (c2p) {
      const totCost = Jf.reduce((a,j)=>a+j.cost,0), totNet = Math.max(0, Jf.reduce((a,j)=>a+j.net,0)), totAll = Math.max(1, totCost + totNet);
      const pCost = Math.round((totCost/totAll)*100);
      c2p.innerHTML = `<div style="padding:18px 0"><div style="height:16px;border-radius:99px;overflow:hidden;display:flex;background:var(--pn2)"><div style="width:${pCost}%;background:#EE7755"></div><div style="flex:1;background:#10b981"></div></div><div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px"><span>${L('Biaya','Cost')}: ${pCost}%</span><span>${L('Laba','Profit')}: ${100-pCost}%</span></div></div>`;
    }
    return;
  }
  const J = getPeriodJobs().slice().reverse(), sum = (a,f)=>a.reduce((x,y)=>x+f(y),0);
  const txtCol = getComputedStyle(document.documentElement).getPropertyValue('--mu').trim() || '#999', accCol = getComputedStyle(document.documentElement).getPropertyValue('--pr').trim() || '#6a47e0';
  const c1 = $('#chMode'), c2 = $('#chComp');
  const privOn = isPrivacyActive();
  if (c1) { const labels=J.length?J.map(j=>j.title.slice(0,14)):['-'], vals=J.length?J.map(j=>SUM_METRIC==='net'?Math.round(j.net):SUM_METRIC==='cost'?j.cost:j.income):[0], barCol=SUM_METRIC==='net'?'#12a97a':SUM_METRIC==='cost'?'#f2b45a':accCol; CHARTS.m=new Chart(c1,{type:'bar',data:{labels,datasets:[{label:'Val',data:vals,backgroundColor:barCol,borderRadius:10,maxBarThickness:44}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:privOn?{callbacks:{label:()=>'Rp •••••••'}}:{}},scales:{x:{grid:{display:false},ticks:{color:txtCol}},y:{ticks:{color:txtCol,callback:v=>privOn?'•••':v}}}}}); }
  if (c2) { const dc=sum(J,x=>x.cost), net=Math.max(0,sum(J,x=>x.net)), oh=Math.max(0,sum(J,x=>x.income)-dc-net); CHARTS.c=new Chart(c2,{type:'doughnut',data:{labels:[L('Biaya Langsung','Direct Cost'),L('Overhead & Fee','Overhead & Fees'),L('Laba Bersih','Net Profit')],datasets:[{data:[dc,oh,net],backgroundColor:['#EE7755','#8b5cf6','#10b981'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,cutout:'66%',plugins:{legend:{position:'bottom',labels:{color:txtCol}},tooltip:privOn?{callbacks:{label:(cx)=>`${cx.label}: Rp •••••••`}}:{}}}}); }
}

function renderNotif() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const alerts = getSystemAlertsAndSOPs();
  const curLvl = window._slAlertLvl || 'all';
  const cntEr = alerts.filter(a => a.lvl === 'er').length;
  const cntWn = alerts.filter(a => a.lvl === 'wn').length;
  const cntIn = alerts.filter(a => a.lvl !== 'er' && a.lvl !== 'wn').length;
  const filtAlerts = curLvl === 'all' ? alerts : (curLvl === 'er' ? alerts.filter(a => a.lvl === 'er') : (curLvl === 'wn' ? alerts.filter(a => a.lvl === 'wn') : alerts.filter(a => a.lvl !== 'er' && a.lvl !== 'wn')));
  const conflicts = Array.isArray(S._conflicts) ? S._conflicts : [];
  const conflictHtml = conflicts.length ? `<div class="card" style="border-color:rgba(245,158,11,.55)"><h3>${ic('alert',17)} ${L('Konflik Edit Lintas Perangkat','Cross-Device Edit Conflicts')} (${conflicts.length})</h3><p class="mu" style="font-size:12.5px;margin:0 0 10px">${L('Dua perangkat mengubah kolom yang sama saat offline. Pilih nilai yang sah agar data seragam:','Two devices edited the same field offline. Choose the authoritative value:')}</p><ul>${conflicts.map(cf => `<li class="row" style="align-items:flex-start"><div class="rb"><b>${esc(cf.title)} · <code>${esc(cf.field)}</code></b><div class="g2" style="margin:8px 0;gap:8px"><div class="pv" style="padding:8px 10px;font-size:12px"><div class="mu">${L('Perangkat Ini','This Device')}</div><b>${esc(String(cf.localVal))}</b></div><div class="pv" style="padding:8px 10px;font-size:12px"><div class="mu">${L('Versi Cloud','Cloud Version')}</div><b>${esc(String(cf.serverVal))}</b></div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-a="resolveConflictLocal" data-v="${esc(cf.id)}">${L('Pakai Versi Saya','Use Mine')}</button><button type="button" class="btn sm ghost" data-a="resolveConflictServer" data-v="${esc(cf.id)}">${L('Pakai Versi Cloud','Use Cloud')}</button></div></div></li>`).join('')}</ul></div>` : '';
  return `<div class="guide-box">${L('<b>Audit Bisnis & Prosedur SOP Otomatis:</b> Sistem memindai tugas terlambat, job di bawah target laba/jam, piutang draft, dan umur alat secara real-time, lengkap dengan SOP pencegahan serta tombol tindakan cepat.','<b>Automated Business Audit & SOPs:</b> Scans overdue tasks, low-margin jobs, unbilled drafts, and gear lifespan with concrete prevention and recovery actions.')}</div>
    <div class="card"><h3>${ic('alert',17)} ${L('Audit Bisnis & Saran Prosedural','Business Audit & SOP Alerts')} (${filtAlerts.length}/${alerts.length})</h3>
      <div class="pills" style="margin-bottom:10px">
        <button type="button" class="pill ${curLvl==='all'?'on':''}" data-a="setAlertLvl" data-v="all">${L('Semua','All')} (${alerts.length})</button>
        <button type="button" class="pill ${curLvl==='er'?'on':''}" data-a="setAlertLvl" data-v="er">${L('Kritis','Critical')} (${cntEr})</button>
        <button type="button" class="pill ${curLvl==='wn'?'on':''}" data-a="setAlertLvl" data-v="wn">${L('Peringatan','Warning')} (${cntWn})</button>
        <button type="button" class="pill ${curLvl==='info'?'on':''}" data-a="setAlertLvl" data-v="info">${L('Info','Info')} (${cntIn})</button>
      </div>
      <ul>${filtAlerts.map(a=>`<li class="row" style="align-items:flex-start"><span class="ico c-${a.lvl==='er'?'wn':a.lvl}">${ic('alert',16)}</span><div class="rb"><b>${esc(a.title)}</b><small style="margin-top:2px">${esc(a.desc)}</small><div class="pv" style="margin:8px 0 6px;padding:10px 12px;font-size:12.5px"><div style="color:var(--pr);margin-bottom:4px"><b>${esc(a.prevent)}</b></div><div style="color:var(--ok)"><b>${esc(a.remedy)}</b></div></div>${a.act?`<button type="button" class="btn sm ghost" data-a="${a.act}" data-v="${esc(a.val||'')}">${esc(a.btn)}</button>`:''}</div></li>`).join('')||`<li class="mu">${curLvl==='all'?L('Semua metrik sehat! Tidak ada temuan audit saat ini.','All metrics look healthy! No audit alerts right now.'):L('Tidak ada temuan pada filter tingkat ini.','No alerts match this severity filter.')}</li>`}</ul></div>
    <div class="card"><h3>${L('Riwayat Notifikasi','Notification History')} (${S.notifs.length})</h3><button type="button" class="btn sm ghost" style="margin-bottom:8px" data-a="clearNotifs">${L('Bersihkan','Clear')}</button><ul>${S.notifs.map(n=>`<li class="row"><div class="rb"><b>${esc(n.t)}</b><small>${esc(n.msg)} · ${tm(n.ts, S.lang)}</small></div></li>`).join('')||`<li class="mu">${L('Kosong.','Empty.')}</li>`}</ul></div>
    <div class="card">
      <h3>${L('Status Keamanan, Sesi & Backup','Security, Session & Backup Status')}</h3>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
        <button type="button" class="btn sm ghost" data-a="go" data-v="settings">${L('Buka Settings','Open Settings')}</button>
        <button type="button" class="btn sm ghost" data-a="go" data-v="log">${L('Buka Log Job','Open Job Log')}</button>
        <button type="button" class="btn sm ghost" data-a="go" data-v="tasks">${L('Buka Tugas','Open Tasks')}</button>
        <button type="button" class="btn sm ghost" data-a="go" data-v="sum">${L('Buka Laporan','Open Reports')}</button>
      </div>
      <div class="g3" style="font-size:12.5px">
        <div><small class="mu">${L('Auto-Lock Privasi','Idle Privacy Lock')}</small><br><b>${(+(S.cfg&&S.cfg.autoLockMin)||0)>0 ? `${+(S.cfg.autoLockMin)} ${L('mnt','min')}` : L('Nonaktif','Off')}</b></div>
        <div><small class="mu">${L('Privacy saat Boot','Privacy on Boot')}</small><br><b>${S.cfg&&S.cfg.defaultPrivacyBoot ? L('Aktif','On') : L('Nonaktif','Off')}</b></div>
        <div><small class="mu">${L('AI Baca Finansial','AI Financial Access')}</small><br><b>${S.cfg&&S.cfg.aiAllowFinancial===false ? L('Diblokir','Blocked') : L('Diizinkan','Allowed')}</b></div>
        <div><small class="mu">${L('Pengingat Backup JSON','JSON Backup Reminder')}</small><br>${(()=>{const _d=+(S.cfg&&S.cfg.backupReminderDays)||0;if(!_d)return `<b>${L('Nonaktif','Off')}</b>`;let _last=0;try{_last=Number(localStorage.getItem('sl_last_backup_at'))||0;}catch(_){}const _age=_last?Math.floor((Date.now()-_last)/86400000):9999;return _age>=_d?`<span class="bdg s-wn">${_last?`${_age} ${L('hr lalu — Backup!','d ago — Backup!')}`:L('Belum pernah','Never backed up')}</span>`:`<b>${_d} ${L('hari','days')} (${_age}d)</b>`;})()}</div>
        <div><small class="mu">${L('Mode Auto-Sync','Auto-Sync Mode')}</small><br><b>${(S.cfg&&S.cfg.autoSyncMode)==='manual' ? L('Manual','Manual') : L('Otomatis','Automatic')}</b></div>
        <div><small class="mu">${L('Konfirmasi Series Preset','Series Preset Confirm')}</small><br><b>${S.cfg&&S.cfg.studioConfirmPreset===false ? L('Nonaktif','Off') : L('Aktif','On')}</b></div>
      </div>
      <small class="mu" style="display:block;margin-top:8px;font-size:11.5px">${L('CSP, Referrer Policy & SHA-256 Auth aktif. Untuk rotasi/lupa PIN Owner gunakan resetOwnerPinHash("PIN_BARU") di Google Apps Script Editor.','CSP, Referrer Policy & SHA-256 Auth are active. To rotate/reset Owner PIN, run resetOwnerPinHash("NEW_PIN") in Google Apps Script Editor.')}</small>
    </div>
    ${(() => {
      const errs = (typeof window !== 'undefined' && typeof window.SL_GET_ERRS === 'function') ? window.SL_GET_ERRS() : [];
      if (!errs.length) {
        return `<div class="card" style="margin-top:12px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px"><span style="font-size:12.5px;color:var(--ok);font-weight:600">${L('0 error runtime tercatat pada perangkat ini','0 runtime errors logged on this device')}</span><span class="mu" style="font-size:11px">v${APP_VERSION}</span></div>`;
      }
      const rows = errs.map(e => {
        const dt = e && e.ts ? new Date(e.ts).toLocaleString(S.lang === 'en' ? 'en-US' : 'id-ID', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' }) : '';
        return `<div style="padding:7px 9px;border-radius:9px;border:1px solid var(--ln);background:var(--p2);font-size:11.5px;line-height:1.4"><div style="display:flex;justify-content:space-between;gap:8px"><strong style="color:var(--er)">${esc(e.src||'app')}</strong><span class="mu">${esc(dt)}</span></div><div style="margin-top:2px;word-break:break-word">${esc(e.msg||'')}</div></div>`;
      }).join('');
      return `<details class="card" style="margin-top:12px" open>
        <summary style="cursor:pointer;font-weight:700;font-size:13.5px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <span>${L('Log Error Runtime','Runtime Error Log')} <span class="bdg s-er">${errs.length}</span></span>
          <span style="display:flex;gap:6px">
            <button type="button" class="btn sm ghost" data-a="copyErrLog">${L('Salin Log','Copy Log')}</button>
            <button type="button" class="btn sm ghost" data-a="clearErrLog">${L('Bersihkan','Clear')}</button>
          </span>
        </summary>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;max-height:240px;overflow-y:auto">${rows}</div>
      </details>`;
    })()}`;
}

function renderHelp() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (isClient()) {
    return `<div class="help-wrap"><div class="guide-box">${L('<b>Pusat Bantuan Portal Klien:</b> Panduan singkat memilih paket, mengecek jadwal tersedia, dan mengunduh invoice resmi.','<b>Client Portal Help Center:</b> Quick guide to browse packages, check schedules, and download official invoices.')}</div>
      <div class="card"><h3>${L('Panduan Klien','Client Guide')}</h3>
        <div class="srow"><div><b>1. ${L('Pilih Paket Sesuai Acara','Choose Event Package')}</b><small class="mu">${L('Filter kategori (Wedding, Lamaran, Wisuda), baca fasilitas paket, lalu klik "Booking / Tanya Paket (WhatsApp)".','Filter categories, review deliverables, and click "Book / Ask Package (WhatsApp)".')}</small></div><button type="button" class="btn sm ghost" data-a="go" data-v="catalog">${L('Lihat Paket','Browse Packages')}</button></div>
        <div class="srow"><div><b>2. ${L('Cek Ketersediaan Jadwal','Check Schedule Availability')}</b><small class="mu">${L('Lihat agenda acara yang sudah terjadwal pada kalender studio.','Inspect booked studio dates on the schedule calendar.')}</small></div><button type="button" class="btn sm ghost" data-a="go" data-v="sched">${L('Cek Jadwal','Check Schedule')}</button></div>
        ${isBioGlobal() ? '' : `<div class="srow"><div><b>3. ${L('Unduh Invoice Resmi (JPEG / PDF)','Download Official Invoice (JPEG / PDF)')}</b><small class="mu">${L('Lihat rincian tagihan, rekening pembayaran resmi, lalu unduh salinan JPEG atau PDF.','Review billing details, official bank account, and export JPEG or PDF.')}</small></div><button type="button" class="btn sm ghost" data-a="go" data-v="inv">${L('Buka Invoice','Open Invoice')}</button></div>`}
      </div></div>`;
  }
  const glKeys = Object.keys(GL_DATA).filter(k => !HELP_Q || (k + ' ' + glLabel(k) + ' ' + glText(k)).toLowerCase().includes(HELP_Q.toLowerCase()));
  return `<div class="help-wrap">
    <div class="guide-box">${L('<b>Pusat Bantuan Owner:</b> Ikuti 4 langkah urutan kerja di bawah ini agar perhitungan modal, harga jual, jadwal, dan laporan keuangan studio selalu akurat.','<b>Owner Help Center:</b> Follow these 4 steps to keep cost calculation, pricing, schedule, and studio analytics accurate.')}</div>
    ${(()=>{
      let doneMap = {};
      try { doneMap = JSON.parse(localStorage.getItem('sl_onboard_chk') || '{}') || {}; } catch (_) {}
      const steps = [
        { k:'profile', go:'settings', id:'Isi Profil Studio & Kop Invoice', en:'Fill Studio Profile & Invoice Header' },
        { k:'calc', go:'calc', id:'Cek UMK, Kapasitas Kerja & 5 Profit Tier', en:'Verify UMK, Capacity & 5 Profit Tiers' },
        { k:'job', go:'catat', id:'Catat Job Pertama / Pilih Template', en:'Log First Job / Pick a Template' },
        { k:'inv', go:'inv', id:'Uji Buat Invoice / Link Portal Klien', en:'Test Invoice / Client Portal Link' },
        { k:'sec', go:'settings', id:'Aktifkan Auto-Lock Privasi & Backup JSON Pertama', en:'Enable Idle Privacy Lock & First JSON Backup' }
      ];
      const doneCnt = steps.filter(s => !!doneMap[s.k]).length;
      const pctDone = steps.length ? Math.round((doneCnt / steps.length) * 100) : 0;
      return `<div class="card help-onboard-card" style="margin-bottom:16px">
        <div class="help-onboard-head">
          <h3 style="margin:0">${L('Checklist Onboarding Studio Baru','New Studio Onboarding Checklist')}</h3>
          <span class="bdg ${doneCnt===steps.length?'s-ok':'s-mu'}">${doneCnt}/${steps.length} ${L('Selesai','Done')}</span>
        </div>
        <div class="help-onboard-progress" role="progressbar" aria-valuenow="${pctDone}" aria-valuemin="0" aria-valuemax="100" aria-label="${L('Progres onboarding studio','Studio onboarding progress')}">
          <span class="help-onboard-fill" style="width:${pctDone}%"></span>
        </div>
        <div class="help-onboard-list">${steps.map((s, idx) => `<div class="help-onboard-row"><label class="help-onboard-lbl"><input type="checkbox" class="help-onboard-chk" data-a="toggleOnboard" data-v="${s.k}" ${doneMap[s.k]?'checked':''}><span class="help-onboard-txt ${doneMap[s.k]?'is-done':''}">${idx+1}. ${esc(L(s.id,s.en))}</span></label><button type="button" class="btn sm ghost help-onboard-btn" data-a="go" data-v="${s.go}">${L('Buka','Open')}</button></div>`).join('')}</div>
      </div>`;
    })()}
    <div class="cols-eq" style="gap:16px;margin-bottom:16px">
      <div class="card" style="margin:0"><h3>${L('Alur Kerja Lengkap (Step-by-Step)','Complete Workflow (Step-by-Step)')}</h3>
        <div class="srow"><div><b>1. ${L('Setup Modal, Alat & Profil','Setup Costs, Gear & Profile')}</b><small class="mu">${L('Atur UMK wilayah, level keahlian, penyusutan alat, biaya bulanan (overhead), dan rekening invoice.','Configure regional UMK, skill tier, gear depreciation, monthly overhead, and invoice bank info.')}</small></div><button type="button" class="btn sm ghost" data-a="go" data-v="settings">${L('Buka','Open')}</button></div>
        <div class="srow"><div><b>2. ${L('Hitung Harga & Atur Katalog','Calculate & Manage Catalog')}</b><small class="mu">${L('Simulasikan 5 profit tier aman + Cek Pasar di Kalkulator, lalu terbitkan paket ke Katalog & ekspor Pricelist WA.','Simulate 5 safe profit tiers + Market Check, then publish packages and export WhatsApp Pricelist.')}</small></div><button type="button" class="btn sm ghost" data-a="go" data-v="calc">${L('Buka','Open')}</button></div>
        <div class="srow"><div><b>3. ${L('Catat Job, Delegasi Kru & Sortir Foto','Log Jobs, Crew Delegation & Photo Sort')}</b><small class="mu">${L('Simpan job dari template cepat, atur pelaksana (Solo/Kru/Delegasi) & alat lapangan, cek bentrok Jadwal, dan pantau Sortir Foto klien.','Save jobs from templates, set execution (Solo/Crew/Delegation) & gear, check Schedule conflicts, and track client photo selections.')}</small></div><button type="button" class="btn sm ghost" data-a="go" data-v="catat">${L('Buka','Open')}</button></div>
        <div class="srow"><div><b>4. ${L('Invoice, Portal Klien & Cloud Sync','Invoices, Client Portal & Cloud Sync')}</b><small class="mu">${L('Terbitkan Invoice JPEG/PDF, bagikan Link Bio Global atau Magic Link Klien, dan pantau 6 Lapisan Diagnostik.','Issue JPEG/PDF Invoices, share Global Bio or Client Magic Links, and inspect 6-Layer Diagnostics.')}</small></div><button type="button" class="btn sm ghost" data-a="go" data-v="inv">${L('Buka','Open')}</button></div>
      </div>
      <div class="card" style="margin:0"><h3>${L('Shortcut, Sinkronisasi & Keamanan','Shortcuts, Sync & Safety Features')}</h3>
        <div class="srow"><div><b>Ctrl / Cmd + Enter &amp; Esc</b><small class="mu">${L('Kirim formulir/chat lebih cepat dengan Ctrl/Cmd + Enter; tekan Esc untuk menutup modal, pencarian, atau laci menu.','Submit forms/chat faster with Ctrl/Cmd + Enter; press Esc to close modals, search, or mobile drawer.')}</small></div></div>
        <div class="srow"><div><b>${L('Sync Multi-Perangkat & Resolusi Konflik','Multi-Device Sync & Conflict Resolution')}</b><small class="mu">${L('Edit antar perangkat digabung per kolom secara otomatis; jika dua perangkat mengubah kolom yang sama, pilih Pakai Versi Saya / Cloud di Notifikasi.','Cross-device edits merge per field automatically; if two devices edit the same field, pick Keep Mine / Cloud in Notifications.')}</small></div></div>
        <div class="srow"><div><b>${L('Mode Offline (PWA) & Tarik-untuk-Refresh','Offline Mode (PWA) & Pull-to-Refresh')}</b><small class="mu">${L('Aplikasi tetap bisa dibuka dan mencatat saat offline, lalu sinkron otomatis begitu online atau tekan ↻ di header.','App stays usable offline and queues edits safely, auto-syncing once back online or via ↻ in the header.')}</small></div></div>
        <div class="srow"><div><b>${L('Auto-Draft, RBAC & Mode Performa','Auto-Draft, RBAC & Performance Mode')}</b><small class="mu">${L('Form tersimpan otomatis tiap 3 detik; Mode Kru/Klien mengunci data modal, dan animasi otomatis menyesuaikan perangkat ringan atau setelan Tanpa Animasi.','Forms auto-save every 3s; Crew/Client modes lock financial data, and animations adapt to low-tier devices or Reduced Motion.')}</small></div></div>
      </div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
        <h3 style="margin:0">${L('Kamus Istilah Teknis','Technical Glossary')} (${glKeys.length})</h3>
        <input id="helpSearch" value="${esc(HELP_Q)}" placeholder="${L('Cari istilah... (mis. HPP, UMK, Talangan)','Search terms... (e.g. COGS, Pass-through)')}" style="margin:0;max-width:260px;min-height:38px">
      </div>
      ${glKeys.map(k=>`<div class="srow"><div><b>${esc(glLabel(k))}</b><small class="mu">${esc(glText(k))}</small></div></div>`).join('') || emptyState('search', L('Istilah Tidak Ditemukan','Term Not Found'), L('Coba kata kunci lain seperti HPP, UMK, overhead, atau margin.','Try another keyword like COGS, overhead, or margin.'))}
    </div></div>`;
}

function renderClientPortal() {
  const S = ctx.S || {}, c = S.cfg || {}, v = S.vendor || {}, CC_BOOK_ID = ctx.CC_BOOK_ID || 'global';
  const _bookings = Array.isArray(S.bookings) ? S.bookings : [];
  const PORTAL_TAB = ['controls', 'sop', 'gallery'].includes(ctx.PORTAL_TAB) ? ctx.PORTAL_TAB : 'controls';
  if (isGuest()) return `<div class="card"><div class="pv wn">${t('maskedNotice')}</div></div>`;
  const _pfCount = (S.portfolio || []).length;
  const _guideBox = `<div class="guide-box"><b>${L('Portal Client & Galeri Karya:','Client Portal & Gallery:')}</b> ${L('Kelola tahapan progres, kunci unduhan Google Drive per klien, antrean SOP studio, dan kurasi foto portofolio pada Carousel Mode Client.','Manage per-client milestones, Google Drive download locks, studio SOP queue, and portfolio photos for the Client Portal carousel.')}</div>`;
  const _tabBar = `<div class="pills" role="tablist" aria-label="${L('Sub-tab Portal Klien','Client Portal Tabs')}" style="margin:0">
    <button type="button" role="tab" aria-selected="${PORTAL_TAB==='controls'?'true':'false'}" class="pill ${PORTAL_TAB==='controls'?'on':''}" data-a="portalTab" data-v="controls">${L('Pengaturan Portal','Portal Settings')}</button>
    <button type="button" role="tab" aria-selected="${PORTAL_TAB==='sop'?'true':'false'}" class="pill ${PORTAL_TAB==='sop'?'on':''}" data-a="portalTab" data-v="sop">${L('Antrean SOP','SOP Queue')}</button>
    <button type="button" role="tab" aria-selected="${PORTAL_TAB==='gallery'?'true':'false'}" class="pill ${PORTAL_TAB==='gallery'?'on':''}" data-a="portalTab" data-v="gallery">${L('Galeri Portofolio','Portfolio Gallery')} (${_pfCount})</button>
  </div>`;
  let panel = '';
  if (PORTAL_TAB === 'controls') {
    panel = `<div class="card">
        <h3>${L('Kontrol Portal Klien (Kendali Admin)','Client Portal Controls (Admin Only)')} ${hp('lockDownload')}</h3>
        <p class="mu" style="font-size:12.5px;margin:-2px 0 10px">${L('Kelola tahapan progres, kunci unduhan Google Drive per klien, serta visibilitas modul portal klien.','Manage per-client milestones, Google Drive download locks, and client portal module visibility.')}</p>
        ${(()=>{
          const selBk = CC_BOOK_ID !== 'global' ? _bookings.find(b=>b.id===CC_BOOK_ID) : null;
          const curStage = selBk ? (+selBk.stage||2) : (+c.clientCtrl?.sessionStage||2);
          const curLock = selBk ? (selBk.lockDl||'auto') : (c.clientCtrl?.lockDownload||'auto');
          const curUrl = selBk ? (selBk.dlUrl||'') : (c.clientCtrl?.deliveryUrl||'');
          const curPaid = selBk ? !!(selBk.paid || selBk.status==='Selesai' || selBk.status==='Dibayar') : false;
          return `
            <div class="g2">
              <label><span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap">${L('Target Pengaturan','Target Scope')} <span class="bdg ${selBk?'s-ok':'s-wn'}" style="font-size:10px;padding:1px 7px">${selBk?L('Per Klien Spesifik','Per Specific Client'):L('Global (Semua Klien)','Global (All Clients)')}</span></span>
                <select id="cc_bk_sel">
                  <option value="global" ${!selBk?'selected':''}>${L('Default Global (Semua Klien)','Global Default (Fallback)')}</option>
                  ${_bookings.map(b=>`<option value="${esc(b.id)}" ${CC_BOOK_ID===b.id?'selected':''}>${esc(b.client||'-')} — ${esc(b.title)} (${b.date})</option>`).join('')}
                </select>
              </label>
              <label>${L('Tahap Progres Aktif (1–4)','Active Progress Stage (1–4)')}<select id="cc_stage"><option value="1" ${curStage===1?'selected':''}>1. ${L('Booking Terkonfirmasi','Booking Confirmed')}</option><option value="2" ${curStage===2?'selected':''}>2. ${L('Sesi Pemotretan','Photo Session')}</option><option value="3" ${curStage===3?'selected':''}>3. ${L('Seleksi & Editing','Culling & Editing')}</option><option value="4" ${curStage===4?'selected':''}>4. ${L('Hasil Final Siap','Final Delivery Ready')}</option></select></label>
            </div>
            <div class="g2">
              <label>${L('Kunci Akses Unduhan Hasil','Final Download Lock')}<select id="cc_lock"><option value="auto" ${curLock==='auto'?'selected':''}>${L('Otomatis (Buka Setelah Lunas)','Auto (Unlock When Paid)')}</option><option value="locked" ${curLock==='locked'?'selected':''}>${L('Kunci Paksa (Admin Lock)','Force Lock')}</option><option value="unlocked" ${curLock==='unlocked'?'selected':''}>${L('Buka Paksa (Unlocked)','Force Unlock')}</option></select></label>
              <label>${L('Link Hasil Akhir / Google Drive (https://)','Final Delivery / Google Drive URL')}<input type="url" id="cc_dlurl" value="${esc(curUrl)}" placeholder="https://drive.google.com/..."></label>
            </div>
            ${selBk ? `<div class="srow" style="margin-bottom:8px;flex-wrap:wrap;gap:8px"><span>${L('Status Pembayaran Klien Ini (Lunas)','Payment Settled for This Client')}</span><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm ghost" data-a="copyClientLink" data-v="${esc(selBk.id)}">${L('Salin Magic Link Klien','Copy Client Magic Link')}</button><button type="button" class="btn sm ghost" data-a="resetClientAccess" data-v="${esc(selBk.id)}">${L('Reset Akses Perangkat','Reset Device Access')}</button><label class="tg"><input type="checkbox" id="cc_bk_paid" ${curPaid?'checked':''}><i></i></label></div></div>` : `<div class="srow" style="margin-bottom:8px;flex-wrap:wrap;gap:8px"><div><span>${L('Link Bio Global (Instagram / TikTok)','Global Bio Link (Instagram / TikTok)')} ${hp('magicLink')}</span><small class="mu" style="display:block;font-size:11.5px">${L('Tanpa tombol ganti mode & tanpa App Token.','No mode-switch button & no App Token exposed.')}</small>${!String(v.wa||'').replace(/[^0-9]/g,'') ? `<span class="bdg s-wn" style="margin-top:4px;display:inline-block">${L('⚠ WhatsApp Studio belum diisi di Profil','⚠ Studio WhatsApp is empty in Profile')}</span>` : ''}</div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm ghost" data-a="previewClientPortal" title="${L('Buka tampilan Portal Klien publik di tab baru tanpa menimpa sesi Owner','Open public Client Portal preview in a new tab without overwriting Owner session')}">${ic('eye',14)} ${L('Preview Portal Klien','Preview Client Portal')}</button><button type="button" class="btn sm" data-a="copyBioLink">${ic('link',14)} ${L('Salin Link Bio Global','Copy Global Bio Link')}</button></div></div>`}
          `;
        })()}
        <div class="g2" style="margin-top:6px">
          <div class="srow"><span>${L('Tampilkan Pelacak Progres','Show Progress Tracker')}</span><label class="tg"><input type="checkbox" data-cc-chk="showProgress" ${c.clientCtrl?.showProgress!==false?'checked':''}><i></i></label></div>
          <div class="srow"><span>${L('Tampilkan Galeri Carousel','Show Portfolio Carousel')}</span><label class="tg"><input type="checkbox" data-cc-chk="showPortfolio" ${c.clientCtrl?.showPortfolio!==false?'checked':''}><i></i></label></div>
          <div class="srow"><span>${L('Tampilkan Tagihan & Invoice','Show Billing & Invoice')}</span><label class="tg"><input type="checkbox" data-cc-chk="showBilling" ${c.clientCtrl?.showBilling!==false?'checked':''}><i></i></label></div>
          <div class="srow"><span>${L('Tampilkan Bantuan Klien','Show Client Concierge')}</span><label class="tg"><input type="checkbox" data-cc-chk="showConcierge" ${c.clientCtrl?.showConcierge!==false?'checked':''}><i></i></label></div>
        </div>
        <div class="g2" style="margin-top:8px;align-items:end">
          <div class="srow" style="min-height:44px"><span>${L('Wajib Verifikasi 4 Digit No. WA','Require WA Last 4 Digits')}</span><label class="tg"><input type="checkbox" data-cc-chk="requireWa4" ${c.clientCtrl?.requireWa4!==false?'checked':''}><i></i></label></div>
          <label style="margin:0">${L('Batas Perangkat per Magic Link','Device Limit per Magic Link')}<select id="cc_max_dev"><option value="1" ${Number(c.clientCtrl?.maxClientDevices ?? 2)===1?'selected':''}>1 ${L('Perangkat','Device')}</option><option value="2" ${Number(c.clientCtrl?.maxClientDevices ?? 2)===2?'selected':''}>2 ${L('Perangkat (Standar)','Devices (Default)')}</option><option value="3" ${Number(c.clientCtrl?.maxClientDevices ?? 2)===3?'selected':''}>3 ${L('Perangkat','Devices')}</option><option value="0" ${Number(c.clientCtrl?.maxClientDevices ?? 2)===0?'selected':''}>${L('Tanpa Batas','Unlimited')}</option></select></label>
        </div>
        <div class="g2" style="margin-top:8px">
          <label>${L('Masa Berlaku Link Klien','Client Link Expiry')}<div class="pf-num-unit"><input type="number" min="7" max="365" step="1" data-cfg="clientSessionDays" value="${Math.min(365,Math.max(7,+c.clientSessionDays||60))}" placeholder="60"><span>${L('hari','days')}</span></div></label>
          <label>${L('Retensi Link Hasil SOP','SOP Delivery Retention')}<div class="pf-num-unit"><input type="number" min="1" max="365" step="1" data-cfg="sopKeepDays" value="${Math.min(365,Math.max(1,+c.sopKeepDays||14))}" placeholder="14"><span>${L('hari kerja','business days')}</span></div></label>
        </div>
        <label style="margin-top:6px">${L('Judul Kecil Portal Klien (Opsional)','Client Portal Eyebrow Title (Optional)')}<input data-cfg="heroTitle" value="${esc(c.heroTitle||'')}" placeholder="${L('Standar: Smart FG Studio Suite','Default: Smart FG Studio Suite')}"></label>
      </div>`;
  } else if (PORTAL_TAB === 'sop') {
    panel = renderSopAdminPanel(false);
  } else {
    panel = `<div class="card pf-mgr-card">
        <div class="pf-mgr-head">
          <div>
            <h3 style="margin:0">${L('Galeri Portofolio Client','Client Portfolio Gallery')}</h3>
            <small class="mu">${L('Seret ikon ⋮⋮ bebas ke segala arah untuk mengurutkan, atau klik cover untuk ganti foto. Urutan tersinkron ke carousel klien.','Drag the ⋮⋮ handle freely in any direction to reorder, or click a cover to replace it. Order syncs to the client carousel.')}</small>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex:none"><span class="pf-count-pill">${(S.portfolio||[]).length} ${L('slide','slides')}</span><button type="button" class="btn sm" onclick="const el=document.getElementById('pf_title');if(el){el.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>el.focus(),220);}">${ic('plus',13)} ${L('Tambah Slide','Add Slide')}</button></div>
        </div>
        <div class="pf-grid">
          ${(S.portfolio||[]).map((pf,pi)=>{
            const hasImg = !!(pf && pf.img);
            const isData = hasImg && /^data:image\//i.test(String(pf.img));
            return `<article class="pf-card" data-pf-idx="${pi}">
              <div class="pf-cover ${hasImg?'has-img':''}" title="${L('Klik untuk unggah foto','Click to upload photo')}">
                ${hasImg ? `<img src="${esc(pf.img)}" alt="${esc(pf.title||'')}" loading="lazy">` : `<div class="pf-cover-empty">${ic('img',20)}<span>${L('Pilih Foto','Choose Photo')}</span><small class="pf-cover-hint">${L('Rasio 16:10 · JPG/PNG/WebP','16:10 · JPG/PNG/WebP')}</small></div>`}
                <div class="pf-cover-ov">
                  <span class="pf-ov-btn">${L('Ganti Foto','Replace')}</span>
                  ${hasImg ? `<button type="button" class="pf-ov-rm" data-a="pfImgClear" data-v="${pi}" title="${L('Hapus Foto','Remove Photo')}" aria-label="${L('Hapus Foto','Remove Photo')}">${ic('x',13)}</button>` : ''}
                </div>
                <input type="file" accept="image/*" class="pf-file-inp" data-pf-file="${pi}" aria-label="${L('Upload foto slide','Upload slide photo')}">
              </div>
              <div class="pf-body">
                <div class="pf-meta-row">
                  <input value="${esc(pf.title||'')}" data-pf="title:${pi}" class="pf-inline-title" placeholder="${L('Judul karya','Work title')}">
                  <input value="${esc(pf.category||'')}" data-pf="category:${pi}" list="mst_cat_list" class="pf-inline-cat" placeholder="${L('Kategori','Category')}">
                </div>
                <input value="${esc(pf.caption||'')}" data-pf="caption:${pi}" class="pf-inline-cap" placeholder="${L('Deskripsi singkat...','Short caption...')}">
              </div>
              <div class="pf-foot">
                <button type="button" class="pf-drag-handle" data-pf-drag="${pi}" title="${L('Seret bebas untuk ubah urutan','Drag freely to reorder')}" aria-label="${L('Seret untuk ubah urutan','Drag to reorder')}"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.3"/><circle cx="10.5" cy="3.5" r="1.3"/><circle cx="5.5" cy="8" r="1.3"/><circle cx="10.5" cy="8" r="1.3"/><circle cx="5.5" cy="12.5" r="1.3"/><circle cx="10.5" cy="12.5" r="1.3"/></svg></button>
                <input type="url" value="${isData ? '' : esc(pf.img||'')}" data-pf="img:${pi}" class="pf-url-quiet" title="${L('URL gambar eksternal (pengganti unggah lokal)','External image URL (replaces local upload)')}" aria-label="${L('URL gambar eksternal slide','External image URL for slide')}" placeholder="${isData ? L('Tersimpan lokal (tempel URL untuk ganti)','Uploaded locally (paste URL to swap)') : L('URL gambar https://...','Image URL https://...')}">
                <div class="pf-foot-acts">
                  <button type="button" class="pf-icon-btn" data-a="pfUp" data-v="${pi}" ${pi===0?'disabled':''} aria-label="${L('Geser Kiri/Atas','Move Earlier')}">‹</button>
                  <button type="button" class="pf-icon-btn" data-a="pfDown" data-v="${pi}" ${pi===(S.portfolio||[]).length-1?'disabled':''} aria-label="${L('Geser Kanan/Bawah','Move Later')}">›</button>
                  <button type="button" class="pf-icon-btn is-del" data-a="delPortfolio" data-v="${pi}" aria-label="${L('Hapus','Delete')}">${ic('trash',13)}</button>
                </div>
              </div>
            </article>`;
          }).join('')}
          <article class="pf-card pf-card-new">
            <div class="pf-cover pf-cover-new" id="pf_new_prev" title="${L('Unggah foto untuk slide baru','Upload photo for new slide')}">
              <div class="pf-cover-empty">${ic('plus',20)}<span>${L('Pilih Foto','Choose Photo')}</span><small class="pf-cover-hint">${L('Rasio 16:10 · JPG/PNG/WebP','16:10 · JPG/PNG/WebP')}</small></div>
              <input type="file" accept="image/*" class="pf-file-inp" id="pf_new_file" aria-label="${L('Upload foto portofolio baru','Upload new portfolio photo')}">
            </div>
            <div class="pf-body">
              <div class="pf-meta-row">
                <input id="pf_title" class="pf-inline-title" placeholder="${L('Judul slide baru...','New slide title...')}">
                <input id="pf_cat" list="mst_cat_list" class="pf-inline-cat" placeholder="${L('Kategori','Category')}">
              </div>
              <input id="pf_cap" class="pf-inline-cap" placeholder="${L('Deskripsi singkat (opsional)','Short caption (optional)')}">
            </div>
            <div class="pf-foot">
              <input type="url" id="pf_img" class="pf-url-quiet" placeholder="${L('URL https://... (opsional)','URL https://... (optional)')}">
              <label class="pf-icon-btn pf-lbl-up" title="${L('Pilih file foto untuk slide baru','Choose photo file for new slide')}" aria-label="${L('Pilih file foto untuk slide baru','Choose photo file for new slide')}">${ic('img',13)}<input type="file" accept="image/*" style="display:none" id="pf_new_file_btn"></label>
              <button type="button" class="btn sm pf-btn-add" data-a="addPortfolio">${L('Tambah','Add')}</button>
            </div>
          </article>
        </div>
      </div>`;
  }
  return `<div class="portal-shell">${_guideBox}${_tabBar}${panel}</div>`;
}

function renderSettings() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (isGuest()) return `<div class="card"><div class="pv wn">${t('maskedNotice')}</div></div>`;
  const m = getSetupMetrics(), c = S.cfg, v = S.vendor;
  const navIcons = { profile:'tag', pricing:'calc', master:'list', gear:'sliders', theme:'palette', data:'dl' };
  const navBtn = (id, label) => `<button type="button" class="${SET_TAB===id?'on':''}" data-a="setTab" data-v="${id}"><span class="set-nav-ico">${ic(navIcons[id]||'sliders',15)}</span><span class="set-nav-txt">${label}</span></button>`;
  let panel = '';

  if (SET_TAB === 'profile') {
    const hasPin = !!((S.ownerPin && S.ownerPin.length >= 4) || S.ownerPinHash);
    panel = `<div class="guide-box"><b>${L('Profil Bisnis & Invoice:','Business Profile & Invoice:')}</b> ${L('Identitas usaha, logo, dan rekening bank ini otomatis tampil di kop setiap Invoice serta disinkronkan ke Google Sheets.','Your business identity, logo, and bank details appear on every exported Invoice and sync to Google Sheets.')}</div>
      <div class="card">
        <h3>${L('Identitas Bisnis & Kop Invoice','Business & Invoice Identity')} <span class="tag-inp">INPUT</span></h3>
        <div class="g2">
          <label>${L('Nama Aplikasi / Sidebar','App / Sidebar Name')}<input data-cfg="brandName" value="${esc(c.brandName||'Smart FG')}" placeholder="${L('Contoh: Kudus Studio','e.g. Kudus Studio')}"></label>
          <label>${L('Judul Tab Browser','Browser Tab Title')}<input data-cfg="tabTitle" value="${esc(c.tabTitle||'')}" placeholder="${L('Default: Ikuti Nama Aplikasi','Default: Follow App Name')}"></label>
        </div>
        <div class="g2">
          <label>${L('Ikon Tab Browser (Favicon)','Browser Tab Icon (Favicon)')}<select data-cfg="tabIcon"><option value="none" ${(c.tabIcon||'none')==='none'?'selected':''}>${L('Tanpa Ikon (Teks Saja — Default)','Text Only (No Icon — Default)')}</option><option value="cam" ${c.tabIcon==='cam'?'selected':''}>${L('Ikon Kamera Studio','Studio Camera Icon')}</option><option value="initials" ${c.tabIcon==='initials'?'selected':''}>${L('Inisial Brand (2 Huruf)','Brand Initials Badge')}</option><option value="logo" ${c.tabIcon==='logo'?'selected':''}>${L('Logo Kustom / Invoice','Custom / Invoice Logo')}</option></select></label>
          <label>${L('Logo & Identitas Brand','Brand Logo & Identity')}<button type="button" class="btn ghost set-inline-btn" data-a="setTab" data-v="theme">${ic('palette',14)} ${L('Atur di Tampilan & Tema','Manage in Appearance')}</button></label>
        </div>
        <div class="g2">
          <label>${L('Nama Bisnis','Business Name')}<input data-vnd="name" value="${esc(v.name)}" placeholder="${L('Contoh: Kudus Studio Foto','e.g. Kudus Photo Studio')}"></label>
          <label>Email<input type="email" data-vnd="email" value="${esc(v.email)}" placeholder="${L('Contoh: halo@studio.id','e.g. hello@studio.id')}"></label>
          <label>Instagram<input data-vnd="ig" value="${esc(v.ig)}" placeholder="${L('Contoh: @kudusstudio.id','e.g. @kudusstudio.id')}"></label>
          <label>WhatsApp Studio<input data-vnd="wa" inputmode="tel" value="${esc(v.wa||'')}" placeholder="${L('Contoh: 6281234567890','e.g. 6281234567890')}"></label>
          <label style="grid-column:1 / -1">${L('Alamat Studio','Studio Address')}<input data-vnd="addr" value="${esc(v.addr)}" placeholder="${L('Contoh: Kab. Kudus, Jawa Tengah','e.g. Kudus, Central Java')}"></label>
        </div>
        <label>${L('Rekening Bank / E-Wallet','Bank / E-Wallet')}<textarea data-vnd="bank" rows="3" style="min-height:80px;line-height:1.45" placeholder="${L('Contoh: BCA 1234567890 a.n. Studio','e.g. Bank Account / Payment Details')}">${esc(v.bank)}</textarea></label>
        <div class="g2" style="margin-top:8px">
          <label>${L('Awalan Nomor Invoice','Invoice Number Prefix')}<input data-cfg="invPrefix" maxlength="12" value="${esc(c.invPrefix||'KP-')}" placeholder="KP-"></label>
          <label>${L('Catatan Footer Default Invoice','Default Invoice Footer Note')}<input data-cfg="invQuote" value="${esc(c.invQuote||'')}" placeholder="${L('Kosongkan = teks ucapan studio otomatis','Empty = auto studio thank-you note')}"></label>
        </div>
        <div class="g2 set-logo-row" style="margin-top:10px">
          <label><span class="hp-wrap">${L('Teks Logo Invoice','Invoice Logo Text')} ${hp('logoText')}</span><textarea data-vnd="logoText" rows="2" placeholder="STUDIO">${esc(v.logoText)}</textarea></label>
          <div class="pv set-logo-box">
            <div style="font-size:11.5px;font-weight:600;color:var(--mu)">${L('Logo Gambar Kop Invoice','Invoice Header Logo')}</div>
            <div style="font-size:12px;color:var(--tx)">${getBrand().mode==='upload'&&getBrand().customDataUrl?L('Otomatis memakai Logo Kustom aktif dari Tampilan & Tema.','Automatically synced from Appearance Custom Logo.'):L('Memakai Teks Logo Invoice (atau unggah Logo Kustom di Tampilan & Tema).','Using Invoice Logo Text (or upload a Custom Logo in Appearance).')}</div>
          </div>
        </div>
        <div class="kop-prev">
          <div class="kop-prev-brand">
            ${v.logoImg ? `<img class="kop-prev-logo" src="${v.logoImg}" alt="Kop">` : `<div class="kop-prev-txt">${esc(v.logoText||'STUDIO').replace(/\n/g,'<br>')}</div>`}
            <div style="min-width:0">
              <div style="font-size:13px;font-weight:700;color:var(--tx)">${esc(v.name||'-')}</div>
              <div style="font-size:11px;color:var(--mu);word-break:break-word">${esc(v.email||'-')} · ${esc(v.ig||'-')} · ${esc(v.addr||'-')}</div>
            </div>
          </div>
          <span class="tag-ok">${L('Pratinjau Kop Invoice','Invoice Header Preview')}</span>
        </div>
        <div class="set-sync-bar">
          <button type="button" class="btn sm" data-a="saveProfileSync">${L('Simpan & Sinkronkan','Save & Sync')}</button>
        </div>
      </div>
      <div class="card">
        <h3>${L('Target Bisnis, Bahasa & Keamanan PIN','Business Goals, Language & PIN Lock')} ${hp('targetBulanan')}</h3>
        <div class="g2">
          <label>${L('Target Omzet Bulanan','Monthly Revenue Goal')}<div class="rp-box"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="goalRevenue" value="${fmtNum(c.goalRevenue)}"></div></label>
          <label>${L('Target Job / Bulan','Monthly Job Goal')}<input type="number" min="1" step="1" data-cfg="goalJobs" value="${Math.max(1,+c.goalJobs||1)}"></label>
        </div>
        <div class="srow" style="flex-wrap:wrap;gap:8px">
          <span>${L('Bahasa (ID / EN)','Language (ID / EN)')}</span>
          <div class="set-lang-seg" data-lang="${S.lang==='en'?'en':'id'}" role="group" aria-label="${L('Bahasa','Language')}"><span class="set-lang-pill" aria-hidden="true"></span><button type="button" class="set-lang-btn ${S.lang==='id'?'on':''}" data-a="setLang" data-v="id">Indonesia</button><button type="button" class="set-lang-btn ${S.lang==='en'?'on':''}" data-a="setLang" data-v="en">English</button></div>
        </div>
        <div class="sl-tog-card ${c.timeGuardOn!==false?'is-active':''}">
          <div class="sl-tog-head">
            <div>
              <span style="font-weight:600">${L('Jam Operasional Smart Assistant','Smart Assistant Working Hours')}</span> ${hp('timeGuard')}
              <div class="mu" style="font-size:11px;margin-top:2px">${L('Pengingat etika waktu saat menyusun follow-up / quotation di luar jam kerja.','Time-etiquette reminder when drafting follow-ups outside working hours.')}</div>
            </div>
            <label class="tg"><input type="checkbox" data-cfg-chk-bool="timeGuardOn" ${c.timeGuardOn!==false?'checked':''}><i></i></label>
          </div>
          <div class="sl-collapse ${c.timeGuardOn!==false?'is-open':''}">
            <div class="sl-collapse-inner">
              <div class="sl-tog-body" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span class="mu" style="font-size:12px;margin-right:4px">${L('Rentang Jam Kerja:','Working Hours:')}</span>
                <input type="number" min="0" max="23" step="1" data-cfg="workStartHour" value="${Number.isFinite(+c.workStartHour)?+c.workStartHour:7}" ${c.timeGuardOn===false?'disabled':''} style="width:68px;min-height:36px;margin:0;text-align:center" title="${L('Jam Mulai (0–23)','Start Hour (0–23)')}">
                <span class="mu" style="font-size:12px">${L('s/d','to')}</span>
                <input type="number" min="0" max="23" step="1" data-cfg="workEndHour" value="${Number.isFinite(+c.workEndHour)?+c.workEndHour:21}" ${c.timeGuardOn===false?'disabled':''} style="width:68px;min-height:36px;margin:0;text-align:center" title="${L('Jam Tutup (0–23)','End Hour (0–23)')}">
              </div>
            </div>
          </div>
        </div>
        <div class="srow set-pin-row" style="flex-wrap:wrap;gap:10px">
          <div>
            <span class="hp-wrap"><span>${L('PIN Kunci Mode Owner','Owner Lock PIN')}</span> ${hp('ownerPin')}</span>
            <span class="pill ${hasPin?'ok':'mu'}" style="margin-left:6px;padding:2px 8px;font-size:10.5px;pointer-events:none">${hasPin?L('PIN Aktif','PIN Active'):L('Tanpa PIN','No PIN')}</span>
            <div class="mu" style="font-size:11px;margin-top:2px">${L('4–6 digit angka. Kosongkan untuk menonaktifkan kunci PIN.','4–6 numeric digits. Leave empty to disable PIN lock.')}</div>
          </div>
          <div class="pin-ctrl-col">
            <div class="pin-ctrl">
              <div class="pin-wrap">
                <input id="ownerPinInp" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password" value="${esc(S.ownerPin)}" placeholder="${(!S.ownerPin && S.ownerPinHash)?L('•••• (Tersinkron Cloud)','•••• (Cloud Synced)'):L('4–6 digit PIN','4–6 digit PIN')}">
                <button type="button" class="pin-eye" data-a="togglePinVis" aria-label="${L('Lihat/Sembunyikan PIN','Show/Hide PIN')}">${ic('eye',15)}</button>
              </div>
              ${hasPin ? `<button type="button" class="btn sm ghost pin-clear-btn" data-a="clearOwnerPin">${L('Hapus PIN','Clear PIN')}</button>` : ''}
            </div>
            <div id="pinLenHint" class="pin-len-hint" hidden></div>
          </div>
        </div>
        <div class="set-sync-bar">
          <button type="button" class="btn sm" data-a="saveProfileSync">${L('Simpan & Sinkronkan','Save & Sync')}</button>
        </div>
      </div>
      <div class="card">
        <h3>${L('Keamanan & Privasi Sesi Owner','Owner Session Security & Privacy')}</h3>
        <div class="g2">
          <label>${L('Auto-Kunci Privasi saat Idle','Idle Privacy Auto-Lock')}<select data-cfg="autoLockMin"><option value="0" ${(+c.autoLockMin||0)===0?'selected':''}>${L('Nonaktif','Off')}</option><option value="15" ${(+c.autoLockMin||0)===15?'selected':''}>${L('15 Menit','15 Minutes')}</option><option value="30" ${(+c.autoLockMin||0)===30?'selected':''}>${L('30 Menit','30 Minutes')}</option><option value="60" ${(+c.autoLockMin||0)===60?'selected':''}>${L('60 Menit','60 Minutes')}</option></select></label>
          <div class="srow" style="align-self:end"><span>${L('Aktifkan Privacy Mode saat Boot','Enable Privacy Mode on Boot')}</span><label class="tg"><input type="checkbox" data-cfg-chk-bool="defaultPrivacyBoot" ${c.defaultPrivacyBoot?'checked':''}><i></i></label></div>
        </div>
        <small class="mu" style="display:block;margin-top:8px;font-size:11.5px">${L('Lupa PIN Owner? Buka Google Apps Script Editor proyek ini dan jalankan fungsi resetOwnerPinHash("PIN_BARU") — langsung tersimpan sebagai SHA-256 tanpa perlu redeploy.','Forgot Owner PIN? Open Google Apps Script Editor and run resetOwnerPinHash("NEW_PIN") — saved as SHA-256 with no redeploy needed.')}</small>
      </div>`;
  } else if (SET_TAB === 'client') {
    ctx.V = 'portal';
    ctx.SET_TAB = 'profile';
    return renderClientPortal();
  } else if (SET_TAB === 'pricing') {
    const matchedReg = UMK_REGIONS.find(r=>r.umk===c.umk), matchedFee = FEE_PRESETS.find(f=>Math.abs(f.val-c.feePayment)<0.0001);
    panel = `<div class="guide-box"><b>${L('Pengaturan Harga (Rumus V2):','Pricing Settings (V2 Formula):')}</b> ${L('Pilih UMK wilayah Indonesia atau ketik manual. Pilih Fee Payment 0% untuk Tunai/Transfer Bank, atau 0,7% untuk QRIS.','Select regional UMK or enter manually. Choose 0% Payment Fee for Cash/Bank Transfer, or 0.7% for QRIS.')}</div>
      <div class="pv" style="margin-top:0">${L('Hasil Otomatis','Live Output')} <span class="tag-auto">${L('OTOMATIS','AUTO')}</span>: ${L('Target Gaji/Bln','Monthly Goal')} <b>${rp(m.targetBulan)}</b> · ${L('Tarif Mandiri','Hourly Rate')} <b>${rp(m.tarifJam)}/${L('jam','hr')}</b> · Overhead <b>${rp(m.overheadJam)}/${L('jam','hr')}</b></div>
      <div class="card">
        <h3>A. ${L('Standar Upah Wilayah (UMK)','Regional Minimum Wage (UMK)')}</h3>
        <div class="g2">
          <label>${L('Pilih Wilayah UMK (Indonesia)','Select Regional UMK')}<select id="umkPresetSel"><option value="custom">${L('-- Input Manual Daerah Lain --','-- Custom Region --')}</option>${UMK_REGIONS.map(r=>`<option value="${r.umk}" ${matchedReg&&matchedReg.umk===r.umk?'selected':''}>${esc(r.name)} (${rp(r.umk)})</option>`).join('')}</select></label>
          <label>${L('Nama Wilayah / Kota','Region Name')}<input id="wilayahNameInp" data-cfg="wilayah" value="${esc(c.wilayah)}"></label>
          <label>UMK (Rp/bln) ${hp('umk')}<div class="rp-box"><span class="rp-pfx">Rp</span><input id="umkValInp" class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="umk" value="${fmtNum(c.umk)}"></div></label>
          <label>${L('Simulasi Kenaikan Tahunan','Annual Adjust')}<button type="button" class="btn sm ghost set-price-bump" data-a="bumpUmk" data-v="1.065">+6,5% (${L('Tahun Depan','Next Year')})</button></label>
        </div>
      </div>
      <div class="card">
        <h3>B. ${L('Kapasitas Kerja, Fee Payment & Pajak','Work Capacity, Payment Fee & Tax')}</h3>
        <div class="g2">
          <label>${L('Preset Fee Payment','Payment Fee Preset')}<select id="feePresetSel"><option value="custom">${L('-- Custom --','-- Custom --')}</option>${FEE_PRESETS.map(f=>`<option value="${f.val}" ${matchedFee&&matchedFee.val===f.val?'selected':''}>${esc(S.lang==='en'?f.labelEn:f.label)}</option>`).join('')}</select></label>
          <label>Fee Payment (${pct(c.feePayment)}) ${hp('feePayment')}<input type="number" step="0.001" data-cfg="feePayment" value="${c.feePayment}"></label>
          <label>Level ${hp('level')}<select data-cfg="level">${Object.keys(c.levels).map(l=>`<option ${l===c.level?'selected':''}>${l}</option>`).join('')}</select></label>
          <label>${L('Faktor Freelance','Freelance Factor')} ${hp('freelanceFactor')}<input type="number" step="0.05" data-cfg="faktorFreelance" value="${c.faktorFreelance}"></label>
          <label>${L('Utilisasi Override','Utilization Override')} ${hp('utilisasi')}<input type="number" step="0.05" data-cfg="utilisasiOverride" value="${c.utilisasiOverride}" placeholder="${m.lv.util}"></label>
          <label>${L('Pajak','Tax')} (${pct(c.pajak)}) ${hp('pajak')}<input type="number" step="0.005" data-cfg="pajak" value="${c.pajak}"></label>
        </div>
      </div>
      <div class="card">
        <h3>C. 5 Profit Tier ${hp('profitTier')}</h3>
        <div class="g3 set-tiers-grid">${Object.entries(c.tiers).map(([tn,tv])=>`<label>${esc(tn)} (${pct(tv)})<input type="number" step="0.05" data-tier="${esc(tn)}" value="${tv}"></label>`).join('')}</div>
      </div>
      <div class="card">
        <h3>D. ${L('Operasional, Biaya Lapangan & Pembulatan','Operations, Field Costs & Rounding')}</h3>
        <div class="g3">
          <label>${L('Hari Kerja / Bulan','Work Days / Month')}<input type="number" min="1" max="31" step="1" data-cfg="hariKerja" value="${c.hariKerja != null ? c.hariKerja : 22}"></label>
          <label>${L('Jam Kerja / Hari','Work Hours / Day')}<input type="number" min="1" max="24" step="0.5" data-cfg="jamHari" value="${c.jamHari != null ? c.jamHari : 8}"></label>
          <label>${L('Waktu Culling (dtk/foto)','Culling Time (sec/photo)')}<input type="number" min="0" step="1" data-cfg="detikCulling" value="${c.detikCulling != null ? c.detikCulling : 5}"></label>
          <label>${L('Kontingensi Risiko','Risk Contingency')} (${pct(c.kontingensi || 0)})<input type="number" min="0" max="1" step="0.01" data-cfg="kontingensi" value="${c.kontingensi != null ? c.kontingensi : 0.05}"></label>
          <label>${L('Handling Pihak Ketiga','Third-Party Handling')} (${pct(c.handlingPassThrough || 0)})<input type="number" min="0" max="1" step="0.01" data-cfg="handlingPassThrough" value="${c.handlingPassThrough != null ? c.handlingPassThrough : 0.10}"></label>
          <label>${L('Pengali Premium Freelance','Freelance Premium Mult')} (×)<input type="number" min="1" max="5" step="0.05" data-cfg="freelancePremiumMult" value="${c.freelancePremiumMult != null ? c.freelancePremiumMult : 1.25}"></label>
          <label>${L('Tarif Transport / km','Transport Rate / km')}<div class="rp-box"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="tarifTransportKm" value="${fmtNum(c.tarifTransportKm != null ? c.tarifTransportKm : 1500)}"></div></label>
          <label>${L('Tarif Asisten / jam','Assistant Rate / hr')}<div class="rp-box"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="tarifAsistenJam" value="${fmtNum(c.tarifAsistenJam != null ? c.tarifAsistenJam : 30000)}"></div></label>
          <label>${L('Uang Makan Freelance','Freelance Meal')}<div class="rp-box"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="makanFreelance" value="${fmtNum(c.makanFreelance != null ? c.makanFreelance : 30000)}"></div></label>
          <label>${L('Pembulatan Job Reguler','Job Rounding')}<div class="rp-box"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="roundJob" value="${fmtNum(c.roundJob != null ? c.roundJob : 10000)}"></div></label>
          <label>${L('Pembulatan Volume','Volume Rounding')}<div class="rp-box"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="roundVolume" value="${fmtNum(c.roundVolume != null ? c.roundVolume : 2500)}"></div></label>
          <label>${L('Pembulatan Freelance','Freelance Rounding')}<div class="rp-box"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-cfg-rp="roundFreelance" value="${fmtNum(c.roundFreelance != null ? c.roundFreelance : 5000)}"></div></label>
        </div>
      </div>
      <div class="card">
        <h3>${L('Standar Revisi, Pembayaran & Retensi Trash','Default Revision, Payment & Trash Retention')}</h3>
        <div class="g3">
          <label>${L('Maks. Revisi Default','Default Max Revisions')}<input type="number" min="0" max="20" step="1" data-cfg="maxRevision" value="${c.maxRevision != null ? c.maxRevision : 2}"></label>
          <label>${L('DP Default (%)','Default Deposit (%)')}<input type="number" min="0" max="100" step="5" data-cfg="defaultDpPct" value="${c.defaultDpPct != null ? c.defaultDpPct : 30}"></label>
          <label>${L('Jatuh Tempo (Hari)','Payment Due (Days)')}<input type="number" min="0" max="90" step="1" data-cfg="dueDays" value="${c.dueDays != null ? c.dueDays : 7}"></label>
          <label>${L('Bahasa Default Portal Klien','Client Portal Default Language')}<select data-cfg="clientLang"><option value="id" ${(c.clientLang||'id')==='id'?'selected':''}>Indonesia (ID)</option><option value="en" ${c.clientLang==='en'?'selected':''}>English (EN)</option></select></label>
          <label>${L('Auto-Bersih Trash (Hari)','Trash Auto-Purge (Days)')}<input type="number" min="7" max="365" step="1" data-cfg="trashAutoPurgeDays" value="${c.trashAutoPurgeDays != null ? c.trashAutoPurgeDays : 60}"></label>
        </div>
      </div>`;
  } else if (SET_TAB === 'master') {
    const mq = MASTER_Q.trim().toLowerCase(), isCmp = MASTER_VIEW === 'compact';
    const allCats = [...new Set([...STD_CATS, ...S.katalogLayanan.map(k=>normCat(k.category))])];
    const catListHtml = `<datalist id="mst_cat_list">${allCats.map(ct=>`<option value="${esc(ct)}">`).join('')}</datalist>`;
    const gearLbl = g => g.startsWith('Tidak') ? L('Tidak (alat vendor)','No (vendor gear)') : g.startsWith('Sebagian') ? L('Sebagian (HP/flash pribadi)','Partial (personal flash/phone)') : L('Penuh (alat sendiri)','Full (own gear)');
    const wrapItem = (tab, i, titleHtml, subHtml, actsHtml, bodyHtml) => {
      const k = tab + ':' + i, isOpen = !!MASTER_OPEN[k];
      if (!isCmp) return `<div class="mst-card"><div class="mst-head"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${subHtml}</div><div class="mst-acts">${actsHtml}</div></div>${bodyHtml}</div>`;
      return `<div class="mst-row${isOpen?' is-open':''}"><div class="mst-row-top"><div class="mst-row-info"><b>${titleHtml}</b><small>${subHtml}</small></div><div class="mst-acts"><button type="button" class="btn sm ${isOpen?'':'ghost'}" style="min-height:34px;padding:0 12px" aria-expanded="${isOpen?'true':'false'}" data-a="toggleMstEdit" data-v="${k}">${isOpen?L('Tutup','Close'):L('Edit','Edit')}</button>${actsHtml}</div></div><div class="sl-collapse ${isOpen?'is-open':''}"><div class="sl-collapse-inner"><div class="mst-row-body"><div class="mst-card" style="padding:0;border:0;background:transparent">${bodyHtml}</div></div></div></div></div>`;
    };
    const mTabs = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
      <div class="pills" style="margin:0">
        <button type="button" class="pill ${MASTER_TAB==='layanan'?'on':''}" data-a="mTab" data-v="layanan">${L('Reguler','Regular')} (${S.katalogLayanan.length})</button>
        <button type="button" class="pill ${MASTER_TAB==='volume'?'on':''}" data-a="mTab" data-v="volume">Volume (${S.katalogVolume.length})</button>
        <button type="button" class="pill ${MASTER_TAB==='freelance'?'on':''}" data-a="mTab" data-v="freelance">Freelance (${S.katalogFreelance.length})</button>
        <button type="button" class="pill ${MASTER_TAB==='modifier'?'on':''}" data-a="mTab" data-v="modifier">Modifier (${S.modifiers.length})</button>
        <button type="button" class="pill ${MASTER_TAB==='tpl'?'on':''}" data-a="mTab" data-v="tpl">Template (${S.templates.length})</button>
      </div>
      <div class="mst-toolbar-r" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <input id="masterSearch" value="${esc(MASTER_Q)}" placeholder="${L('Filter di tab ini...','Filter in this tab...')}" style="margin:0;flex:1 1 160px;min-width:140px;min-height:36px">
        <div class="pills" style="margin:0">
          <button type="button" class="pill ${isCmp?'on':''}" data-a="mView" data-v="compact">${L('Ringkas','Compact')}</button>
          <button type="button" class="pill ${!isCmp?'on':''}" data-a="mView" data-v="cards">${L('Kartu','Cards')}</button>
        </div>
      </div>
    </div>`;
    let mb = '';
    if (MASTER_TAB==='layanan') {
      const rows = S.katalogLayanan.map((x,i)=>({x,i})).filter(({x})=>!mq||(x.name+' '+(x.category||'')).toLowerCase().includes(mq));
      mb = `${catListHtml}<p class="mu" style="font-size:12.5px;margin:0 0 12px">${L('Paket layanan 1 klien. <b>Kategori</b> otomatis dinormalisasi agar tidak ganda. <b>HPP & Margin</b> dihitung otomatis; <b>Pasar Min/Tengah/Atas</b> dipakai untuk "Cek Pasar" di Kalkulator.','Single-client services. <b>Category</b> auto-normalizes to prevent duplicates. <b>COGS & Margin</b> auto-calculates; <b>Market Low/Mid/High</b> powers Calculator Market Check.')}</p>
        <div class="${isCmp?'mst-list':'mst-grid'}">${rows.map(({x,i})=>{
          const r = computeMandiri({ svc:x.name, client:'Personal', mods:[], dc:{useStd:true} }, m);
          const pub = +x.publicPrice || r.tiers[2].finalPrice;
          const mar = pub > 0 ? (pub * (1 - S.cfg.feePayment - S.cfg.pajak) - r.hpp) / pub : 0;
          const mCls = pub < r.tiers[0].finalPrice ? 's-er' : pub < r.tiers[1].finalPrice ? 's-wn' : 's-ok';
          const sub = `<span>${esc(normCat(x.category))}</span> · <b>${rp(pub)}</b> · <span class="bdg s-mu">${L('HPP','COGS')} ${rp(r.hpp)}</span> <span class="bdg ${mCls}">Margin ${pct(mar)}</span> <span class="bdg ${x.showPublic!==false?'s-ok':'s-mu'}">${x.showPublic!==false?L('Publik','Public'):L('Internal','Hidden')}</span>`;
          const acts = `<button type="button" class="btn sm ghost" style="min-height:34px;padding:0 9px" data-a="useCatalogInCalc" data-v="${esc(x.name)}" title="${L('Uji di Kalkulator','Test in Calculator')}">${ic('calc',14)}</button><button type="button" class="ib" style="width:34px;height:34px" data-a="delKl" data-v="${i}" title="${L('Hapus','Delete')}">${ic('trash',14)}</button>`;
          const body = `<div class="g2" style="gap:8px"><label>${L('Nama Layanan','Service Name')}<input value="${esc(x.name)}" data-mkl="name:${i}"></label><label>${L('Kategori (Pilih atau Ketik)','Category (Pick or Type)')}<input list="mst_cat_list" value="${esc(normCat(x.category))}" data-mkl="category:${i}"></label></div><div class="g3" style="gap:8px"><label>${L('Kesulitan','Difficulty')}<select data-mkl="diff:${i}">${['Mudah','Standar','Sulit'].map(df=>`<option value="${df}" ${x.diff===df?'selected':''}>${df==='Mudah'?L('Mudah','Easy'):df==='Standar'?L('Standar','Standard'):L('Sulit','Hard')}</option>`).join('')}</select></label><label>${L('Jam Shoot','Shoot Hrs')}<input type="number" min="0.5" step="0.5" value="${x.shoot}" data-mkl="shoot:${i}"></label><label>${L('Foto Final','Final Photos')}<input type="number" min="1" value="${x.fin}" data-mkl="fin:${i}"></label></div><div class="g3" style="gap:8px"><label>${L('Edit (mnt/ft)','Edit (min/pic)')}<input type="number" min="0" step="0.5" value="${x.editMin}" data-mkl="editMin:${i}"></label><label>${L('Biaya Langsung','Direct Cost')} ${hp('directCost')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.dc)}" data-mkl-rp="dc:${i}"></label><label>${L('Harga Publik','Public Price')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.publicPrice||0)}" data-mkl-rp="publicPrice:${i}"></label></div><div class="g3" style="gap:8px"><label>${L('Pasar Min','Mkt Low')} ${hp('cekPasar')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.mLow||0)}" data-mkl-rp="mLow:${i}"></label><label>${L('Pasar Tengah','Mkt Mid')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.mMid||0)}" data-mkl-rp="mMid:${i}"></label><label>${L('Pasar Atas','Mkt High')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.mHigh||0)}" data-mkl-rp="mHigh:${i}"></label></div><label>${L('Fasilitas / Deliverables (pisahkan koma)','Deliverables (comma-separated)')}<input value="${esc(x.deliverables||'')}" data-mkl="deliverables:${i}"></label><label class="srow" style="border:0;padding:2px 0"><span>${L('Tampilkan di Mode Klien & Kru (Publik)','Visible in Client & Crew Mode (Public)')}</span><input type="checkbox" data-mkl-chk="showPublic:${i}" ${x.showPublic!==false?'checked':''} style="width:18px;min-height:18px;margin:0"></label>`;
          return wrapItem('layanan', i, esc(x.name), sub, acts, body);
        }).join('')||`<p class="mu">${L('Tidak ada layanan cocok.','No matching services.')}</p>`}</div>
        <div class="mst-add"><b style="font-size:13px;display:block;margin-bottom:8px">${L('+ Tambah Layanan Reguler Baru','+ Add New Regular Service')}</b><div class="g4" style="align-items:end">
          <label style="margin:0">${L('Nama Layanan','Service Name')}<input id="newKlName" placeholder="${L('Contoh: Foto Produk Katalog','e.g. Product Catalog Shoot')}" style="margin:4px 0 0"></label>
          <label style="margin:0">${L('Kategori','Category')}<input id="newKlCat" list="mst_cat_list" placeholder="Komersial & Produk" style="margin:4px 0 0"></label>
          <label style="margin:0">${L('Harga Publik (Rp)','Public Price (Rp)')}<input id="newKlPrice" class="rp-inp" type="text" inputmode="numeric" placeholder="850.000" style="margin:4px 0 0"></label>
          <button type="button" class="btn" style="width:100%" data-a="addKl">${ic('plus',15)} ${L('Tambah Layanan','Add Service')}</button>
        </div></div>`;
    } else if (MASTER_TAB==='volume') {
      const rows = S.katalogVolume.map((x,i)=>({x,i})).filter(({x})=>!mq||x.name.toLowerCase().includes(mq));
      mb = `<p class="mu" style="font-size:12.5px;margin:0 0 12px">${L('Untuk proyek massal per orang (Wisuda kolektif, Yearbook, Manasik). <b>Jam Tetap</b> = persiapan & koordinasi; <b>Org / Jam</b> = kecepatan pemotretan.','For group shoots (Yearbook, Graduation). <b>Fixed Hrs</b> = setup/prep; <b>Subj / Hr</b> = shooting speed.')}</p>
        <div class="${isCmp?'mst-list':'mst-grid'}">${rows.map(({x,i})=>{
          const sub = `<span>${x.speed} ${L('org/jam','subj/hr')}</span> · <span>${L('Cetak','Print')} ${rp(x.printCost)}</span> · <span>${L('Tetap','Fixed')} ${rp(x.dcFix||0)}</span>`;
          const acts = `<button type="button" class="btn sm ghost" style="min-height:34px;padding:0 9px" data-a="simVol" data-v="${esc(x.name)}" title="${L('Uji di Kalkulator','Test in Calculator')}">${ic('calc',14)}</button><button type="button" class="ib" style="width:34px;height:34px" data-a="delKv" data-v="${i}" title="${L('Hapus','Delete')}">${ic('trash',14)}</button>`;
          const body = `<label>${L('Nama Paket Volume','Volume Package Name')}<input value="${esc(x.name)}" data-mkv="name:${i}"></label><div class="g3" style="gap:8px"><label>${L('Jam Tetap','Fixed Hrs')} ${hp('jamTetap')}<input type="number" min="0" step="0.5" value="${x.fixHr}" data-mkv="fixHr:${i}"></label><label>${L('Org / Jam','Subj / Hr')}<input type="number" min="1" value="${x.speed}" data-mkv="speed:${i}"></label><label>${L('Edit (mnt/org)','Edit (min/subj)')}<input type="number" min="0" step="0.5" value="${x.editMinPer}" data-mkv="editMinPer:${i}"></label></div><div class="g3" style="gap:8px"><label>${L('Cetak / Org','Print / Subj')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.printCost)}" data-mkv-rp="printCost:${i}"></label><label>${L('Kemas / Org','Pack / Subj')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.packCost||0)}" data-mkv-rp="packCost:${i}"></label><label>${L('Biaya Tetap Acara','Event Fixed Cost')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.dcFix||0)}" data-mkv-rp="dcFix:${i}"></label></div>`;
          return wrapItem('volume', i, esc(x.name), sub, acts, body);
        }).join('')||`<p class="mu">${L('Tidak ada paket cocok.','No matching packages.')}</p>`}</div>
        <div class="mst-add"><b style="font-size:13px;display:block;margin-bottom:8px">${L('+ Tambah Paket Volume Baru','+ Add New Volume Package')}</b><div class="g4" style="align-items:end">
          <label style="margin:0">${L('Nama Paket Volume','Volume Name')}<input id="newKvName" placeholder="${L('Contoh: Foto Manasik TK','e.g. School Yearbook')}" style="margin:4px 0 0"></label>
          <label style="margin:0">${L('Kecepatan (Org/Jam)','Speed (Subj/Hr)')}<input id="newKvSpeed" type="number" min="1" placeholder="15" style="margin:4px 0 0"></label>
          <label style="margin:0">${L('Biaya Cetak/Org (Rp)','Print Cost/Subj')}<input id="newKvPrint" class="rp-inp" type="text" inputmode="numeric" placeholder="5.000" style="margin:4px 0 0"></label>
          <button type="button" class="btn" style="width:100%" data-a="addKv">${ic('plus',15)} ${L('Tambah Paket','Add Package')}</button>
        </div></div>`;
    } else if (MASTER_TAB==='freelance') {
      const rows = S.katalogFreelance.map((x,i)=>({x,i})).filter(({x})=>!mq||x.name.toLowerCase().includes(mq));
      mb = `<p class="mu" style="font-size:12.5px;margin:0 0 12px">${L('Untuk mengevaluasi tawaran kerja dari vendor lain (Second Shooter, Asisten, WCC). <b>Tarif Umum</b> = harga pasaran vendor di daerahmu.','Evaluate vendor job offers (Second Shooter, Assistant, WCC). <b>Market Usual</b> = typical local vendor rate.')}</p>
        <div class="${isCmp?'mst-list':'mst-grid'}">${rows.map(({x,i})=>{
          const sub = `<span>${x.attend} ${L('jam hadir','hrs')}</span> · <b>${rp(x.usual||0)}</b> · <span>${esc(gearLbl(x.gearOwn||'Tidak (alat vendor)'))}</span>`;
          const acts = `<button type="button" class="btn sm ghost" style="min-height:34px;padding:0 9px" data-a="simFree" data-v="${esc(x.name)}" title="${L('Uji di Kalkulator','Test in Calculator')}">${ic('calc',14)}</button><button type="button" class="ib" style="width:34px;height:34px" data-a="delKf" data-v="${i}" title="${L('Hapus','Delete')}">${ic('trash',14)}</button>`;
          const body = `<div class="g2" style="gap:8px"><label>${L('Peran / Posisi','Role / Position')}<input value="${esc(x.name)}" data-mkf="name:${i}"></label><label>${L('Pemakaian Alat','Gear Used')}<select data-mkf="gearOwn:${i}">${['Tidak (alat vendor)','Sebagian (HP/flash pribadi)','Penuh (alat sendiri)'].map(g=>`<option value="${g}" ${x.gearOwn===g?'selected':''}>${gearLbl(g)}</option>`).join('')}</select></label></div><div class="g3" style="gap:8px"><label>${L('Jam Hadir','Attend Hrs')}<input type="number" min="0.5" step="0.5" value="${x.attend}" data-mkf="attend:${i}"></label><label>${L('Trip (jam)','Trip (hrs)')}<input type="number" min="0" step="0.5" value="${x.trip||0}" data-mkf="trip:${i}"></label><label>${L('Tunggu (jam)','Wait (hrs)')}<input type="number" min="0" step="0.5" value="${x.wait||0}" data-mkf="wait:${i}"></label></div><div class="g3" style="gap:8px"><label>${L('Edit (jam)','Edit (hrs)')}<input type="number" min="0" step="0.5" value="${x.edit||0}" data-mkf="edit:${i}"></label><label>${L('Jarak (km)','Dist (km)')}<input type="number" min="0" value="${x.km}" data-mkf="km:${i}"></label><label>${L('Tarif Umum','Market Usual')} ${hp('tarifUmum')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.usual||0)}" data-mkf-rp="usual:${i}"></label></div>`;
          return wrapItem('freelance', i, esc(x.name), sub, acts, body);
        }).join('')||`<p class="mu">${L('Tidak ada peran cocok.','No matching roles.')}</p>`}</div>
        <div class="mst-add"><b style="font-size:13px;display:block;margin-bottom:8px">${L('+ Tambah Peran Freelance Baru','+ Add New Freelance Role')}</b><div class="g4" style="align-items:end">
          <label style="margin:0">${L('Nama Peran','Role Name')}<input id="newKfName" placeholder="${L('Contoh: Editor Lepas','e.g. Freelance Editor')}" style="margin:4px 0 0"></label>
          <label style="margin:0">${L('Jam Hadir','Attend Hrs')}<input id="newKfAttend" type="number" min="0.5" step="0.5" placeholder="6" style="margin:4px 0 0"></label>
          <label style="margin:0">${L('Tarif Umum (Rp)','Usual Rate')}<input id="newKfUsual" class="rp-inp" type="text" inputmode="numeric" placeholder="150.000" style="margin:4px 0 0"></label>
          <button type="button" class="btn" style="width:100%" data-a="addKf">${ic('plus',15)} ${L('Tambah Peran','Add Role')}</button>
        </div></div>
        ${(()=>{
          const flEntries = Object.entries(S.freelancerRates||{}).filter(([,val])=>val && val.name && (!mq || val.name.toLowerCase().includes(mq)));
          if (!flEntries.length) return '';
          return `<div class="mst-add" style="margin-top:14px"><b style="font-size:13px;display:block;margin-bottom:4px">${L('Memori Tarif Deal Kru Eksternal','Saved External Crew Deal Rates')} (${flEntries.length})</b><p class="mu" style="font-size:11.5px;margin:0 0 8px">${L('Otomatis terisi dari Catat Job untuk autocomplete. Ubah atau hapus jika ada salah ketik.','Auto-recorded from Log Job for autocomplete. Edit or delete typos.')}</p>${flEntries.map(([fk,fv])=>`<div class="srow" style="gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:150px"><b>${esc(fv.name)}</b> <small class="mu">${esc(fv.role||'')}</small></div><div style="display:flex;align-items:center;gap:6px"><div class="rp-box" style="width:140px"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" data-flr="${esc(fk)}" value="${fmtNum(fv.fee||0)}" style="min-height:34px"></div><button type="button" class="ib" style="width:32px;height:32px" data-a="delFlRate" data-v="${esc(fk)}" aria-label="${L('Hapus','Delete')}">${ic('trash',14)}</button></div></div>`).join('')}</div>`;
        })()}
        ${(()=>{
          const tmList = Array.isArray(S.team) ? S.team : [];
          const paySum = (window.SmartLogCalc && typeof window.SmartLogCalc.summarizeCrewPayables === 'function')
            ? window.SmartLogCalc.summarizeCrewPayables(S.bookings || [], S.jobs || [])
            : { list: [], totalOwed: 0, totalPaid: 0 };
          return `<div class="mst-add" style="margin-top:14px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <b style="font-size:13px">${L('Master Tim & Honor Terutang','Team Master & Crew Payables')} (${tmList.length}) ${hp('teamPayables')}</b>
              <span class="bdg ${paySum.totalOwed>0?'s-wn':'s-ok'}" style="font-size:11px">${L('Terutang','Owed')}: ${rp(paySum.totalOwed)}</span>
            </div>
            ${tmList.length ? tmList.map((tm,ti)=>`<div class="srow" style="gap:8px;flex-wrap:wrap">
              <div style="flex:1;min-width:150px"><b>${esc(tm.name)}</b> <small class="mu">${esc(tm.role||'')}</small></div>
              <div style="display:flex;align-items:center;gap:6px">
                <span class="bdg s-mu" style="font-size:10.5px">${tm.payType==='pct' ? `${tm.rate}%` : `${rp(tm.rate||0)}/${L('sesi','sess')}`}</span>
                <button type="button" class="ib" style="width:32px;height:32px" data-a="delTeamMember" data-v="${ti}" aria-label="${L('Hapus','Delete')}">${ic('trash',14)}</button>
              </div>
            </div>`).join('') : `<p class="mu" style="font-size:11.5px;margin:0 0 8px">${L('Belum ada anggota tim terdaftar. Tambahkan di bawah untuk skema honor Rp/sesi atau persen.','No team members registered yet. Add below for per-session or percentage fee.')}</p>`}
            <div class="g4" style="align-items:end;margin-top:8px">
              <label style="margin:0">${L('Nama Kru','Crew Name')}<input id="newTmName" placeholder="${L('Contoh: Bagas','e.g. Bagas')}" style="margin:4px 0 0"></label>
              <label style="margin:0">${L('Peran','Role')}<input id="newTmRole" placeholder="${L('Second shooter','Second shooter')}" style="margin:4px 0 0"></label>
              <label style="margin:0">${L('Skema & Tarif','Type & Rate')}<div style="display:flex;gap:4px;margin-top:4px"><select id="newTmPayType" style="width:82px;margin:0"><option value="session">Rp</option><option value="pct">%</option></select><input id="newTmRate" class="rp-inp" type="text" inputmode="numeric" placeholder="250.000" style="flex:1;margin:0"></div></label>
              <button type="button" class="btn sm" style="width:100%" data-a="addTeamMember">${ic('plus',14)} ${L('Tambah Kru','Add Crew')}</button>
            </div>
            ${paySum.list.length ? `<div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--ln)">
              <small class="mu" style="display:block;margin-bottom:6px;font-weight:700">${L('Rekap Honor Sesi','Session Crew Fee Summary')} (${L('Dibayar','Paid')}: ${rp(paySum.totalPaid)})</small>
              ${paySum.list.map(ps=>`<div class="srow" style="gap:6px;flex-wrap:wrap;padding:5px 0">
                <div style="flex:1;min-width:140px"><b>${esc(ps.name)}</b> <small class="mu">· ${ps.sessions} ${L('sesi','sess')}</small></div>
                <span class="bdg ${ps.owed>0?'s-wn':'s-ok'}" style="font-size:10.5px">${ps.owed>0 ? `${L('Terutang','Owed')} ${rp(ps.owed)}` : L('Lunas','Paid')}</span>
                ${ps.unpaidItems.length ? ps.unpaidItems.slice(0,2).map(ui=>`<button type="button" class="btn sm ghost" style="min-height:28px;padding:0 8px;font-size:11px" data-a="toggleCrewPaid" data-v="${esc(ui.bookingId+'||'+ui.name)}">${L('Lunasi','Mark Paid')} (${esc(ui.date)})</button>`).join('') : ''}
              </div>`).join('')}
            </div>` : ''}
          </div>`;
        })()}`;
    } else if (MASTER_TAB==='modifier') {
      const rows = S.modifiers.map((x,i)=>({x,i})).filter(({x})=>!mq||x.name.toLowerCase().includes(mq));
      mb = `<p class="mu" style="font-size:12.5px;margin:0 0 12px">${L('Tambahan harga (Add-on) di Kalkulator. <b>Penting:</b> Untuk jenis <b>%</b>, isi desimal (contoh: <code>0.10</code> = +10%, <code>0.35</code> = +35%). Untuk <b>Rp</b>, isi nominal penuh (contoh: <code>500000</code>).','Price add-ons in Calculator. <b>Note:</b> For <b>%</b>, enter decimal (<code>0.10</code> = +10%). For <b>Rp</b>, enter full amount.')}</p>
        <div class="${isCmp?'mst-list':'mst-grid'}">${rows.map(({x,i})=>{
          const badPct = x.type==='%' && x.val > 2;
          const sub = `<span class="bdg ${badPct?'s-er':'s-ok'}">${x.type==='%'?(badPct?L('Terlalu besar (>200%)!','Too large!'):'+'+pct(x.val)):'+'+rp(x.val)}</span> <span>${L('Modal Internal','Internal Cost')}: ${rp(x.internalCost||0)}</span>`;
          const acts = `<button type="button" class="ib" style="width:34px;height:34px" data-a="delMod" data-v="${i}" title="${L('Hapus','Delete')}">${ic('trash',14)}</button>`;
          const body = `<label>${L('Nama Modifier / Add-on','Modifier Name')}<input value="${esc(x.name)}" data-mmod="name:${i}"></label><div class="g3" style="gap:8px"><label>${L('Jenis','Type')}<select data-mmod="type:${i}"><option ${x.type==='%'?'selected':''}>%</option><option ${x.type==='Rp'?'selected':''}>Rp</option></select></label><label>${L('Nilai','Value')}<input type="number" min="0" step="0.05" value="${x.val}" data-mmod="val:${i}" class="${badPct?'inp-err':''}"></label><label>${L('Modal Internal','Internal Cost')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(x.internalCost||0)}" data-mmod-rp="internalCost:${i}"></label></div>`;
          return wrapItem('modifier', i, esc(x.name), sub, acts, body);
        }).join('')||`<p class="mu">${L('Tidak ada modifier cocok.','No matching modifiers.')}</p>`}</div>
        <div class="mst-add"><b style="font-size:13px;display:block;margin-bottom:8px">${L('+ Tambah Modifier / Add-on Baru','+ Add New Modifier')}</b><div class="g4" style="align-items:end">
          <label style="margin:0">${L('Nama Add-on','Add-on Name')}<input id="newModName" placeholder="${L('Contoh: Album 16R','e.g. 16R Album')}" style="margin:4px 0 0"></label>
          <label style="margin:0">${L('Jenis','Type')}<select id="newModType" style="margin:4px 0 0"><option value="Rp">Rp</option><option value="%">%</option></select></label>
          <label style="margin:0">${L('Nilai (0.15 / 350000)','Value (0.15 / 350000)')}<input id="newModVal" type="number" min="0" step="0.05" placeholder="350000" style="margin:4px 0 0"></label>
          <button type="button" class="btn" style="width:100%" data-a="addMod">${ic('plus',15)} ${L('Tambah Add-on','Add Modifier')}</button>
        </div></div>`;
    } else {
      const rows = S.templates.map((tp,i)=>({tp,i})).filter(({tp})=>!mq||(tp.name+' '+(tp.svc||'')).toLowerCase().includes(mq));
      mb = `<p class="mu" style="font-size:12.5px;margin:0 0 12px">${L('Tombol cepat pengisian form di halaman <b>Catat Job</b>. Layanan otomatis menyesuaikan Mode (Mandiri / Freelance / Volume).','Quick-fill presets on <b>Log Job</b>. Services filter automatically by Mode (Mandiri / Freelance / Volume).')}</p>
        <div class="${isCmp?'mst-list':'mst-grid'}">${rows.map(({tp,i})=>{
          const modeSvcs = getSvcsForMode(tp.mode||'Mandiri');
          const opts = modeSvcs.includes(tp.svc) ? modeSvcs : [tp.svc, ...modeSvcs].filter(Boolean);
          const sub = `<span class="bdg s-mu">${tp.mode==='Mandiri'?L('Mandiri','Direct'):tp.mode==='Volume'?'Volume':'Freelance'}</span> <span>${esc(tp.svc||'-')}</span> · <span>${tp.estHours} ${L('jam','hrs')}</span> · <b>${rp(tp.income)}</b>`;
          const acts = `<button type="button" class="btn sm ghost" style="min-height:34px;padding:0 10px" data-a="useTplCatat" data-v="${tp.id}">${L('Pakai','Use')}</button><button type="button" class="ib" style="width:34px;height:34px" data-a="delTpl" data-v="${i}" title="${L('Hapus','Delete')}">${ic('trash',14)}</button>`;
          const body = `<label>${L('Nama Template','Template Name')}<input value="${esc(tp.name)}" data-mtpl="name:${i}"></label><div class="g2" style="gap:8px"><label>Mode<select data-mtpl="mode:${i}"><option value="Mandiri" ${tp.mode==='Mandiri'?'selected':''}>${L('Mandiri','Direct')}</option><option value="Freelance" ${tp.mode==='Freelance'?'selected':''}>Freelance</option><option value="Volume" ${tp.mode==='Volume'?'selected':''}>Volume</option></select></label><label>${L('Layanan Terhubung','Linked Service')}<select data-mtpl="svc:${i}">${opts.map(sn=>`<option ${sn===tp.svc?'selected':''}>${esc(sn)}</option>`).join('')}</select></label></div><div class="g3" style="gap:8px"><label>${L('Est. Jam','Est. Hrs')}<input type="number" min="0.5" step="0.5" value="${tp.estHours}" data-mtpl="estHours:${i}"></label><label>${L('Est. Biaya','Est. Cost')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(tp.estCost||0)}" data-mtpl-rp="estCost:${i}"></label><label>${L('Harga / Omzet','Income')}<input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(tp.income)}" data-mtpl-rp="income:${i}"></label></div>`;
          return wrapItem('tpl', i, esc(tp.name), sub, acts, body);
        }).join('')||`<p class="mu">${L('Tidak ada template cocok.','No matching templates.')}</p>`}</div>
        <div class="mst-add"><b style="font-size:13px;display:block;margin-bottom:8px">${L('+ Tambah Template Cepat Baru','+ Add New Quick Template')}</b><div class="g4" style="align-items:end">
          <label style="margin:0">${L('Nama Template','Template Name')}<input id="newTplName" placeholder="${L('Contoh: Wisuda 2 Jam','e.g. 2-Hr Graduation')}" style="margin:4px 0 0"></label>
          <label style="margin:0">Mode<select id="newTplMode" style="margin:4px 0 0"><option value="Mandiri">${L('Mandiri','Direct')}</option><option value="Freelance">Freelance</option><option value="Volume">Volume</option></select></label>
          <label style="margin:0">${L('Harga / Omzet (Rp)','Income (Rp)')}<input id="newTplInc" class="rp-inp" type="text" inputmode="numeric" placeholder="750.000" style="margin:4px 0 0"></label>
          <button type="button" class="btn" style="width:100%" data-a="addTpl">${ic('plus',15)} ${L('Tambah Template','Add Template')}</button>
        </div></div>`;
    }
    panel = `<div class="guide-box"><b>Master Data &amp; Template Center:</b> ${L('Pusat data layanan, patokan pasar, add-on, dan template cepat. Perubahan tersimpan otomatis dan langsung terintegrasi ke Kalkulator, Katalog, dan Catat Job.','Central hub for services, market benchmarks, add-ons, and quick templates. Auto-saves and syncs directly to Calculator, Catalog, and Log Job.')}</div><div class="card"><h3>Master Data &amp; Templates</h3>${mTabs}${mb}</div>`;
  } else if (SET_TAB === 'gear') {
    const ohTotal = Math.max(0, m.totalOverhead - m.gearDepr);
    const activeGears = m.gearItems.filter(g => g.active).length;
    const sessGears = m.gearItems.filter(g => g.active && g.deprMode === 'session').length;
    panel = `<div class="guide-box"><b>${L('Alat & Biaya Tetap Bulanan:','Gear & Monthly Fixed Overhead:')}</b> ${L('Penyusutan alat dan biaya tetap aktif otomatis dibagi ke total jam produktif per bulan untuk menghitung HPP per jam.','Active gear depreciation and fixed costs are automatically divided by monthly billable hours to calculate hourly cost.')}</div>
      <div class="gear-kpi">
        <div class="gear-kpi-item"><small>${L('Total Overhead / Bln','Total Overhead / Mo')}</small><b>${rp(m.totalOverhead)}</b></div>
        <div class="gear-kpi-item"><small>${L('Susut Alat / Bln','Gear Depr / Mo')}</small><b>${rp(m.gearDepr)}</b></div>
        <div class="gear-kpi-item"><small>${L('Biaya Tetap / Bln','Fixed Overhead / Mo')}</small><b>${rp(ohTotal)}</b></div>
        <div class="gear-kpi-item"><small>${L('Beban Overhead / Jam','Overhead / Hour')}</small><b>${rp(m.overheadJam)}</b></div>
      </div>
      <div class="card">
        <h3>${L('Alat & Penyusutan','Gear & Depreciation')} ${hp('gear')} <span class="mu" style="font-weight:600;font-size:13px">(${rp(m.gearDepr)}/${L('bln','mo')} · ${activeGears}/${m.gearItems.length} ${L('aktif','active')}${sessGears ? ` · ${sessGears} ${L('per sesi','per session')}` : ''})</span></h3>
        ${m.gearItems.length ? m.gearItems.map((g,i)=>`<div class="srow" style="flex-wrap:wrap">
          <div style="flex:1;min-width:190px">
            <b>${esc(g.name)}</b> ${g.deprMode==='session'?`<span class="tag-off" style="color:var(--ac);border-color:color-mix(in srgb,var(--ac) 35%,transparent)">${L('Per Sesi','Per Session')}</span> `:''}${g.expired?`<span class="tag-wn">${L('Umur Habis','Expired')}</span>`:(!g.active?`<span class="tag-off">${L('Nonaktif','Off')}</span>`:'')}
            <br><small class="mu">${g.deprMode==='session' ? `${rp(g.price)} · ${L('Susut','Depr')} ${rp(g.deprPerSession||0)}/${L('sesi','session')} · ${g.sessionsUsed||0}/${g.lifeSessions||1000} ${L('sesi','sessions')}` : `${rp(g.price)} · ${L('Susut','Depr')} ${rp(g.depr)}/${L('bln','mo')} · ${g.moUsed}/${g.lifeMo||36} ${L('bln','mo')}`}</small>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <button type="button" class="btn sm ghost" data-a="editGear" data-v="${i}">${L('Edit','Edit')}</button>
            <label class="tg" aria-label="${L('Aktifkan alat','Toggle gear')}"><input type="checkbox" data-gact="${i}" ${g.active?'checked':''}><i></i></label>
            <button type="button" class="ib" style="width:32px;height:32px" data-a="delGear" data-v="${i}" aria-label="${L('Hapus alat','Delete gear')}">${ic('trash',14)}</button>
          </div>
        </div>`).join('') : `<div class="mu" style="padding:8px 0">${L('Belum ada alat terdaftar.','No gear registered yet.')}</div>`}
        <div class="gear-add">
          <label>${L('Nama Alat Baru','New Gear Name')}<input id="newGearName" placeholder="${L('Contoh: Lensa 50mm f/1.8','e.g. 50mm f/1.8 Lens')}"></label>
          <label>${L('Harga Beli','Purchase Price')}<div class="rp-box"><span class="rp-pfx">Rp</span><input id="newGearPrice" class="rp-inp" type="text" inputmode="numeric" placeholder="3.500.000"></div></label>
          <label>${L('Mode Susut','Depr Mode')} ${hp('gearDeprMode')}<select id="newGearMode"><option value="month">${L('Bulanan','Monthly')}</option><option value="session">${L('Per Sesi','Per Session')}</option></select></label>
          <label>${L('Umur (Bln / Sesi)','Lifespan (Mo / Sess)')}<input id="newGearLife" type="number" min="1" step="1" value="36"></label>
          <button type="button" class="btn sm" data-a="addGear">${ic('plus',14)} ${L('Tambah Alat','Add Gear')}</button>
        </div>
      </div>
      <div class="card">
        <h3>${L('Biaya Tetap Bulanan','Monthly Fixed Overhead')} ${hp('overhead')} <span class="mu" style="font-weight:600;font-size:13px">(${rp(ohTotal)}/${L('bln','mo')})</span></h3>
        ${S.overhead.map((o,i)=>`<div class="srow" style="flex-wrap:wrap">
          <div style="flex:1;min-width:170px"><b>${esc(o.name)}</b></div>
          <div class="oh-row-ctrl">
            <div class="rp-box" style="width:148px"><span class="rp-pfx">Rp</span><input class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(o.amount)}" data-ohamt="${i}"></div>
            <label class="tg" aria-label="${L('Aktifkan biaya','Toggle overhead')}"><input type="checkbox" data-ohact="${i}" ${o.active?'checked':''}><i></i></label>
            <button type="button" class="ib" style="width:32px;height:32px" data-a="delOverhead" data-v="${i}" aria-label="${L('Hapus biaya','Delete overhead')}">${ic('trash',14)}</button>
          </div>
        </div>`).join('')}
        <div class="oh-add">
          <label>${L('Nama Biaya Tetap Baru','New Fixed Cost')}<input id="newOhName" placeholder="${L('Contoh: Sewa Studio / Asuransi','e.g. Studio Rent / Insurance')}"></label>
          <label>${L('Nominal / Bulan','Monthly Amount')}<div class="rp-box"><span class="rp-pfx">Rp</span><input id="newOhAmt" class="rp-inp" type="text" inputmode="numeric" placeholder="500.000"></div></label>
          <button type="button" class="btn sm" data-a="addOverhead">${ic('plus',14)} ${L('Tambah Biaya','Add Cost')}</button>
        </div>
      </div>`;
  } else if (SET_TAB === 'theme') {
    const ovPct = Math.round((Math.min(0.85, Math.max(0.1, +c.heroOverlay || 0.45))) * 100);
    const ovA = (ovPct / 100).toFixed(2);
    const safeHImg = (c.heroImg && /^(https?:\/\/|data:image\/(png|jpeg|jpg|webp);base64,)/i.test(c.heroImg)) ? c.heroImg.replace(/["'()\\]/g,'') : '';
    let hPrevStyle = `background:${(HERO_GRADS[c.heroIdx || 0] || HERO_GRADS[0]).css}`;
    if (safeHImg) hPrevStyle = `background:linear-gradient(rgba(16,14,32,${ovA}),rgba(16,14,32,${ovA})),url("${safeHImg}") center/cover no-repeat`;
    else if (c.heroColor) hPrevStyle = `background:linear-gradient(135deg,${esc(c.heroColor)},#1e1b38)`;
    panel = `<div class="guide-box"><b>${L('Tampilan, Tema & Visibilitas Menu:','Appearance, Theme & Menu Visibility:')}</b> ${L('Sesuaikan moodboard, warna aksen, latar kartu dashboard, tata letak, dan menu aktif sesuai kebutuhan studio Anda.','Customize moodboard, accent colors, dashboard hero background, layout density, and active menus for your studio.')}</div>
      <div class="card">
        <h3>1. ${L('Tema, Moodboard & Warna Aksen','Theme, Moodboard & Accent Color')}</h3>
        <div class="theme-pills">${MOODBOARDS.map(mb=>{const active=(MOOD_ALIASES[c.moodboard]||c.moodboard||'studio-default')===mb.id;return `<button type="button" class="theme-pill ${active?'on':''}" data-a="setMood" data-v="${mb.id}"><span class="theme-dot" style="background:${mb.swatch}"></span><span>${esc(mb.name)}</span></button>`;}).join('')}</div>
        <div class="g2"><label>${L('Mode Tema','Theme Mode')}<select id="setThemeSel"><option value="dark" ${S.theme==='dark'?'selected':''}>${L('Gelap','Dark')}</option><option value="light" ${S.theme==='light'?'selected':''}>${L('Terang','Light')}</option><option value="system" ${S.theme==='system'?'selected':''}>${L('Sistem','System')}</option></select></label><label>${L('Tab Bar HP','Mobile Tab')}<select data-cfg="tabStyle"><option value="classic" ${(c.tabStyle||'classic')==='classic'?'selected':''}>Classic</option><option value="pill" ${c.tabStyle==='pill'?'selected':''}>Active Pill</option><option value="floating" ${c.tabStyle==='floating'?'selected':''}>Floating</option><option value="fab" ${c.tabStyle==='fab'?'selected':''}>Center FAB</option></select></label></div>
        <label style="margin-top:8px">${L('10 Warna Aksen Utama','10 Primary Accent Colors')} <span class="bdg s-mu" style="margin-left:6px;font-weight:600">${esc((ACCENT_PALETTE.find(x=>x.hex.toLowerCase()===(c.acc||'').toLowerCase())||{name:c.acc||'#7C3AED'}).name)}</span></label><div class="sw4">${ACCENT_PALETTE.map(p=>`<button type="button" class="swa ${(c.acc||'').toLowerCase()===p.hex.toLowerCase()?'on':''}" style="background:${p.hex}" title="${p.name}" aria-label="${p.name}" data-a="setAcc" data-v="${p.hex}"></button>`).join('')}</div>
      </div>
      <div class="card">
        <h3>2. ${L('Latar Kartu Dashboard','Dashboard Hero Background')} <span class="bdg s-mu" style="margin-left:6px;font-weight:600">${esc((HERO_GRADS[c.heroIdx||0]&&!c.heroImg&&!c.heroColor)?HERO_GRADS[c.heroIdx||0].name:L('Kustom','Custom'))}</span></h3>
        <div class="hero-prev" style="${hPrevStyle}"><div><b style="font-size:14px">${esc(v.name||'Studio')}</b><div style="font-size:11.5px;opacity:.85">${L('Pratinjau Latar Kartu Ringkasan Utama','Dashboard Hero Card Preview')}</div></div><span class="bdg" style="background:rgba(0,0,0,.42);color:#fff;border:1px solid rgba(255,255,255,.28);white-space:nowrap;flex-shrink:0">Overlay ${ovPct}%</span></div>
        <div class="sw4">${HERO_GRADS.map((g,i)=>`<button type="button" class="swa ${c.heroIdx===i&&!c.heroImg&&!c.heroColor?'on':''}" style="background:${g.css}" title="${g.name}" data-a="setHero" data-v="${i}"></button>`).join('')}</div>
        <div class="g2" style="margin-top:8px">
          <div>
            <div style="font-size:11.5px;font-weight:600;color:var(--mu)">${L('Upload Gambar Lokal','Local Image Upload')}</div>
            <div class="file-pick">
              <label class="file-pick-lbl" for="uploadHeroImg">${L('Pilih Gambar','Choose Image')}</label>
              <input id="uploadHeroImg" type="file" accept="image/png,image/jpeg,image/webp">
              ${c.heroImg && c.heroImg.startsWith('data:') ? `<img src="${c.heroImg}" alt="Hero" style="height:32px;width:48px;object-fit:cover;border-radius:6px;border:1px solid var(--ln)"><small class="ok">${L('Gambar lokal aktif','Local image active')}</small>` : `<small class="mu">${L('PNG/JPG/WEBP, maks 8 MB','PNG/JPG/WEBP, max 8 MB')}</small>`}
            </div>
          </div>
          <label>${L('Warna Solid','Solid Color')}<input type="color" data-cfg="heroColor" value="${esc(c.heroColor||'#5b3de0')}" style="padding:3px;height:44px;margin-top:5px"></label>
        </div>
        <div class="g2" style="margin-top:8px">
          <label>${L('URL Gambar (https://)','Image URL (https://)')}<input type="url" data-cfg="heroImg" value="${c.heroImg&&!c.heroImg.startsWith('data:')?esc(c.heroImg):''}" placeholder="https://example.com/bg.jpg"></label>
          <label>${L('Gelapkan Latar (Overlay)','Background Overlay')} <b style="color:var(--tx)">${ovPct}%</b><input type="range" min="0.1" max="0.85" step="0.05" data-cfg="heroOverlay" value="${c.heroOverlay||0.45}" style="margin-top:10px"></label>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn sm ghost" data-a="clearHeroImg">${L('Reset ke Gradien','Reset to Gradient')}</button>
        </div>
      </div>
      <div class="card">
        <div class="app-card-hd">
          <h3 style="margin:0">3. ${L('Tipografi, Tata Letak & Animasi','Typography, Layout & Motion')}</h3>
          <div class="app-preset-row" role="group" aria-label="${L('Preset Tata Letak','Layout Presets')}">
            <button type="button" class="app-preset-btn ${(c.fz||'15')==='15'&&(c.rad||'20')==='20'&&c.dense!=='1'&&c.contentWidth!=='wide'?'on':''}" data-a="applyLayoutPreset" data-v="default">${L('Default','Default')}</button>
            <button type="button" class="app-preset-btn ${c.fz==='14'&&c.rad==='12'&&c.dense==='1'&&c.tdense==='1'?'on':''}" data-a="applyLayoutPreset" data-v="compact">${L('Compact Pro','Compact Pro')}</button>
            <button type="button" class="app-preset-btn ${c.fz==='16'&&c.rad==='20'&&c.shadow==='soft'&&c.contentWidth==='wide'&&c.dense!=='1'?'on':''}" data-a="applyLayoutPreset" data-v="airy">${L('Airy','Airy')}</button>
          </div>
        </div>
        <div class="app-grid">
          <label>${L('Halaman Pembuka','Landing Page')}<select data-cfg="defaultLanding"><option value="home" ${c.defaultLanding==='home'?'selected':''}>${t('navOverview')}</option><option value="calc" ${c.defaultLanding==='calc'?'selected':''}>${t('navCalc')}</option><option value="catat" ${c.defaultLanding==='catat'?'selected':''}>${t('navCatat')}</option><option value="sched" ${c.defaultLanding==='sched'?'selected':''}>${t('navSched')}</option><option value="tasks" ${c.defaultLanding==='tasks'?'selected':''}>${t('navTasks')}</option><option value="sop" ${c.defaultLanding==='sop'?'selected':''}>${L('SOP & Antrean','SOP & Queue')}</option><option value="ai" ${c.defaultLanding==='ai'?'selected':''}>${t('navAi')}</option></select></label>
          <label>${L('Ukuran Huruf','Font Size')}<select data-cfg="fz"><option value="13" ${c.fz==='13'?'selected':''}>13px</option><option value="14" ${c.fz==='14'?'selected':''}>14px</option><option value="15" ${c.fz==='15'?'selected':''}>15px</option><option value="16" ${c.fz==='16'?'selected':''}>16px</option><option value="17" ${c.fz==='17'?'selected':''}>17px</option><option value="19" ${c.fz==='19'?'selected':''}>19px</option></select></label>
          <label>${L('Sudut Kartu','Card Radius')}<select data-cfg="rad"><option value="0" ${c.rad==='0'?'selected':''}>0px</option><option value="8" ${c.rad==='8'?'selected':''}>8px</option><option value="12" ${c.rad==='12'?'selected':''}>12px</option><option value="16" ${c.rad==='16'?'selected':''}>16px</option><option value="20" ${c.rad==='20'?'selected':''}>20px</option></select></label>
          <label>${L('Lebar Konten','Content Width')}<select data-cfg="contentWidth"><option value="standard" ${(c.contentWidth||'standard')==='standard'?'selected':''}>${L('Standar','Standard')}</option><option value="wide" ${c.contentWidth==='wide'?'selected':''}>${L('Lebar (Wide)','Wide')}</option></select></label>
          <label>${L('Bayangan','Shadow')}<select data-cfg="shadow"><option value="soft" ${c.shadow==='soft'?'selected':''}>Soft</option><option value="flat" ${c.shadow==='flat'?'selected':''}>Flat</option></select></label>
          <label>${L('Animasi','Motion')}<select data-cfg="anim"><option value="on" ${(c.anim||'on')==='on'?'selected':''}>${L('Penuh (Full)','Full')}</option><option value="reduced" ${c.anim==='reduced'?'selected':''}>${L('Ringan (Reduced)','Reduced')}</option><option value="none" ${c.anim==='none'?'selected':''}>${L('Matikan (Off)','Off')}</option></select></label>
        </div>
        <div class="app-sw-grid app-sw-4">
          <div class="app-sw-card">
            <div class="app-sw-txt"><b>${L('Tampilan Padat','Compact View')}</b><small>${L('Perkecil padding & jarak kartu','Tighter card padding & spacing')}</small></div>
            <label class="tg"><input type="checkbox" data-cfg-chk="dense" ${c.dense==='1'?'checked':''}><i></i></label>
          </div>
          <div class="app-sw-card">
            <div class="app-sw-txt"><b>${L('Tabel Padat','Compact Tables')}</b><small>${L('Rapatkan tinggi baris tabel data','Slimmer data table row height')}</small></div>
            <label class="tg"><input type="checkbox" data-cfg-chk="tdense" ${c.tdense==='1'?'checked':''}><i></i></label>
          </div>
          <div class="app-sw-card">
            <div class="app-sw-txt"><b>${L('Sidebar Ringkas','Compact Sidebar')}</b><small>${L('Ciutkan menu kiri jadi ikon','Collapse left nav to icons')}</small></div>
            <label class="tg"><input type="checkbox" data-cfg-chk="collapsed" ${c.collapsed==='1'?'checked':''}><i></i></label>
          </div>
          <div class="app-sw-card">
            <div class="app-sw-txt"><b>${L('Angka Sejajar','Tabular Numbers')}</b><small>${L('Lebar digit seragam di tabel & harga','Uniform digit widths in tables & prices')}</small></div>
            <label class="tg"><input type="checkbox" data-cfg-chk="tabularNums" ${c.tabularNums==='1'?'checked':''}><i></i></label>
          </div>
        </div>
        <div class="app-preview-wrap" aria-label="${L('Pratinjau langsung tampilan','Live appearance preview')}">
          <div class="app-preview-lbl">${L('Pratinjau Langsung','Live Preview')}</div>
          <div class="app-preview-card">
            <div class="app-preview-meta">
              <b>${L('Paket Prewedding Studio','Studio Prewedding Package')}</b>
              <small>${L('Contoh kartu dengan ukuran huruf, sudut, & bayangan aktif','Sample card reflecting active font size, radius & shadow')}</small>
            </div>
            <div class="app-preview-right">
              <span class="app-preview-badge">Rp 2.500.000</span>
              <span class="app-preview-chip">${L('Aktif','Active')}</span>
            </div>
          </div>
        </div>
        <div class="app-card-foot">
          <small class="mu">${L('Perubahan diterapkan langsung & tersimpan otomatis secara lokal.','Changes apply live and save locally right away.')}</small>
          <button type="button" class="btn sm ghost" data-a="resetAppearance">${L('Reset Tampilan Default','Reset Default Appearance')}</button>
        </div>
      </div>
      ${(()=>{
        const mvGroups = [
          {
            title: L('Bisnis Inti','Core Business'),
            items: [
              ['showCalc', t('navCalc'), 'calc', L('Simulasi HPP, 5 profit tier & harga aman','COGS, 5 profit tiers & safe pricing')],
              ['showCatalog', t('navCatalog'), 'tag', L('Daftar paket publik & ekspor pricelist WA','Public packages & WhatsApp pricelist')],
              ['showCatat', t('navCatat'), 'plus', L('Input sesi baru, kru & template cepat','Log sessions, crew & quick templates')],
              ['showInv', t('navInv'), 'file', L('Buat invoice resmi JPEG/PDF & rekening','Official JPEG/PDF invoice & bank info')]
            ]
          },
          {
            title: L('Operasional & Jadwal','Operations & Schedule'),
            items: [
              ['showLog', t('navLog'), 'list', L('Riwayat job, pelunasan & catatan transaksi','Job history, payments & activity log')],
              ['showSched', t('navSched'), 'cal', L('Kalender booking & cek bentrok tanggal','Booking calendar & conflict check')],
              ['showTasks', t('navTasks'), 'tasks', L('Checklist tugas tim, edit & tenggat waktu','Team tasks, editing & deadlines')],
              ['showPortal', t('navPortal'), 'eye', L('Tahapan progres, kunci unduhan Drive & galeri','Progress milestones, Drive locks & gallery')]
            ]
          },
          {
            title: L('Analitik, AI & Sistem','Analytics, AI & System'),
            items: [
              ['showSum', t('navSum'), 'chart', L('Laporan omzet, margin & arus kas studio','Revenue, margin & studio cashflow')],
              ['showAi', t('navAi'), 'bot', L('Asisten cerdas bisnis & strategi harga','Smart business & pricing assistant')],
              ['showNotif', t('navNotif'), 'bell', L('Peringatan tenggat, konflik & sync Cloud','Due reminders, conflicts & Cloud sync')],
              ['showHelp', t('navHelp'), 'help', L('Panduan alur kerja & kamus istilah studio','Workflow guide & studio glossary')]
            ]
          }
        ];
        const allItems = mvGroups.flatMap(g => g.items);
        const onCnt = allItems.filter(([k]) => c[k] !== false).length;
        const totCnt = allItems.length;
        return `<div class="card">
          <div class="mv-head">
            <div class="mv-head-left">
              <h3 style="margin:0">4. ${L('Visibilitas Menu & Fitur (Khusus Owner)','Feature & Menu Visibility (Owner Only)')}</h3>
              <span class="bdg ${onCnt===totCnt?'s-ok':'s-mu'}">${onCnt}/${totCnt} ${L('Aktif','Active')}</span>
            </div>
            <button type="button" class="btn sm ghost" data-a="showAllMenus">${L('Tampilkan Semua','Show All')}</button>
          </div>
          <p class="mu" style="font-size:12.5px;margin:2px 0 0">${L('Sembunyikan fitur yang belum diperlukan tanpa menghapus data. Mode Kru/Klien otomatis mengunci data modal & profit.','Hide unneeded features safely without deleting data. Crew/Client mode auto-locks internal financials.')}</p>
          <div class="mv-groups">${mvGroups.map(g => {
            const gOn = g.items.filter(([k]) => c[k] !== false).length;
            return `<div class="mv-group">
              <div class="mv-group-hd"><span class="mv-group-title">${g.title}</span><span class="mv-group-cnt">${gOn}/${g.items.length}</span></div>
              <div class="mv-grid">${g.items.map(([k, lbl, icon, desc]) => {
                const isOn = c[k] !== false;
                return `<div class="mv-card ${isOn?'':'is-off'}">
                  <div class="mv-card-main">
                    <span class="mv-ico">${ic(icon, 15)}</span>
                    <div class="mv-txt"><b>${lbl}</b><small>${desc}</small></div>
                  </div>
                  <label class="tg" aria-label="${esc(lbl)}"><input type="checkbox" data-cfg-chk-bool="${k}" ${isOn?'checked':''}><i></i></label>
                </div>`;
              }).join('')}</div>
            </div>`;
          }).join('')}</div>
        </div>`;
      })()}
      ${(()=>{ const b = getBrand(); return `<div class="card">
        <h3>5. ${L('Identitas Brand & Launch Screen','Brand Identity & Launch Screen')}</h3>
        <div class="pv" style="display:flex;align-items:center;gap:14px;background:#121216;color:#F4F4F6;border:1px solid rgba(255,255,255,.1);margin-bottom:12px">
          ${renderBrandBadgeHtml(52, 14)}
          <div style="min-width:0">
            <div id="brandPrevTitle" style="font-size:12.5px;font-weight:800;letter-spacing:.18em">${esc(b.title||'SMART FG')}</div>
            <div id="brandPrevSub" style="font-size:11px;color:#9CA3AF;letter-spacing:.05em">${esc(b.subtitle||'by KHAF PROJECT')}</div>
          </div>
        </div>
        <label style="margin:0 0 6px">${L('Mode A: Ikon Preset Studio (8 Pilihan)','Mode A: Studio Preset Icons')}</label>
        <div class="pills" style="margin:0 0 10px">${BRAND_PRESET_ICONS.map(ip=>`<button type="button" class="pill ${(b.mode==='preset'&&b.presetId===ip.id)?'on':''}" data-a="setBrandPreset" data-v="${ip.id}">${ip.name}</button>`).join('')}</div>
        <label style="margin:0 0 6px">${L('Warna Titik Indikator (Recording Dot)','Recording Dot Color')}</label>
        <div class="pills" style="margin:0 0 12px">${BRAND_REC_DOTS.map(dt=>`<button type="button" class="pill ${b.dotColor===dt.id?'on':''}" data-a="setBrandDot" data-v="${dt.id}">${dt.id!=='none'?`<span style="width:9px;height:9px;border-radius:50%;background:${dt.id};display:inline-block"></span>`:''}${dt.name}</button>`).join('')}</div>
        <div style="margin-bottom:12px">
          <div style="font-size:12px;font-weight:600;color:var(--mu);margin-bottom:4px">${L('Mode B: Upload Logo Sendiri (Auto-Kompres 256×256px < 35 KB)','Mode B: Upload Custom Logo (Auto-Compressed 256×256px < 35 KB)')}</div>
          <div class="file-pick">
            <label class="file-pick-lbl" for="uploadBrandPresetLogo">${L('Unggah Logo Kustom','Upload Custom Logo')}</label>
            <input id="uploadBrandPresetLogo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">
            ${b.mode==='upload'&&b.customDataUrl?`<small class="ok">${L('Logo kustom aktif','Custom logo active')}</small><button type="button" class="btn sm ghost" data-a="clearBrandCustomLogo">${L('Hapus','Remove')}</button>`:''}
          </div>
        </div>
        <div class="g2">
          <label>${L('Judul Utama Launch Screen','Launch Screen Title')}<input data-brand="title" value="${esc(b.title||'SMART FG')}" placeholder="SMART FG"></label>
          <label>${L('Sub-Judul Launch Screen','Launch Screen Subtitle')}<input data-brand="subtitle" value="${esc(b.subtitle||'by KHAF PROJECT')}" placeholder="by KHAF PROJECT"></label>
        </div>
        <div class="mob-btn-2 brand-actions" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          <button type="button" class="btn sm" data-a="downloadPwaIcons">${ic('dl',14)} ${L('Unduh Ikon PWA','Download PWA Icons')}</button>
          <button type="button" class="btn sm ghost" data-a="resetBrandIdentity">${L('Reset ke Default','Reset to Default')}</button>
        </div>
</div>`; })()}
      <div class="card">
        <h3>${L('Default Studio Layout & Sortir Foto','Default Studio Layout & Photo Culling')}</h3>
        <div class="g3">
          <label>${L('Mode Pembuka Studio','Default Studio Mode')}<select data-cfg="studioDefaultMode"><option value="carousel" ${(c.studioDefaultMode||'carousel')==='carousel'?'selected':''}>Carousel</option><option value="magazine" ${c.studioDefaultMode==='magazine'?'selected':''}>Magazine / Album</option></select></label>
          <label>${L('DPI Ekspor Default','Default Export DPI')}<select data-cfg="studioDefaultDpi"><option value="300" ${(+c.studioDefaultDpi||300)===300?'selected':''}>300 DPI (Cetak)</option><option value="150" ${(+c.studioDefaultDpi||300)===150?'selected':''}>150 DPI (Web/Ringan)</option></select></label>
          <label>${L('Bleed Default (mm)','Default Bleed (mm)')}<input type="number" min="0" max="15" step="0.5" data-cfg="studioDefaultBleedMm" value="${c.studioDefaultBleedMm != null ? c.studioDefaultBleedMm : 3}"></label>
          <label>${L('Footer / Watermark Default','Default Footer / Watermark')}<input data-cfg="studioDefaultFooter" value="${esc(c.studioDefaultFooter != null ? c.studioDefaultFooter : 'Khaf Project')}" placeholder="Khaf Project"></label>
          <label>${L('Batas Cache Thumbnail Sortir','Sortir LRU Cache Limit')}<input type="number" min="30" max="500" step="10" data-cfg="sortirLruLimit" value="${c.sortirLruLimit != null ? c.sortirLruLimit : 120}"></label>
          <label>${L('Batas Peringatan File Sortir','Sortir Bulk File Warning')}<input type="number" min="50" max="5000" step="50" data-cfg="sortirMaxFilesWarn" value="${c.sortirMaxFilesWarn != null ? c.sortirMaxFilesWarn : 300}"></label>
        </div>
        <div class="srow" style="margin-top:8px"><span>${L('Konfirmasi sebelum Series Preset menimpa halaman','Confirm before Series Preset overwrites pages')}</span><label class="tg"><input type="checkbox" data-cfg-chk-bool="studioConfirmPreset" ${c.studioConfirmPreset !== false ? 'checked' : ''}><i></i></label></div>
      </div>`;
  } else {
    let totalLsBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const lk = localStorage.key(i) || '';
        const lv = localStorage.getItem(lk) || '';
        totalLsBytes += (lk.length + lv.length) * 2;
      }
    } catch (_) {
      totalLsBytes = (JSON.stringify(S).length || 0) * 2;
    }
    const usedKbNum = totalLsBytes / 1024;
    const usedKb = usedKbNum.toFixed(1);
    const usedMb = (usedKbNum / 1024).toFixed(2);
    const quotaPct = Math.min(100, Math.round((usedKbNum / 5120) * 100));
    const quotaColor = quotaPct >= 85 ? 'var(--er)' : (quotaPct > 70 ? 'var(--wn)' : 'var(--ac)');
    const dupCount = S.jobs.length - new Set((S.jobs||[]).map(j=>String(j?.title||'').toLowerCase()+String(j?.eventDate||''))).size;
    panel = `<div class="guide-box"><b>${L('Kelola Data, Backup & Diagnostik Cloud:','Data Management, Backup & Cloud Diagnostics:')}</b> ${L('Cadangkan data lokal (JSON/CSV/Excel), hubungkan Google Apps Script untuk sinkronisasi otomatis, dan pantau kesehatan 7 lapisan sistem.','Back up local data (JSON/CSV/Excel), connect Google Apps Script for auto-sync, and monitor 7-layer system health.')}</div>
      <div class="cols-eq set-data-grid" style="gap:14px">
        <div class="card set-backup-card" style="margin:0">
          <h3>${L('Penyimpanan & Backup','Storage & Backups')} ${hp('cloudSync')}</h3>
          <div class="pv" style="margin-bottom:6px">${L('Terpakai','Used')}: <b>${usedMb} MB / 5 MB (${quotaPct}%)</b> <span class="mu" style="font-size:11px">(${usedKb} KB)</span> · Job: <b>${S.jobs.length}</b> · Trash: <b>${S.trash.length}</b> · ${L('Duplikat','Duplicates')}: <b>${dupCount}</b>
            <div style="height:6px;border-radius:99px;background:var(--ln);overflow:hidden;margin-top:6px"><div style="height:100%;width:${quotaPct}%;background:${quotaColor};border-radius:99px;transition:width .25s ease"></div></div>
          </div>
          ${quotaPct > 70 ? `<div class="pv wn" style="margin:0 0 10px;font-size:12px"><b>${L('Pengingat Arsip Penyimpanan (>70%):','Storage Archive Reminder (>70%):')}</b> ${L('Kapasitas penyimpanan lokal browser mulai penuh. Unduh cadangan <b>.JSON</b>, kosongkan <b>Trash</b>, atau arsipkan log lama ke Google Sheets agar tetap cepat.','Browser local storage is filling up. Download a <b>.JSON</b> backup, empty <b>Trash</b>, or archive old records to Google Sheets.')}</div>` : ''}
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:8px;margin-bottom:10px">
            <button type="button" class="btn sm ghost" data-a="downloadJsonFile">${ic('dl',14)} .JSON</button>
            <button type="button" class="btn sm ghost" data-a="exportCsvLog">${ic('dl',14)} .CSV</button>
            <button type="button" class="btn sm ghost" data-a="exportExcel">${ic('dl',14)} .XLS</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:8px">
            <button type="button" class="btn sm ghost" style="justify-content:center" data-a="exportData">${L('Tampilkan JSON','Show JSON')}</button>
            <label class="btn sm ghost" style="margin:0;cursor:pointer;justify-content:center">${L('Unggah File .JSON','Upload .JSON File')}<input id="importJsonFile" type="file" accept=".json,application/json" style="display:none"></label>
          </div>
          <details style="margin-top:10px;padding:8px 10px;border:1px solid var(--ln);border-radius:10px;background:var(--p2)">
            <summary style="cursor:pointer;font-size:12px;font-weight:700">${L('Snapshot Pra-Sync (IndexedDB)','Pre-Sync Snapshots (IndexedDB)')}</summary>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
              <button type="button" class="btn sm ghost" data-a="takeManualSnap">${L('Buat Snapshot','Create Snapshot')}</button>
              <button type="button" class="btn sm ghost" data-a="refreshSnapList">${L('Muat Daftar','Load List')}</button>
            </div>
            <div id="slSnapList" style="display:flex;flex-direction:column;gap:5px;font-size:11.5px;color:var(--mu)">${L('Klik "Muat Daftar" untuk melihat hingga 5 snapshot terakhir (auto-backup sebelum Cloud Pull).','Click "Load List" to view up to 5 latest snapshots (auto-saved before Cloud Pull).')}</div>
          </details>
          <textarea id="dataBox" rows="3" placeholder="${L('Tempel teks cadangan JSON di sini...','Paste JSON backup here...')}"></textarea>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:8px;margin-top:10px">
            <button type="button" class="btn sm" style="justify-content:center" data-a="importJson">${L('Impor JSON','Import JSON')}</button>
            <button type="button" class="btn sm ghost" style="justify-content:center" data-a="clearSamples">${L('Mulai Nol','Start Fresh')}</button>
            <button type="button" class="btn sm danger" style="justify-content:center" data-a="resetAll">${L('Reset Data','Reset')}</button>
          </div>
          <button type="button" class="btn sm ghost wipe-app-btn" data-a="wipeDeviceApp">${ic('trash',14)} ${L('Keluar & Hapus Aplikasi','Sign Out & Remove App Data')}</button>
          ${c.gasUrl ? `<div class="sl-archive-row">
            <div class="sl-archive-info">
              <div class="sl-archive-ico"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg></div>
              <div class="sl-archive-txt">
                <b>${L('Arsipkan ke Google Sheets','Archive to Google Sheets')}</b>
                <span>${L('Pindahkan data selesai lebih dari 1 tahun agar aplikasi tetap ringan.','Move completed jobs older than 1 year to keep the app fast.')}</span>
              </div>
            </div>
            <button type="button" class="btn sm ghost" data-a="runArchiveOldRecords">${L('Arsipkan','Archive')}</button>
          </div>` : ''}
        </div>
        <div class="card" style="margin:0">
          <div class="sess-head" style="margin-bottom:6px">
            <h3 style="margin:0">${L('Konektor Cloud (Apps Script & Webhook)','Cloud Connectors (Apps Script & Webhook)')} ${hp('syncConflict')}</h3>
            ${!c.gasUrl ? `<button type="button" class="btn sm" data-a="openDeviceSetup">${ic('sync',13)} ${L('Hubungkan Cepat','Quick Connect')}</button>` : ''}
          </div>
          <label>Apps Script URL<input type="url" data-cfg="gasUrl" value="${esc(c.gasUrl||'')}" placeholder="https://script.google.com/macros/s/.../exec"></label>
          ${(() => {
            if (!c.gasUrl) return '';
            const bv = (typeof window !== 'undefined' && window._slBackendStatus) ? window._slBackendStatus : null;
            if (!bv) return '';
            if (bv.outdated) {
              const curTxt = bv.version === 'legacy' ? L('lama (tanpa backendVersion)', 'legacy (no backendVersion)') : 'v' + esc(bv.version);
              return `<div style="margin:6px 0 8px;padding:9px 11px;border-radius:10px;border:1px solid color-mix(in srgb,var(--wn) 45%,var(--ln));background:color-mix(in srgb,var(--wn) 12%,var(--pn));font-size:12px;line-height:1.45;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                <span><strong>${L('Code.gs perlu di-redeploy','Code.gs needs redeploy')}:</strong> ${L('terdeteksi','detected')} ${curTxt}, ${L('dibutuhkan','requires')} <strong>v${esc(bv.required)}</strong>. ${L('Langkah: Salin Code.gs → Deploy → Manage deployments → Edit → New version.','Steps: Copy Code.gs → Deploy → Manage deployments → Edit → New version.')}</span>
                <button type="button" class="btn sm ghost" data-a="copyGasCode" style="min-height:32px;padding:0 10px">${L('Salin Code.gs','Copy Code.gs')}</button>
              </div>`;
            }
            return `<div style="margin:6px 0 8px;padding:6px 10px;border-radius:9px;border:1px solid color-mix(in srgb,var(--ok) 35%,var(--ln));background:color-mix(in srgb,var(--ok) 10%,var(--pn));font-size:11.5px;color:var(--ok);font-weight:600">${L('Backend Code.gs sinkron','Backend Code.gs synced')}: v${esc(bv.version)}</div>`;
          })()}
          <label>${L('App Token (Opsional)','App Token (Optional)')} ${hp('appToken')}
            <div class="pin-wrap" style="width:100%;margin-top:5px">
              <input id="appTokenInp" type="password" autocomplete="new-password" data-cfg="appToken" value="${esc(c.appToken||'')}" placeholder="${L('Token rahasia doPost','Secret doPost token')}" style="width:100%;margin:0">
              <button type="button" class="pin-eye" data-a="toggleTokenVis" aria-label="${L('Lihat/Sembunyikan Token','Show/Hide Token')}">${ic('eye',15)}</button>
            </div>
          </label>
          <label>${L('Webhook URL (Opsional)','Webhook URL (Optional)')}<input type="url" data-cfg="webhookUrl" value="${esc(c.webhookUrl||'')}" placeholder="https://hooks.example.com/..."></label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px;margin-top:8px">
            <button type="button" class="btn sm" style="width:100%;justify-content:center" data-a="syncGasPush" ${!c.gasUrl?'disabled':''}>${L('Kirim ke Cloud','Push Cloud')}</button>
            <button type="button" class="btn sm ghost" data-a="syncGasPull" ${!c.gasUrl?'disabled':''}>${L('Tarik dari Sheets','Pull Sheets')}</button>
            <button type="button" class="btn sm ghost" style="width:100%;justify-content:center${!c.gasUrl?';grid-column:1 / -1':''}" data-a="copyGasCode">${L('Salin Code.gs','Copy Code.gs')}</button>
            ${c.gasUrl ? `<button type="button" class="btn sm ghost" style="width:100%;justify-content:center" data-a="copyPairUrl">${L('Salin Link Pairing','Copy Pairing Link')}</button>` : ''}
          </div>
          <div class="set-install-box">
            <h4 style="margin:0 0 6px;font-size:13.5px">${L('Instalasi Aplikasi (Mobile & Tablet)','App Installation (Mobile & Tablet)')}</h4>
            ${DEFERRED_INSTALL_PROMPT
              ? `<button type="button" class="btn sm" style="width:100%;justify-content:center" data-a="installPwaApp">${ic('dl',14)} ${L('Install Smart FG App','Install Smart FG App')}</button>`
              : `<div class="pv" style="font-size:12px;margin:0">${L('<b>Safari iOS / iPadOS:</b> Ketuk ikon <b>Share</b> (kotak panah ke atas) → pilih <b>Tambah ke Layar Utama (Add to Home Screen)</b>.','<b>Safari iOS / iPadOS:</b> Tap <b>Share</b> icon → choose <b>Add to Home Screen</b>.')}</div>`}
          </div>
        </div>
      </div>
      <div class="card" style="margin:14px 0 0">
        <h3>${L('Sinkronisasi, Backup, Format & Asisten AI','Sync, Backup, Format & AI Assistant')}</h3>
        <div class="sl-prefs-grid">
          <label>${L('Mode Auto-Sync Cloud','Cloud Auto-Sync Mode')}<select data-cfg="autoSyncMode"><option value="auto" ${(c.autoSyncMode||'auto')==='auto'?'selected':''}>${L('Otomatis','Automatic')}</option><option value="manual" ${c.autoSyncMode==='manual'?'selected':''}>${L('Manual Saja','Manual Only')}</option></select></label>
          <label>${L('Pengingat Backup JSON (Hari)','JSON Backup Reminder (Days)')}<select data-cfg="backupReminderDays"><option value="0" ${(+c.backupReminderDays||0)===0?'selected':''}>${L('Nonaktif','Off')}</option><option value="3" ${(+c.backupReminderDays||0)===3?'selected':''}>3 ${L('Hari','Days')}</option><option value="7" ${(c.backupReminderDays==null?7:+c.backupReminderDays)===7?'selected':''}>7 ${L('Hari','Days')}</option><option value="14" ${(+c.backupReminderDays||0)===14?'selected':''}>14 ${L('Hari','Days')}</option><option value="30" ${(+c.backupReminderDays||0)===30?'selected':''}>30 ${L('Hari','Days')}</option></select></label>
          <label>${L('Format Jam Default','Default Time Format')}<select data-cfg="timeFormat"><option value="24h" ${(c.timeFormat||'24h')==='24h'?'selected':''}>24 Jam (14:30)</option><option value="12h" ${c.timeFormat==='12h'?'selected':''}>12 Jam (2:30 PM)</option></select></label>
          <label>${L('Panjang Jawaban AI','AI Response Length')}<select data-cfg="aiMaxLength"><option value="concise" ${c.aiMaxLength==='concise'?'selected':''}>${L('Ringkas','Concise')}</option><option value="balanced" ${(c.aiMaxLength||'balanced')==='balanced'?'selected':''}>${L('Seimbang','Balanced')}</option><option value="detailed" ${c.aiMaxLength==='detailed'?'selected':''}>${L('Detail','Detailed')}</option></select></label>
          <label>${L('Timeout AI (Detik)','AI Timeout (Seconds)')}<input type="number" min="10" max="60" step="5" data-cfg="aiTimeoutSec" value="${c.aiTimeoutSec != null ? c.aiTimeoutSec : 25}"></label>
          <label class="sl-prefs-act-lbl">${L('Pemeliharaan Cache Offline','Offline Cache Maintenance')}<button type="button" class="btn sm ghost sl-prefs-cache-btn" data-a="clearSwCachesOnly">${L('Bersihkan Cache Aset Saja','Clear Asset Cache Only')}</button></label>
        </div>
        <div class="sl-prefs-tog-row">
          <div>
            <b>${L('Izinkan Asisten AI membaca ringkasan finansial','Allow AI Assistant to read financial summaries')}</b>
            <small class="mu">${L('Tombol "Bersihkan Cache Aset Saja" tidak menghapus proyek klien, draf Studio, maupun data localStorage/IndexedDB Anda.','Clearing asset cache does not delete client projects, Studio drafts, or localStorage/IndexedDB data.')}</small>
          </div>
          <label class="tg"><input type="checkbox" data-cfg-chk-bool="aiAllowFinancial" ${c.aiAllowFinancial !== false ? 'checked' : ''}><i></i></label>
        </div>
      </div>
      ${c.gasUrl ? `<div class="card" style="margin:14px 0 0">
        <div class="sess-head">
          <h3 class="sess-title">${L('Perangkat Aktif (Sesi Owner)','Active Devices (Owner Sessions)')}${hp('activeDevices')}</h3>
          <button type="button" class="btn sm ghost" data-a="refreshSessions" ${window.__slActiveSessionsLoading?'disabled':''}>${window.__slActiveSessionsLoading?`<span class="spin-ic"></span> ${L('Memuat...','Loading...')}`:`${ic('sync',14)} ${L('Segarkan','Refresh')}`}</button>
        </div>
        ${(()=>{
          const curId = (typeof getDeviceId === 'function' ? getDeviceId() : '');
          const list = Array.isArray(window.__slActiveSessions) ? window.__slActiveSessions : null;
          if (window.__slActiveSessionsLoading && !list) return `<p class="mu" style="margin:0;font-size:12.5px">${L('Memuat daftar perangkat aktif dari Cloud...','Loading active device sessions from Cloud...')}</p>`;
          if (!list) {
            if (window.__slActiveSessionsError) {
              const _isAuthErr = /akses ditolak|mode owner|pin|unauthorized/i.test(String(window.__slActiveSessionsError || ''));
              if (_isAuthErr) {
                return `<div class="sess-err-box"><p class="sess-err-txt">${L('PIN Owner di perangkat ini belum cocok dengan Cloud. Masukkan PIN yang sama dengan PC agar sinkron & muncul di daftar ini.','Owner PIN on this device does not match Cloud yet. Enter the same PIN as PC to sync & appear here.')}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-a="openPinVerify">${ic('lock',13)} ${L('Verifikasi PIN Owner','Verify Owner PIN')}</button></div></div>`;
              }
              return `<div class="sess-err-box"><p class="sess-err-txt is-er">${esc(window.__slActiveSessionsError)}</p></div>`;
            }
            return `<p class="mu" style="margin:0;font-size:12.5px">${L('Ketuk <b>Segarkan</b> untuk melihat perangkat yang terhubung ke Cloud.','Tap <b>Refresh</b> to view devices linked to Cloud.')}</p>`;
          }
          const active = list.filter(x => x && String(x.status||'').toUpperCase() !== 'REVOKED');
          if (!active.length) return `<p class="mu" style="margin:0;font-size:12.5px">${L('Belum ada sesi perangkat tercatat.','No active device sessions recorded yet.')}</p>`;
          const otherCount = active.filter(x => !(curId && x.deviceId === curId)).length;
          return `<ul class="sess-list">${active.map(ssItem => {
            const isSelf = !!(curId && ssItem.deviceId === curId);
            const seen = ssItem.lastSeenAt ? new Date(ssItem.lastSeenAt).toLocaleString(S.lang==='en'?'en-US':'id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) : '-';
            return `<li class="sess-item">
              <div style="min-width:0">
                <div style="font-weight:600;font-size:13px;display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span>${esc(ssItem.deviceLabel || 'Perangkat Web')}</span>${isSelf ? `<span class="bdg s-ok" style="font-size:10px">${L('Perangkat Ini','This Device')}</span>` : ''}</div>
                <small class="mu" style="font-size:11.5px">${esc(ssItem.deviceId)} · ${L('Aktif','Seen')}: ${esc(seen)}</small>
              </div>
              ${isSelf ? '' : `<button type="button" class="btn sm ghost" data-a="revokeSession" data-v="${esc(ssItem.deviceId)}">${L('Cabut','Revoke')}</button>`}
            </li>`;
          }).join('')}</ul>${otherCount > 0 ? `<div class="sess-foot"><span class="mu" style="font-size:11.5px">${L(`${otherCount} perangkat lain aktif`,`${otherCount} other active device(s)`)}</span><button type="button" class="btn sm ghost" style="color:var(--er);border-color:color-mix(in srgb,var(--er) 40%,transparent)" data-a="revokeOtherSessions" ${window.__slActiveSessionsLoading?'disabled':''}>${L('Keluar dari Perangkat Lain','Sign Out Other Devices')}</button></div>` : ''}`;
        })()}
        <p class="sess-note">${L('Hanya perangkat dengan URL/Token & PIN Owner yang sama yang tercatat di sini.','Only devices with the same URL/Token & Owner PIN are listed here.')}</p>
      </div>` : ''}
      <div class="card set-ai-card" style="margin:14px 0 0">
        <div class="set-ai-head">
          <h3 style="margin:0">${L('Konfigurasi Gemini AI (Tersinkron ke Backend)','Gemini AI Config (Synced to Backend)')}</h3>
          <button type="button" class="btn sm" data-a="saveAiConfig">${L('Simpan ke Cloud','Save to Cloud')}</button>
        </div>
          <label>Gemini API Key
            <div class="pin-wrap" style="width:100%;margin-top:4px">
              <input id="cfgGemKeyInp" type="password" data-cfg="geminiKey" value="${esc(c.geminiKey||'')}" placeholder="AIzaSy..." style="width:100%;margin:0">
              <button type="button" class="pin-eye" data-a="toggleGemKeyVis" aria-label="Toggle Key">${ic('eye',15)}</button>
            </div>
          </label>
          <div class="g2 ai-cfg-grid">
            <div class="ai-cfg-col">
              <div class="ai-cfg-lbl-row">
                <span class="ai-cfg-lbl">${L('Model Gemini','Gemini Model')}</span>
                <button type="button" class="btn sm ghost ai-sync-live-btn" data-a="refreshAiModels" ${AI_MODELS_LOADING?'disabled':''}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg> ${AI_MODELS_LOADING?L('Memuat...','Syncing...'):L('Sync Live','Sync Live')}</button>
              </div>
              <select data-cfg="geminiModel">
                <option value="auto" ${(!c.geminiModel || c.geminiModel==='auto')?'selected':''}>${L('Otomatis','Auto')} — ${esc(getActiveAiModel())}</option>
                ${getAvailableAiModels().map(m => `<option value="${esc(m.id)}" ${c.geminiModel===m.id?'selected':''}>${esc(m.label)}</option>`).join('')}
                <option value="custom" ${c.geminiModel==='custom'?'selected':''}>${L('Custom Model ID...','Custom Model ID...')}</option>
              </select>
              <div class="ai-persona-hint">${esc(AI_MODELS_STATUS || (c.geminiModelsFetchedAt ? L(`Live AI Studio: ${(c.geminiModelsCache||[]).length} model teks aktif (${c.geminiModelsFetchedAt}).`, `Live AI Studio: ${(c.geminiModelsCache||[]).length} active text models (${c.geminiModelsFetchedAt}).`) : L('Klik Sync Live untuk mengambil daftar model teks terbaru dari Google AI Studio.', 'Click Sync Live to pull the latest active text models from Google AI Studio.')))}</div>
            </div>
            <div class="ai-cfg-col">
              <div class="ai-cfg-lbl-row">
                <span class="ai-cfg-lbl">${L('Gaya Respons AI (Persona)','AI Persona')}</span>
              </div>
              <select data-cfg="aiPersona">
                <option value="auto" ${(!c.aiPersona || c.aiPersona==='auto')?'selected':''}>${L('Otomatis (Adaptif)','Auto (Adaptive)')}</option>
                <option value="tactical_copilot" ${c.aiPersona==='tactical_copilot'?'selected':''}>Tactical Co-Pilot</option>
                <option value="strategist" ${c.aiPersona==='strategist'?'selected':''}>Sharp Business Strategist</option>
                <option value="buddy" ${c.aiPersona==='buddy'?'selected':''}>Empathetic Studio Buddy</option>
              </select>
              <div class="ai-persona-hint">${esc(getPersonaDesc(c.aiPersona || 'auto'))}</div>
            </div>
          </div>
          ${c.geminiModel==='custom'?`<label>${L('Kode Model Custom','Custom Model ID')}<input data-cfg="geminiCustomModel" value="${esc(c.geminiCustomModel||'')}" placeholder="e.g. gemini-4-hydrogen"></label>`:''}
        <details style="margin-top:12px;border:1px solid var(--ln);border-radius:12px;padding:10px 12px;background:var(--p2)">
          <summary style="cursor:pointer;font-size:13px;font-weight:700">${L('Editor AI_System_Prompt (Google Sheets)','AI_System_Prompt Editor (Google Sheets)')}</summary>
          <div style="margin-top:8px">
            <label style="font-size:12px">${L('Instruksi Utama (System_Instruction)','System Instruction')}<textarea id="aiPromptSysInp" data-cfg="aiPromptSys" rows="3" placeholder="${L('Kosongkan atau muat dari Sheets...','Leave empty or load from Sheets...')}">${esc(c.aiPromptSys||'')}</textarea></label>
            <label style="font-size:12px;margin-top:6px">${L('Catatan Tambahan (Catatan_Tambahan)','Additional Notes')}<textarea id="aiPromptExtraInp" data-cfg="aiPromptExtra" rows="2" placeholder="${L('Contoh: Selalu tawarkan opsi DP 30-50%...','e.g. Always offer 30-50% deposit...')}">${esc(c.aiPromptExtra||'')}</textarea></label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button type="button" class="btn sm ghost" data-a="loadPromptSheet">${L('Muat dari Sheets','Load from Sheets')}</button>
              <button type="button" class="btn sm" data-a="savePromptSheet">${L('Simpan Prompt ke Sheets','Save Prompt to Sheets')}</button>
            </div>
          </div>
        </details>
      </div>
          <div id="idbQuotaBox" class="sl-quota-card sl-quota-full">
            <div class="sl-quota-head">
              <div class="sl-quota-title-wrap">
                <div class="sl-quota-ico"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg></div>
                <div>
                  <div class="sl-quota-title">
                    <b>${L('Kuota Browser & IndexedDB','Browser Quota & IndexedDB')}</b>
                    <span id="idbQuotaPill" class="sl-quota-pill">${L('Sehat','Healthy')}</span>
                  </div>
                  <div class="sl-quota-sub">${L('Pantau ruang offline, cache foto & draf lokal Anda','Monitor offline assets, photo caches & local drafts')}</div>
                </div>
              </div>
              <button type="button" class="btn sm ghost sl-quota-refresh" data-a="refreshIdbQuota"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg> ${L('Hitung Ulang','Recalculate')}</button>
            </div>
            <div id="idbQuotaBody" class="mu">${L('Memeriksa kapasitas penyimpanan IndexedDB...','Checking IndexedDB storage capacity...')}</div>
            <div class="sl-stor-actions">
              <button type="button" class="sl-stor-act-btn" data-a="pruneSortirDb">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                <span><b>${L('Bersihkan Sortir Lama','Prune Old Sortir')}</b><small>${L('Sisakan 3 sesi terbaru','Keep 3 latest sessions')}</small></span>
              </button>
              <button type="button" class="sl-stor-act-btn" data-a="pruneStudioDb">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>
                <span><b>${L('Bersihkan Draf Studio','Prune Studio Drafts')}</b><small>${L('Sisakan 2 draf terbaru','Keep 2 latest drafts')}</small></span>
              </button>
            </div>
          </div>
      <div class="card" id="diagCard">
        <div class="diag-head">
          <div>
            <h3 style="margin:0">${L('Log Diagnostik & Self-Check','Diagnostics & Self-Check')} (${(S.diagLogs||[]).length}) ${hp('diagSelfCheck')} ${AI_FALLBACK_MODE?`<span class="bdg s-wn" style="font-size:11px;margin-left:6px">AI Fallback Mode</span>`:''}</h3>
            <small class="mu">${L('7 Lapisan: Latensi, Google Sheets, RBAC, Gemini AI, Browser, Sync & UI/UX','7 Layers: Latency, Google Sheets, RBAC, Gemini AI, Browser, Sync & UI/UX')}</small>
          </div>
          <div class="diag-acts">
            <button type="button" class="btn sm ghost" data-a="forceClearCache" title="${L('Bersihkan Cache Aset, Segarkan SW & Muat Ulang','Clear Asset Cache, Refresh SW & Reload')}">${L('Bersihkan & Muat Ulang','Clear & Reload')}</button>
            <button type="button" class="btn sm ghost" data-a="copyDiagReport">${L('Salin Laporan','Copy Report')}</button>
            <button type="button" class="btn sm" data-a="runSelfCheck" ${DIAG_RUNNING?'disabled':''}>${DIAG_RUNNING?`<span class="spin-ic"></span> ${L('Menganalisa...','Analyzing...')}`:L('Jalankan Self-Check','Run Self-Check')}</button>
          </div>
        </div>
        ${DIAG_RUNNING ? `<div class="diag-prog-wrap"><div class="diag-prog-top"><span id="diagProgTxt">${esc(DIAG_STEP_TXT)}</span><span id="diagProgPct">${DIAG_PCT}%</span></div><div class="diag-prog-bar"><div id="diagProgFill" class="diag-prog-fill" style="transform:scaleX(${(DIAG_PCT/100).toFixed(4)})"></div></div></div><div class="diag-skel"></div><div class="diag-skel"></div><div class="diag-skel"></div>` : `
          ${(()=>{
            const allLogs = S.diagLogs || [];
            const cOk = allLogs.filter(x=>x&&x.lvl==='ok').length;
            const cEr = allLogs.filter(x=>x&&x.lvl==='er').length;
            const cWn = allLogs.filter(x=>x&&(x.lvl==='warn'||x.lvl==='wn')).length;
            const total = allLogs.length;
            const score = total ? Math.max(0, Math.min(100, Math.round(((cOk * 1) + (cWn * 0.6)) / total * 100))) : 0;
            const scTone = cEr > 0 ? '#ef4444' : (cWn > 0 ? '#f59e0b' : '#10b981');
            const fixLabel = (fid) => ({
              contact_admin: L('Hubungi Admin','Contact Admin'),
              clear_client_key: L('Hapus Key Browser','Clear Browser Key'),
              trim_storage: L('Rapikan Log','Trim Logs'),
              repair_brandkit: L('Perbaiki Brand Kit','Repair Brand Kit'),
              prune_studio_db: L('Rapikan Studio','Prune Studio'),
              prune_sortir_db: L('Rapikan Sortir','Prune Sortir'),
              force_cache_reload: L('Segarkan Cache','Refresh Cache'),
              enable_ai_fallback: L('Aktifkan Fallback AI','Enable AI Fallback')
            }[fid] || L('Perbaiki Otomatis','Auto-Fix'));
            const scoreHtml = total ? `<div class="diag-score-wrap"><div class="diag-score-ring" style="--sc-col:${scTone}">${score}%</div><div class="diag-score-meta"><b>${cEr ? L('Perlu Perhatian Segera','Needs Immediate Attention') : (cWn ? L('Berjalan Baik (Ada Peringatan)','Running Well (Warnings)') : L('Semua Sistem Sehat & Optimal','All Systems Healthy'))}</b><small class="mu">${cOk} OK · ${cWn} Warn · ${cEr} Critical · ${allLogs[0] ? tm(allLogs[0].ts, S.lang) : ''}</small><div class="diag-score-bar"><div class="diag-score-fill" style="transform:scaleX(${(score/100).toFixed(4)});background:${scTone}"></div></div></div></div>` : '';
            const filterHtml = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px"><div class="pills" style="margin:0">${[['all',`${L('Semua','All')} (${total})`],['er',`Critical (${cEr})`],['warn',`Warning (${cWn})`],['ok',`OK (${cOk})`]].map(([fk,fl])=>`<button type="button" class="pill ${DIAG_FILTER===fk?'on':''}" data-a="diagFilter" data-v="${fk}">${fl}</button>`).join('')}</div>${total?`<button type="button" class="btn sm ghost" data-a="clearDiagLogs">${L('Bersihkan Log','Clear Logs')}</button>`:''}</div>`;
            const list = allLogs.filter(dl=>DIAG_FILTER==='all'||(DIAG_FILTER==='er'?dl.lvl==='er':DIAG_FILTER==='warn'?(dl.lvl==='warn'||dl.lvl==='wn'):dl.lvl==='ok'));
            const perPage = 10;
            const totalPages = Math.max(1, Math.ceil(list.length / perPage));
            const curPage = Math.min(Math.max(1, Number(ctx.DIAG_PAGE) || 1), totalPages);
            ctx.DIAG_PAGE = curPage;
            const startIdx = (curPage - 1) * perPage;
            const pageItems = list.slice(startIdx, startIdx + perPage);
            const itemsHtml = pageItems.map((dl,di)=>{
              const badge=dl.lvl==='ok'?'s-ok':dl.lvl==='er'?'s-er':'s-wn';
              const lbl=dl.lvl==='ok'?'OK':dl.lvl==='er'?'CRITICAL':'WARN';
              const cls=dl.lvl==='er'?'lvl-er':(dl.lvl==='warn'||dl.lvl==='wn')?'lvl-warn':'';
              const delay = di < 6 ? `style="animation-delay:${(di*0.03).toFixed(2)}s"` : '';
              return `<div class="diag-item ${cls}" ${delay}><div class="diag-top"><div style="flex:1;min-width:200px"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span class="bdg ${badge}">${lbl}</span>${dl.layer?`<span class="bdg s-mu">${esc(dl.layer)}</span>`:''}<b>${esc(dl.msg)}</b></div><div class="diag-meta"><span>${esc(dl.src)}</span><span>·</span><span>${tm(dl.ts,S.lang)}</span>${dl.ms!==null&&dl.ms!==undefined?`<span>· ${dl.ms}ms</span>`:''}</div>${dl.detail?`<details class="diag-acc"><summary>${L('Lihat Detail Teknis','Technical Details')}</summary><pre>${esc(dl.detail)}</pre></details>`:''}</div>${dl.fixId?`<button type="button" class="btn sm" data-a="autoHeal" data-v="${esc(dl.fixId)}">${fixLabel(dl.fixId)}</button>`:''}</div></div>`;
            }).join('')||`<p class="mu" style="margin:6px 0">${L('Belum ada catatan diagnostik pada filter ini.','No diagnostic logs for this filter.')}</p>`;
            let pagerHtml = '';
            if (list.length > perPage) {
              const pageNums = [];
              if (totalPages <= 7) {
                for (let p = 1; p <= totalPages; p++) pageNums.push(p);
              } else {
                pageNums.push(1);
                if (curPage > 3) pageNums.push('...');
                const lo = Math.max(2, curPage - 1), hi = Math.min(totalPages - 1, curPage + 1);
                for (let p = lo; p <= hi; p++) pageNums.push(p);
                if (curPage < totalPages - 2) pageNums.push('...');
                pageNums.push(totalPages);
              }
              const endIdx = Math.min(startIdx + pageItems.length, list.length);
              const tabsHtml = pageNums.map(p => p === '...'
                ? `<span class="diag-pg-gap" aria-hidden="true">…</span>`
                : `<button type="button" class="diag-pg-btn ${p===curPage?'is-on':''}" data-a="diagPage" data-v="${p}" ${p===curPage?'aria-current="page"':''} aria-label="${L('Halaman','Page')} ${p}">${p}</button>`
              ).join('');
              pagerHtml = `<nav class="diag-pager" aria-label="${L('Halaman Log Diagnostik','Diagnostic Log Pages')}"><span class="diag-pager-info">${startIdx+1}–${endIdx} ${L('dari','of')} ${list.length}</span><div class="diag-pager-tabs"><button type="button" class="diag-pg-btn" data-a="diagPage" data-v="${curPage-1}" ${curPage<=1?'disabled':''} aria-label="${L('Sebelumnya','Previous')}">‹</button>${tabsHtml}<button type="button" class="diag-pg-btn" data-a="diagPage" data-v="${curPage+1}" ${curPage>=totalPages?'disabled':''} aria-label="${L('Berikutnya','Next')}">›</button></div></nav>`;
            }
            return scoreHtml + filterHtml + `<div class="diag-list">${itemsHtml}</div>` + pagerHtml;
          })()}
        `}
      </div>
      <div class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px"><h3 style="margin:0">Trash (${S.trash.length})</h3>${S.trash.length>1?`<button type="button" class="btn sm danger" data-a="emptyTrash">${L('Kosongkan Trash','Empty Trash')}</button>`:''}</div><ul>${S.trash.map((tj,i)=>`<li class="srow" style="flex-wrap:wrap;gap:8px"><div style="flex:1;min-width:160px"><b>${esc(tj.title)}</b></div><div style="display:flex;gap:6px;flex:none"><button type="button" class="btn sm ghost" data-a="restoreTrash" data-v="${i}">${L('Pulihkan','Restore')}</button><button type="button" class="btn sm danger" data-a="purgeTrash" data-v="${i}">${L('Hapus','Delete')}</button></div></li>`).join('')||`<li class="mu">${L('Kosong.','Empty.')}</li>`}</ul></div>`;
  }
  const titlesMap = { profile:L('Profil Bisnis & Target','Profile & Goals'), pricing:L('Pengaturan Harga (V2)','Pricing (V2)'), master:'Master Data & Templates', gear:L('Alat & Overhead','Gear & Overhead'), theme:L('Tampilan & Tema','Appearance'), data:L('Kelola Data & Cloud','Data & Cloud') };
  if (SET_TAB === 'data' && typeof window.SmartLogStorageMeter?.scheduleRender === 'function') {
    window.SmartLogStorageMeter.scheduleRender();
  }
  if (SET_TAB === 'data' && c.gasUrl && !isGuest() && (typeof navigator === 'undefined' || navigator.onLine !== false) && !Array.isArray(window.__slActiveSessions) && !window.__slActiveSessionsAttempted && !window.__slActiveSessionsLoading) {
    const _gasAuto = Validate.gasUrl(c.gasUrl);
    if (_gasAuto) {
      window.__slActiveSessionsAttempted = true;
      window.__slActiveSessionsLoading = true;
      window.__slLastSessionsFetchAt = Date.now();
      window.__slActiveSessionsError = '';
      setTimeout(() => {
        const _ac = new AbortController(), _tm = setTimeout(() => _ac.abort(), 12000);
        fetch(_gasAuto, {
          method: 'POST', signal: _ac.signal,
          body: JSON.stringify({ action: 'LIST_SESSIONS', role: ctx.S.roleMode, ownerPin: ctx.S.ownerPin, appToken: (ctx.S.cfg && ctx.S.cfg.appToken) || '', deviceId: (typeof getDeviceId === 'function' ? getDeviceId() : ''), deviceLabel: (typeof getDeviceLabel === 'function' ? getDeviceLabel() : '') })
        }).then(r => r.json()).then(j => {
          if (j && j.ok) { window.__slActiveSessions = Array.isArray(j.sessions) ? j.sessions : []; window.__slActiveSessionsError = ''; }
          else { window.__slActiveSessionsError = (j && j.message) || L('Gagal memuat sesi perangkat','Failed to load device sessions'); }
        }).catch(() => {
          window.__slActiveSessionsError = L('Gagal menghubungi server','Failed to contact server');
        }).finally(() => {
          clearTimeout(_tm);
          window.__slActiveSessionsLoading = false;
          if (ctx.V === 'settings' && ctx.SET_TAB === 'data') render();
        });
      }, 0);
    }
  }
  return `<div class="set-shell ${SET_MOB_OPEN?'mob-detail':''}"><div class="set-nav">${navBtn('profile',titlesMap.profile)}${navBtn('pricing',titlesMap.pricing)}${navBtn('master',titlesMap.master)}${navBtn('gear',titlesMap.gear)}${navBtn('theme',titlesMap.theme)}${navBtn('data',titlesMap.data)}</div><div class="set-panel"><button type="button" class="btn sm ghost set-back" data-a="setBack">&lsaquo; ${L('Menu Pengaturan','Settings Menu')} · ${esc(titlesMap[SET_TAB]||'')}</button>${panel}</div></div>`;
}

function showConfirm(title, msg, onYes, yesLabel) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  ctx.CONFIRM_CB = onYes; const m = $('#confirmModal'); if (!m) return; m.hidden = false;
  const lbl = yesLabel || L('Ya, Lanjutkan','Proceed');
  m.innerHTML = `<div class="modal-card"><h3 style="margin:0 0 6px">${esc(title)}</h3><p class="mu" style="font-size:13.5px;margin:0 0 14px">${esc(msg)}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn sm ghost" data-a="closeConfirm">${L('Batal','Cancel')}</button><button type="button" class="btn sm danger" data-a="doConfirm">${esc(lbl)}</button></div></div>`;
}
function animateRemoveRow(triggerEl, done) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const row = triggerEl && triggerEl.closest ? triggerEl.closest('li, .row, .srow, tr') : null;
  const noAnim = !row || S.cfg.anim === 'none' || document.documentElement.dataset.anim === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (noAnim) { done(); return; }
  if (row.dataset.removing === '1') return;
  row.dataset.removing = '1';
  row.style.maxHeight = row.scrollHeight + 'px';
  void row.offsetHeight;
  row.classList.add('row-removing');
  setTimeout(done, 270);
}
function updateInspectNetPreview() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const box = $('#md_net_prev'); if (!box) return;
  const inc = parseRp($('#md_inc')?.value), hr = +($('#md_hr')?.value)||0, cost = parseRp($('#md_cost')?.value), crewFee = parseRp($('#md_crew_fee')?.value);
  const mode = $('#md_mode')?.value || 'Mandiri';
  const crew = $('#md_crew')?.value || '0';
  const gear = $('#md_gear')?.value || '';
  const ohShare = computeJobOhShare(mode, crew, gear, 0);
  const feeCut = mode==='Freelance' ? 0 : S.cfg.feePayment;
  const m = getSetupMetrics();
  const net = inc*(1 - feeCut - S.cfg.pajak) - cost - crewFee - hr*m.overheadJam*ohShare;
  const nj = hr > 0 ? net / hr : 0;
  box.innerHTML = `${L('Omzet','Income')}: <b>${rp(inc)}</b>${crewFee?` · Fee Tim: <b>${rp(crewFee)}</b>`:''} · ${L('Estimasi Laba Bersih','Live Net Profit')}: <b class="${net>=0?'ok':'bad'}">${rp(net)}</b> <span class="mu">(${rp(nj)}/${L('jam','hr')})</span>`;
}
function openWaBookModal(opts = {}) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const m = $('#pinModal'); if (!m) return; m.hidden = false;
  const pkgs = (S.katalogLayanan || []).filter(k => k.showPublic !== false).map(k => `${k.name} (${rp(k.publicPrice, false)})`);
  m.innerHTML = `<div class="modal-card" style="width:min(94vw,430px)">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
      <h3 style="margin:0">${ic('msg',17)} ${L('Ajukan Booking via WhatsApp','Request Booking via WhatsApp')}</h3>
      <button type="button" class="ib" style="width:32px;height:32px" data-a="closePin" aria-label="${L('Tutup','Close')}">${ic('x',15)}</button>
    </div>
    <p class="mu" style="margin:0 0 12px;font-size:12.5px">${L('Isi detail singkat di bawah agar admin studio bisa langsung mengecek jadwal dan membalas lebih cepat.','Fill brief details below so the studio admin can check availability and reply faster.')}</p>
    <label>${L('Nama Anda','Your Name')}<input id="wb_name" placeholder="${L('Contoh: Kak Rina','e.g. Rina')}"></label>
    <label>${L('Paket / Layanan','Package / Service')}<input id="wb_pkg" list="wb_pkg_list" value="${esc(opts.pkg||'')}" placeholder="${L('Pilih atau ketik kebutuhan...','Pick or type service...')}">${pkgs.length?`<datalist id="wb_pkg_list">${pkgs.map(p=>`<option value="${esc(p)}">`).join('')}</datalist>`:''}</label>
    <label>${L('Perkiraan Tanggal Acara','Preferred Date')}<input id="wb_date" type="date" value="${esc(opts.date||localDateStr())}"></label>
    <label>${L('Lokasi / Catatan Singkat (Opsional)','Location / Brief Note (Optional)')}<input id="wb_note" placeholder="${L('Contoh: Gedung Graha Kudus, pagi','e.g. Studio / Venue, morning')}"></label>
    <div class="mob-btn-2" style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">
      <button type="button" class="btn sm ghost" data-a="closePin">${L('Batal','Cancel')}</button>
      <button type="button" class="btn sm" data-a="sendWaBookForm">${ic('msg',14)} ${L('Kirim ke WhatsApp','Send to WhatsApp')}</button>
    </div>
  </div>`;
}
function showRoleModal() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const m = $('#pinModal'); if (!m) return; m.hidden = false;
  m.innerHTML = `<div class="modal-card"><h3 style="margin:0 0 8px">${L('Pilih Mode Akses (RBAC)','Select Access Mode (RBAC)')}</h3><p class="mu" style="font-size:12.5px;margin:0 0 12px">${L('Simulasikan tampilan Client/Kru atau kembali ke Mode Owner. Cache tampilan dibersihkan otomatis saat berpindah mode.','Preview Client/Crew view or return to Owner Mode. UI state is cleared on switch.')}</p><div style="display:flex;flex-direction:column;gap:8px">
    <button type="button" class="btn sm ${S.roleMode==='owner'?'':'ghost'}" data-a="switchRole" data-v="owner">${ic('eye',15)} ${L('Mode Owner (Akses Penuh)','Owner Mode (Full Access)')}</button>
    <button type="button" class="btn sm ${isClient()?'':'ghost'}" style="border-color:var(--bl);color:var(--bl)" data-a="switchRole" data-v="client">${ic('tag',15)} ${L('Pratinjau Klien','Client Preview')}</button>
  </div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button type="button" class="btn sm ghost" data-a="closePin">${L('Tutup','Close')}</button></div></div>`;
}
try { ctx.PIN_LOCK_UNTIL = Number(sessionStorage.getItem('sl_pin_lock_until') || '0') || 0; } catch (_) {}
function stopPinLockTimer() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;
 if (ctx.PIN_LOCK_TMR) { clearInterval(ctx.PIN_LOCK_TMR); ctx.PIN_LOCK_TMR = null; } }
function syncPinLockUi() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const box = $('#pinLockMsg'), inp = $('#pinCheckInp'), btn = document.querySelector('[data-a="verifyPin"]');
  if (!box || !inp || !btn) { stopPinLockTimer(); return; }
  const remMs = ctx.PIN_LOCK_UNTIL - Date.now();
  if (remMs > 0) {
    const sec = Math.ceil(remMs / 1000);
    inp.disabled = true; btn.disabled = true;
    box.hidden = false;
    box.className = 'pin-lock-banner';
    box.innerHTML = `🔒 ${L(`Terlalu banyak percobaan salah (5×). Input dikunci selama <b>${sec} detik</b>.`,`Too many failed attempts (5×). Input locked for <b>${sec}s</b>.`)}`;
    if (!ctx.PIN_LOCK_TMR) {
      ctx.PIN_LOCK_TMR = setInterval(() => {
        if (Date.now() >= ctx.PIN_LOCK_UNTIL) {
          ctx.PIN_LOCK_UNTIL = 0;
          try { sessionStorage.removeItem('sl_pin_lock_until'); } catch (_) {}
          stopPinLockTimer();
        }
        syncPinLockUi();
      }, 250);
    }
  } else {
    stopPinLockTimer();
    inp.disabled = false; btn.disabled = false;
    if (ctx.PIN_FAILS > 0) {
      box.hidden = false;
      box.className = 'pv wn';
      box.style.marginTop = '10px';
      box.style.fontSize = '12px';
      box.textContent = L(`PIN salah (${ctx.PIN_FAILS}/5 percobaan).`,`Wrong PIN (${ctx.PIN_FAILS}/5 attempts).`);
    } else {
      box.hidden = true;
      box.textContent = '';
    }
  }
}
function showPinModal(mode) {
  const m = $('#pinModal'); if (!m) return; m.hidden = false;
  const isCloud = mode === 'cloud';
  const desc = isCloud
    ? L('Masukkan PIN Owner yang sama dengan PC agar perangkat ini sinkron & tercatat di Perangkat Aktif.', 'Enter the same Owner PIN as PC so this device syncs & appears in Active Devices.')
    : L('Masukkan 4–6 digit PIN untuk membuka akses penuh Owner.', 'Enter your 4–6 digit PIN to unlock full Owner access.');
  m.innerHTML = `<div class="modal-card pin-modal-card"><div class="pin-modal-head"><span class="pin-modal-ico" aria-hidden="true">${ic('lock',18)}</span><div><h3>${isCloud ? L('Verifikasi PIN Owner','Verify Owner PIN') : L('Masukkan PIN Owner','Enter Owner PIN')}</h3><p class="mu">${desc}</p></div></div><div class="pin-wrap pin-modal-wrap"><input id="pinCheckInp" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" placeholder="${L('PIN (4–6 digit)','PIN (4–6 digits)')}" autofocus onkeydown="if(event.key==='Enter'){event.preventDefault();document.querySelector('[data-a=verifyPin]')?.click();}"><button type="button" class="pin-eye" data-a="toggleCheckPinVis" aria-label="${L('Lihat/Sembunyikan PIN','Show/Hide PIN')}">${ic('eye',15)}</button></div><div id="pinLockMsg" hidden></div><div class="pin-modal-actions"><button type="button" class="btn sm ghost" data-a="closePin">${L('Batal','Cancel')}</button><button type="button" class="btn sm" data-a="verifyPin">${isCloud ? L('Verifikasi','Verify') : L('Buka','Unlock')}</button></div></div>`;
  syncPinLockUi();
  if (Date.now() >= ctx.PIN_LOCK_UNTIL) setTimeout(() => $('#pinCheckInp')?.focus(), 30);
}
function showDeviceSetupModal() {
  const cm = $('#confirmModal'), sm = $('#searchModal');
  if (cm && !cm.hidden) cm.hidden = true;
  if (sm && !sm.hidden) sm.hidden = true;
  const m = $('#pinModal'); if (!m) return; m.hidden = false; m.classList.remove('is-closing');
  m.innerHTML = `<div class="modal-card setup-modal-card">
    <div class="setup-modal-head">
      <div class="pin-modal-head" style="margin:0;flex:1;min-width:0;align-items:flex-start">
        <span class="pin-modal-ico" aria-hidden="true">${ic('link',18)}</span>
        <div style="min-width:0">
          <h3>${L('Hubungkan Perangkat Baru','Connect New Device')}</h3>
          <p class="mu">${L('Masukkan koneksi Cloud agar data studio langsung tersinkron di perangkat ini.','Enter your Cloud details to sync studio data to this device.')}</p>
        </div>
      </div>
      <button type="button" class="setup-close-btn" data-a="skipNewDeviceSetup" aria-label="${L('Tutup','Close')}" title="${L('Tutup (Mode Lokal)','Close (Local Mode)')}">&times;</button>
    </div>
    <div class="setup-modal-fields">
      <label><span class="setup-lbl-row">${L('URL Google Apps Script','Google Apps Script URL')} <span class="setup-req-mark" aria-hidden="true">*</span></span>
        <div class="pin-wrap setup-input-wrap"><input id="setupGasUrlInp" type="url" inputmode="url" placeholder="https://script.google.com/macros/s/.../exec" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button type="button" class="setup-paste-btn" data-a="pasteSetupField" data-target="setupGasUrlInp" aria-label="${L('Tempel URL','Paste URL')}" title="${L('Tempel dari Clipboard','Paste from Clipboard')}">${L('Tempel','Paste')}</button></div>
        <small class="setup-field-hint">${L('Wajib berakhiran /exec dari script.google.com','Must end with /exec from script.google.com')}</small>
        <small id="setupUrlErr" class="setup-field-err" hidden></small>
      </label>
      <label><span class="setup-lbl-row">${L('App Token','App Token')} <span class="setup-opt-badge">${L('Opsional','Optional')}</span></span>
        <div class="pin-wrap setup-input-wrap has-two-btns"><input id="setupAppTokInp" name="sl_gas_tok" type="password" placeholder="${L('Tempel App Token','Paste App Token')}" autocomplete="one-time-code" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore="true"><button type="button" class="setup-paste-btn is-inset" data-a="pasteSetupField" data-target="setupAppTokInp" aria-label="${L('Tempel Token','Paste Token')}" title="${L('Tempel dari Clipboard','Paste from Clipboard')}">${L('Tempel','Paste')}</button><button type="button" class="pin-eye" data-a="toggleSetupTokVis" aria-label="${L('Lihat/Sembunyikan Token','Show/Hide Token')}">${ic('eye',15)}</button></div>
      </label>
      <label><span class="setup-lbl-row">${L('PIN Owner (4–6 digit)','Owner PIN (4–6 digits)')}</span>
        <div class="pin-wrap" style="width:100%"><input id="setupOwnerPinInp" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="${L('Samakan dengan perangkat utama','Match your primary device')}" autocomplete="new-password" onkeydown="if(event.key==='Enter'){event.preventDefault();document.querySelector('[data-a=connectNewDevice]')?.click();}"><button type="button" class="pin-eye" data-a="toggleSetupPinVis" aria-label="${L('Lihat/Sembunyikan PIN','Show/Hide PIN')}">${ic('eye',15)}</button></div>
        <small class="setup-field-hint">${L('Wajib jika PIN Owner aktif','Required if Owner PIN is enabled')}</small>
        <small id="setupPinErr" class="setup-field-err" hidden></small>
      </label>
    </div>
    <details class="setup-help-acc">
      <summary>${ic('help',13)}<span>${L('Cara ambil URL & App Token?','Where to find URL & App Token?')}</span></summary>
      <ol class="setup-help-list">
        <li>${L('Buka Smart FG di perangkat yang sudah terhubung Cloud. <small class="mu">(Atau salin langsung dari deployment Google Apps Script Anda.)</small>','Open Smart FG on a device already connected to Cloud. <small class="mu">(Or copy directly from your Google Apps Script deployment.)</small>')}</li>
        <li>${L('Masuk ke menu <b>Settings → Cloud Sync</b>.','Go to <b>Settings → Cloud Sync</b>.')}</li>
        <li>${L('Salin URL <code>/exec</code> (dan App Token bila aktif), lalu tempel di sini.','Copy the <code>/exec</code> URL (and App Token if enabled), then paste here.')}</li>
      </ol>
    </details>
    <div id="setupModalMsg" class="setup-modal-msg" hidden></div>
    <div class="setup-modal-actions">
      <button type="button" class="btn setup-btn-primary" data-a="connectNewDevice">${L('Hubungkan & Tarik Data','Connect & Pull Data')}</button>
      <button type="button" class="btn ghost setup-btn-secondary" data-a="skipNewDeviceSetup">${L('Pakai Mode Lokal Saja','Use Local Mode Only')}</button>
    </div>
    <p class="setup-trust-note">${ic('lock',12)}<span>${L('Tersimpan lokal di perangkat ini — aman & privat.','Stored locally on this device — safe & private.')}</span></p>
  </div>`;
  const _card = m.querySelector('.modal-card');
  if (typeof window.__slSetupVvhCleanup === 'function') window.__slSetupVvhCleanup();
  let _vvhRaf = 0;
  const _applyVvh = () => {
    _vvhRaf = 0;
    if (m.hidden) {
      if (typeof window.__slSetupVvhCleanup === 'function') window.__slSetupVvhCleanup();
      return;
    }
    const vv = window.visualViewport;
    const h = (vv && vv.height) || window.innerHeight || 0;
    const kbd = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - (vv.offsetTop || 0))) : 0;
    if (h > 120) document.documentElement.style.setProperty('--sl-vvh', Math.round(h) + 'px');
    document.documentElement.style.setProperty('--sl-kbd-inset', (kbd > 80 ? kbd : 0) + 'px');
    if (m.scrollTop) m.scrollTop = 0;
  };
  const _syncVvh = () => {
    if (_vvhRaf) return;
    _vvhRaf = requestAnimationFrame(_applyVvh);
  };
  window.__slSetupVvhCleanup = () => {
    if (_vvhRaf) { cancelAnimationFrame(_vvhRaf); _vvhRaf = 0; }
    document.documentElement.style.removeProperty('--sl-vvh');
    document.documentElement.style.removeProperty('--sl-kbd-inset');
    if (window.visualViewport) window.visualViewport.removeEventListener('resize', _syncVvh);
    window.__slSetupVvhCleanup = null;
  };
  _applyVvh();
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', _syncVvh);
  }
  const _inputs = m.querySelectorAll('input');
  _inputs.forEach(inp => {
    inp.addEventListener('focus', () => {
      m.classList.add('has-kbd');
      _syncVvh();
      setTimeout(() => {
        if (!_card || m.hidden) return;
        const cr = _card.getBoundingClientRect();
        const ir = inp.getBoundingClientRect();
        if (ir.top < cr.top + 16 || ir.bottom > cr.bottom - 16) {
          const delta = ir.top - cr.top - 56;
          try { _card.scrollBy({ top: delta, behavior: 'smooth' }); } catch (_) { _card.scrollTop += delta; }
        }
      }, 220);
    });
    inp.addEventListener('blur', () => {
      setTimeout(() => {
        if (!m.contains(document.activeElement)) {
          m.classList.remove('has-kbd');
          _syncVvh();
        }
      }, 180);
    });
  });
  const _isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (!_isCoarse) setTimeout(() => $('#setupGasUrlInp')?.focus(), 40);
}
function showGearModal(idx) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const g = S.gearOwned[idx]; if (!g) return;
  const m = $('#pinModal'); m.hidden = false;
  m.innerHTML = `<div class="modal-card" style="max-width:440px">
    <h3 style="margin:0 0 10px">${L('Edit Alat & Penyusutan','Edit Gear & Depreciation')}</h3>
    <label>${L('Nama Alat','Gear Name')}<input id="eg_name" value="${esc(g.name)}"></label>
    <div class="g2">
      <label>${L('Harga Beli','Purchase Price')}<div class="rp-box"><span class="rp-pfx">Rp</span><input id="eg_price" class="rp-inp" type="text" inputmode="numeric" value="${fmtNum(g.price)}"></div></label>
      <label>${L('Tanggal Beli','Purchase Date')}<input id="eg_date" type="date" value="${esc(g.buyDate||localDateStr())}"></label>
    </div>
    <div class="g2" style="margin-top:8px">
      <label>${L('Mode Penyusutan','Depreciation Mode')}<select id="eg_mode"><option value="month" ${g.deprMode!=='session'?'selected':''}>${L('Bulanan (Overhead)','Monthly (Overhead)')}</option><option value="session" ${g.deprMode==='session'?'selected':''}>${L('Per Sesi (HPP Langsung)','Per Session (Direct COGS)')}</option></select></label>
      <label>${L('Nilai Sisa / Residu (%)','Residual Value (%)')}<input id="eg_res" type="number" min="0" max="90" step="1" value="${Math.round((+g.resPct||0)*100)}"></label>
    </div>
    <div class="g3" style="margin-top:8px">
      <label>${L('Umur (Bln)','Life (Mo)')}<input id="eg_life" type="number" min="1" step="1" value="${Math.max(1,+g.lifeMo||36)}"></label>
      <label>${L('Umur (Sesi)','Life (Sess)')}<input id="eg_life_sess" type="number" min="1" step="1" value="${Math.max(1,+g.lifeSessions||1000)}"></label>
      <label>${L('Terpakai (Sesi)','Used (Sess)')}<input id="eg_used_sess" type="number" min="0" step="1" value="${Math.max(0,+g.sessionsUsed||0)}"></label>
    </div>
    <div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end">
      <button type="button" class="btn sm ghost" data-a="closePin">${L('Batal','Cancel')}</button>
      <button type="button" class="btn sm" data-a="saveGearEdit" data-v="${idx}">${L('Simpan','Save')}</button>
    </div>
  </div>`;
}

function renderStatusScene(kind, title, desc, ctaLbl, ctaAct) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const svg404 = `<svg viewBox="0 0 360 148" fill="none" aria-hidden="true">
    <g class="anim-plug-l">
      <path d="M6 108 C44 132, 70 100, 82 76" stroke="var(--mu)" stroke-opacity=".45" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="96" cy="72" rx="20" ry="27" transform="rotate(-18 96 72)" fill="var(--pr)"/>
      <ellipse cx="106" cy="68" rx="18" ry="25" transform="rotate(-18 106 68)" fill="#fff" stroke="#cfd6ea" stroke-width="2"/>
      <line x1="112" y1="59" x2="128" y2="53" stroke="#b9c3de" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="117" y1="74" x2="133" y2="68" stroke="#b9c3de" stroke-width="4.5" stroke-linecap="round"/>
    </g>
    <g class="anim-plug-r">
      <path d="M276 64 C302 50, 326 86, 354 66" stroke="var(--mu)" stroke-opacity=".45" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="264" cy="70" rx="20" ry="27" transform="rotate(-18 264 70)" fill="var(--pr)"/>
      <ellipse cx="254" cy="74" rx="18" ry="25" transform="rotate(-18 254 74)" fill="#fff" stroke="#cfd6ea" stroke-width="2"/>
      <circle cx="249" cy="75" r="8" fill="#d9e0f2"/>
    </g>
    <circle class="anim-spark" cx="176" cy="44" r="3.5" fill="var(--pr)"/>
    <circle class="anim-spark" style="animation-delay:.5s" cx="196" cy="112" r="4" fill="var(--pr)"/>
    <path class="anim-spark" style="animation-delay:.25s" d="M180 62 L174 74 H183 L179 86 L190 71 H181 Z" fill="var(--pr)"/>
  </svg>`;
  const svgOff = `<svg viewBox="0 0 240 165" fill="none" aria-hidden="true">
    <g class="anim-cloud">
      <path d="M62 118 H172 C188 118 200 105 200 89 C200 74 189 62 174 60 C168 41 150 28 129 28 C104 28 84 47 82 71 C64 72 49 85 49 101 C49 111 55 118 62 118 Z" fill="var(--p2)" stroke="var(--pr)" stroke-opacity=".55" stroke-width="2.5"/>
      <path class="anim-bolt" d="M128 80 L112 108 H127 L120 136 L146 102 H130 L138 80 Z" fill="var(--pr)"/>
    </g>
    <g>
      <path class="anim-w3" d="M52 28 C64 16, 84 16, 96 28" stroke="var(--pr)" stroke-width="3" stroke-linecap="round"/>
      <path class="anim-w2" d="M61 36 C69 28, 79 28, 87 36" stroke="var(--pr)" stroke-width="3" stroke-linecap="round"/>
      <circle class="anim-w1" cx="74" cy="44" r="3" fill="var(--pr)"/>
    </g>
    <circle class="anim-ring" cx="38" cy="68" r="5" stroke="var(--mu)" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="3 2"/>
    <circle class="anim-ring" style="animation-direction:reverse" cx="192" cy="128" r="9" stroke="var(--mu)" stroke-opacity=".4" stroke-width="1.6" stroke-dasharray="4 3"/>
    <circle class="anim-spark" cx="204" cy="48" r="3" fill="var(--pr)"/>
  </svg>`;
  return `<div class="status-page"><div class="status-scene ${kind==='offline'?'is-off':''}">${kind==='offline'?svgOff:svg404}${kind==='404'?'<div style="font-size:clamp(62px,12vw,92px);font-weight:900;line-height:1;letter-spacing:-.04em">404</div>':''}<h2>${esc(title)}</h2><p>${esc(desc)}</p><div class="status-acts"><button type="button" class="btn" data-a="${ctaAct||'go'}" data-v="home">${esc(ctaLbl||L('Kembali ke Beranda','Go Back Home'))}</button>${kind==='offline'?`<button type="button" class="btn ghost" data-a="closePin">${L('Lanjut Mode Offline','Continue Offline')}</button>`:''}</div></div></div>`;
}
function show404Overlay(title, desc) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const m = $('#pinModal'); if (!m) return;
  m.hidden = false;
  m.innerHTML = renderStatusScene('404', title || L('Halaman Tidak Ditemukan','Page Not Found'), desc || L('Halaman atau tautan yang Anda tuju tidak tersedia di aplikasi ini.','The page or route you requested is not available.'), L('Kembali ke Beranda','Go Back Home'), 'close404Home');
}
function showOfflineOverlay(title, desc) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  const m = $('#pinModal'); if (!m) return;
  m.hidden = false;
  m.innerHTML = renderStatusScene('offline', title || L('Ooops! Koneksi Terputus','Ooops! No Internet Connection'), desc || L('Sepertinya koneksi internet Anda sedang terputus. Data lokal tetap aman, atau periksa internet lalu coba lagi.','It seems your internet connection is offline. Local data stays safe, or reconnect and try again.'), L('Coba Lagi','Try Again'), 'retryConnCheck');
}
let ACTIVE_CSEL_OV = null, ACTIVE_CSEL_POS_CLEANUP = null;
function closeCustomSelect() {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (ACTIVE_CSEL_POS_CLEANUP) { ACTIVE_CSEL_POS_CLEANUP(); ACTIVE_CSEL_POS_CLEANUP = null; }
  if (ACTIVE_CSEL_OV) { ACTIVE_CSEL_OV.remove(); ACTIVE_CSEL_OV = null; }
  document.querySelectorAll('.sl-csel-btn[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
}
function openCustomSelect(sel, btn) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  closeCustomSelect();
  btn.setAttribute('aria-expanded', 'true');
  const ov = document.createElement('div');
  ov.className = 'sl-csel-ov';
  const menu = document.createElement('div');
  menu.className = 'sl-csel-menu';
  const handle = document.createElement('div');
  handle.className = 'sl-csel-handle';
  menu.appendChild(handle);

  Array.from(sel.options).forEach((opt) => {
    const ob = document.createElement('button');
    ob.type = 'button';
    ob.className = 'sl-csel-opt' + (opt.value === sel.value ? ' on' : '');
    ob.innerHTML = `<span>${esc(opt.textContent)}</span>${opt.value === sel.value ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : ''}`;
    ob.addEventListener('click', (ev) => {
      ev.stopPropagation();
      sel.value = opt.value;
      const lbl = btn.querySelector('.sl-csel-lbl');
      if (lbl) lbl.textContent = opt.textContent;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      closeCustomSelect();
    });
    menu.appendChild(ob);
  });

  ov.appendChild(menu);
  ov.addEventListener('click', (ev) => { if (ev.target === ov) closeCustomSelect(); });
  if (window.innerWidth < 768) {
    let sy = 0, dy = 0, dragging = false;
    menu.addEventListener('touchstart', (te) => {
      if (menu.scrollTop <= 0 && te.touches.length === 1) { sy = te.touches[0].clientY; dy = 0; dragging = true; menu.style.transition = 'none'; }
    }, { passive: true });
    menu.addEventListener('touchmove', (te) => {
      if (!dragging) return;
      dy = Math.max(0, te.touches[0].clientY - sy);
      if (dy > 0) { menu.style.transform = `translateY(${dy}px)`; ov.style.opacity = String(Math.max(0.2, 1 - dy / 260)); }
    }, { passive: true });
    menu.addEventListener('touchend', () => {
      if (!dragging) return;
      dragging = false;
      menu.style.transition = 'transform .2s cubic-bezier(.2,0,0,1)';
      if (dy > 75) { closeCustomSelect(); }
      else { menu.style.transform = ''; ov.style.opacity = ''; }
    });
  }
  document.body.appendChild(ov);
  ACTIVE_CSEL_OV = ov;

  if (window.innerWidth >= 768) {
    const syncMenuPos = () => {
      if (!ACTIVE_CSEL_OV || !document.body.contains(btn)) { closeCustomSelect(); return; }
      const r = btn.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) { closeCustomSelect(); return; }
      const mw = Math.max(r.width, 210);
      menu.style.width = mw + 'px';
      menu.style.left = Math.min(window.innerWidth - mw - 12, Math.max(12, r.left)) + 'px';
      menu.style.top = '';
      menu.style.bottom = '';
      const spaceBelow = Math.max(0, window.innerHeight - r.bottom - 14);
      const spaceAbove = Math.max(0, r.top - 14);
      const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
      const avail = openUp ? spaceAbove : spaceBelow;
      menu.style.maxHeight = Math.max(120, Math.min(300, avail - 6)) + 'px';
      menu.style.overflowY = 'auto';
      if (openUp) {
        menu.style.bottom = (window.innerHeight - r.top + 6) + 'px';
      } else {
        menu.style.top = (r.bottom + 6) + 'px';
      }
    };
    syncMenuPos();
    let rafPos = 0;
    const onScrollOrResize = (ev) => {
      if (ev && ev.target && (ev.target === menu || (ev.target.closest && ev.target.closest('.sl-csel-menu')))) return;
      if (rafPos) cancelAnimationFrame(rafPos);
      rafPos = requestAnimationFrame(syncMenuPos);
    };
    window.addEventListener('scroll', onScrollOrResize, { capture: true, passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    ACTIVE_CSEL_POS_CLEANUP = () => {
      if (rafPos) cancelAnimationFrame(rafPos);
      window.removeEventListener('scroll', onScrollOrResize, { capture: true });
      window.removeEventListener('resize', onScrollOrResize);
    };
  }
}
function refreshCustomSelect(sel) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  if (!sel) return;
  const btn = sel.nextElementSibling;
  if (!btn || !btn.classList || !btn.classList.contains('sl-csel-btn')) return;
  const opt = sel.options[sel.selectedIndex] || sel.options[0];
  const lbl = btn.querySelector('.sl-csel-lbl');
  if (lbl) lbl.textContent = opt ? opt.textContent : '';
}
function enhanceCustomSelects(root = document) {
  let CHARTS = ctx.CHARTS;
  const S = ctx.S, V = ctx.V, INV = ctx.INV, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN, MASTER_TAB = ctx.MASTER_TAB, MASTER_OPEN = ctx.MASTER_OPEN, MASTER_Q = ctx.MASTER_Q, MASTER_VIEW = ctx.MASTER_VIEW, SCHED_VIEW = ctx.SCHED_VIEW, SCHED_DATE = ctx.SCHED_DATE, SCHED_FILTER = ctx.SCHED_FILTER, TASK_FILTER = ctx.TASK_FILTER, TASK_Q = ctx.TASK_Q, EDIT_BOOKING_ID = ctx.EDIT_BOOKING_ID, EDIT_TASK_ID = ctx.EDIT_TASK_ID, CC_BOOK_ID = ctx.CC_BOOK_ID, SUM_PERIOD = ctx.SUM_PERIOD, SUM_METRIC = ctx.SUM_METRIC, SUM_START = ctx.SUM_START, SUM_END = ctx.SUM_END, AI_DRAWER_OPEN = ctx.AI_DRAWER_OPEN, AI_EXPANDED = ctx.AI_EXPANDED, AI_MSGS = ctx.AI_MSGS, AI_FALLBACK_MODE = ctx.AI_FALLBACK_MODE, DIAG_FILTER = ctx.DIAG_FILTER, DIAG_RUNNING = ctx.DIAG_RUNNING, DIAG_STEP_TXT = ctx.DIAG_STEP_TXT, DIAG_PCT = ctx.DIAG_PCT, DEFERRED_INSTALL_PROMPT = ctx.DEFERRED_INSTALL_PROMPT, ACTIVE_CLIENT_ID = ctx.ACTIVE_CLIENT_ID, ACTIVE_PID = ctx.ACTIVE_PID, ACTIVE_KEY = ctx.ACTIVE_KEY, HELP_Q = ctx.HELP_Q;

  try {
    closeCustomSelect();
    root.querySelectorAll('select').forEach((sel) => {
      if (sel.dataset.cselDone) return;
      sel.dataset.cselDone = '1';
      sel.classList.add('sl-native-hidden');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sl-csel-btn';
      btn.setAttribute('aria-expanded', 'false');
      if (sel.style.cssText) {
        const m = sel.style.cssText.match(/(min-height|max-width|margin[^;]*):[^;]+/gi);
        if (m) btn.style.cssText += ';' + m.join(';');
      }
      const selOpt = sel.options[sel.selectedIndex];
      btn.innerHTML = `<span class="sl-csel-lbl">${esc(selOpt ? selOpt.textContent : '')}</span><svg class="sl-csel-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (btn.getAttribute('aria-expanded') === 'true') closeCustomSelect();
        else openCustomSelect(sel, btn);
      });
      sel.insertAdjacentElement('afterend', btn);
    });
  } catch (_) {}
}
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    closeCustomSelect();
    const sm = $('#searchModal');
    if (sm && !sm.hidden) closeSearchModal();
    const dr = $('#mobDrawer'), ov = $('#mobDrawerOv');
    if (dr && !dr.hidden) { dr.hidden = true; if (ov) ov.hidden = true; renderTabbar(); }
  } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
    ev.preventDefault();
    if (window.innerWidth <= 767) openSearchModal();
    else { const ts = $('#topSearch'); if (ts) { ts.focus(); ts.select(); } }
  }
});


(() => {
  let mSy = 0, mDy = 0, mCard = null;
  document.addEventListener('touchstart', (ev) => {
    if (window.innerWidth >= 768 || ev.touches.length !== 1) return;
    const card = ev.target.closest('.modal:not([hidden]) .modal-card');
    if (card && card.scrollTop <= 0) { mCard = card; mSy = ev.touches[0].clientY; mDy = 0; mCard.style.transition = 'none'; }
  }, { passive: true });
  document.addEventListener('touchmove', (ev) => {
    if (!mCard) return;
    mDy = Math.max(0, ev.touches[0].clientY - mSy);
    if (mDy > 0) mCard.style.transform = `translateY(${mDy}px)`;
  }, { passive: true });
  document.addEventListener('touchend', () => {
    if (!mCard) return;
    const c = mCard; mCard = null;
    c.style.transition = 'transform .2s cubic-bezier(.2,0,0,1)';
    if (mDy > 85) { const mod = c.closest('.modal'); if (mod) mod.hidden = true; c.style.transform = ''; }
    else { c.style.transform = ''; }
  });
})();

function render() {
  const S = ctx.S, CALC_TAB = ctx.CALC_TAB, SET_TAB = ctx.SET_TAB, SET_MOB_OPEN = ctx.SET_MOB_OPEN;
  applyThemeTokens(); applyTabBranding();
  const CLIENT_ALLOWED_VIEWS = new Set(['home','catalog','sched','inv','ai','help']);
  if (isGuest() || ctx.IS_PUBLIC_BIO_MODE) {
    if (!CLIENT_ALLOWED_VIEWS.has(ctx.V)) ctx.V = 'home';
    const cc = getClientCtrl();
    if (ctx.V === 'inv' && (!ctx.ACTIVE_PID || !cc.showBilling)) ctx.V = 'home';
    if (ctx.V === 'help' && !cc.showConcierge) ctx.V = 'home';
    try { sessionStorage.removeItem('sl_last_view'); } catch (e) {}
  }
  const curV = ctx.V;
  if (!isGuest() && !ctx.IS_PUBLIC_BIO_MODE) {
    try { sessionStorage.setItem('sl_last_view', JSON.stringify({ V: curV, CALC_TAB, SET_TAB, SET_MOB_OPEN })); } catch (e) {}
  }
  renderSide(); renderTabbar(); renderTop();
  const views = { home:renderHome, calc:renderCalc, catalog:renderCatalog, catat:renderCatat, log:renderLogView, sum:renderSummary, sched:renderSchedule, tasks:renderTasks, inv:renderInvoice, portal:renderClientPortal, ai:renderAssistant, notif:renderNotif, help:renderHelp, settings:renderSettings };
  const vEl=$('#view'), chg=curV!==ctx.LAST_V; ctx.LAST_V=curV; if(chg){vEl.classList.remove('anim-enter');void vEl.offsetWidth;} if(views[curV]){ vEl.innerHTML=views[curV](); } else { vEl.innerHTML=renderHome(); show404Overlay(); } if(ctx.SUB_ANIM){ ctx.SUB_ANIM=false; const tgt=vEl.querySelector('.set-panel,.cols,.cat-grid,.diag-list')||vEl; tgt.classList.remove('sub-anim'); void tgt.offsetWidth; tgt.classList.add('sub-anim'); } if(chg)vEl.classList.add('anim-enter'); if(curV==='calc')patchCalcResult(); if(curV==='catat')patchCatatPreview(); if(curV==='sum')initCharts(); hydrateTableLabels(); enhanceCustomSelects(document); updateSaveBadge(false); updateConnBadge();
}


    return {
      renderSchedule,
      taskDiffDays,
      renderTasks,
      calcInvTotals,
      buildInvPreviewHtml,
      patchInvPreview,
      renderInvoice,
      scaleInvoiceCanvasForDevice,
      triggerCanvasJpgDownload,
      downloadInvoiceJpg,
      downloadInvoicePdf,
      getActiveAiModel,
      refreshAiModelsFromApi,
      getAppToken,
      isDraftOrClientMsg,
      isInvoiceRelevant,
      stripMdForCopy,
      trackAiOpener,
      buildAiLiveContext,
      answerAssistantRichLocal,
      sendAiQuery,
      renderAssistant,
      getPeriodJobs,
      renderSummary,
      initCharts,
      renderNotif,
      renderHelp,
      renderSettings,
      showConfirm,
      animateRemoveRow,
      updateInspectNetPreview,
      openWaBookModal,
      showRoleModal,
      stopPinLockTimer,
      syncPinLockUi,
      showPinModal,
      showDeviceSetupModal,
      showGearModal,
      renderStatusScene,
      show404Overlay,
      showOfflineOverlay,
      closeCustomSelect,
      openCustomSelect,
      refreshCustomSelect,
      enhanceCustomSelects,
      render
    };
  }

  global.SmartLogAppViewsTools = { init };
})(typeof window !== 'undefined' ? window : globalThis);
