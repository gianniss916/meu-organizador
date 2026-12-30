import { uid, todayIso, addDaysIso } from './org-data.js';
import { ico, icoEl } from './icons.js';
import { normalizeFaculdadeData, buildTodayStudyQueue } from './faculdade.js';

const PAUSE_ICO = '<span class="ui-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg></span>';

let timerState = {
  phase: 'focus',
  running: false,
  remainingMs: 25 * 60 * 1000,
  plannedMinutes: 25,
  endAt: null,
  intervalId: null,
  lastTickSec: null,
  wakeLock: null,
  selectedTaskId: '',
  selectedSubjectId: '',
  selectedSubjectName: '',
  selectedExamId: '',
  selectedExamTitle: '',
  skippedKeys: []
};

let activeMount = null;
let sharedAudioCtx = null;

function getAudioCtx() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
  if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
  return sharedAudioCtx;
}

function playBeep() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    [0, 0.25].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.18, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.22);
    });
  } catch (e) {}
}

function playSoftTick() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 950;
    gain.gain.setValueAtTime(0.032, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.018);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.02);
  } catch (e) {}
}

function sendNotice(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body }); } catch (e) {}
  }
}

async function acquireWakeLock(enabled) {
  if (!enabled || !('wakeLock' in navigator)) return;
  try {
    if (!timerState.wakeLock) {
      timerState.wakeLock = await navigator.wakeLock.request('screen');
      timerState.wakeLock.addEventListener('release', () => { timerState.wakeLock = null; });
    }
  } catch (e) {}
}

function releaseWakeLock() {
  if (timerState.wakeLock) {
    try { timerState.wakeLock.release(); } catch (e) {}
    timerState.wakeLock = null;
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && timerState.running && activeMount?.ctx?.org?.pomodoro?.wakeLock) {
    acquireWakeLock(true);
  }
});

export function setPomodoroTask(task) {
  timerState.selectedTaskId = task?.id || '';
  timerState.selectedSubjectId = task?.subjectId || '';
  timerState.selectedSubjectName = '';
  timerState.selectedExamId = '';
  timerState.selectedExamTitle = '';
}

export function setPomodoroStudyBlock(bk) {
  timerState.selectedTaskId = '';
  timerState.selectedSubjectId = bk?.subjectId || '';
  timerState.selectedSubjectName = bk?.subjectName || '';
  timerState.selectedExamId = bk?.examId || '';
  timerState.selectedExamTitle = bk?.examTitle || '';
}

