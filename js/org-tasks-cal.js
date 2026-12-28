import {
  uid, todayIso, addDaysIso, isoToWeekday, formatIsoBr, nowHHMM,
  timeToMin, minToTime, LIST_COLORS, MONTH_NAMES, WEEKDAYS_SHORT, WEEKDAYS_FULL,
  nextRepeatIso, getBibleInfoForDate, toggleBibleDayInData,
  getDayRoutineBlocks, getExpandedDayRoutineBlocks
} from './org-data.js';
import { ico, icoEl } from './icons.js';
import { normalizeLivrosData } from './livros.js';
import { getEvolucaoStatusForDate, setWeightForDate } from './evolucao.js';
import { normalizeFaculdadeData, buildTodayStudyQueue, getExamStudiedMinutes } from './faculdade.js';

let modalOpen = false;
let taskView = 'hoje';
let taskGroup = 'date';
let calCursor = (() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })();
let calSelectedIso = todayIso();
let calHiddenLists = new Set();
let calSplit = false;
let editTodayRoutine = false;

export function isTasksModalOpen() {
  return modalOpen || editTodayRoutine;
}

function getList(org, listId) {
  return org.lists.find((l) => l.id === listId) || org.lists[0];
}

function priorityColor(p) {
  if (p === 3) return '#d94b3d';
  if (p === 2) return '#d99a26';
  if (p === 1) return '#3b7dd8';
  return 'transparent';
}

