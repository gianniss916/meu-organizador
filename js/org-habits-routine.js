import {
  uid, todayIso, addDaysIso, isoToWeekday, formatIsoBr,
  timeToMin, minToTime, WEEKDAYS_SHORT, WEEKDAYS_FULL, MONTH_NAMES, LIST_COLORS,
  getBibleInfoForDate, toggleBibleDayInData,
  expandWeeklyBlocksForDay, isOvernightBlock, isEndAtMidnight
} from './org-data.js';
import { ico, icoEl } from './icons.js';
import { normalizeLivrosData } from './livros.js';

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

function syncActiveProfileWeekly(org) {
  const prof = org.routine.profiles?.find((p) => p.id === org.routine.activeProfileId);
  if (prof) prof.weekly = JSON.parse(JSON.stringify(org.routine.weekly));
}

function openConfigHabitModal(titleText, cfg, onSave) {
  habitsEditing = true;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { habitsEditing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const title = document.createElement('h2');
  title.textContent = titleText;

  const row = document.createElement('div');
  row.className = 'edit-row';
  const selP = document.createElement('select');
  selP.className = 'inp';
  [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite'], ['qualquer', 'Qualquer hora']].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if ((cfg.period || 'noite') === v) o.selected = true;
    selP.appendChild(o);
  });
  const inTime = document.createElement('input');
  inTime.type = 'time'; inTime.className = 'inp'; inTime.value = cfg.time || '';
  row.append(selP, inTime);

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const save = document.createElement('button');
  save.type = 'button'; save.className = 'btn primary'; save.textContent = 'Salvar';
  save.onclick = () => {
    cfg.period = selP.value;
    cfg.time = inTime.value;
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(title, row, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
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
  inName.className = 'inp'; inName.placeholder = 'Ex.: Treinar, Creatina, Beber água...';
  inName.value = h.title;

  const row = document.createElement('div');
  row.className = 'edit-row';
  const selP = document.createElement('select');
  selP.className = 'inp';
  [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite'], ['qualquer', 'Qualquer hora']].forEach(([v, l]) => {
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

function buildHabitCard(opts) {
  const { id, iconName, title, subtitle, logs, today, onToggleDate, onEdit, rerender } = opts;
  const card = document.createElement('div');
  card.className = 'hab-card';

  const top = document.createElement('div');
  top.className = 'hab-top';
  const info = document.createElement('div');
  const ttl = document.createElement('div');
  ttl.className = 'hab-title ico-text';
  if (iconName) ttl.appendChild(icoEl(iconName, 16));
  ttl.appendChild(document.createTextNode(title));
  const sub = document.createElement('div');
  sub.className = 'sub';
  sub.textContent = subtitle;
  info.append(ttl, sub);

  const btns = document.createElement('div');
  btns.style.cssText = 'display:flex; gap:6px;';
  const calBtn = document.createElement('button');
  calBtn.className = 'btn mini' + (expandedHabitCalId === id ? ' on' : '');
  calBtn.innerHTML = ico('calendar', 13);
  calBtn.title = 'Calendário mensal';
  calBtn.onclick = () => {
    expandedHabitCalId = expandedHabitCalId === id ? null : id;
    rerender();
  };
  if (onEdit) {
    const edBtn = document.createElement('button');
    edBtn.className = 'btn mini';
    edBtn.textContent = 'Editar';
    edBtn.onclick = onEdit;
    btns.append(calBtn, edBtn);
  } else {
    btns.appendChild(calBtn);
  }
  top.append(info, btns);
  card.appendChild(top);

  const strip = document.createElement('div');
  strip.className = 'hab-7days';
  for (let i = 6; i >= 0; i--) {
    const dIso = addDaysIso(today, -i);
    const wd = WEEKDAYS_SHORT[isoToWeekday(dIso)];
    const done = logs?.[dIso] === true;
    const cell = document.createElement('button');
    cell.className = 'hab-day-btn' + (done ? ' done' : '') + (i === 0 ? ' today' : '');
    cell.innerHTML = `<span>${wd[0]}</span><b>${dIso.slice(8)}</b>`;
    cell.onclick = () => onToggleDate(dIso);
    strip.appendChild(cell);
  }
  card.appendChild(strip);

  if (expandedHabitCalId === id) {
    const calBox = document.createElement('div');
    calBox.className = 'hab-month-cal';
    const cNav = document.createElement('div');
    cNav.className = 'cal-nav';
    const pB = document.createElement('button'); pB.className = 'btn mini'; pB.innerHTML = ico('arrow-left', 13);
    pB.onclick = () => { habitCalCursor.m--; if (habitCalCursor.m < 0) { habitCalCursor.m = 11; habitCalCursor.y--; } rerender(); };
    const lbl = document.createElement('strong'); lbl.textContent = `${MONTH_NAMES[habitCalCursor.m]} ${habitCalCursor.y}`;
    const nB = document.createElement('button'); nB.className = 'btn mini'; nB.innerHTML = ico('arrow-right', 13);
    nB.onclick = () => { habitCalCursor.m++; if (habitCalCursor.m > 11) { habitCalCursor.m = 0; habitCalCursor.y++; } rerender(); };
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
      const done = logs?.[dIso] === true;
      const b = document.createElement('button');
      b.className = 'hab-cal-day' + (done ? ' done' : '');
      b.textContent = String(d);
      b.disabled = dIso > today;
      b.onclick = () => onToggleDate(dIso);
      g.appendChild(b);
    }
    calBox.appendChild(g);
    card.appendChild(calBox);
  }
  return card;
}

export function renderHabitos(container, ctx) {
  const { org, biblia, livros, saveOrg, saveBiblia } = ctx;
  const today = todayIso();
  if (badTicker) { clearInterval(badTicker); badTicker = null; }
  container.innerHTML = '';

  const gHead = document.createElement('div');
  gHead.className = 'sec-head';
  gHead.innerHTML = '<div><h1>Bons Hábitos</h1><div class="sub">Toque para marcar ou ajustar dias anteriores</div></div>';
  const addG = document.createElement('button');
  addG.className = 'btn primary';
  addG.innerHTML = `${ico('plus', 14)} Bom Hábito`;
  addG.onclick = () => openHabitModal(org, null, saveOrg);
  gHead.appendChild(addG);
  container.appendChild(gHead);

  const hiddenMods = new Set(org.hiddenModules || []);
  const gridGood = document.createElement('div');
  gridGood.className = 'habits-grid';

  if (!hiddenMods.has('biblia')) {
    org.bibleConfig.logs = org.bibleConfig.logs || {};
    const bibleToday = getBibleInfoForDate(biblia, today);
    if (bibleToday?.done && org.bibleConfig.logs[today] !== true) {
      org.bibleConfig.logs[today] = true;
    }
    let bibDone21 = 0;
    for (let i = 0; i < 21; i++) {
      if (org.bibleConfig.logs[addDaysIso(today, -i)] === true) bibDone21++;
    }
    const bibPct = Math.round((bibDone21 / 21) * 100);
    const bibPLbl = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', qualquer: 'Qualquer hora' }[org.bibleConfig.period || 'noite'];

    gridGood.appendChild(buildHabitCard({
      id: '__biblia__',
      iconName: 'book-open',
      title: 'Leitura da Bíblia',
      subtitle: `${bibPLbl}${org.bibleConfig.time ? ' · ' + org.bibleConfig.time : ''} · Últimos 21 dias: ${bibDone21}/21 (${bibPct}%)`,
      logs: org.bibleConfig.logs,
      today,
      onEdit: () => openConfigHabitModal('Hábito: Leitura da Bíblia', org.bibleConfig, saveOrg),
      rerender: () => renderHabitos(container, ctx),
      onToggleDate: (dIso) => {
        const logs = org.bibleConfig.logs;
        const newState = logs[dIso] !== true;
        if (newState) logs[dIso] = true;
        else delete logs[dIso];
        if (dIso === today && bibleToday) {
          saveBiblia(toggleBibleDayInData(biblia, bibleToday.planId, bibleToday.d, newState));
        }
        saveOrg();
      }
    }));
  }

  if (!hiddenMods.has('livros')) {
    org.bookConfig.logs = org.bookConfig.logs || {};
    const readingBooks = normalizeLivrosData(livros).books.filter((b) => b.status === 'reading');
    let bkDone21 = 0;
    for (let i = 0; i < 21; i++) {
      if (org.bookConfig.logs[addDaysIso(today, -i)] === true) bkDone21++;
    }
    const bkPct = Math.round((bkDone21 / 21) * 100);
    const bkPLbl = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', qualquer: 'Qualquer hora' }[org.bookConfig.period || 'noite'];
    const readingNames = readingBooks.length ? ` (${readingBooks.map((b) => b.title).slice(0, 2).join(', ')})` : '';

    gridGood.appendChild(buildHabitCard({
      id: '__livros__',
      iconName: 'books',
      title: 'Leitura de Livros' + readingNames,
      subtitle: `${bkPLbl}${org.bookConfig.time ? ' · ' + org.bookConfig.time : ''} · Últimos 21 dias: ${bkDone21}/21 (${bkPct}%)`,
      logs: org.bookConfig.logs,
      today,
      onEdit: () => openConfigHabitModal('Hábito: Leitura de Livros', org.bookConfig, saveOrg),
      rerender: () => renderHabitos(container, ctx),
      onToggleDate: (dIso) => {
        const logs = org.bookConfig.logs;
        if (logs[dIso] === true) delete logs[dIso];
        else logs[dIso] = true;
        saveOrg();
      }
    }));
  }

  org.bookConfig.logs = org.bookConfig.logs || {};
  const readingBooks = normalizeLivrosData(livros).books.filter((b) => b.status === 'reading');
  let bkDone21 = 0;
  for (let i = 0; i < 21; i++) {
    if (org.bookConfig.logs[addDaysIso(today, -i)] === true) bkDone21++;
  }
  const bkPct = Math.round((bkDone21 / 21) * 100);
  const bkPLbl = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', qualquer: 'Qualquer hora' }[org.bookConfig.period || 'noite'];
  const readingNames = readingBooks.length ? ` (${readingBooks.map((b) => b.title).slice(0, 2).join(', ')})` : '';

  gridGood.appendChild(buildHabitCard({
    id: '__livros__',
    iconName: 'books',
    title: 'Leitura de Livros' + readingNames,
    subtitle: `${bkPLbl}${org.bookConfig.time ? ' · ' + org.bookConfig.time : ''} · Últimos 21 dias: ${bkDone21}/21 (${bkPct}%)`,
    logs: org.bookConfig.logs,
    today,
    onEdit: () => openConfigHabitModal('Hábito: Leitura de Livros', org.bookConfig, saveOrg),
    rerender: () => renderHabitos(container, ctx),
    onToggleDate: (dIso) => {
      const logs = org.bookConfig.logs;
      if (logs[dIso] === true) delete logs[dIso];
      else logs[dIso] = true;
      saveOrg();
    }
  }));

  org.habits.good.forEach((h) => {
    let scheduled = 0, completed = 0;
    const daysSet = new Set(h.days || [0,1,2,3,4,5,6]);
    for (let i = 0; i < 21; i++) {
      const dIso = addDaysIso(today, -i);
      if (h.createdAt && dIso < h.createdAt) continue;
      if (daysSet.has(isoToWeekday(dIso))) {
        scheduled++;
        if (h.logs?.[dIso] === true) completed++;
      }
    }
    const pct = scheduled ? Math.round((completed / scheduled) * 100) : 0;
    const pLbl = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', qualquer: 'Qualquer hora' }[h.period || 'qualquer'];

    gridGood.appendChild(buildHabitCard({
      id: h.id,
      iconName: 'target',
      title: h.title,
      subtitle: `${pLbl}${h.time ? ' · ' + h.time : ''} · Consistência: ${completed}/${scheduled || 1} (${pct}%)`,
      logs: h.logs,
      today,
      onEdit: () => openHabitModal(org, h, saveOrg),
      rerender: () => renderHabitos(container, ctx),
      onToggleDate: (dIso) => {
        if (!h.logs) h.logs = {};
        if (h.logs[dIso] === true) delete h.logs[dIso];
        else h.logs[dIso] = true;
        saveOrg();
      }
    }));
  });
  container.appendChild(gridGood);

  const bHead = document.createElement('div');
  bHead.className = 'sec-head';
  bHead.style.marginTop = '28px';
  bHead.innerHTML = '<div><h1>Maus Hábitos (para largar)</h1><div class="sub">Contagem em dias + horas limpas</div></div>';
  const addB = document.createElement('button');
  addB.className = 'btn';
  addB.innerHTML = `${ico('plus', 14)} Mau Hábito`;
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
    const gridBad = document.createElement('div');
    gridBad.className = 'habits-grid';
    org.habits.bad.forEach((bh) => {
      const card = document.createElement('div');
      card.className = 'hab-card bad';

      const top = document.createElement('div');
      top.className = 'hab-top';
      const info = document.createElement('div');
      const ttl = document.createElement('div');
      ttl.className = 'hab-title ico-text';
      ttl.append(icoEl('shield', 16), document.createTextNode(bh.title));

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
      delBtn.innerHTML = ico('x', 12);
      delBtn.onclick = () => {
        if (!confirm(`Remover "${bh.title}"?`)) return;
        org.habits.bad = org.habits.bad.filter((x) => x.id !== bh.id);
        saveOrg();
      };
      btns.append(relBtn, delBtn);
      top.append(info, btns);
      card.appendChild(top);
      gridBad.appendChild(card);
    });
    container.appendChild(gridBad);
    badTicker = setInterval(() => liveNodes.forEach((fn) => fn()), 60000);
  }
}

function getAllAllocatableHabits(org) {
  const hidden = new Set(org.hiddenModules || []);
  const list = [];
  if (!hidden.has('biblia')) list.push({ id: '__biblia__', icon: 'book-open', label: 'Leitura da Bíblia', rawTitle: 'Leitura da Bíblia' });
  if (!hidden.has('livros')) list.push({ id: '__livros__', icon: 'books', label: 'Leitura de Livros', rawTitle: 'Leitura de Livros' });
  return [
    ...list,
    ...org.habits.good.map((h) => ({ id: h.id, icon: 'target', label: h.title, rawTitle: h.title }))
  ];
}

function openDayTemplatesModal(org, onSave) {
  habitsEditing = true;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { habitsEditing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.className = 'ico-text';
  h.append(icoEl('layers', 18), document.createTextNode('Moldes de Dia'));

  const mkWrap = document.createElement('div');
  mkWrap.className = 'bib-panel';
  mkWrap.style.marginBottom = '4px';
  mkWrap.innerHTML = '<div class="sub" style="margin-bottom:6px;">Salvar um dia desta rotina como molde reutilizável:</div>';
  const rNew = document.createElement('div');
  rNew.className = 'edit-row';
  const selDay = document.createElement('select');
  selDay.className = 'inp';
  WEEKDAYS_FULL.forEach((w, idx) => {
    const o = document.createElement('option'); o.value = idx; o.textContent = w;
    if (idx === routineSelectedDay) o.selected = true;
    selDay.appendChild(o);
  });
  const inName = document.createElement('input');
  inName.className = 'inp'; inName.placeholder = 'Nome (ex: Dia de Prova)';
  rNew.append(selDay, inName);

  const btnCreate = document.createElement('button');
  btnCreate.className = 'btn primary full';
  btnCreate.style.marginTop = '8px';
  btnCreate.textContent = 'Salvar dia como molde';
  btnCreate.onclick = () => {
    const name = inName.value.trim();
    if (!name) { inName.focus(); return; }
    const blocks = JSON.parse(JSON.stringify(org.routine.weekly[String(selDay.value)] || []));
    org.routine.dayTemplates = org.routine.dayTemplates || [];
    org.routine.dayTemplates.push({ id: uid('dt'), name, blocks });
    inName.value = '';
    close(); onSave();
  };
  mkWrap.append(rNew, btnCreate);
  box.append(h, mkWrap);

  const templates = org.routine.dayTemplates || [];
  if (!templates.length) {
    const p = document.createElement('div'); p.className = 'sub';
    p.textContent = 'Nenhum molde de dia salvo ainda.';
    box.appendChild(p);
  } else {
    templates.forEach((tpl, tIdx) => {
      const card = document.createElement('div');
      card.className = 'tpl-row';
      const head = document.createElement('div');
      const st = document.createElement('strong');
      st.textContent = tpl.name;
      const sb = document.createElement('div');
      sb.className = 'sub';
      sb.textContent = `${tpl.blocks.length} blocos`;
      head.append(st, sb);
      card.appendChild(head);

      const applyWrap = document.createElement('div');
      applyWrap.style.cssText = 'display:grid; gap:6px; margin-top:6px;';
      const wdSel = new Set([routineSelectedDay]);
      const wdPicker = document.createElement('div');
      wdPicker.className = 'wd-picker';
      WEEKDAYS_SHORT.forEach((w, dIdx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wd-btn' + (wdSel.has(dIdx) ? ' on' : '');
        b.textContent = w[0];
        b.onclick = () => {
          if (wdSel.has(dIdx)) wdSel.delete(dIdx);
          else wdSel.add(dIdx);
          b.classList.toggle('on', wdSel.has(dIdx));
        };
        wdPicker.appendChild(b);
      });

      const actRow = document.createElement('div');
      actRow.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
      const applyWeekBtn = document.createElement('button');
      applyWeekBtn.className = 'btn mini primary';
      applyWeekBtn.textContent = 'Aplicar nos dias marcados';
      applyWeekBtn.onclick = () => {
        if (!wdSel.size) return;
        wdSel.forEach((dIdx) => {
          org.routine.weekly[String(dIdx)] = tpl.blocks.map((b) => ({ ...b, id: uid('rb'), seriesId: uid('ser') }));
        });
        syncActiveProfileWeekly(org);
        close(); onSave();
      };

      const inDate = document.createElement('input');
      inDate.type = 'date'; inDate.className = 'inp'; inDate.value = todayIso(); inDate.style.width = '140px';
      const applyDateBtn = document.createElement('button');
      applyDateBtn.className = 'btn mini';
      applyDateBtn.textContent = 'Aplicar só nesta data';
      applyDateBtn.onclick = () => {
        if (!inDate.value) return;
        org.routine.overrides[inDate.value] = tpl.blocks.map((b) => ({ ...b, id: uid('rb') }));
        close(); onSave();
      };

      const delBtn = document.createElement('button');
      delBtn.className = 'btn mini danger'; delBtn.textContent = 'Excluir';
      delBtn.onclick = () => {
        org.routine.dayTemplates.splice(tIdx, 1);
        close(); onSave();
      };

      actRow.append(applyWeekBtn, inDate, applyDateBtn, delBtn);
      applyWrap.append(wdPicker, actRow);
      card.appendChild(applyWrap);
      box.appendChild(card);
    });
  }

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  const closeBtn = document.createElement('button');
  closeBtn.className = 'btn'; closeBtn.textContent = 'Fechar';
  closeBtn.onclick = close;
  foot.appendChild(closeBtn);
  box.appendChild(foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

function openRoutineBlockModal(org, dayIdx, existing, defaultStart, prefillHabit, onSave) {
  habitsEditing = true;
  const isNew = !existing;
  const startDef = defaultStart || '08:00';
  const startMinDef = timeToMin(startDef);
  const endDef = startMinDef + 60 >= 1440 ? minToTime((startMinDef + 60) % 1440) : minToTime(startMinDef + 60);

  const blk = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: uid('rb'),
    seriesId: uid('ser'),
    title: prefillHabit ? prefillHabit.rawTitle : '',
    start: startDef,
    end: endDef,
    kind: 'fixed',
    habitId: prefillHabit ? prefillHabit.id : '',
    color: LIST_COLORS[0]
  };

  const initialDays = new Set([dayIdx]);
  if (existing?.seriesId) {
    for (let d = 0; d < 7; d++) {
      if ((org.routine.weekly[String(d)] || []).some((x) => x.seriesId === existing.seriesId)) {
        initialDays.add(d);
      }
    }
  }
  const activeDays = new Set(initialDays);

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { habitsEditing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = isNew ? 'Novo Bloco na Rotina' : 'Editar Bloco';

  const inTitle = document.createElement('input');
  inTitle.className = 'inp';
  inTitle.placeholder = 'Ex.: Dormir, Bíblia, Treino, Estudo...';
  inTitle.value = blk.title;

  const rowT = document.createElement('div');
  rowT.className = 'edit-row';
  const inS = document.createElement('input'); inS.type = 'time'; inS.className = 'inp'; inS.value = blk.start;
  const inE = document.createElement('input'); inE.type = 'time'; inE.className = 'inp'; inE.value = blk.end;
  rowT.append(inS, inE);

  const overnightHint = document.createElement('div');
  overnightHint.className = 'sub ico-text';
  overnightHint.style.cssText = 'font-size:12px; display:none;';
  const updateOvernightHint = () => {
    const tmp = { start: inS.value, end: inE.value };
    if (isOvernightBlock(tmp)) {
      overnightHint.style.display = 'inline-flex';
      overnightHint.innerHTML = `${ico('moon', 13)} Cruza a meia-noite: aparece até 00:00 e continua de 00:00 às ${inE.value} no dia seguinte.`;
    } else if (isEndAtMidnight(tmp)) {
      overnightHint.style.display = 'inline-flex';
      overnightHint.innerHTML = `${ico('moon', 13)} Termina exatamente à meia-noite (00:00).`;
    } else {
      overnightHint.style.display = 'none';
    }
  };
  inS.oninput = updateOvernightHint;
  inE.oninput = updateOvernightHint;
  updateOvernightHint();

  const selKind = document.createElement('select');
  selKind.className = 'inp';
  [['fixed', 'Compromisso fixo (Dormir, Aula, Treino)'], ['focus', 'Bloco de Estudo / Foco (para encaixar tarefas)']].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (blk.kind === v) o.selected = true;
    selKind.appendChild(o);
  });

  const selHabit = document.createElement('select');
  selHabit.className = 'inp';
  const oh0 = document.createElement('option');
  oh0.value = ''; oh0.textContent = 'Vincular a um Hábito (opcional): Nenhum';
  selHabit.appendChild(oh0);
  getAllAllocatableHabits(org).forEach((hb) => {
    const o = document.createElement('option');
    o.value = hb.id; o.textContent = hb.label;
    if (blk.habitId === hb.id) o.selected = true;
    selHabit.appendChild(o);
  });
  selHabit.onchange = () => {
    if (selHabit.value && !inTitle.value.trim()) {
      const found = getAllAllocatableHabits(org).find((x) => x.id === selHabit.value);
      if (found) inTitle.value = found.rawTitle;
    }
  };

  const wdHead = document.createElement('div');
  wdHead.className = 'sec-head';
  wdHead.style.margin = '2px 0';
  const wdLbl = document.createElement('span');
  wdLbl.className = 'sub';
  wdLbl.textContent = 'Dias da semana (dia de início):';
  const wdQuick = document.createElement('div');
  wdQuick.style.cssText = 'display:flex; gap:4px;';

  const wdRow = document.createElement('div');
  wdRow.className = 'wd-picker';
  const renderWdBtns = () => {
    wdRow.innerHTML = '';
    WEEKDAYS_SHORT.forEach((lbl, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wd-btn' + (activeDays.has(idx) ? ' on' : '');
      b.textContent = lbl[0];
      b.onclick = () => {
        if (activeDays.has(idx)) { if (activeDays.size > 1) activeDays.delete(idx); }
        else activeDays.add(idx);
        renderWdBtns();
      };
      wdRow.appendChild(b);
    });
  };
  renderWdBtns();

  const btnAll = document.createElement('button');
  btnAll.type = 'button'; btnAll.className = 'btn mini'; btnAll.textContent = 'Todos';
  btnAll.onclick = () => { [0,1,2,3,4,5,6].forEach((d) => activeDays.add(d)); renderWdBtns(); };
  const btnWeekdays = document.createElement('button');
  btnWeekdays.type = 'button'; btnWeekdays.className = 'btn mini'; btnWeekdays.textContent = 'Seg–Sex';
  btnWeekdays.onclick = () => { activeDays.clear(); [1,2,3,4,5].forEach((d) => activeDays.add(d)); renderWdBtns(); };
  wdQuick.append(btnWeekdays, btnAll);
  wdHead.append(wdLbl, wdQuick);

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
    del.type = 'button'; del.className = 'btn danger';
    del.textContent = initialDays.size > 1 ? 'Excluir só este dia' : 'Excluir';
    del.onclick = () => {
      const arr = org.routine.weekly[String(dayIdx)] || [];
      org.routine.weekly[String(dayIdx)] = arr.filter((x) => x.id !== blk.id);
      syncActiveProfileWeekly(org);
      close(); onSave();
    };
    foot.appendChild(del);

    if (initialDays.size > 1) {
      const delAll = document.createElement('button');
      delAll.type = 'button'; delAll.className = 'btn danger';
      delAll.textContent = 'Excluir série';
      delAll.onclick = () => {
        for (let d = 0; d < 7; d++) {
          org.routine.weekly[String(d)] = (org.routine.weekly[String(d)] || []).filter((x) => x.seriesId !== existing.seriesId);
        }
        syncActiveProfileWeekly(org);
        close(); onSave();
      };
      foot.appendChild(delAll);
    }
  }
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const save = document.createElement('button');
  save.type = 'button'; save.className = 'btn primary'; save.textContent = 'Salvar';
  save.onclick = () => {
    if (!inTitle.value.trim()) { inTitle.focus(); return; }
    if (!inS.value || !inE.value || timeToMin(inE.value) === timeToMin(inS.value)) {
      alert('O horário final precisa ser diferente do inicial.');
      return;
    }
    const seriesId = blk.seriesId || uid('ser');
    const baseData = {
      seriesId,
      title: inTitle.value.trim(),
      start: inS.value,
      end: inE.value,
      kind: selKind.value,
      habitId: selHabit.value || '',
      color: blk.color
    };

    for (let d = 0; d < 7; d++) {
      const key = String(d);
      if (!org.routine.weekly[key]) org.routine.weekly[key] = [];
      const arr = org.routine.weekly[key];
      const matchIdx = arr.findIndex((x) => (d === dayIdx && x.id === blk.id) || (existing?.seriesId && x.seriesId === existing.seriesId));

      if (activeDays.has(d)) {
        if (matchIdx >= 0) {
          arr[matchIdx] = { ...baseData, id: arr[matchIdx].id };
        } else {
          arr.push({ ...baseData, id: (d === dayIdx && isNew) ? blk.id : uid('rb') });
        }
      } else if (matchIdx >= 0 && !isNew) {
        arr.splice(matchIdx, 1);
      }
    }

    syncActiveProfileWeekly(org);
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(h, inTitle, rowT, overnightHint, selKind, selHabit, wdHead, wdRow, colorRow, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inTitle.focus();
}

function buildCompressedBands(weekly, colsToShow, minHour, maxHour) {
  const expandedByDay = new Map();
  colsToShow.forEach((dIdx) => {
    expandedByDay.set(dIdx, expandWeeklyBlocksForDay(weekly, dIdx));
  });

  const sigAtHour = (h) => {
    return colsToShow.map((dIdx) => {
      const blocks = expandedByDay.get(dIdx) || [];
      const hStart = h * 60;
      const hEnd = (h + 1) * 60;
      const hasBoundaryInside = blocks.some((b) => {
        const s = b._renderStartMin, e = b._renderEndMin;
        return (s > hStart && s < hEnd) || (e > hStart && e < hEnd);
      });
      if (hasBoundaryInside) return `SPLIT:${h}`;
      const active = blocks
        .filter((b) => b._renderStartMin <= hStart && b._renderEndMin >= hEnd)
        .map((b) => `${b.title}|${b._renderStartMin}|${b._renderEndMin}`)
        .sort()
        .join(',');
      return active || 'FREE';
    }).join('||');
  };

  const hourSigs = [];
  for (let h = minHour; h < maxHour; h++) hourSigs.push({ h, sig: sigAtHour(h) });

  const HOUR_PX = 52;
  const COMP_PX = 38;
  const bands = [];
  let i = 0;

  while (i < hourSigs.length) {
    const cur = hourSigs[i];
    if (cur.sig.startsWith('SPLIT:')) {
      bands.push({ startMin: cur.h * 60, endMin: (cur.h + 1) * 60, pxHeight: HOUR_PX, compressed: false });
      i++;
      continue;
    }
    let j = i + 1;
    while (j < hourSigs.length && hourSigs[j].sig === cur.sig) j++;
    if (j - i >= 2) {
      bands.push({ startMin: cur.h * 60, endMin: hourSigs[j - 1].h * 60 + 60, pxHeight: COMP_PX, compressed: true });
      i = j;
    } else {
      bands.push({ startMin: cur.h * 60, endMin: (cur.h + 1) * 60, pxHeight: HOUR_PX, compressed: false });
      i++;
    }
  }

  let accY = 0;
  bands.forEach((b) => { b.topY = accY; accY += b.pxHeight; });
  return { bands, totalHeight: accY, expandedByDay };
}

function mapMinToY(min, bands) {
  for (const b of bands) {
    if (min <= b.startMin) return b.topY;
    if (min <= b.endMin) {
      return b.topY + ((min - b.startMin) / (b.endMin - b.startMin)) * b.pxHeight;
    }
  }
  const last = bands[bands.length - 1];
  return last ? last.topY + last.pxHeight : 0;
}

export function renderRotina(container, ctx) {
  const { org, saveOrg } = ctx;
  container.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'mod-top';
  top.innerHTML = '<div><h1>Rotina Semanal</h1><div class="sub">Perfis de semana, moldes de dia e alocação de hábitos</div></div>';

  const btns = document.createElement('div');
  btns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';

  const addBtn = document.createElement('button');
  addBtn.className = 'btn primary';
  addBtn.innerHTML = `${ico('plus', 14)} Bloco`;
  addBtn.onclick = () => openRoutineBlockModal(org, routineSelectedDay, null, '08:00', null, saveOrg);

  const tplBtn = document.createElement('button');
  tplBtn.className = 'btn';
  tplBtn.innerHTML = `${ico('layers', 14)} Moldes de dia`;
  tplBtn.onclick = () => openDayTemplatesModal(org, saveOrg);

  const toggleWeekBtn = document.createElement('button');
  toggleWeekBtn.className = 'btn mobile-only' + (routineMobileWeek ? ' on' : '');
  toggleWeekBtn.textContent = routineMobileWeek ? '1 Dia' : 'Semana';
  toggleWeekBtn.onclick = () => { routineMobileWeek = !routineMobileWeek; renderRotina(container, ctx); };

  btns.append(addBtn, tplBtn, toggleWeekBtn);
  top.appendChild(btns);
  container.appendChild(top);

  const profBar = document.createElement('div');
  profBar.className = 'routine-profile-bar';
  const selProf = document.createElement('select');
  selProf.className = 'inp';
  selProf.style.width = 'auto';
  selProf.style.minWidth = '180px';
  org.routine.profiles.forEach((p) => {
    const o = document.createElement('option');
    o.value = p.id; o.textContent = `Perfil: ${p.name}`;
    if (p.id === org.routine.activeProfileId) o.selected = true;
    selProf.appendChild(o);
  });
  selProf.onchange = () => {
    syncActiveProfileWeekly(org);
    org.routine.activeProfileId = selProf.value;
    const target = org.routine.profiles.find((p) => p.id === selProf.value);
    if (target) org.routine.weekly = JSON.parse(JSON.stringify(target.weekly));
    saveOrg();
  };

  const newProfBtn = document.createElement('button');
  newProfBtn.className = 'btn mini';
  newProfBtn.innerHTML = `${ico('plus', 12)} Novo perfil`;
  newProfBtn.onclick = () => {
    const name = prompt('Nome do novo perfil de rotina (ex.: Férias, Semestre UEM):');
    if (!name || !name.trim()) return;
    syncActiveProfileWeekly(org);
    const copyCur = confirm('Quer copiar os blocos do perfil atual para começar? (Cancelar = começa vazio)');
    const emptyW = { '0': [], '1': [], '2': [], '3': [], '4': [], '5': [], '6': [] };
    const newW = copyCur ? JSON.parse(JSON.stringify(org.routine.weekly)) : emptyW;
    const newId = uid('prf');
    org.routine.profiles.push({ id: newId, name: name.trim(), weekly: newW });
    org.routine.activeProfileId = newId;
    org.routine.weekly = JSON.parse(JSON.stringify(newW));
    saveOrg();
  };

  const renProfBtn = document.createElement('button');
  renProfBtn.className = 'btn mini';
  renProfBtn.textContent = 'Renomear';
  renProfBtn.onclick = () => {
    const cur = org.routine.profiles.find((p) => p.id === org.routine.activeProfileId);
    if (!cur) return;
    const name = prompt('Novo nome do perfil:', cur.name);
    if (!name || !name.trim()) return;
    cur.name = name.trim();
    saveOrg();
  };

  profBar.append(selProf, newProfBtn, renProfBtn);
  if (org.routine.profiles.length > 1) {
    const delProfBtn = document.createElement('button');
    delProfBtn.className = 'btn mini danger';
    delProfBtn.textContent = 'Excluir perfil';
    delProfBtn.onclick = () => {
      const cur = org.routine.profiles.find((p) => p.id === org.routine.activeProfileId);
      if (!cur || !confirm(`Excluir o perfil "${cur.name}"?`)) return;
      org.routine.profiles = org.routine.profiles.filter((p) => p.id !== cur.id);
      const next = org.routine.profiles[0];
      org.routine.activeProfileId = next.id;
      org.routine.weekly = JSON.parse(JSON.stringify(next.weekly));
      saveOrg();
    };
    profBar.appendChild(delProfBtn);
  }
  container.appendChild(profBar);

  const allocatedIds = new Set(
    Object.values(org.routine.weekly).flat().map((b) => b.habitId).filter(Boolean)
  );
  const unallocatedHabits = getAllAllocatableHabits(org).filter((h) => !allocatedIds.has(h.id));
  if (unallocatedHabits.length) {
    const habBox = document.createElement('div');
    habBox.className = 'routine-habits-bar';
    const lbl = document.createElement('span');
    lbl.className = 'sub';
    lbl.textContent = 'Alocar hábito na rotina:';
    habBox.appendChild(lbl);
    unallocatedHabits.forEach((hb) => {
      const chip = document.createElement('button');
      chip.className = 'routine-hab-chip ico-text';
      chip.append(icoEl('plus', 11), icoEl(hb.icon, 12), document.createTextNode(hb.label));
      chip.onclick = () => openRoutineBlockModal(org, routineSelectedDay, null, '08:00', hb, saveOrg);
      habBox.appendChild(chip);
    });
    container.appendChild(habBox);
  }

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
  for (let d = 0; d < 7; d++) {
    expandWeeklyBlocksForDay(org.routine.weekly, d).forEach((b) => {
      minHour = Math.min(minHour, Math.floor(b._renderStartMin / 60));
      maxHour = Math.max(maxHour, Math.ceil(b._renderEndMin / 60));
    });
  }
  minHour = Math.max(0, minHour);
  maxHour = Math.min(24, maxHour);

  const isDesktop = window.matchMedia('(min-width: 740px)').matches;
  const colsToShow = (isDesktop || routineMobileWeek) ? [0, 1, 2, 3, 4, 5, 6] : [routineSelectedDay];
  const { bands, totalHeight, expandedByDay } = buildCompressedBands(org.routine.weekly, colsToShow, minHour, maxHour);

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

  bands.forEach((b) => {
    const mark = document.createElement('div');
    mark.className = 'time-mark' + (b.compressed ? ' compressed' : '');
    mark.style.top = `${b.topY}px`;
    const endTxt = b.endMin === 1440 ? '00:00' : minToTime(b.endMin);
    mark.textContent = b.compressed
      ? `${minToTime(b.startMin)}–${endTxt}`
      : minToTime(b.startMin);
    thBody.appendChild(mark);
  });
  timeCol.appendChild(thBody);
  grid.appendChild(timeCol);

  colsToShow.forEach((dIdx) => {
    const col = document.createElement('div');
    col.className = 'routine-col';
    const head = document.createElement('button');
    head.className = 'routine-col-head' + (dIdx === new Date().getDay() ? ' today' : '');
    head.textContent = WEEKDAYS_SHORT[dIdx];
    head.onclick = () => { routineSelectedDay = dIdx; openRoutineBlockModal(org, dIdx, null, '08:00', null, saveOrg); };

    const body = document.createElement('div');
    body.className = 'routine-col-body';
    body.style.height = `${totalHeight}px`;

    bands.forEach((band) => {
      const line = document.createElement('div');
      line.className = 'hour-slot' + (band.compressed ? ' compressed' : '');
      line.style.top = `${band.topY}px`;
      line.style.height = `${band.pxHeight}px`;
      line.onclick = () => openRoutineBlockModal(org, dIdx, null, minToTime(band.startMin), null, saveOrg);
      body.appendChild(line);
    });

    const blocks = expandedByDay.get(dIdx) || [];
    blocks.forEach((b) => {
      const sMin = b._renderStartMin;
      const eMin = b._renderEndMin;
      const topPx = mapMinToY(sMin, bands);
      const botPx = mapMinToY(eMin, bands);
      const hPx = Math.max(24, botPx - topPx);
      const isCompact = hPx < 42 || (eMin - sMin) <= 40;
      const habIcon = b.habitId === '__biblia__' ? 'book-open' : b.habitId === '__livros__' ? 'books' : b.habitId ? 'target' : '';
      const timeLabel = b._overnightPart === 'start'
        ? `${b.start}–00:00 →`
        : b._overnightPart === 'end'
          ? `↳ 00:00–${b.end}`
          : `${b.start}–${b.end}`;

      const el = document.createElement('button');
      el.className = 'r-block' + (isCompact ? ' compact' : '');
      el.style.top = `${topPx}px`;
      el.style.height = `${hPx}px`;
      el.style.background = (b.color || '#8a5a3f') + '26';
      el.style.borderLeft = `3px solid ${b.color || '#8a5a3f'}`;
      if (b._overnightPart === 'end') {
        el.style.borderTop = `1px dashed ${(b.color || '#8a5a3f')}99`;
      } else if (b._overnightPart === 'start') {
        el.style.borderBottom = `1px dashed ${(b.color || '#8a5a3f')}99`;
      }

      if (isCompact) {
        el.textContent = `${timeLabel} · ${b.title}`;
      } else {
        const t1 = document.createElement('div');
        t1.className = 'r-block-title' + (habIcon ? ' ico-text' : '');
        if (habIcon) t1.appendChild(icoEl(habIcon, 11));
        t1.appendChild(document.createTextNode(b.title));
        const t2 = document.createElement('div');
        t2.className = 'r-block-time';
        t2.textContent = b._overnightPart === 'start' ? `${b.start}–00:00 (até ${b.end})` : timeLabel;
        el.append(t1, t2);
      }

      el.onclick = (e) => {
        e.stopPropagation();
        openRoutineBlockModal(org, b._sourceDayIdx, b._sourceBlock, null, null, saveOrg);
      };
      body.appendChild(el);
    });

    col.append(head, body);
    grid.appendChild(col);
  });

  scroller.appendChild(grid);
  container.appendChild(scroller);
}
