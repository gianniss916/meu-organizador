import {
  uid, todayIso, addDaysIso, isoToWeekday,
  timeToMin, minToTime, WEEKDAYS_SHORT, WEEKDAYS_FULL, MONTH_NAMES, LIST_COLORS
} from './org-data.js';

let habitsEditing = false;
let routineSelectedDay = new Date().getDay();
let routineMobileWeek = false;
let expandedHabitCalId = null;
let habitCalCursor = (() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })();
let badTicker = null;

export function isHabitsEditing() {
  return habitsEditing;
}

function formatDurationMs(ms) {
  if (ms < 0) ms = 0;
  const totalHours = Math.floor(ms / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return `${days} dia${days === 1 ? '' : 's'} e ${hours}h`;
}

function nowLocalInputStr() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function openHabitModal(org, existing, onSave) {
  habitsEditing = true;
  const isNew = !existing;
  const h = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: uid('hab'),
    title: '',
    period: 'manha',
    time: '',
    days: [0, 1, 2, 3, 4, 5, 6],
    createdAt: todayIso(),
    logs: {}
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { habitsEditing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const title = document.createElement('h2');
  title.textContent = isNew ? 'Novo Bom Hábito' : 'Editar Hábito';

  const inName = document.createElement('input');
  inName.className = 'inp'; inName.placeholder = 'Ex.: Ler 20 min, Treinar, Creatina...';
  inName.value = h.title;

  const row = document.createElement('div');
  row.className = 'edit-row';
  const selP = document.createElement('select');
  selP.className = 'inp';
  [['manha', '🌅 Manhã'], ['tarde', '☀️ Tarde'], ['noite', '🌙 Noite'], ['qualquer', 'Qualquer hora']].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (h.period === v) o.selected = true;
    selP.appendChild(o);
  });
  const inTime = document.createElement('input');
  inTime.type = 'time'; inTime.className = 'inp'; inTime.value = h.time || '';
  row.append(selP, inTime);

  const wdLbl = document.createElement('div');
  wdLbl.className = 'sub';
  wdLbl.textContent = 'Dias da semana:';
  const wdRow = document.createElement('div');
  wdRow.className = 'wd-picker';
  const activeDays = new Set(h.days || [0,1,2,3,4,5,6]);
  WEEKDAYS_SHORT.forEach((lbl, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wd-btn' + (activeDays.has(idx) ? ' on' : '');
    b.textContent = lbl[0];
    b.onclick = () => {
      if (activeDays.has(idx)) { if (activeDays.size > 1) activeDays.delete(idx); }
      else activeDays.add(idx);
      b.classList.toggle('on', activeDays.has(idx));
    };
    wdRow.appendChild(b);
  });

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  if (!isNew) {
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn danger'; del.textContent = 'Excluir';
    del.onclick = () => {
      org.habits.good = org.habits.good.filter((x) => x.id !== h.id);
      close(); onSave();
    };
    foot.appendChild(del);
  }
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const save = document.createElement('button');
  save.type = 'button'; save.className = 'btn primary'; save.textContent = 'Salvar';
  save.onclick = () => {
    if (!inName.value.trim()) { inName.focus(); return; }
    h.title = inName.value.trim();
    h.period = selP.value;
    h.time = inTime.value;
    h.days = [...activeDays].sort();
    if (isNew) org.habits.good.push(h);
    else {
      const idx = org.habits.good.findIndex((x) => x.id === h.id);
      if (idx >= 0) org.habits.good[idx] = h;
    }
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(title, inName, row, wdLbl, wdRow, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inName.focus();
}

function openRelapseModal(org, bh, onSave) {
  habitsEditing = true;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { habitsEditing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = `Registrar recaída — ${bh.title}`;
  const sub = document.createElement('div');
  sub.className = 'sub';
  sub.textContent = 'Escolha a data e hora aproximada (útil se aconteceu ontem à noite):';

  const inDt = document.createElement('input');
  inDt.type = 'datetime-local';
  inDt.className = 'inp';
  inDt.value = nowLocalInputStr();

  const inNote = document.createElement('input');
  inNote.className = 'inp';
  inNote.placeholder = 'Nota opcional (o que gatilhou?)';

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const save = document.createElement('button');
  save.type = 'button'; save.className = 'btn danger'; save.textContent = 'Confirmar registro';
  save.onclick = () => {
    const at = inDt.value || nowLocalInputStr();
    const prevMs = Date.parse(at) - Date.parse(bh.lastRelapseAt || at);
    if (prevMs > (bh.bestStreakMs || 0)) bh.bestStreakMs = prevMs;
    bh.lastRelapseAt = at;
    bh.history = bh.history || [];
    bh.history.unshift({ at, note: inNote.value.trim() });
    if (!bh.checkinLogs) bh.checkinLogs = {};
    bh.checkinLogs[at.slice(0, 10)] = true;
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(h, sub, inDt, inNote, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

export function renderHabitos(container, ctx) {
  const { org, saveOrg } = ctx;
  const today = todayIso();
  if (badTicker) { clearInterval(badTicker); badTicker = null; }
  container.innerHTML = '';

  const gHead = document.createElement('div');
  gHead.className = 'sec-head';
  gHead.innerHTML = '<div><h1>Bons Hábitos</h1><div class="sub">Toque nos últimos dias ou abra o calendário para ajustar dias esquecidos</div></div>';
  const addG = document.createElement('button');
  addG.className = 'btn primary';
  addG.textContent = '+ Bom Hábito';
  addG.onclick = () => openHabitModal(org, null, saveOrg);
  gHead.appendChild(addG);
  container.appendChild(gHead);

  if (!org.habits.good.length) {
    const emp = document.createElement('div');
    emp.className = 'soon-box';
    emp.style.marginBottom = '20px';
    emp.innerHTML = '<div class="sub">Nenhum bom hábito criado ainda.</div>';
    container.appendChild(emp);
  } else {
    org.habits.good.forEach((h) => {
      const card = document.createElement('div');
      card.className = 'hab-card';

      const top = document.createElement('div');
      top.className = 'hab-top';
      const info = document.createElement('div');
      const ttl = document.createElement('div');
      ttl.className = 'hab-title';
      ttl.textContent = h.title;

      let scheduled = 0, completed = 0;
      const daysSet = new Set(h.days || [0,1,2,3,4,5,6]);
      for (let i = 0; i < 21; i++) {
        const dIso = addDaysIso(today, -i);
        if (h.createdAt && dIso < h.createdAt) continue;
        if (daysSet.has(isoToWeekday(dIso))) {
          scheduled++;
          if (h.logs?.[dIso]) completed++;
        }
      }
      const pct = scheduled ? Math.round((completed / scheduled) * 100) : 0;
      const pLbl = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', qualquer: 'Qualquer hora' }[h.period || 'qualquer'];
      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.textContent = `${pLbl}${h.time ? ' · ' + h.time : ''} · Consistência: ${completed}/${scheduled || 1} (${pct}%)`;
      info.append(ttl, sub);

      const btns = document.createElement('div');
      btns.style.cssText = 'display:flex; gap:6px;';
      const calBtn = document.createElement('button');
      calBtn.className = 'btn mini' + (expandedHabitCalId === h.id ? ' on' : '');
      calBtn.textContent = '📅';
      calBtn.onclick = () => {
        expandedHabitCalId = expandedHabitCalId === h.id ? null : h.id;
        renderHabitos(container, ctx);
      };
      const edBtn = document.createElement('button');
      edBtn.className = 'btn mini';
      edBtn.textContent = 'Editar';
      edBtn.onclick = () => openHabitModal(org, h, saveOrg);
      btns.append(calBtn, edBtn);
      top.append(info, btns);
      card.appendChild(top);

      const strip = document.createElement('div');
      strip.className = 'hab-7days';
      for (let i = 6; i >= 0; i--) {
        const dIso = addDaysIso(today, -i);
        const wd = WEEKDAYS_SHORT[isoToWeekday(dIso)];
        const val = h.logs?.[dIso];
        const cell = document.createElement('button');
        cell.className = 'hab-day-btn' + (val === true ? ' done' : val === false ? ' miss' : '') + (i === 0 ? ' today' : '');
        cell.innerHTML = `<span>${wd[0]}</span><b>${dIso.slice(8)}</b>`;
        cell.onclick = () => {
          if (!h.logs) h.logs = {};
          if (h.logs[dIso] === true) h.logs[dIso] = false;
          else if (h.logs[dIso] === false) delete h.logs[dIso];
          else h.logs[dIso] = true;
          saveOrg();
        };
        strip.appendChild(cell);
      }
      card.appendChild(strip);

      if (expandedHabitCalId === h.id) {
        const calBox = document.createElement('div');
        calBox.className = 'hab-month-cal';
        const cNav = document.createElement('div');
        cNav.className = 'cal-nav';
        const pB = document.createElement('button'); pB.className = 'btn mini'; pB.textContent = '‹';
        pB.onclick = () => { habitCalCursor.m--; if (habitCalCursor.m < 0) { habitCalCursor.m = 11; habitCalCursor.y--; } renderHabitos(container, ctx); };
        const lbl = document.createElement('strong'); lbl.textContent = `${MONTH_NAMES[habitCalCursor.m]} ${habitCalCursor.y}`;
        const nB = document.createElement('button'); nB.className = 'btn mini'; nB.textContent = '›';
        nB.onclick = () => { habitCalCursor.m++; if (habitCalCursor.m > 11) { habitCalCursor.m = 0; habitCalCursor.y++; } renderHabitos(container, ctx); };
        cNav.append(pB, lbl, nB);
        calBox.appendChild(cNav);

        const g = document.createElement('div');
        g.className = 'hab-cal-grid';
        WEEKDAYS_SHORT.forEach((w) => { const x = document.createElement('div'); x.className = 'cal-wd'; x.textContent = w[0]; g.appendChild(x); });
        const first = new Date(habitCalCursor.y, habitCalCursor.m, 1).getDay();
        const totalD = new Date(habitCalCursor.y, habitCalCursor.m + 1, 0).getDate();
        for (let i = 0; i < first; i++) g.appendChild(document.createElement('div'));
        for (let d = 1; d <= totalD; d++) {
          const dIso = `${habitCalCursor.y}-${String(habitCalCursor.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const val = h.logs?.[dIso];
          const b = document.createElement('button');
          b.className = 'hab-cal-day' + (val === true ? ' done' : val === false ? ' miss' : '');
          b.textContent = String(d);
          b.disabled = dIso > today;
          b.onclick = () => {
            if (!h.logs) h.logs = {};
            if (h.logs[dIso] === true) delete h.logs[dIso];
            else h.logs[dIso] = true;
            saveOrg();
          };
          g.appendChild(b);
        }
        calBox.appendChild(g);
        card.appendChild(calBox);
      }
      container.appendChild(card);
    });
  }

  const bHead = document.createElement('div');
  bHead.className = 'sec-head';
  bHead.style.marginTop = '28px';
  bHead.innerHTML = '<div><h1>Maus Hábitos (para largar)</h1><div class="sub">Contagem em dias + horas limpas</div></div>';
  const addB = document.createElement('button');
  addB.className = 'btn';
  addB.textContent = '+ Mau Hábito';
  addB.onclick = () => {
    const name = prompt('Qual mau hábito você quer largar?');
    if (!name || !name.trim()) return;
    org.habits.bad.push({
      id: uid('bh'),
      title: name.trim(),
      createdAt: today,
      lastRelapseAt: nowLocalInputStr(),
      bestStreakMs: 0,
      checkinLogs: {},
      history: []
    });
    saveOrg();
  };
  bHead.appendChild(addB);
  container.appendChild(bHead);

  if (!org.habits.bad.length) {
    const emp = document.createElement('div');
    emp.className = 'soon-box';
    emp.innerHTML = '<div class="sub">Nenhum mau hábito cadastrado.</div>';
    container.appendChild(emp);
  } else {
    const liveNodes = [];
    org.habits.bad.forEach((bh) => {
      const card = document.createElement('div');
      card.className = 'hab-card bad';

      const top = document.createElement('div');
      top.className = 'hab-top';
      const info = document.createElement('div');
      const ttl = document.createElement('div');
      ttl.className = 'hab-title';
      ttl.textContent = `🛡️ ${bh.title}`;

      const timerEl = document.createElement('div');
      timerEl.className = 'bad-timer';
      const updateOne = () => {
        const ms = Date.now() - Date.parse(bh.lastRelapseAt);
        timerEl.textContent = `${formatDurationMs(ms)} sem praticar`;
      };
      updateOne();
      liveNodes.push(updateOne);

      const bestDays = Math.floor((bh.bestStreakMs || 0) / 86400000);
      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.textContent = `Melhor sequência: ${bestDays} dias · Recaídas registradas: ${(bh.history || []).length}`;
      info.append(ttl, timerEl, sub);

      const btns = document.createElement('div');
      btns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
      const relBtn = document.createElement('button');
      relBtn.className = 'btn mini danger';
      relBtn.textContent = 'Registrar recaída';
      relBtn.onclick = () => openRelapseModal(org, bh, saveOrg);

      const delBtn = document.createElement('button');
      delBtn.className = 'btn mini';
      delBtn.textContent = '✕';
      delBtn.onclick = () => {
        if (!confirm(`Remover "${bh.title}"?`)) return;
        org.habits.bad = org.habits.bad.filter((x) => x.id !== bh.id);
        saveOrg();
      };
      btns.append(relBtn, delBtn);
      top.append(info, btns);
      card.appendChild(top);
      container.appendChild(card);
    });
    badTicker = setInterval(() => liveNodes.forEach((fn) => fn()), 60000);
  }
}

function openRoutineBlockModal(org, dayIdx, existing, defaultStart, onSave) {
  habitsEditing = true;
  const isNew = !existing;
  const startDef = defaultStart || '08:00';
  const endDef = minToTime(Math.min(23 * 60 + 59, timeToMin(startDef) + 60));

  const blk = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: uid('rb'),
    title: '',
    start: startDef,
    end: endDef,
    kind: 'fixed',
    color: LIST_COLORS[0]
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { habitsEditing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = `${isNew ? 'Novo Bloco' : 'Editar Bloco'} (${WEEKDAYS_FULL[dayIdx]})`;

  const inTitle = document.createElement('input');
  inTitle.className = 'inp';
  inTitle.placeholder = 'Ex.: Aula UEM, Estudo, Treino, Igreja...';
  inTitle.value = blk.title;

  const rowT = document.createElement('div');
  rowT.className = 'edit-row';
  const inS = document.createElement('input'); inS.type = 'time'; inS.className = 'inp'; inS.value = blk.start;
  const inE = document.createElement('input'); inE.type = 'time'; inE.className = 'inp'; inE.value = blk.end;
  rowT.append(inS, inE);

  const selKind = document.createElement('select');
  selKind.className = 'inp';
  [['fixed', 'Compromisso fixo (Aula, Treino, Igreja)'], ['focus', 'Bloco de Estudo / Foco (para encaixar tarefas)']].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (blk.kind === v) o.selected = true;
    selKind.appendChild(o);
  });

  const colorRow = document.createElement('div');
  colorRow.className = 'color-row';
  LIST_COLORS.forEach((c) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'color-dot' + (blk.color === c ? ' on' : '');
    dot.style.background = c;
    dot.onclick = () => {
      blk.color = c;
      colorRow.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('on'));
      dot.classList.add('on');
    };
    colorRow.appendChild(dot);
  });

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  if (!isNew) {
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn danger'; del.textContent = 'Excluir';
    del.onclick = () => {
      const arr = org.routine.weekly[String(dayIdx)] || [];
      org.routine.weekly[String(dayIdx)] = arr.filter((x) => x.id !== blk.id);
      close(); onSave();
    };
    foot.appendChild(del);
  }
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const save = document.createElement('button');
  save.type = 'button'; save.className = 'btn primary'; save.textContent = 'Salvar';
  save.onclick = () => {
    if (!inTitle.value.trim()) { inTitle.focus(); return; }
    if (timeToMin(inE.value) <= timeToMin(inS.value)) {
      alert('O horário final precisa ser maior que o inicial.');
      return;
    }
    blk.title = inTitle.value.trim();
    blk.start = inS.value;
    blk.end = inE.value;
    blk.kind = selKind.value;

    const key = String(dayIdx);
    if (!org.routine.weekly[key]) org.routine.weekly[key] = [];
    if (isNew) org.routine.weekly[key].push(blk);
    else {
      const idx = org.routine.weekly[key].findIndex((x) => x.id === blk.id);
      if (idx >= 0) org.routine.weekly[key][idx] = blk;
    }
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(h, inTitle, rowT, selKind, colorRow, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inTitle.focus();
}

export function renderRotina(container, ctx) {
  const { org, saveOrg } = ctx;
  container.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'mod-top';
  top.innerHTML = '<div><h1>Rotina Semanal</h1><div class="sub">Grade padrão por dia (altura proporcional à duração)</div></div>';

  const btns = document.createElement('div');
  btns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';

  const addBtn = document.createElement('button');
  addBtn.className = 'btn primary';
  addBtn.textContent = '+ Bloco';
  addBtn.onclick = () => openRoutineBlockModal(org, routineSelectedDay, null, '08:00', saveOrg);

  const copyBtn = document.createElement('button');
  copyBtn.className = 'btn';
  copyBtn.textContent = '📋 Copiar dia';
  copyBtn.onclick = () => {
    const dest = prompt(`Copiar blocos de ${WEEKDAYS_FULL[routineSelectedDay]} para qual dia?\nDigite: 0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb`);
    if (dest === null || dest === '') return;
    const dIdx = Number(dest);
    if (Number.isNaN(dIdx) || dIdx < 0 || dIdx > 6) { alert('Número inválido.'); return; }
    const src = org.routine.weekly[String(routineSelectedDay)] || [];
    org.routine.weekly[String(dIdx)] = src.map((b) => ({ ...b, id: uid('rb') }));
    routineSelectedDay = dIdx;
    saveOrg();
  };

  const toggleWeekBtn = document.createElement('button');
  toggleWeekBtn.className = 'btn mobile-only' + (routineMobileWeek ? ' on' : '');
  toggleWeekBtn.textContent = routineMobileWeek ? '1 Dia' : 'Semana';
  toggleWeekBtn.onclick = () => { routineMobileWeek = !routineMobileWeek; renderRotina(container, ctx); };

  btns.append(addBtn, copyBtn, toggleWeekBtn);
  top.appendChild(btns);
  container.appendChild(top);

  if (!routineMobileWeek) {
    const dayTabs = document.createElement('div');
    dayTabs.className = 'wd-tabs mobile-only';
    WEEKDAYS_SHORT.forEach((lbl, idx) => {
      const b = document.createElement('button');
      b.className = 'tab' + (routineSelectedDay === idx ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { routineSelectedDay = idx; renderRotina(container, ctx); };
      dayTabs.appendChild(b);
    });
    container.appendChild(dayTabs);
  }

  let minHour = 6, maxHour = 23;
  Object.values(org.routine.weekly).flat().forEach((b) => {
    minHour = Math.min(minHour, Math.floor(timeToMin(b.start) / 60));
    maxHour = Math.max(maxHour, Math.ceil(timeToMin(b.end) / 60));
  });
  const PX_PER_MIN = 0.72;
  const totalHeight = (maxHour - minHour) * 60 * PX_PER_MIN;

  const isDesktop = window.innerWidth >= 740;
  const colsToShow = (isDesktop || routineMobileWeek) ? [0, 1, 2, 3, 4, 5, 6] : [routineSelectedDay];

  const scroller = document.createElement('div');
  scroller.className = 'routine-scroll';

  const grid = document.createElement('div');
  grid.className = 'routine-grid' + (colsToShow.length === 1 ? ' single' : '');

  const timeCol = document.createElement('div');
  timeCol.className = 'routine-times';
  const thHead = document.createElement('div');
  thHead.className = 'routine-col-head';
  timeCol.appendChild(thHead);
  const thBody = document.createElement('div');
  thBody.className = 'routine-times-body';
  thBody.style.height = `${totalHeight}px`;
  for (let h = minHour; h <= maxHour; h++) {
    const mark = document.createElement('div');
    mark.className = 'time-mark';
    mark.style.top = `${(h - minHour) * 60 * PX_PER_MIN}px`;
    mark.textContent = `${String(h).padStart(2, '0')}:00`;
    thBody.appendChild(mark);
  }
  timeCol.appendChild(thBody);
  grid.appendChild(timeCol);

  colsToShow.forEach((dIdx) => {
    const col = document.createElement('div');
    col.className = 'routine-col';
    const head = document.createElement('button');
    head.className = 'routine-col-head' + (dIdx === new Date().getDay() ? ' today' : '');
    head.textContent = WEEKDAYS_SHORT[dIdx];
    head.onclick = () => { routineSelectedDay = dIdx; openRoutineBlockModal(org, dIdx, null, '08:00', saveOrg); };

    const body = document.createElement('div');
    body.className = 'routine-col-body';
    body.style.height = `${totalHeight}px`;

    for (let h = minHour; h < maxHour; h++) {
      const line = document.createElement('div');
      line.className = 'hour-slot';
      line.style.top = `${(h - minHour) * 60 * PX_PER_MIN}px`;
      line.style.height = `${60 * PX_PER_MIN}px`;
      line.onclick = () => openRoutineBlockModal(org, dIdx, null, `${String(h).padStart(2, '0')}:00`, saveOrg);
      body.appendChild(line);
    }

    const blocks = org.routine.weekly[String(dIdx)] || [];
    blocks.forEach((b) => {
      const sMin = timeToMin(b.start);
      const eMin = timeToMin(b.end);
      const topPx = (sMin - minHour * 60) * PX_PER_MIN;
      const hPx = Math.max(20, (eMin - sMin) * PX_PER_MIN);

      const el = document.createElement('button');
      el.className = 'r-block' + (b.kind === 'focus' ? ' focus' : '');
      el.style.top = `${topPx}px`;
      el.style.height = `${hPx}px`;
      el.style.background = (b.color || '#8a5a3f') + '26';
      el.style.borderLeft = `3px solid ${b.color || '#8a5a3f'}`;

      const t1 = document.createElement('div');
      t1.className = 'r-block-title';
      t1.textContent = b.title;
      const t2 = document.createElement('div');
      t2.className = 'r-block-time';
      t2.textContent = `${b.start}–${b.end}`;
      el.append(t1, t2);
      el.onclick = (e) => { e.stopPropagation(); openRoutineBlockModal(org, dIdx, b, null, saveOrg); };
      body.appendChild(el);
    });

    col.append(head, body);
    grid.appendChild(col);
  });

  scroller.appendChild(grid);
  container.appendChild(scroller);
}
