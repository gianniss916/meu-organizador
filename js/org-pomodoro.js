import { uid, todayIso, addDaysIso } from './org-data.js';

let timerState = {
  phase: 'focus',
  running: false,
  remainingMs: 25 * 60 * 1000,
  endAt: null,
  intervalId: null,
  wakeLock: null,
  selectedTaskId: '',
  selectedSubjectName: ''
};

let activeMount = null;

function playBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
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
  if (task?.subjectId) timerState.selectedSubjectName = task.subjectId;
}

function formatClock(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function renderPomodoro(container, ctx) {
  const { org, saveOrg, toast } = ctx;
  const cfg = org.pomodoro;
  activeMount = { container, ctx };

  if (!timerState.running && timerState.remainingMs <= 0) {
    timerState.remainingMs = (timerState.phase === 'focus' ? cfg.focusMin : cfg.breakMin) * 60000;
  }

  container.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'pomo-card';

  const phaseRow = document.createElement('div');
  phaseRow.className = 'tabs';
  phaseRow.style.justifyContent = 'center';
  [['focus', '🎯 Foco'], ['break', '☕ Pausa']].forEach(([p, lbl]) => {
    const b = document.createElement('button');
    b.className = 'tab' + (timerState.phase === p ? ' active' : '');
    b.textContent = lbl;
    b.onclick = () => {
      if (timerState.running) return;
      timerState.phase = p;
      timerState.remainingMs = (p === 'focus' ? cfg.focusMin : cfg.breakMin) * 60000;
      renderPomodoro(container, ctx);
    };
    phaseRow.appendChild(b);
  });

  const clockEl = document.createElement('div');
  clockEl.className = 'pomo-clock';
  clockEl.textContent = formatClock(timerState.remainingMs);

  const linkWrap = document.createElement('div');
  linkWrap.className = 'edit-form';
  linkWrap.style.marginTop = '14px';

  const selTask = document.createElement('select');
  selTask.className = 'inp';
  const o0 = document.createElement('option');
  o0.value = ''; o0.textContent = 'Tarefa (opcional): Nenhuma selecionada';
  selTask.appendChild(o0);
  org.tasks.filter((t) => !t.done).forEach((t) => {
    const o = document.createElement('option');
    o.value = t.id; o.textContent = `✓ ${t.title}`;
    if (timerState.selectedTaskId === t.id) o.selected = true;
    selTask.appendChild(o);
  });
  selTask.onchange = () => { timerState.selectedTaskId = selTask.value; };

  const inSubj = document.createElement('input');
  inSubj.className = 'inp';
  inSubj.placeholder = 'Matéria da faculdade (opcional, ex.: Bioquímica)';
  inSubj.value = timerState.selectedSubjectName || '';
  inSubj.onchange = () => { timerState.selectedSubjectName = inSubj.value.trim(); };

  linkWrap.append(selTask, inSubj);

  const finishCycle = () => {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    timerState.running = false;
    releaseWakeLock();

    if (cfg.sound) playBeep();
    if (timerState.phase === 'focus') {
      const task = org.tasks.find((t) => t.id === timerState.selectedTaskId);
      cfg.sessions.unshift({
        id: uid('ps'),
        date: todayIso(),
        minutes: cfg.focusMin,
        taskId: task?.id || '',
        taskTitle: task?.title || '',
        subjectName: timerState.selectedSubjectName || '',
        at: Date.now()
      });
      sendNotice('Pomodoro concluído!', `${cfg.focusMin} min de foco registrados.`);
      toast(`+${cfg.focusMin} min registrados!`);
      timerState.phase = 'break';
      timerState.remainingMs = cfg.breakMin * 60000;
      saveOrg();
    } else {
      sendNotice('Pausa encerrada!', 'Hora de voltar ao foco.');
      timerState.phase = 'focus';
      timerState.remainingMs = cfg.focusMin * 60000;
      renderPomodoro(container, ctx);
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
    clockEl.textContent = formatClock(rem);
  };

  const ctrlRow = document.createElement('div');
  ctrlRow.className = 'pomo-ctrls';

  const startBtn = document.createElement('button');
  startBtn.className = 'btn primary';
  startBtn.style.minWidth = '130px';
  startBtn.textContent = timerState.running ? '⏸ Pausar' : '▶ Iniciar';
  startBtn.onclick = () => {
    if (timerState.running) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
      timerState.running = false;
      timerState.remainingMs = Math.max(0, timerState.endAt - Date.now());
      releaseWakeLock();
      renderPomodoro(container, ctx);
    } else {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
      timerState.running = true;
      timerState.endAt = Date.now() + timerState.remainingMs;
      acquireWakeLock(cfg.wakeLock);
      timerState.intervalId = setInterval(tick, 500);
      renderPomodoro(container, ctx);
    }
  };

  const resetBtn = document.createElement('button');
  resetBtn.className = 'btn';
  resetBtn.textContent = '↺ Zerar';
  resetBtn.onclick = () => {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
    timerState.running = false;
    releaseWakeLock();
    timerState.remainingMs = (timerState.phase === 'focus' ? cfg.focusMin : cfg.breakMin) * 60000;
    renderPomodoro(container, ctx);
  };

  ctrlRow.append(startBtn, resetBtn);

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
    if (!timerState.running && timerState.phase === 'focus') timerState.remainingMs = cfg.focusMin * 60000;
    saveOrg();
  };
  wrapF.appendChild(inF);

  const wrapB = document.createElement('label');
  wrapB.innerHTML = '<span class="sub">Pausa (min)</span>';
  const inB = document.createElement('input');
  inB.type = 'number'; inB.min = '1'; inB.max = '60'; inB.className = 'inp'; inB.value = cfg.breakMin;
  inB.onchange = () => {
    cfg.breakMin = Math.max(1, Number(inB.value) || 5);
    if (!timerState.running && timerState.phase === 'break') timerState.remainingMs = cfg.breakMin * 60000;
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
    mkT('Som ao terminar', cfg.sound, (v) => { cfg.sound = v; })
  );

  cfgBox.append(rowMin, toggles);
  card.append(phaseRow, clockEl, ctrlRow, linkWrap, cfgBox);
  container.appendChild(card);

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
      const label = [s.subjectName, s.taskTitle].filter(Boolean).join(' · ') || 'Sessão livre';
      r.textContent = `⏱️ ${s.minutes} min — ${label}`;
      statsBox.appendChild(r);
    });
  }
  container.appendChild(statsBox);
}