function daysBetween(isoA, isoB) {
  const [ay, am, ad] = isoA.split('-').map(Number);
  const [by, bm, bd] = isoB.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

function inlineWithIcon(iconName, text, size = 14) {
  const sp = document.createElement('span');
  sp.className = 'ico-text';
  sp.append(icoEl(iconName, size), document.createTextNode(text));
  return sp;
}

function completeTaskObj(org, task, completedOnIso) {
  if (task.repeat && task.repeat !== 'none') {
    const base = completedOnIso || task.dueDate || todayIso();
    task.dueDate = nextRepeatIso(base, task.repeat);
    task.subtasks = (task.subtasks || []).map((s) => ({ ...s, done: false }));
    task.done = false;
    return `Próxima em ${formatIsoBr(task.dueDate)}`;
  }
  task.done = true;
  task.doneAt = completedOnIso || todayIso();
  return null;
}

function openTaskModal(org, opts, onSave) {
  modalOpen = true;
  const isNew = !opts.task;
  const t = opts.task ? JSON.parse(JSON.stringify(opts.task)) : {
    id: uid('t'),
    title: '',
    listId: opts.listId || 'inbox',
    dueDate: opts.dueDate !== undefined ? opts.dueDate : '',
    dueTime: '',
    priority: 0,
    repeat: 'none',
    subtasks: [],
    done: false,
    origin: 'manual',
    subjectId: ''
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';

  const close = () => { modalOpen = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const titleHead = document.createElement('h2');
  titleHead.textContent = isNew ? 'Nova Tarefa' : 'Editar Tarefa';

  const inTitle = document.createElement('input');
  inTitle.className = 'inp';
  inTitle.placeholder = 'O que precisa ser feito?';
  inTitle.value = t.title;

  const row1 = document.createElement('div');
  row1.className = 'edit-row';

  const selList = document.createElement('select');
  selList.className = 'inp';
  org.lists.forEach((l) => {
    const o = document.createElement('option');
    o.value = l.id; o.textContent = l.name;
    if (l.id === t.listId) o.selected = true;
    selList.appendChild(o);
  });

  const selPrio = document.createElement('select');
  selPrio.className = 'inp';
  [[0, 'Prioridade: Nenhuma'], [1, 'Prioridade: Baixa'], [2, 'Prioridade: Média'], [3, 'Prioridade: Alta']].forEach(([v, lbl]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = lbl;
    if (Number(t.priority) === v) o.selected = true;
    selPrio.appendChild(o);
  });
  row1.append(selList, selPrio);

  const row2 = document.createElement('div');
  row2.className = 'edit-row';
  const inDate = document.createElement('input');
  inDate.type = 'date'; inDate.className = 'inp'; inDate.value = t.dueDate || '';
  const inTime = document.createElement('input');
  inTime.type = 'time'; inTime.className = 'inp'; inTime.value = t.dueTime || '';
  row2.append(inDate, inTime);

  const quickDates = document.createElement('div');
  quickDates.className = 'quick-chips';
  [['Hoje', todayIso()], ['Amanhã', addDaysIso(todayIso(), 1)], ['Sem data', '']].forEach(([lbl, val]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn mini'; b.textContent = lbl;
    b.onclick = () => { inDate.value = val; };
    quickDates.appendChild(b);
  });

  const selRep = document.createElement('select');
  selRep.className = 'inp';
  [
    ['none', 'Repetição: Não repetir'],
    ['daily', 'Todo dia'],
    ['weekdays', 'Segunda a Sexta'],
    ['weekly', 'Toda semana'],
    ['monthly', 'Todo mês']
  ].forEach(([v, lbl]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = lbl;
    if ((t.repeat || 'none') === v) o.selected = true;
    selRep.appendChild(o);
  });

  const subWrap = document.createElement('div');
  subWrap.className = 'subtask-editor';
  const subTitle = document.createElement('div');
  subTitle.className = 'sub';
  subTitle.textContent = 'Subtarefas (passos menores):';
  const subList = document.createElement('div');
  subList.className = 'subtask-list';

  const renderSubs = () => {
    subList.innerHTML = '';
    (t.subtasks || []).forEach((s, idx) => {
      const r = document.createElement('div');
      r.className = 'subtask-row';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!s.done;
      cb.onchange = () => { s.done = cb.checked; };
      const inp = document.createElement('input');
      inp.className = 'inp'; inp.value = s.title;
      inp.onchange = () => { s.title = inp.value; };
      const del = document.createElement('button');
      del.type = 'button'; del.className = 'btn mini danger';
      del.innerHTML = ico('x', 13);
      del.onclick = () => { t.subtasks.splice(idx, 1); renderSubs(); };
      r.append(cb, inp, del);
      subList.appendChild(r);
    });
  };
  renderSubs();

  const addSubRow = document.createElement('div');
  addSubRow.className = 'subtask-add';
  const inSub = document.createElement('input');
  inSub.className = 'inp'; inSub.placeholder = 'Adicionar passo...';
  const addSubBtn = document.createElement('button');
  addSubBtn.type = 'button'; addSubBtn.className = 'btn';
  addSubBtn.innerHTML = ico('plus', 15);
  const pushSub = () => {
    const v = inSub.value.trim();
    if (!v) return;
    t.subtasks.push({ id: uid('s'), title: v, done: false });
    inSub.value = '';
    renderSubs();
  };
  addSubBtn.onclick = pushSub;
  inSub.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); pushSub(); } };
  addSubRow.append(inSub, addSubBtn);
  subWrap.append(subTitle, subList, addSubRow);

  const foot = document.createElement('div');
  foot.className = 'modal-foot';

  if (!isNew) {
    const delBtn = document.createElement('button');
    delBtn.type = 'button'; delBtn.className = 'btn danger'; delBtn.textContent = 'Excluir';
    delBtn.onclick = () => {
      org.tasks = org.tasks.filter((x) => x.id !== t.id);
      close(); onSave();
    };
    foot.appendChild(delBtn);
  }

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button'; cancelBtn.className = 'btn'; cancelBtn.textContent = 'Cancelar';
  cancelBtn.onclick = close;

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button'; saveBtn.className = 'btn primary'; saveBtn.textContent = 'Salvar';
  saveBtn.onclick = () => {
    const title = inTitle.value.trim();
    if (!title) { inTitle.focus(); return; }
    t.title = title;
    t.listId = selList.value;
    t.priority = Number(selPrio.value);
    t.dueDate = inDate.value;
    t.dueTime = inTime.value;
    t.repeat = selRep.value;

    if (isNew) org.tasks.unshift(t);
    else {
      const idx = org.tasks.findIndex((x) => x.id === t.id);
      if (idx >= 0) org.tasks[idx] = t;
    }
    close(); onSave();
  };

  foot.append(cancelBtn, saveBtn);
  box.append(titleHead, inTitle, row1, row2, quickDates, selRep, subWrap, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inTitle.focus();
}

function openSlotPicker(org, task, iso, onSave) {
  modalOpen = true;
  const blocks = getExpandedDayRoutineBlocks(org, iso);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { modalOpen = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = `Encaixar "${task.title}"`;
  const sub = document.createElement('p');
  sub.className = 'sub';
  sub.textContent = 'Escolha o bloco da sua rotina de hoje:';
  box.append(h, sub);

  if (!blocks.length) {
    const p = document.createElement('p');
    p.className = 'sub';
    p.style.margin = '12px 0';
    p.textContent = 'Você ainda não cadastrou blocos na rotina para este dia da semana. Vá na aba Rotina para montar.';
    box.appendChild(p);
  } else {
    const list = document.createElement('div');
    list.className = 'slot-pick-list';
    blocks.forEach((b) => {
      const btn = document.createElement('button');
      btn.className = 'slot-pick-btn';
      const tm = document.createElement('span');
      tm.className = 'slot-tm';
      tm.textContent = b._overnightPart === 'end'
        ? `↳ 00:00–${b.end}`
        : b._overnightPart === 'start'
          ? `${b.start}–00:00 →`
          : `${b.start}–${b.end}`;
      const nm = document.createElement('span');
      nm.textContent = b.title + (b.kind === 'focus' ? ' (Foco)' : '');
      btn.append(tm, nm);
      btn.onclick = () => {
        if (!org.routine.slots[iso]) org.routine.slots[iso] = {};
        Object.keys(org.routine.slots[iso]).forEach((bid) => {
          org.routine.slots[iso][bid] = org.routine.slots[iso][bid].filter((id) => id !== task.id);
        });
        const key = b._slotKey || b.id;
        if (!org.routine.slots[iso][key]) org.routine.slots[iso][key] = [];
        org.routine.slots[iso][key].push(task.id);
        close(); onSave();
      };
      list.appendChild(btn);
    });
    box.appendChild(list);
  }

  const cancel = document.createElement('button');
  cancel.className = 'btn full';
  cancel.textContent = 'Fechar';
  cancel.onclick = close;
  box.appendChild(cancel);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

function makeTaskRow(org, task, opts, ctx) {
  const { onSave, onStartPomodoro, showSlotBtn, slotBlockId, iso } = opts;
  const list = getList(org, task.listId);
  const row = document.createElement('div');
  row.className = 'task-row' + (task.done ? ' done' : '');
  if (task.priority > 0) row.style.borderLeft = `4px solid ${priorityColor(task.priority)}`;

  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = !!task.done;
  cb.onchange = () => {
    if (cb.checked) {
      const msg = completeTaskObj(org, task, todayIso());
      if (msg && ctx?.toast) ctx.toast(msg);
    } else {
      task.done = false;
      task.doneAt = null;
    }
    if (task.examId && ctx?.syncTaskCompletionToExam) ctx.syncTaskCompletionToExam(task);
    onSave();
  };

  const body = document.createElement('div');
  body.className = 'task-body';
  body.onclick = () => openTaskModal(org, { task }, onSave);

  const titleEl = document.createElement('div');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title;

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const pill = document.createElement('span');
  pill.className = 'list-pill';
  pill.style.background = list.color + '28';
  pill.style.color = '#ede6d8';
  pill.textContent = list.name;
  meta.appendChild(pill);

  if (task.dueDate) {
    const dtSpan = document.createElement('span');
    dtSpan.className = task.dueDate < todayIso() && !task.done ? 'overdue-txt' : '';
    dtSpan.textContent = formatIsoBr(task.dueDate) + (task.dueTime ? ` ${task.dueTime}` : '');
    meta.appendChild(dtSpan);
  } else if (task.dueTime) {
    const tmSpan = document.createElement('span');
    tmSpan.textContent = task.dueTime;
    meta.appendChild(tmSpan);
  }
  if (task.repeat && task.repeat !== 'none') {
    meta.appendChild(icoEl('repeat', 12));
  }
  if (task.subtasks?.length) {
    const doneS = task.subtasks.filter((s) => s.done).length;
    meta.appendChild(inlineWithIcon('check-square', `${doneS}/${task.subtasks.length}`, 12));
  }

  body.append(titleEl, meta);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  if (showSlotBtn && !task.done) {
    const slotBtn = document.createElement('button');
    slotBtn.className = 'btn mini';
    slotBtn.title = 'Encaixar na rotina de hoje';
    slotBtn.innerHTML = ico('pin', 13);
    slotBtn.onclick = () => openSlotPicker(org, task, iso || todayIso(), onSave);
    actions.appendChild(slotBtn);
  }

  if (slotBlockId) {
    const unslotBtn = document.createElement('button');
    unslotBtn.className = 'btn mini';
    unslotBtn.title = 'Tirar do horário';
    unslotBtn.innerHTML = ico('x', 12);
    unslotBtn.onclick = () => {
      const arr = org.routine.slots?.[iso]?.[slotBlockId] || [];
      org.routine.slots[iso][slotBlockId] = arr.filter((id) => id !== task.id);
      onSave();
    };
    actions.appendChild(unslotBtn);
  }

  if (!task.done && onStartPomodoro) {
    const pBtn = document.createElement('button');
    pBtn.className = 'btn mini';
    pBtn.title = 'Iniciar Pomodoro nesta tarefa';
    pBtn.innerHTML = ico('play', 11);
    pBtn.onclick = () => onStartPomodoro(task);
    actions.appendChild(pBtn);
  }

  row.append(cb, body, actions);
  return row;
}

function makeRail() {
  const rail = document.createElement('div');
  rail.className = 'tl-rail';
  rail.innerHTML = '<span class="tl-dot"></span><span class="tl-line"></span>';
  return rail;
}

export function renderHoje(container, ctx) {
  const { org, biblia, livros, evolucao, faculdade, saveOrg, saveBiblia, saveEvo, openEvoTab, startPomodoro, startStudyBlock, toast } = ctx;
  const today = todayIso();
  const yesterday = addDaysIso(today, -1);
  const yWd = isoToWeekday(yesterday);
  const tWd = isoToWeekday(today);
  const nowTime = nowHHMM();
  const nowMin = timeToMin(nowTime);

  const livrosData = normalizeLivrosData(livros);
  const readingBooks = livrosData.books.filter((b) => b.status === 'reading');
  const evoToday = getEvolucaoStatusForDate(evolucao, today);
  const evoYesterday = getEvolucaoStatusForDate(evolucao, yesterday);
  const fac = normalizeFaculdadeData(faculdade);

  container.innerHTML = '';

  const ownBlocks = getDayRoutineBlocks(org, today);
  const blocks = getExpandedDayRoutineBlocks(org, today);
  const todayTasks = org.tasks.filter((t) => t.dueDate === today);
  const todayHabits = org.habits.good.filter((h) => {
    const days = Array.isArray(h.days) && h.days.length ? h.days : [0,1,2,3,4,5,6];
    return days.includes(tWd);
  });
  const bibleToday = getBibleInfoForDate(biblia, today);
  const showBookToday = readingBooks.length > 0 || org.bookConfig.logs?.[today] === true;

  let totalDayItems = todayTasks.length + todayHabits.length + 1;
  let doneDayItems =
    todayTasks.filter((t) => t.done).length +
    todayHabits.filter((h) => !!h.logs?.[today]).length +
    (evoToday.todayWeight ? 1 : 0);

  if (bibleToday) {
    totalDayItems++;
    if (bibleToday.done) doneDayItems++;
  }
  if (showBookToday) {
    totalDayItems++;
    if (org.bookConfig.logs?.[today] === true) doneDayItems++;
  }

  const pctDay = totalDayItems > 0 ? Math.round((doneDayItems / totalDayItems) * 100) : 0;
  const nowBlock = blocks.find((b) => nowMin >= b._renderStartMin && nowMin < b._renderEndMin);
  const nextBlock = !nowBlock ? blocks.find((b) => b._renderStartMin > nowMin) : null;

  const summaryCard = document.createElement('section');
  summaryCard.className = 'hoje-summary-card';

  const sumLeft = document.createElement('div');
  sumLeft.className = 'hoje-sum-left';

  const sumDate = document.createElement('div');
  sumDate.className = 'hoje-sum-date';
  sumDate.textContent = `${WEEKDAYS_FULL[tWd]}, ${formatIsoBr(today)}`;

  const sumTitle = document.createElement('div');
  sumTitle.className = 'hoje-sum-title';
  if (nowBlock) sumTitle.textContent = `Agora: ${nowBlock.title}`;
  else if (nextBlock) sumTitle.textContent = `Próximo: ${nextBlock.title}`;
  else sumTitle.textContent = 'Seu dia';

  const sumSub = document.createElement('div');
  sumSub.className = 'hoje-sum-sub';
  sumSub.textContent = totalDayItems > 0 && doneDayItems === totalDayItems
    ? 'Tudo concluído hoje'
    : `${doneDayItems} de ${totalDayItems} concluídos`;

  sumLeft.append(sumDate, sumTitle, sumSub);

  const r = 26;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pctDay / 100) * circ;
  const ringWrap = document.createElement('div');
  ringWrap.className = 'hoje-ring-wrap';
  ringWrap.innerHTML = `
    <svg class="hoje-ring-svg" viewBox="0 0 68 68" aria-hidden="true">
      <circle class="hoje-ring-bg" cx="34" cy="34" r="${r}"></circle>
      <circle class="hoje-ring-fg${pctDay === 100 ? ' all-done' : ''}" cx="34" cy="34" r="${r}"
        stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
    </svg>
    <span class="hoje-ring-pct">${pctDay}%</span>
  `;

  summaryCard.append(sumLeft, ringWrap);
  container.appendChild(summaryCard);

  // Pendências de ontem / atrasadas
  const overdueTasks = org.tasks.filter((t) => !t.done && t.dueDate && t.dueDate < today);
  const yGoodHabits = org.habits.good.filter((h) => {
    if (h.createdAt && h.createdAt > yesterday) return false;
    const days = Array.isArray(h.days) && h.days.length ? h.days : [0,1,2,3,4,5,6];
    if (!days.includes(yWd)) return false;
    return h.logs?.[yesterday] === undefined;
  });
  const yBible = getBibleInfoForDate(biblia, yesterday);
  const showYBible = yBible && !yBible.done && org.bibleConfig.logs?.[yesterday] === undefined && !org.bibleConfig.dismissedYesterday?.[yesterday];

  const showYBook = readingBooks.length > 0 &&
    (org.bookConfig.startedAt || today) <= yesterday &&
    org.bookConfig.logs?.[yesterday] === undefined &&
    !org.bookConfig.dismissedYesterday?.[yesterday];

  const showYPhoto = evoYesterday.isPhotoDay &&
    !evoYesterday.hasPhotoOnDate &&
    (org.evoConfig.startedAt || today) <= yesterday &&
    !org.evoConfig.photoDismissed?.[yesterday];

  const yBadHabits = org.habits.bad.filter((bh) => {
    const startDate = (bh.createdAt || bh.lastRelapseAt || today).slice(0, 10);
    return startDate <= yesterday && !bh.checkinLogs?.[yesterday];
  });

  if (overdueTasks.length || yGoodHabits.length || showYBible || showYBook || showYPhoto || yBadHabits.length) {
    const box = document.createElement('section');
    box.className = 'checkin-box';

    const head = document.createElement('div');
    head.className = 'checkin-head';
    const hTitle = document.createElement('strong');
    hTitle.textContent = 'Pendências de ontem / atrasadas';
    head.appendChild(hTitle);

    if (overdueTasks.length > 1) {
      const mvAll = document.createElement('button');
      mvAll.className = 'btn mini';
      mvAll.textContent = 'Mover tarefas para hoje';
      mvAll.onclick = () => {
        overdueTasks.forEach((t) => { t.dueDate = today; });
        saveOrg();
      };
      head.appendChild(mvAll);
    }
    box.appendChild(head);

    overdueTasks.forEach((t) => {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const lbl = inlineWithIcon('alert', `${t.title} (${formatIsoBr(t.dueDate)})`, 14);
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      const bDone = document.createElement('button');
      bDone.className = 'btn mini'; bDone.innerHTML = `${ico('check', 12)} Fiz`;
      bDone.onclick = () => {
        const msg = completeTaskObj(org, t, yesterday);
        if (msg) toast(msg);
        if (t.examId && ctx?.syncTaskCompletionToExam) ctx.syncTaskCompletionToExam(t);
        saveOrg();
      };
      const bMove = document.createElement('button');
      bMove.className = 'btn mini primary'; bMove.innerHTML = `${ico('arrow-right', 12)} Hoje`;
      bMove.onclick = () => { t.dueDate = today; saveOrg(); };
      btns.append(bDone, bMove);
      rRow.append(lbl, btns);
      box.appendChild(rRow);
    });

    if (showYBible) {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const lbl = inlineWithIcon('book-open', `Bíblia de ontem (${yBible.desc}) — leu?`, 14);
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      const bY = document.createElement('button');
      bY.className = 'btn mini primary'; bY.innerHTML = `${ico('check', 12)} Sim`;
      bY.onclick = () => {
        org.bibleConfig.logs = org.bibleConfig.logs || {};
        org.bibleConfig.logs[yesterday] = true;
        saveBiblia(toggleBibleDayInData(biblia, yBible.planId, yBible.d, true));
        saveOrg();
      };
      const bN = document.createElement('button');
      bN.className = 'btn mini'; bN.innerHTML = `${ico('x', 12)} Não`;
      bN.onclick = () => { org.bibleConfig.dismissedYesterday[yesterday] = true; saveOrg(); };
      btns.append(bY, bN);
      rRow.append(lbl, btns);
      box.appendChild(rRow);
    }

    if (showYBook) {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const lbl = inlineWithIcon('books', 'Leitura de livros ontem — leu?', 14);
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      const bY = document.createElement('button');
      bY.className = 'btn mini primary'; bY.innerHTML = `${ico('check', 12)} Sim`;
      bY.onclick = () => { org.bookConfig.logs[yesterday] = true; saveOrg(); };
      const bN = document.createElement('button');
      bN.className = 'btn mini'; bN.innerHTML = `${ico('x', 12)} Não`;
      bN.onclick = () => { org.bookConfig.dismissedYesterday[yesterday] = true; saveOrg(); };
      btns.append(bY, bN);
      rRow.append(lbl, btns);
      box.appendChild(rRow);
    }

    if (showYPhoto) {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const lbl = inlineWithIcon('camera', 'Ontem era dia da foto semanal — esqueceu?', 14);
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      const bGo = document.createElement('button');
      bGo.className = 'btn mini primary'; bGo.textContent = 'Tirar agora';
      bGo.onclick = () => { if (openEvoTab) openEvoTab('photos'); };
      const bSk = document.createElement('button');
      bSk.className = 'btn mini'; bSk.textContent = 'Pular';
      bSk.onclick = () => { org.evoConfig.photoDismissed[yesterday] = true; saveOrg(); };
      btns.append(bGo, bSk);
      rRow.append(lbl, btns);
      box.appendChild(rRow);
    }

    yGoodHabits.forEach((h) => {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const lbl = inlineWithIcon('target', `"${h.title}" ontem — fez?`, 14);
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      const bY = document.createElement('button');
      bY.className = 'btn mini primary'; bY.innerHTML = `${ico('check', 12)} Sim`;
      bY.onclick = () => { if (!h.logs) h.logs = {}; h.logs[yesterday] = true; saveOrg(); };
      const bN = document.createElement('button');
      bN.className = 'btn mini'; bN.innerHTML = `${ico('x', 12)} Não`;
      bN.onclick = () => { if (!h.logs) h.logs = {}; h.logs[yesterday] = false; saveOrg(); };
      btns.append(bY, bN);
      rRow.append(lbl, btns);
      box.appendChild(rRow);
    });

    yBadHabits.forEach((bh) => {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const lbl = inlineWithIcon('shield', `Ontem: manteve longe de "${bh.title}"?`, 14);
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      const bY = document.createElement('button');
      bY.className = 'btn mini primary'; bY.innerHTML = `${ico('check', 12)} Sim`;
      bY.onclick = () => { if (!bh.checkinLogs) bh.checkinLogs = {}; bh.checkinLogs[yesterday] = true; saveOrg(); };
      const bN = document.createElement('button');
      bN.className = 'btn mini danger'; bN.textContent = 'Recaída';
      bN.onclick = () => {
        if (!bh.checkinLogs) bh.checkinLogs = {};
        bh.checkinLogs[yesterday] = true;
        const dtStr = `${yesterday}T22:00`;
        const prevMs = Date.parse(dtStr) - Date.parse(bh.lastRelapseAt || dtStr);
        if (prevMs > (bh.bestStreakMs || 0)) bh.bestStreakMs = prevMs;
        bh.lastRelapseAt = dtStr;
        bh.history = bh.history || [];
        bh.history.unshift({ at: dtStr, note: 'Check-in de ontem' });
        saveOrg();
      };
      btns.append(bY, bN);
      rRow.append(lbl, btns);
      box.appendChild(rRow);
    });

    container.appendChild(box);
  }

  const slottedIds = new Set();
  const todaySlots = org.routine.slots?.[today] || {};
  blocks.forEach((b) => {
    const key = b._slotKey || b.id;
    (todaySlots[key] || []).forEach((tid) => slottedIds.add(tid));
  });

  const allocatedHabitIds = new Set(
    blocks.filter((b) => b._overnightPart !== 'end').map((b) => b.habitId).filter(Boolean)
  );

  const timedTasks = todayTasks.filter((t) => t.dueTime && !slottedIds.has(t.id));
  const unslottedTasks = todayTasks.filter((t) => !t.dueTime && !slottedIds.has(t.id));

  const biblePeriod = org.bibleConfig.period || 'noite';
  const bookPeriod = org.bookConfig.period || 'noite';
  const weightPeriod = org.evoConfig.weightPeriod || 'manha';

  const getPeriodOfMin = (m) => {
    if (m < 300) return 'madrugada';
    if (m < 720) return 'manha';
    if (m < 1080) return 'tarde';
    return 'noite';
  };

  const getBlockHabitState = (habitId) => {
    if (!habitId) return null;
    if (habitId === '__biblia__') {
      return {
        done: !!bibleToday?.done,
        sub: bibleToday ? `${bibleToday.desc} (Dia ${bibleToday.d})` : 'Leitura bíblica',
        toggle: (checked) => {
          org.bibleConfig.logs = org.bibleConfig.logs || {};
          if (checked) org.bibleConfig.logs[today] = true;
          else delete org.bibleConfig.logs[today];
          if (bibleToday) saveBiblia(toggleBibleDayInData(biblia, bibleToday.planId, bibleToday.d, checked));
          saveOrg();
        }
      };
    }
    if (habitId === '__livros__') {
      return {
        done: !!org.bookConfig.logs?.[today],
        sub: readingBooks.length ? readingBooks.map((b) => b.title).join(' · ') : 'Leitura de livros',
        toggle: (checked) => {
          org.bookConfig.logs = org.bookConfig.logs || {};
          if (checked) org.bookConfig.logs[today] = true;
          else delete org.bookConfig.logs[today];
          saveOrg();
        }
      };
    }
    const h = org.habits.good.find((x) => x.id === habitId);
    if (!h) return null;
    return {
      done: !!h.logs?.[today],
      sub: '',
      toggle: (checked) => {
        if (!h.logs) h.logs = {};
        if (checked) h.logs[today] = true;
        else delete h.logs[today];
        saveOrg();
      }
    };
  };

  const renderHabitPill = (h) => {
    const done = !!h.logs?.[today];
    const lbl = document.createElement('label');
    lbl.className = 'habit-pill' + (done ? ' done' : '');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = done;
    cb.onchange = () => {
      if (!h.logs) h.logs = {};
      if (cb.checked) h.logs[today] = true;
      else delete h.logs[today];
      saveOrg();
    };
    const txt = document.createElement('span');
    txt.textContent = (h.time ? `${h.time} · ` : '') + h.title;
    lbl.append(cb, txt);
    return lbl;
  };

  const renderWeightCard = () => {
    const row = document.createElement('div');
    row.className = 'bible-today-card' + (evoToday.todayWeight ? ' done' : '');
    const icon = icoEl(evoToday.todayWeight ? 'check-circle' : 'scale', 18, evoToday.todayWeight ? 'ico-done' : 'ico-muted');
    const info = document.createElement('div');
    info.style.flex = '1';

    if (evoToday.todayWeight) {
      info.innerHTML = `<div class="task-title">Peso hoje: ${evoToday.todayWeight} kg</div><div class="sub">Registrado na Evolução</div>`;
      const edB = document.createElement('button');
      edB.className = 'btn mini'; edB.textContent = 'Alterar';
      edB.onclick = () => {
        const v = prompt('Novo peso de hoje (kg):', evoToday.todayWeight);
        if (!v) return;
        saveEvo(setWeightForDate(evolucao, today, v));
      };
      row.append(icon, info, edB);
    } else {
      const t1 = document.createElement('div');
      t1.className = 'task-title';
      t1.textContent = 'Pesagem matinal';
      const wForm = document.createElement('div');
      wForm.style.cssText = 'display:flex; gap:6px; margin-top:4px; align-items:center;';
      const inp = document.createElement('input');
      inp.type = 'number'; inp.step = '0.1'; inp.className = 'inp';
      inp.style.width = '95px'; inp.placeholder = 'kg';
      const btn = document.createElement('button');
      btn.className = 'btn mini primary'; btn.textContent = 'Salvar';
      btn.onclick = () => {
        if (!inp.value) return;
        saveEvo(setWeightForDate(evolucao, today, inp.value));
      };
      wForm.append(inp, btn);
      info.append(t1, wForm);
      row.append(icon, info);
    }
    return row;
  };

  const renderBibleItem = () => {
    if (!bibleToday) return null;
    const row = document.createElement('div');
    row.className = 'bible-today-card' + (bibleToday.done ? ' done' : '');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = bibleToday.done;
    cb.onchange = () => {
      org.bibleConfig.logs = org.bibleConfig.logs || {};
      if (cb.checked) org.bibleConfig.logs[today] = true;
      else delete org.bibleConfig.logs[today];
      saveBiblia(toggleBibleDayInData(biblia, bibleToday.planId, bibleToday.d, cb.checked));
      saveOrg();
    };

    const info = document.createElement('div');
    info.style.flex = '1';
    const t1 = document.createElement('div');
    t1.className = 'task-title ico-text';
    t1.append(icoEl('book-open', 14), document.createTextNode(`Bíblia: ${bibleToday.desc}`));
    const t2 = document.createElement('div');
    t2.className = 'sub';
    t2.textContent = `${bibleToday.planTitle.split('—')[0].trim()} · Dia ${bibleToday.d}` + (org.bibleConfig.time ? ` · ${org.bibleConfig.time}` : '');
    info.append(t1, t2);

    const selP = document.createElement('select');
    selP.className = 'mini-sel';
    [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite'], ['qualquer', 'Solto']].forEach(([v, l]) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = l;
      if (biblePeriod === v) o.selected = true;
      selP.appendChild(o);
    });
    selP.onchange = () => { org.bibleConfig.period = selP.value; saveOrg(); };

    row.append(cb, info, selP);
    return row;
  };

  const renderBookItem = () => {
    if (!showBookToday) return null;
    const done = !!org.bookConfig.logs?.[today];
    const row = document.createElement('div');
    row.className = 'bible-today-card' + (done ? ' done' : '');
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = done;
    cb.onchange = () => {
      org.bookConfig.logs = org.bookConfig.logs || {};
      if (cb.checked) org.bookConfig.logs[today] = true;
      else delete org.bookConfig.logs[today];
      saveOrg();
    };

    const info = document.createElement('div');
    info.style.flex = '1';
    const t1 = document.createElement('div');
    t1.className = 'task-title ico-text';
    t1.append(icoEl('books', 14), document.createTextNode('Leitura de Livros'));
    const t2 = document.createElement('div');
    t2.className = 'sub';
    t2.textContent = readingBooks.length ? readingBooks.map((b) => b.title).join(' · ') : 'Leitura registrada hoje';
    info.append(t1, t2);

    const selP = document.createElement('select');
    selP.className = 'mini-sel';
    [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite'], ['qualquer', 'Solto']].forEach(([v, l]) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = l;
      if (bookPeriod === v) o.selected = true;
      selP.appendChild(o);
    });
    selP.onchange = () => { org.bookConfig.period = selP.value; saveOrg(); };

    row.append(cb, info, selP);
    return row;
  };

  const hojeGrid = document.createElement('div');
  hojeGrid.className = 'hoje-grid';

  const colMain = document.createElement('div');
  colMain.className = 'hoje-col-main';

  const colSide = document.createElement('div');
  colSide.className = 'hoje-col-side';

  const timelineSec = document.createElement('section');
  timelineSec.className = 'hoje-section';

  const tlHead = document.createElement('div');
  tlHead.className = 'sec-head';
  const tlTitle = document.createElement('div');
  tlTitle.className = 'sec-title';
  tlTitle.textContent = 'Linha do dia';
  const adjBtn = document.createElement('button');
  adjBtn.className = 'btn mini' + (editTodayRoutine ? ' on' : '');
  adjBtn.innerHTML = editTodayRoutine ? `${ico('check', 12)} Concluir` : `${ico('sliders', 12)} Rotina hoje`;
  adjBtn.onclick = () => { editTodayRoutine = !editTodayRoutine; renderHoje(container, ctx); };
  tlHead.append(tlTitle, adjBtn);
  timelineSec.appendChild(tlHead);

  if (editTodayRoutine) {
    const ed = document.createElement('div');
    ed.className = 'bib-panel';
    const note = document.createElement('div');
    note.className = 'sub';
    note.style.marginBottom = '8px';
    note.textContent = 'Ajustes aqui valem somente para hoje (não alteram o padrão da semana).';
    ed.appendChild(note);

    const ensureOverride = () => {
      if (!Array.isArray(org.routine.overrides[today])) {
        org.routine.overrides[today] = JSON.parse(JSON.stringify(ownBlocks));
      }
      return org.routine.overrides[today];
    };

    const listEl = document.createElement('div');
    listEl.className = 'edit-form';
    ownBlocks.forEach((b, idx) => {
      const rRow = document.createElement('div');
      rRow.className = 'routine-ed-row';
      const tIn = document.createElement('input');
      tIn.className = 'inp'; tIn.value = b.title; tIn.style.flex = '1';
      tIn.onchange = () => { ensureOverride()[idx].title = tIn.value; saveOrg(); };
      const sIn = document.createElement('input');
      sIn.type = 'time'; sIn.className = 'inp'; sIn.value = b.start; sIn.style.width = '98px';
      sIn.onchange = () => { ensureOverride()[idx].start = sIn.value; saveOrg(); };
      const eIn = document.createElement('input');
      eIn.type = 'time'; eIn.className = 'inp'; eIn.value = b.end; eIn.style.width = '98px';
      eIn.onchange = () => { ensureOverride()[idx].end = eIn.value; saveOrg(); };
      const del = document.createElement('button');
      del.className = 'btn mini danger'; del.innerHTML = ico('x', 12);
      del.onclick = () => { ensureOverride().splice(idx, 1); saveOrg(); };
      rRow.append(tIn, sIn, eIn, del);
      listEl.appendChild(rRow);
    });

    const rowTools = document.createElement('div');
    rowTools.style.cssText = 'display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; align-items:center;';
    const addB = document.createElement('button');
    addB.className = 'btn'; addB.innerHTML = `${ico('plus', 13)} Bloco hoje`;
    addB.onclick = () => {
      ensureOverride().push({ id: uid('rb'), title: 'Estudo livre', start: '14:00', end: '16:00', kind: 'focus', color: '#8a5a3f' });
      saveOrg();
    };
    const resetB = document.createElement('button');
    resetB.className = 'btn'; resetB.textContent = 'Restaurar padrão da semana';
    resetB.onclick = () => { delete org.routine.overrides[today]; saveOrg(); };
    rowTools.append(addB, resetB);

    if ((org.routine.dayTemplates || []).length) {
      const selTpl = document.createElement('select');
      selTpl.className = 'inp'; selTpl.style.width = 'auto';
      const o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Aplicar molde só hoje...';
      selTpl.appendChild(o0);
      org.routine.dayTemplates.forEach((tpl) => {
        const o = document.createElement('option'); o.value = tpl.id; o.textContent = tpl.name;
        selTpl.appendChild(o);
      });
      selTpl.onchange = () => {
        const found = org.routine.dayTemplates.find((x) => x.id === selTpl.value);
        if (!found) return;
        org.routine.overrides[today] = found.blocks.map((b) => ({ ...b, id: uid('rb') }));
        saveOrg();
      };
      rowTools.appendChild(selTpl);
    }

    ed.append(listEl, rowTools);
    timelineSec.appendChild(ed);
  }

  const periods = [
    { key: 'madrugada', icon: 'moon-stars', label: 'Madrugada', endMin: 300 },
    { key: 'manha', icon: 'sunrise', label: 'Manhã', endMin: 720 },
    { key: 'tarde', icon: 'sun', label: 'Tarde', endMin: 1080 },
    { key: 'noite', icon: 'moon', label: 'Noite', endMin: 1440 }
  ];

  let anyTimelineContent = false;
  periods.forEach((per) => {
    const pBlocks = blocks.filter((b) => getPeriodOfMin(b._renderStartMin) === per.key);
    const pTimedTasks = timedTasks.filter((t) => getPeriodOfMin(timeToMin(t.dueTime)) === per.key);
    const pHabits = todayHabits.filter((h) => !allocatedHabitIds.has(h.id) && (h.period || 'qualquer') === per.key);
    const hasBible = bibleToday && biblePeriod === per.key && !allocatedHabitIds.has('__biblia__');
    const hasBook = showBookToday && bookPeriod === per.key && !allocatedHabitIds.has('__livros__');
    const hasWeight = weightPeriod === per.key;

    if (!pBlocks.length && !pTimedTasks.length && !pHabits.length && !hasBible && !hasBook && !hasWeight) return;
    anyTimelineContent = true;

    const allDoneInPeriod =
      pHabits.every((h) => !!h.logs?.[today]) &&
      pTimedTasks.every((t) => t.done) &&
      (!hasBible || bibleToday.done) &&
      (!hasBook || !!org.bookConfig.logs?.[today]) &&
      (!hasWeight || !!evoToday.todayWeight) &&
      pBlocks.every((b) => {
        const key = b._slotKey || b.id;
        const tids = todaySlots[key] || [];
        const tasksOk = tids.every((id) => org.tasks.find((t) => t.id === id)?.done);
        const hState = b._overnightPart === 'end' ? null : getBlockHabitState(b.habitId);
        const habOk = !hState || hState.done;
        return tasksOk && habOk;
      });

    const isPastPeriod = nowMin >= per.endMin && allDoneInPeriod;

    const pWrap = document.createElement('div');
    pWrap.className = 'period-group' + (isPastPeriod ? ' past-period' : '');
    const pHead = document.createElement('div');
    pHead.className = 'period-label ico-text';
    pHead.innerHTML = `${ico(per.icon, 14)} ${per.label}`;
    pWrap.appendChild(pHead);

    if (hasWeight) pWrap.appendChild(renderWeightCard());

    if (pHabits.length) {
      const hStrip = document.createElement('div');
      hStrip.className = 'habit-strip';
      pHabits.forEach((h) => hStrip.appendChild(renderHabitPill(h)));
      pWrap.appendChild(hStrip);
    }

    const entries = [
      ...pBlocks.map((b) => ({ type: 'block', startMin: b._renderStartMin, data: b })),
      ...pTimedTasks.map((t) => ({ type: 'task', startMin: timeToMin(t.dueTime), data: t }))
    ].sort((a, b) => a.startMin - b.startMin);

    let lastBlockEndMin = null;
    entries.forEach((entry) => {
      if (entry.type === 'task') {
        const t = entry.data;
        const isTPast = timeToMin(t.dueTime) < nowMin && t.done;
        const rowWrap = document.createElement('div');
        rowWrap.className = 'tl-row' + (isTPast ? ' past' : '') + (t.done ? ' is-done' : '');

        const tmCol = document.createElement('div');
        tmCol.className = 'tl-row-time';
        tmCol.textContent = t.dueTime;

        const wrap = document.createElement('div');
        wrap.className = 'tl-timed-task' + (isTPast ? ' past' : '');
        wrap.appendChild(makeTaskRow(org, t, {
          onSave: saveOrg,
          onStartPomodoro: startPomodoro,
          showSlotBtn: true,
          iso: today
        }, ctx));

        rowWrap.append(tmCol, makeRail(), wrap);
        pWrap.appendChild(rowWrap);
        return;
      }

      const b = entry.data;
      if (lastBlockEndMin !== null) {
        const gap = b._renderStartMin - lastBlockEndMin;
        if (gap >= 30 && b._renderEndMin > nowMin) {
          const freeRow = document.createElement('div');
          freeRow.className = 'tl-row is-free';
          const tmCol = document.createElement('div');
          tmCol.className = 'tl-row-time';
          tmCol.textContent = minToTime(lastBlockEndMin);
          const free = document.createElement('div');
          free.className = 'free-slot';
          free.textContent = `+ Horário livre até ${b._displayStart} (${Math.floor(gap / 60)}h${gap % 60 ? gap % 60 + 'm' : ''})`;
          freeRow.append(tmCol, makeRail(), free);
          pWrap.appendChild(freeRow);
        }
      }
      lastBlockEndMin = Math.max(lastBlockEndMin ?? 0, b._renderEndMin);

      const slotKey = b._slotKey || b.id;
      const slotTaskIds = todaySlots[slotKey] || [];
      const slotTasks = slotTaskIds.map((id) => org.tasks.find((t) => t.id === id)).filter(Boolean);
      const hState = b._overnightPart === 'end' ? null : getBlockHabitState(b.habitId);
      const isNow = nowMin >= b._renderStartMin && nowMin < b._renderEndMin;
      const isPast = b._renderEndMin <= nowMin && slotTasks.every((t) => t.done) && (!hState || hState.done);

      const tlRow = document.createElement('div');
      tlRow.className = 'tl-row'
        + (isNow ? ' is-now' : '')
        + (isPast ? ' past' : '')
        + (hState?.done ? ' is-done' : '');

      const tmCol = document.createElement('div');
      tmCol.className = 'tl-row-time';
      tmCol.textContent = b._displayStart;

      const bCard = document.createElement('div');
      bCard.className = 'tl-block' + (isNow ? ' now' : '') + (isPast ? ' past' : '') + (hState?.done ? ' hab-done' : '');
      bCard.style.borderLeftColor = b.color || 'var(--accent)';

      const bTop = document.createElement('div');
      bTop.className = 'tl-block-head';

      const bMain = document.createElement('div');
      bMain.className = 'tl-block-main';

      if (hState) {
        const hCb = document.createElement('input');
        hCb.type = 'checkbox';
        hCb.className = 'tl-hab-check';
        hCb.checked = hState.done;
        hCb.onchange = () => hState.toggle(hCb.checked);
        bMain.appendChild(hCb);
      }

      const nm = document.createElement('span');
      nm.className = 'tl-name';
      nm.textContent = b.title;
      bMain.appendChild(nm);

      const bRight = document.createElement('div');
      bRight.className = 'tl-block-right';
      const tm = document.createElement('span');
      tm.className = 'tl-time';
      tm.textContent = b._overnightPart === 'start'
        ? `${b.start}–00:00 → ${b.end}`
        : b._overnightPart === 'end'
          ? `↳ 00:00–${b.end}`
          : `${b.start}–${b.end}`;
      bRight.appendChild(tm);
      if (isNow) {
        const nowBadge = document.createElement('span');
        nowBadge.className = 'now-pill';
        nowBadge.textContent = 'Agora';
        bRight.appendChild(nowBadge);
      }

      bTop.append(bMain, bRight);
      bCard.appendChild(bTop);

      if (hState?.sub) {
        const hSub = document.createElement('div');
        hSub.className = 'sub';
        hSub.style.fontSize = '12.5px';
        hSub.style.marginTop = '3px';
        hSub.textContent = hState.sub;
        bCard.appendChild(hSub);
      }

      if (slotTasks.length) {
        const listEl = document.createElement('div');
        listEl.className = 'tl-tasks';
        slotTasks.forEach((t) => {
          listEl.appendChild(makeTaskRow(org, t, {
            onSave: saveOrg,
            onStartPomodoro: startPomodoro,
            slotBlockId: slotKey,
            iso: today
          }, ctx));
        });
        bCard.appendChild(listEl);
      } else if (b.kind === 'focus' && !isPast) {
        const hint = document.createElement('div');
        hint.className = 'sub';
        hint.style.fontSize = '12px';
        hint.textContent = 'Espaço reservado para estudo — toque no pino de uma tarefa para encaixar aqui.';
        bCard.appendChild(hint);
      }

      tlRow.append(tmCol, makeRail(), bCard);
      pWrap.appendChild(tlRow);
    });

    if (hasBible) {
      const bc = renderBibleItem();
      if (bc) pWrap.appendChild(bc);
    }
    if (hasBook) {
      const bkc = renderBookItem();
      if (bkc) pWrap.appendChild(bkc);
    }
    timelineSec.appendChild(pWrap);
  });

  if (!anyTimelineContent) {
    const empty = document.createElement('div');
    empty.className = 'sub';
    empty.textContent = 'Sua rotina deste dia está vazia — monte na aba Rotina para ver sua linha do tempo aqui.';
    timelineSec.appendChild(empty);
  }
  colMain.appendChild(timelineSec);

  const exams7 = fac.exams
    .filter((ex) => !ex.done && ex.date >= today && daysBetween(today, ex.date) <= 7)
    .sort((a, b) => a.date.localeCompare(b.date));
  const queue = buildTodayStudyQueue(fac, org, org?.pomodoro?.focusMin || 25);

  if (exams7.length || queue.blocks.length) {
    const uemSec = document.createElement('section');
    uemSec.className = 'hoje-section';
    const uT = document.createElement('div');
    uT.className = 'sec-title';
    uT.style.marginBottom = '8px';
    uT.textContent = 'Estudo & Provas (UEM)';
    uemSec.appendChild(uT);

    exams7.forEach((ex) => {
      const subj = fac.subjects.find((s) => s.id === ex.subjectId);
      const dLeft = daysBetween(today, ex.date);
      const studiedH = (getExamStudiedMinutes(org?.pomodoro?.sessions || [], ex) / 60).toFixed(1);
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      rRow.style.marginBottom = '6px';
      const sp = document.createElement('span');
      sp.className = 'ico-text';
      const bold = document.createElement('b');
      bold.textContent = dLeft === 0 ? 'HOJE' : `Em ${dLeft}d`;
      sp.append(icoEl('file-text', 14), bold, document.createTextNode(`: ${ex.title}${subj ? ` (${subj.name})` : ''} · ${studiedH}/${ex.goalHours}h`));
      const b = document.createElement('button');
      b.className = 'btn mini primary'; b.innerHTML = `${ico('play', 11)} Foco`;
      b.onclick = () => startStudyBlock && startStudyBlock({
        subjectId: ex.subjectId, subjectName: subj ? subj.name : '', examId: ex.id, examTitle: ex.title
      });
      rRow.append(sp, b);
      uemSec.appendChild(rRow);
    });

    if (queue.blocks.length) {
      const nextBk = queue.blocks[Math.min(queue.doneCount, queue.blocks.length - 1)];
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const sp = document.createElement('span');
      sp.className = 'ico-text';
      const bold = document.createElement('b');
      bold.textContent = `${queue.doneCount}/${queue.blocks.length}`;
      sp.append(icoEl('target', 14), document.createTextNode('Fila hoje: '), bold, document.createTextNode(` blocos · Próx: ${nextBk.subjectName}`));
      const b = document.createElement('button');
      b.className = 'btn mini primary'; b.innerHTML = `${ico('play', 11)} Foco`;
      b.onclick = () => startStudyBlock && startStudyBlock(nextBk);
      rRow.append(sp, b);
      uemSec.appendChild(rRow);
    }
    colSide.appendChild(uemSec);
  }

  if ((evoToday.isPhotoDay && !evoToday.hasPhotoOnDate) || evoToday.measureDue) {
    const evoSec = document.createElement('section');
    evoSec.className = 'hoje-section';
    const eT = document.createElement('div');
    eT.className = 'sec-title';
    eT.style.marginBottom = '8px';
    eT.textContent = 'Evolução hoje';
    evoSec.appendChild(eT);

    if (evoToday.isPhotoDay && !evoToday.hasPhotoOnDate) {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      rRow.style.marginBottom = '6px';
      const sp = inlineWithIcon('camera', 'Hoje é dia de foto semanal da evolução', 14);
      const b = document.createElement('button');
      b.className = 'btn mini primary'; b.textContent = 'Abrir Fotos';
      b.onclick = () => { if (openEvoTab) openEvoTab('photos'); };
      rRow.append(sp, b);
      evoSec.appendChild(rRow);
    }
    if (evoToday.measureDue) {
      const rRow = document.createElement('div');
      rRow.className = 'checkin-row';
      const sp = inlineWithIcon('ruler', 'Completou o prazo das medidas corporais', 14);
      const b = document.createElement('button');
      b.className = 'btn mini primary'; b.textContent = 'Registrar';
      b.onclick = () => { if (openEvoTab) openEvoTab('measures'); };
      rRow.append(sp, b);
      evoSec.appendChild(rRow);
    }
    colSide.appendChild(evoSec);
  }

  const tasksSec = document.createElement('section');
  tasksSec.className = 'hoje-section';
  const tHead = document.createElement('div');
  tHead.className = 'sec-head';
  const tTitle = document.createElement('div');
  tTitle.className = 'sec-title';
  tTitle.textContent = 'Tarefas de hoje';
  const addTBtn = document.createElement('button');
  addTBtn.className = 'btn mini';
  addTBtn.innerHTML = `${ico('plus', 12)} Detalhada`;
  addTBtn.onclick = () => openTaskModal(org, { dueDate: today }, saveOrg);
  tHead.append(tTitle, addTBtn);
  tasksSec.appendChild(tHead);

  const quickAddRow = document.createElement('div');
  quickAddRow.className = 'hoje-task-add-row';
  const qInp = document.createElement('input');
  qInp.className = 'inp';
  qInp.placeholder = 'Adicionar tarefa para hoje...';
  const qBtn = document.createElement('button');
  qBtn.className = 'btn primary';
  qBtn.innerHTML = ico('plus', 16);
  const addQuick = () => {
    const v = qInp.value.trim();
    if (!v) return;
    org.tasks.unshift({
      id: uid('t'), title: v, listId: 'pessoal', dueDate: today, dueTime: '',
      priority: 0, repeat: 'none', subtasks: [], done: false, origin: 'manual', subjectId: ''
    });
    qInp.value = '';
    saveOrg();
  };
  qBtn.onclick = addQuick;
  qInp.onkeydown = (e) => { if (e.key === 'Enter') addQuick(); };
  quickAddRow.append(qInp, qBtn);
  tasksSec.appendChild(quickAddRow);

  if (!unslottedTasks.length) {
    const p = document.createElement('div');
    p.className = 'sub';
    p.textContent = todayTasks.length ? 'Todas as tarefas de hoje já estão na linha do dia!' : 'Nenhuma tarefa solta para hoje.';
    tasksSec.appendChild(p);
  } else {
    const sorted = [...unslottedTasks].sort((a, b) => (a.done - b.done) || ((b.priority || 0) - (a.priority || 0)));
    sorted.forEach((t) => {
      tasksSec.appendChild(makeTaskRow(org, t, {
        onSave: saveOrg,
        onStartPomodoro: startPomodoro,
        showSlotBtn: true,
        iso: today
      }, ctx));
    });
  }
  colSide.appendChild(tasksSec);

  const flexHabits = todayHabits.filter((h) => !allocatedHabitIds.has(h.id) && (h.period || 'qualquer') === 'qualquer');
  const flexBible = bibleToday && biblePeriod === 'qualquer' && !allocatedHabitIds.has('__biblia__');
  const flexBook = showBookToday && bookPeriod === 'qualquer' && !allocatedHabitIds.has('__livros__');
  if (flexHabits.length || flexBible || flexBook) {
    const hSec = document.createElement('section');
    hSec.className = 'hoje-section';
    const hT = document.createElement('div');
    hT.className = 'sec-title';
    hT.style.marginBottom = '8px';
    hT.textContent = 'Hábitos do dia';
    hSec.appendChild(hT);

    if (flexHabits.length) {
      const strip = document.createElement('div');
      strip.className = 'habit-strip';
      flexHabits.forEach((h) => strip.appendChild(renderHabitPill(h)));
      hSec.appendChild(strip);
    }
    if (flexBible) {
      const bc = renderBibleItem();
      if (bc) hSec.appendChild(bc);
    }
    if (flexBook) {
      const bkc = renderBookItem();
      if (bkc) hSec.appendChild(bkc);
    }
    colSide.appendChild(hSec);
  }

  hojeGrid.append(colMain, colSide);
  container.appendChild(hojeGrid);
}