function formatClock(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function renderPomodoro(container, ctx) {
  const { org, faculdade, saveOrg, sendToInbox, toast } = ctx;
  const cfg = org.pomodoro;
  const fac = normalizeFaculdadeData(faculdade);
  const activeSubjects = fac.subjects.filter((s) => s.series === fac.activeSeries);
  const hideFac = (org.hiddenModules || []).includes('faculdade');

  activeMount = { container, ctx };

  if (!timerState.running && timerState.remainingMs <= 0) {
    const mins = timerState.phase === 'focus' ? cfg.focusMin : cfg.breakMin;
    timerState.remainingMs = mins * 60000;
    timerState.plannedMinutes = mins;
  }

  const queue = hideFac
    ? { blocks: [], doneCount: 0, statusNote: '' }
    : buildTodayStudyQueue(fac, org, cfg.focusMin);
  const orderedBlocks = [
    ...queue.blocks.filter((b) => !timerState.skippedKeys.includes(`${b.idx}-${b.subjectId}`)),
    ...queue.blocks.filter((b) => timerState.skippedKeys.includes(`${b.idx}-${b.subjectId}`))
  ];

  if (!timerState.running && !timerState.selectedSubjectId && !timerState.selectedTaskId && orderedBlocks.length) {
    const nextIdx = Math.min(queue.doneCount, orderedBlocks.length - 1);
    const nextBk = orderedBlocks[nextIdx];
    if (nextBk) {
      timerState.selectedSubjectId = nextBk.subjectId;
      timerState.selectedSubjectName = nextBk.subjectName;
      timerState.selectedExamId = nextBk.examId || '';
      timerState.selectedExamTitle = nextBk.examTitle || '';
    }
  }

  container.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'pomo-card';

  const phaseRow = document.createElement('div');
  phaseRow.className = 'tabs';
  phaseRow.style.justifyContent = 'center';
  [['focus', 'target', 'Foco'], ['break', 'clock', 'Pausa']].forEach(([p, ic, lbl]) => {
    const b = document.createElement('button');
    b.className = 'tab ico-text' + (timerState.phase === p ? ' active' : '');
    b.innerHTML = `${ico(ic, 13)} ${lbl}`;
    b.onclick = () => {
      if (timerState.running) return;
      timerState.phase = p;
      const mins = p === 'focus' ? cfg.focusMin : cfg.breakMin;
      timerState.remainingMs = mins * 60000;
      timerState.plannedMinutes = mins;
      renderPomodoro(container, ctx);
    };
    phaseRow.appendChild(b);
  });

  const clockEl = document.createElement('div');
  clockEl.id = 'pomoClockEl';
  clockEl.className = 'pomo-clock';
  clockEl.textContent = formatClock(timerState.remainingMs);

  const linkWrap = document.createElement('div');
  linkWrap.className = 'edit-form';
  linkWrap.style.marginTop = '12px';

  const selSubj = document.createElement('select');
  selSubj.className = 'inp';
  const os0 = document.createElement('option');
  os0.value = ''; os0.textContent = `Matéria UEM (${fac.activeSeries}ª Série): Nenhuma`;
  selSubj.appendChild(os0);
  activeSubjects.forEach((s) => {
    const o = document.createElement('option');
    o.value = s.id; o.textContent = s.name;
    if (timerState.selectedSubjectId === s.id) o.selected = true;
    selSubj.appendChild(o);
  });
  selSubj.onchange = () => {
    timerState.selectedSubjectId = selSubj.value;
    const found = activeSubjects.find((s) => s.id === selSubj.value);
    timerState.selectedSubjectName = found ? found.name : '';
    timerState.selectedExamId = '';
    timerState.selectedExamTitle = '';
    renderPomodoro(container, ctx);
  };

  const selTask = document.createElement('select');
  selTask.className = 'inp';
  const o0 = document.createElement('option');
  o0.value = ''; o0.textContent = 'Tarefa (opcional): Nenhuma selecionada';
  selTask.appendChild(o0);
  org.tasks.filter((t) => !t.done).forEach((t) => {
    const o = document.createElement('option');
    o.value = t.id; o.textContent = t.title;
    if (timerState.selectedTaskId === t.id) o.selected = true;
    selTask.appendChild(o);
  });
  selTask.onchange = () => { timerState.selectedTaskId = selTask.value; };

  if (hideFac) linkWrap.append(selTask);
  else linkWrap.append(selSubj, selTask);

  const recordSession = (minsDone) => {
    const task = org.tasks.find((t) => t.id === timerState.selectedTaskId);
    cfg.sessions.unshift({
      id: uid('ps'),
      date: todayIso(),
      minutes: minsDone,
      taskId: task?.id || '',
      taskTitle: task?.title || '',
      subjectId: timerState.selectedSubjectId || '',
      subjectName: timerState.selectedSubjectName || '',
      examId: timerState.selectedExamId || '',
      examTitle: timerState.selectedExamTitle || '',
      at: Date.now()
    });
  };

  const finishCycle = () => {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    timerState.running = false;
    timerState.lastTickSec = null;
    releaseWakeLock();
    document.title = 'Meu Organizador';

    if (cfg.sound) playBeep();
    if (timerState.phase === 'focus') {
      const minsDone = timerState.plannedMinutes || cfg.focusMin;
      recordSession(minsDone);
      sendNotice('Pomodoro concluído!', `${minsDone} min de foco registrados.`);
      toast(`+${minsDone} min registrados!`);
      timerState.phase = 'break';
      timerState.remainingMs = cfg.breakMin * 60000;
      timerState.plannedMinutes = cfg.breakMin;
      timerState.selectedSubjectId = '';
      timerState.selectedSubjectName = '';
      timerState.selectedExamId = '';
      timerState.selectedExamTitle = '';
      saveOrg();
    } else {
      sendNotice('Pausa encerrada!', 'Próximo bloco pronto!');
      timerState.phase = 'focus';
      timerState.remainingMs = cfg.focusMin * 60000;
      timerState.plannedMinutes = cfg.focusMin;
      if (activeMount) renderPomodoro(activeMount.container, activeMount.ctx);
    }
  };

  const tick = () => {
    const rem = timerState.endAt - Date.now();
    if (rem <= 0) {
      timerState.remainingMs = 0;
      finishCycle();
      return;
    }
    timerState.remainingMs = rem;
    const sec = Math.ceil(rem / 1000);
    const formatted = formatClock(rem);
    const el = document.getElementById('pomoClockEl');
    if (el) el.textContent = formatted;
    document.title = `${formatted}${timerState.selectedSubjectName ? ' · ' + timerState.selectedSubjectName : ' · Foco'}`;

    if (sec !== timerState.lastTickSec) {
      timerState.lastTickSec = sec;
      if (activeMount?.ctx?.org?.pomodoro?.tickSound && timerState.phase === 'focus') {
        playSoftTick();
      }
    }
  };

  const startTimer = (customMins = null) => {
    getAudioCtx();
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    if (customMins) {
      timerState.phase = 'focus';
      timerState.remainingMs = customMins * 60000;
      timerState.plannedMinutes = customMins;
    }
    timerState.running = true;
    timerState.lastTickSec = Math.ceil(timerState.remainingMs / 1000);
    timerState.endAt = Date.now() + timerState.remainingMs;
    acquireWakeLock(cfg.wakeLock);
    clearInterval(timerState.intervalId);
    timerState.intervalId = setInterval(tick, 250);
    renderPomodoro(container, ctx);
  };

  const ctrlRow = document.createElement('div');
  ctrlRow.className = 'pomo-ctrls';

  const startBtn = document.createElement('button');
  startBtn.className = 'btn primary';
  startBtn.style.minWidth = '130px';
  startBtn.innerHTML = timerState.running ? `${PAUSE_ICO} Pausar` : `${ico('play', 12)} Iniciar`;
  startBtn.onclick = () => {
    if (timerState.running) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
      timerState.running = false;
      timerState.lastTickSec = null;
      timerState.remainingMs = Math.max(0, timerState.endAt - Date.now());
      releaseWakeLock();
      document.title = 'Meu Organizador';
      renderPomodoro(container, ctx);
    } else {
      startTimer(null);
    }
  };

  const resetBtn = document.createElement('button');
  resetBtn.className = 'btn';
  resetBtn.innerHTML = `${ico('repeat', 13)} Zerar`;
  resetBtn.onclick = () => {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    timerState.running = false;
    timerState.lastTickSec = null;
    releaseWakeLock();
    document.title = 'Meu Organizador';
    const mins = timerState.phase === 'focus' ? cfg.focusMin : cfg.breakMin;
    timerState.remainingMs = mins * 60000;
    timerState.plannedMinutes = mins;
    renderPomodoro(container, ctx);
  };

  ctrlRow.append(startBtn, resetBtn);

  const elapsedMs = (timerState.plannedMinutes * 60000) - timerState.remainingMs;
  const elapsedMin = Math.round(elapsedMs / 60000);
  if (!timerState.running && timerState.phase === 'focus' && elapsedMin >= 1) {
    const partialBtn = document.createElement('button');
    partialBtn.className = 'btn mini';
    partialBtn.innerHTML = `${ico('check', 12)} Salvar parcial (+${elapsedMin} min)`;
    partialBtn.onclick = () => {
      recordSession(elapsedMin);
      timerState.remainingMs = cfg.focusMin * 60000;
      timerState.plannedMinutes = cfg.focusMin;
      timerState.selectedSubjectId = '';
      timerState.selectedSubjectName = '';
      timerState.selectedExamId = '';
      timerState.selectedExamTitle = '';
      toast(`+${elapsedMin} min parciais salvos!`);
      saveOrg();
    };
    ctrlRow.appendChild(partialBtn);
  }

  if (!timerState.running && timerState.phase === 'focus' && cfg.focusMin > 10 && elapsedMin === 0) {
    const warmBtn = document.createElement('button');
    warmBtn.className = 'btn mini';
    warmBtn.style.marginBottom = '10px';
    warmBtn.innerHTML = `${ico('sparkles', 12)} Travou? Aquecimento de só 10 min`;
    warmBtn.onclick = () => startTimer(10);
    card.append(phaseRow, clockEl, ctrlRow, warmBtn);
  } else {
    card.append(phaseRow, clockEl, ctrlRow);
  }

  const parkRow = document.createElement('div');
  parkRow.className = 'pomo-parking';
  const parkInp = document.createElement('input');
  parkInp.className = 'inp';
  parkInp.placeholder = 'Distração? Anote e jogue no Inbox sem parar...';
  const parkBtn = document.createElement('button');
  parkBtn.className = 'btn mini';
  parkBtn.innerHTML = `${ico('inbox', 12)} Inbox`;
  const pushPark = () => {
    const v = parkInp.value.trim();
    if (!v) return;
    if (sendToInbox) sendToInbox(v);
    parkInp.value = '';
    toast('Jogado no Inbox! Volte ao foco.');
  };
  parkBtn.onclick = pushPark;
  parkInp.onkeydown = (e) => { if (e.key === 'Enter') pushPark(); };
  parkRow.append(parkInp, parkBtn);

  const cfgBox = document.createElement('div');
  cfgBox.className = 'pomo-cfg';
  const rowMin = document.createElement('div');
  rowMin.className = 'edit-row';

  const wrapF = document.createElement('label');
  wrapF.innerHTML = '<span class="sub">Foco (min)</span>';
  const inF = document.createElement('input');
  inF.type = 'number'; inF.min = '1'; inF.max = '180'; inF.className = 'inp'; inF.value = cfg.focusMin;
  inF.onchange = () => {
    cfg.focusMin = Math.max(1, Number(inF.value) || 25);
    if (!timerState.running && timerState.phase === 'focus') {
      timerState.remainingMs = cfg.focusMin * 60000;
      timerState.plannedMinutes = cfg.focusMin;
    }
    saveOrg();
  };
  wrapF.appendChild(inF);

  const wrapB = document.createElement('label');
  wrapB.innerHTML = '<span class="sub">Pausa (min)</span>';
  const inB = document.createElement('input');
  inB.type = 'number'; inB.min = '1'; inB.max = '60'; inB.className = 'inp'; inB.value = cfg.breakMin;
  inB.onchange = () => {
    cfg.breakMin = Math.max(1, Number(inB.value) || 5);
    if (!timerState.running && timerState.phase === 'break') {
      timerState.remainingMs = cfg.breakMin * 60000;
      timerState.plannedMinutes = cfg.breakMin;
    }
    saveOrg();
  };
  wrapB.appendChild(inB);
  rowMin.append(wrapF, wrapB);

  const toggles = document.createElement('div');
  toggles.className = 'pomo-toggles';
  const mkT = (lbl, val, fn) => {
    const l = document.createElement('label');
    l.className = 'bib-check-inline';
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = val;
    cb.onchange = () => { fn(cb.checked); saveOrg(); };
    l.append(cb, document.createTextNode(lbl));
    return l;
  };
  toggles.append(
    mkT('Manter tela acesa (Wake Lock)', cfg.wakeLock, (v) => {
      cfg.wakeLock = v;
      if (timerState.running) { if (v) acquireWakeLock(true); else releaseWakeLock(); }
    }),
    mkT('Som ao terminar', cfg.sound, (v) => { cfg.sound = v; }),
    mkT('Tique-taque suave de relógio', !!cfg.tickSound, (v) => { cfg.tickSound = v; })
  );

  cfgBox.append(rowMin, toggles);
  card.append(linkWrap, parkRow, cfgBox);
  container.appendChild(card);

  if (orderedBlocks.length) {
    const qPct = Math.min(100, Math.round((queue.doneCount / orderedBlocks.length) * 100));
    const qBox = document.createElement('div');
    qBox.className = 'bib-panel';
    qBox.innerHTML = `
      <div class="progress-label">
        <span><b>Fila de hoje:</b> ${queue.doneCount} de ${orderedBlocks.length} blocos</span>
        <span>${qPct}%</span>
      </div>
      <div class="progress-bar" style="margin-bottom:10px;"><div class="progress-fill read" style="width:${qPct}%"></div></div>
      <div class="sub" style="margin-bottom:10px;">${queue.statusNote}</div>
    `;

    orderedBlocks.forEach((bk, idx) => {
      const isDone = idx < queue.doneCount;
      const isCurrent = timerState.selectedSubjectId === bk.subjectId && timerState.selectedExamId === (bk.examId || '');
      const row = document.createElement('div');
      row.className = 'checkin-row' + (isDone ? ' done-row' : '');
      row.style.marginBottom = '6px';
      if (isCurrent) row.style.border = '1px solid var(--accent)';

      const txt = document.createElement('span');
      txt.className = 'ico-text';
      if (isDone) txt.appendChild(icoEl('check', 13, 'ico-done'));
      const tSpan = document.createElement('span');
      tSpan.textContent = `${bk.minutes}m · ${bk.subjectName} (${bk.reason}${bk.topicHint ? ' — ' + bk.topicHint : ''})`;
      if (isDone) tSpan.style.textDecoration = 'line-through';
      txt.appendChild(tSpan);

      const btns = document.createElement('div');
      btns.style.cssText = 'display:flex; gap:4px;';
      if (!isDone) {
        const useB = document.createElement('button');
        useB.className = 'btn mini primary';
        useB.textContent = isCurrent ? 'Selecionado' : 'Carregar';
        useB.onclick = () => {
          setPomodoroStudyBlock(bk);
          renderPomodoro(container, ctx);
        };
        const skipB = document.createElement('button');
        skipB.className = 'btn mini';
        skipB.title = 'Pular para o fim da fila';
        skipB.innerHTML = ico('arrow-down', 12);
        skipB.onclick = () => {
          timerState.skippedKeys.push(`${bk.idx}-${bk.subjectId}`);
          renderPomodoro(container, ctx);
        };
        btns.append(useB, skipB);
      }
      row.append(txt, btns);
      qBox.appendChild(row);
    });
    container.appendChild(qBox);
  }

  const today = todayIso();
  const weekStart = addDaysIso(today, -6);
  const todayMin = cfg.sessions.filter((s) => s.date === today).reduce((a, s) => a + s.minutes, 0);
  const weekMin = cfg.sessions.filter((s) => s.date >= weekStart).reduce((a, s) => a + s.minutes, 0);

  const statsBox = document.createElement('div');
  statsBox.className = 'hoje-section';
  statsBox.innerHTML = `
    <div class="sec-title">Tempo focado</div>
    <div class="pomo-stats">
      <div class="stat-pill"><span>Hoje</span><b>${todayMin} min</b></div>
      <div class="stat-pill"><span>Últimos 7 dias</span><b>${(weekMin / 60).toFixed(1)} h</b></div>
    </div>
  `;
  const todaySessions = cfg.sessions.filter((s) => s.date === today);
  if (todaySessions.length) {
    todaySessions.slice(0, 8).forEach((s) => {
      const r = document.createElement('div');
      r.className = 'checkin-row';
      r.style.marginBottom = '6px';
      const label = [s.subjectName, s.examTitle, s.taskTitle].filter(Boolean).join(' · ') || 'Sessão livre';
      const sp = document.createElement('span');
      sp.className = 'ico-text';
      sp.append(icoEl('timer', 13, 'ico-muted'), document.createTextNode(`${s.minutes} min — ${label}`));
      r.appendChild(sp);
      statsBox.appendChild(r);
    });
  }
  container.appendChild(statsBox);
}