export function renderTarefas(container, ctx) {
  const { org, saveOrg, startPomodoro } = ctx;
  const today = todayIso();
  const tomorrow = addDaysIso(today, 1);
  const weekEnd = addDaysIso(today, 6);

  container.innerHTML = '';

  const smartViews = [
    ['inbox', 'inbox', 'Inbox'],
    ['hoje', 'sun', 'Hoje'],
    ['amanha', 'sun-cloud', 'Amanhã'],
    ['semana', 'calendar-week', '7 dias'],
    ['todas', 'list', 'Todas'],
    ['concluidas', 'check-circle', 'Concluídas']
  ];

  const navWrap = document.createElement('div');
  navWrap.className = 'tasks-nav';
  smartViews.forEach(([k, iconName, lbl]) => {
    const b = document.createElement('button');
    b.className = 'tab ico-text' + (taskView === k ? ' active' : '');
    b.innerHTML = `${ico(iconName, 13)} ${lbl}`;
    b.onclick = () => { taskView = k; renderTarefas(container, ctx); };
    navWrap.appendChild(b);
  });
  org.lists.filter((l) => l.id !== 'inbox').forEach((l) => {
    const b = document.createElement('button');
    b.className = 'tab' + (taskView === `list:${l.id}` ? ' active' : '');
    b.textContent = l.name;
    if (taskView !== `list:${l.id}`) b.style.borderColor = l.color + '88';
    b.onclick = () => { taskView = `list:${l.id}`; renderTarefas(container, ctx); };
    navWrap.appendChild(b);
  });

  const addListBtn = document.createElement('button');
  addListBtn.className = 'tab ico-text';
  addListBtn.innerHTML = `${ico('plus', 12)} Lista`;
  addListBtn.onclick = () => {
    const name = prompt('Nome da nova lista:');
    if (!name || !name.trim()) return;
    const color = LIST_COLORS[org.lists.length % LIST_COLORS.length];
    org.lists.push({ id: uid('list'), name: name.trim(), color });
    saveOrg();
  };
  navWrap.appendChild(addListBtn);
  container.appendChild(navWrap);

  const bar = document.createElement('div');
  bar.className = 'tasks-bar';
  const newBtn = document.createElement('button');
  newBtn.className = 'btn primary';
  newBtn.innerHTML = `${ico('plus', 14)} Nova Tarefa`;
  newBtn.onclick = () => {
    const defList = taskView.startsWith('list:') ? taskView.slice(5) : 'inbox';
    const defDate = taskView === 'hoje' ? today : taskView === 'amanha' ? tomorrow : '';
    openTaskModal(org, { listId: defList, dueDate: defDate }, saveOrg);
  };

  const grpSel = document.createElement('select');
  grpSel.className = 'inp';
  grpSel.style.width = 'auto';
  [['date', 'Agrupar: Data'], ['list', 'Agrupar: Lista'], ['priority', 'Agrupar: Prioridade']].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (taskGroup === v) o.selected = true;
    grpSel.appendChild(o);
  });
  grpSel.onchange = () => { taskGroup = grpSel.value; renderTarefas(container, ctx); };

  bar.append(newBtn, grpSel);
  container.appendChild(bar);

  const list = org.tasks.filter((t) => {
    if (taskView === 'concluidas') return t.done;
    if (t.done) return false;
    if (taskView === 'inbox') return t.listId === 'inbox';
    if (taskView === 'hoje') return t.dueDate === today;
    if (taskView === 'amanha') return t.dueDate === tomorrow;
    if (taskView === 'semana') return t.dueDate && t.dueDate >= today && t.dueDate <= weekEnd;
    if (taskView.startsWith('list:')) return t.listId === taskView.slice(5);
    return true;
  });

  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'soon-box';
    const sub = document.createElement('div');
    sub.className = 'sub';
    sub.textContent = 'Nenhuma tarefa por aqui.';
    empty.appendChild(sub);
    container.appendChild(empty);
    return;
  }

  const groups = new Map();
  const pushG = (key, t) => {
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  };

  if (taskGroup === 'list') {
    list.forEach((t) => pushG(getList(org, t.listId).name, t));
  } else if (taskGroup === 'priority') {
    const pNames = { 3: 'Prioridade Alta', 2: 'Prioridade Média', 1: 'Prioridade Baixa', 0: 'Sem prioridade' };
    [...list].sort((a, b) => (b.priority || 0) - (a.priority || 0))
      .forEach((t) => pushG(pNames[t.priority || 0], t));
  } else {
    [...list].sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
      .forEach((t) => {
        let lbl = 'Sem data';
        if (t.dueDate) {
          if (t.dueDate < today) lbl = 'Atrasadas';
          else if (t.dueDate === today) lbl = 'Hoje';
          else if (t.dueDate === tomorrow) lbl = 'Amanhã';
          else lbl = formatIsoBr(t.dueDate);
        }
        pushG(lbl, t);
      });
  }

  groups.forEach((items, gName) => {
    const h = document.createElement('div');
    h.className = 'month-title ico-text';
    if (gName === 'Atrasadas') {
      h.append(icoEl('alert', 12), document.createTextNode(`Atrasadas (${items.length})`));
    } else {
      h.textContent = `${gName} (${items.length})`;
    }
    container.appendChild(h);
    items.forEach((t) => {
      container.appendChild(makeTaskRow(org, t, {
        onSave: saveOrg,
        onStartPomodoro: startPomodoro,
        showSlotBtn: t.dueDate === today
      }, ctx));
    });
  });
}

export function renderCalendario(container, ctx) {
  const { org, saveOrg, startPomodoro } = ctx;
  const today = todayIso();
  container.innerHTML = '';

  const topBar = document.createElement('div');
  topBar.className = 'cal-top';

  const nav = document.createElement('div');
  nav.className = 'cal-nav';
  const prev = document.createElement('button');
  prev.className = 'btn mini'; prev.innerHTML = ico('arrow-left', 13);
  prev.onclick = () => {
    calCursor.m--;
    if (calCursor.m < 0) { calCursor.m = 11; calCursor.y--; }
    renderCalendario(container, ctx);
  };
  const label = document.createElement('strong');
  label.textContent = `${MONTH_NAMES[calCursor.m]} ${calCursor.y}`;
  const next = document.createElement('button');
  next.className = 'btn mini'; next.innerHTML = ico('arrow-right', 13);
  next.onclick = () => {
    calCursor.m++;
    if (calCursor.m > 11) { calCursor.m = 0; calCursor.y++; }
    renderCalendario(container, ctx);
  };
  const todayBtn = document.createElement('button');
  todayBtn.className = 'btn mini'; todayBtn.textContent = 'Hoje';
  todayBtn.onclick = () => {
    const d = new Date();
    calCursor = { y: d.getFullYear(), m: d.getMonth() };
    calSelectedIso = today;
    renderCalendario(container, ctx);
  };
  nav.append(prev, label, next, todayBtn);

  const rightBtns = document.createElement('div');
  rightBtns.style.cssText = 'display:flex; gap:6px;';
  const splitBtn = document.createElement('button');
  splitBtn.className = 'btn mini desktop-only' + (calSplit ? ' on' : '');
  splitBtn.innerHTML = `${ico('columns', 12)} Sem data`;
  splitBtn.onclick = () => { calSplit = !calSplit; renderCalendario(container, ctx); };

  const addBtn = document.createElement('button');
  addBtn.className = 'btn mini primary';
  addBtn.innerHTML = `${ico('plus', 12)} Evento`;
  addBtn.onclick = () => openTaskModal(org, { dueDate: calSelectedIso }, saveOrg);
  rightBtns.append(splitBtn, addBtn);

  topBar.append(nav, rightBtns);
  container.appendChild(topBar);

  const filterRow = document.createElement('div');
  filterRow.className = 'cal-filters';
  org.lists.forEach((l) => {
    const on = !calHiddenLists.has(l.id);
    const chip = document.createElement('button');
    chip.className = 'cal-filter-chip' + (on ? ' on' : '');
    chip.style.setProperty('--lc', l.color);
    chip.textContent = l.name;
    chip.onclick = () => {
      if (calHiddenLists.has(l.id)) calHiddenLists.delete(l.id);
      else calHiddenLists.add(l.id);
      renderCalendario(container, ctx);
    };
    filterRow.appendChild(chip);
  });
  container.appendChild(filterRow);

  const layout = document.createElement('div');
  layout.className = 'cal-layout' + (calSplit ? ' has-undated' : '');

  const calWrap = document.createElement('div');
  const grid = document.createElement('div');
  grid.className = 'cal-grid';

  WEEKDAYS_SHORT.forEach((w) => {
    const wd = document.createElement('div');
    wd.className = 'cal-wd';
    wd.textContent = w;
    grid.appendChild(wd);
  });

  const firstDay = new Date(calCursor.y, calCursor.m, 1).getDay();
  const daysInMonth = new Date(calCursor.y, calCursor.m + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const emp = document.createElement('div');
    emp.className = 'cal-cell empty';
    grid.appendChild(emp);
  }

  const visibleTasks = org.tasks.filter((t) => !t.done && !calHiddenLists.has(t.listId) && t.dueDate);

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${calCursor.y}-${String(calCursor.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const cell = document.createElement('button');
    cell.className = 'cal-cell' + (iso === today ? ' today' : '') + (iso === calSelectedIso ? ' selected' : '');
    cell.onclick = () => { calSelectedIso = iso; renderCalendario(container, ctx); };

    const num = document.createElement('div');
    num.className = 'cal-num';
    num.textContent = String(d);
    cell.appendChild(num);

    const dayTasks = visibleTasks.filter((t) => t.dueDate === iso);
    const pills = document.createElement('div');
    pills.className = 'cal-pills';
    dayTasks.slice(0, 3).forEach((t) => {
      const l = getList(org, t.listId);
      const p = document.createElement('div');
      p.className = 'cal-pill';
      p.style.background = l.color + '25';
      p.style.borderLeft = `3px solid ${l.color}`;
      p.textContent = t.title;
      pills.appendChild(p);
    });
    if (dayTasks.length > 3) {
      const more = document.createElement('div');
      more.className = 'cal-more';
      more.textContent = `+${dayTasks.length - 3}`;
      pills.appendChild(more);
    }
    cell.appendChild(pills);
    grid.appendChild(cell);
  }
  calWrap.appendChild(grid);
  layout.appendChild(calWrap);

  const sideCol = document.createElement('div');
  sideCol.className = 'cal-side-col';

  const dayPanel = document.createElement('div');
  dayPanel.className = 'cal-day-panel';
  const dpHead = document.createElement('div');
  dpHead.className = 'sec-head';
  const dpTitle = document.createElement('div');
  dpTitle.className = 'sec-title';
  dpTitle.textContent = `Dia ${formatIsoBr(calSelectedIso)}`;
  const dpAdd = document.createElement('button');
  dpAdd.className = 'btn mini'; dpAdd.innerHTML = `${ico('plus', 12)} Tarefa`;
  dpAdd.onclick = () => openTaskModal(org, { dueDate: calSelectedIso }, saveOrg);
  dpHead.append(dpTitle, dpAdd);
  dayPanel.appendChild(dpHead);

  const selTasks = visibleTasks.filter((t) => t.dueDate === calSelectedIso);
  if (!selTasks.length) {
    const p = document.createElement('div');
    p.className = 'sub';
    p.textContent = 'Nada marcado neste dia.';
    dayPanel.appendChild(p);
  } else {
    selTasks.forEach((t) => {
      dayPanel.appendChild(makeTaskRow(org, t, { onSave: saveOrg, onStartPomodoro: startPomodoro }, ctx));
    });
  }
  sideCol.appendChild(dayPanel);

  if (calSplit) {
    const side = document.createElement('div');
    side.className = 'cal-split-side';
    const st = document.createElement('div');
    st.className = 'sec-title';
    st.style.marginBottom = '8px';
    st.textContent = 'Sem data';
    side.appendChild(st);

    const undated = org.tasks.filter((t) => !t.done && !t.dueDate && !calHiddenLists.has(t.listId));
    if (!undated.length) {
      const emp = document.createElement('div');
      emp.className = 'sub';
      emp.textContent = 'Nenhuma tarefa sem data.';
      side.appendChild(emp);
    } else {
      undated.forEach((t) => {
        const rRow = document.createElement('div');
        rRow.className = 'split-task';
        const nm = document.createElement('span');
        nm.textContent = t.title;
        const b = document.createElement('button');
        b.className = 'btn mini';
        b.innerHTML = `${ico('arrow-right', 12)} ${formatIsoBr(calSelectedIso)}`;
        b.onclick = () => { t.dueDate = calSelectedIso; saveOrg(); };
        rRow.append(nm, b);
        side.appendChild(rRow);
      });
    }
    sideCol.appendChild(side);
  }

  layout.appendChild(sideCol);
  container.appendChild(layout);
}
