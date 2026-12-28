import { db, loginEmail, logout, watchAuth, doc, onSnapshot, setDoc } from './firebase.js';
import { getDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import { renderBiblia, normalizeBibliaData, isBibliaEditing } from './biblia.js';
import { renderLivros, normalizeLivrosData, getInitialLivrosData, isLivrosEditing } from './livros.js';
import { renderEvolucao, normalizeEvolucaoData, isEvolucaoEditing } from './evolucao.js';
import { renderFaculdade, normalizeFaculdadeData, getInitialFaculdadeData, isFaculdadeEditing } from './faculdade.js';
import { normalizeOrgData, todayIso, uid } from './org-data.js';
import { renderHoje, renderTarefas, renderCalendario, isTasksModalOpen } from './org-tasks-cal.js';
import { renderHabitos, renderRotina, isHabitsEditing } from './org-habits-routine.js';
import { renderPomodoro, setPomodoroTask, setPomodoroStudyBlock } from './org-pomodoro.js';

const authView = document.getElementById('authView');
const appView = document.getElementById('appView');
const topbarEl = document.querySelector('.topbar');
const moduleView = document.getElementById('moduleView');
const topTitle = document.getElementById('topTitle');
const syncDot = document.getElementById('syncDot');
const syncText = document.getElementById('syncText');
const themeBtn = document.getElementById('themeBtn');
const toastEl = document.getElementById('toast');
const orgTabsEl = document.getElementById('orgTabs');
const moduleNav = document.getElementById('moduleNav');

let currentUser = null;
let currentModule = 'org';
let currentOrgTab = 'hoje';
let unsubs = [];

const state = {
  biblia: normalizeBibliaData(null),
  livros: getInitialLivrosData(),
  evolucao: normalizeEvolucaoData(null),
  faculdade: getInitialFaculdadeData(),
  org: normalizeOrgData(null)
};

let lastScrollY = window.scrollY;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y <= 50) topbarEl.classList.remove('nav-hidden');
  else if (y > lastScrollY + 8 && y > 110) topbarEl.classList.add('nav-hidden');
  else if (lastScrollY - y > 6) topbarEl.classList.remove('nav-hidden');
  lastScrollY = y;
}, { passive: true });

let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

function setSyncStatus(mode, text) {
  syncDot.className = 'sync-dot ' + mode;
  syncText.textContent = text;
}

window.addEventListener('online', () => setSyncStatus('ok', 'Sincronizado'));
window.addEventListener('offline', () => setSyncStatus('warn', 'Modo offline'));

function applyTheme(dark) {
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  localStorage.setItem('org-theme', dark ? 'dark' : 'light');
}
themeBtn.onclick = () => applyTheme(document.documentElement.getAttribute('data-theme') !== 'dark');
const savedTheme = localStorage.getItem('org-theme');
if (savedTheme) applyTheme(savedTheme === 'dark');
else if (window.matchMedia('(prefers-color-scheme: dark)').matches) applyTheme(true);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('authError');
  const btn = document.getElementById('loginBtn');
  errEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Entrando...';
  try {
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPass').value;
    await loginEmail(email, pass);
  } catch (err) {
    errEl.textContent = `Erro: ${err.code || err.message}`;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
});

document.getElementById('logoutBtn').onclick = () => logout();

function countBibliaDone(raw) {
  const b = normalizeBibliaData(raw);
  return b.plans.reduce((acc, p) => acc + (p.done ? p.done.length : 0), 0);
}

async function saveModule(modName, payload, silent = false) {
  if (!currentUser) return;
  const prevBibliaCount = modName === 'biblia' ? countBibliaDone(state.biblia) : 0;
  state[modName] = payload;

  if (modName === 'biblia' && currentModule === 'biblia' && countBibliaDone(payload) > prevBibliaCount) {
    state.org.bibleConfig.logs = state.org.bibleConfig.logs || {};
    state.org.bibleConfig.logs[todayIso()] = true;
    saveModule('org', state.org, true);
  }

  setSyncStatus('warn', 'Salvando...');
  try {
    await setDoc(doc(db, 'users', currentUser.uid, 'modules', modName === 'org' ? 'organizer' : modName), {
      ...payload,
      updatedAt: Date.now()
    });
    setSyncStatus(navigator.onLine ? 'ok' : 'warn', navigator.onLine ? 'Sincronizado' : 'Salvo offline');
    if (!silent) toast('Salvo!');
  } catch (err) {
    setSyncStatus('warn', 'Erro ao sincronizar');
  }
}

function getPhotoApi() {
  return {
    savePhoto: (id, dataUrl) => setDoc(doc(db, 'users', currentUser.uid, 'photos', id), { dataUrl, at: Date.now() }),
    loadPhoto: async (id) => {
      const snap = await getDoc(doc(db, 'users', currentUser.uid, 'photos', id));
      return snap.exists() ? snap.data().dataUrl : null;
    },
    deletePhoto: (id) => deleteDoc(doc(db, 'users', currentUser.uid, 'photos', id))
  };
}

function syncExamTask(exam, facData) {
  const subj = facData.subjects.find((s) => s.id === exam.subjectId);
  const title = `${exam.type}: ${exam.title}` + (subj ? ` (${subj.name})` : '');
  const prio = exam.difficulty === 'pesada' ? 3 : exam.difficulty === 'media' ? 2 : 1;

  let t = state.org.tasks.find((x) => x.id === exam.taskId || x.examId === exam.id);
  if (!t) {
    t = {
      id: uid('t'), title, listId: 'faculdade', dueDate: exam.date, dueTime: '',
      priority: prio, repeat: 'none', subtasks: [], done: !!exam.done,
      origin: 'faculdade', subjectId: exam.subjectId, examId: exam.id
    };
    state.org.tasks.unshift(t);
    exam.taskId = t.id;
  } else {
    t.title = title;
    t.dueDate = exam.date;
    t.priority = prio;
    t.done = !!exam.done;
    t.subjectId = exam.subjectId;
    t.examId = exam.id;
    exam.taskId = t.id;
  }
  saveModule('org', state.org, true);
}

function deleteExamTask(exam) {
  state.org.tasks = state.org.tasks.filter((x) => x.id !== exam.taskId && x.examId !== exam.id);
  saveModule('org', state.org, true);
}

function syncTaskCompletionToExam(task) {
  if (!task.examId) return;
  const ex = state.faculdade.exams.find((x) => x.id === task.examId);
  if (ex) {
    ex.done = !!task.done;
    saveModule('faculdade', state.faculdade, true);
  }
}

function syncRoutineFromFac(subjects) {
  for (let d = 0; d < 7; d++) {
    const k = String(d);
    state.org.routine.weekly[k] = (state.org.routine.weekly[k] || []).filter((b) => b.source !== 'faculdade');
  }
  subjects.forEach((s) => {
    (s.schedule || []).forEach((sl) => {
      const k = String(sl.day);
      if (!state.org.routine.weekly[k]) state.org.routine.weekly[k] = [];
      state.org.routine.weekly[k].push({
        id: uid('rb'),
        seriesId: `uem-${s.id}`,
        source: 'faculdade',
        subjectId: s.id,
        title: s.name,
        start: sl.start,
        end: sl.end,
        kind: 'fixed',
        color: '#3b6e8c'
      });
    });
  });
  saveModule('org', state.org, true);
}

function sendToInbox(text) {
  state.org.tasks.unshift({
    id: uid('t'), title: text, listId: 'inbox', dueDate: '', dueTime: '',
    priority: 0, repeat: 'none', subtasks: [], done: false, origin: 'manual', subjectId: ''
  });
  saveModule('org', state.org, true);
}

function getOrgCtx() {
  return {
    org: state.org,
    biblia: state.biblia,
    livros: state.livros,
    evolucao: state.evolucao,
    faculdade: state.faculdade,
    saveOrg: () => {
      renderCurrent();
      saveModule('org', state.org);
    },
    saveBiblia: (newBib) => {
      state.biblia = newBib;
      renderCurrent();
      saveModule('biblia', state.biblia);
    },
    saveEvo: (newEvo) => {
      state.evolucao = newEvo;
      renderCurrent();
      saveModule('evolucao', state.evolucao);
    },
    syncTaskCompletionToExam,
    sendToInbox,
    openEvoTab: () => {
      currentModule = 'evolucao';
      renderCurrent();
      window.scrollTo(0, 0);
    },
    startPomodoro: (task) => {
      setPomodoroTask(task);
      currentModule = 'org';
      currentOrgTab = 'pomodoro';
      renderCurrent();
    },
    startStudyBlock: (bk) => {
      setPomodoroStudyBlock(bk);
      currentModule = 'org';
      currentOrgTab = 'pomodoro';
      renderCurrent();
      window.scrollTo(0, 0);
    },
    toast
  };
}

function renderCurrent() {
  topbarEl.classList.remove('nav-hidden');
  moduleNav.querySelectorAll('.mod-nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mod === currentModule);
  });
  orgTabsEl.classList.toggle('hidden', currentModule !== 'org');
  moduleView.className = 'container ' + (currentModule === 'org' ? `mod-org tab-${currentOrgTab}` : `mod-${currentModule}`);

  if (currentModule === 'org') {
    orgTabsEl.querySelectorAll('.org-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === currentOrgTab);
    });
    const tabNames = {
      hoje: 'Hoje', tarefas: 'Tarefas', calendario: 'Agenda',
      habitos: 'Hábitos', rotina: 'Rotina Semanal', pomodoro: 'Foco (Pomodoro)'
    };
    topTitle.textContent = tabNames[currentOrgTab] || 'Organizador';

    const ctx = getOrgCtx();
    if (currentOrgTab === 'hoje') renderHoje(moduleView, ctx);
    else if (currentOrgTab === 'tarefas') renderTarefas(moduleView, ctx);
    else if (currentOrgTab === 'calendario') renderCalendario(moduleView, ctx);
    else if (currentOrgTab === 'habitos') renderHabitos(moduleView, ctx);
    else if (currentOrgTab === 'rotina') renderRotina(moduleView, ctx);
    else if (currentOrgTab === 'pomodoro') renderPomodoro(moduleView, ctx);
    return;
  }

  if (currentModule === 'biblia') {
    topTitle.textContent = 'Bíblia';
    renderBiblia(moduleView, state.biblia, (d) => saveModule('biblia', d));
  } else if (currentModule === 'livros') {
    topTitle.textContent = 'Livros';
    renderLivros(
      moduleView,
      state.livros,
      (d) => saveModule('livros', d),
      () => {
        state.org.bookConfig.logs = state.org.bookConfig.logs || {};
        state.org.bookConfig.logs[todayIso()] = true;
        saveModule('org', state.org, true);
      },
      getPhotoApi()
    );
  } else if (currentModule === 'evolucao') {
    topTitle.textContent = 'Evolução Física';
    const photoApi = getPhotoApi();
    renderEvolucao(moduleView, state.evolucao, {
      saveEvo: (d) => {
        state.evolucao = d;
        renderCurrent();
        saveModule('evolucao', state.evolucao);
      },
      ...photoApi,
      toast
    });
  } else {
    topTitle.textContent = 'Faculdade (UEM)';
    renderFaculdade(moduleView, state.faculdade, {
      org: state.org,
      saveFac: (d) => {
        state.faculdade = d;
        saveModule('faculdade', d);
      },
      syncExamTask,
      deleteExamTask,
      syncRoutine: syncRoutineFromFac,
      startStudyBlock: (bk) => {
        setPomodoroStudyBlock(bk);
        currentModule = 'org';
        currentOrgTab = 'pomodoro';
        renderCurrent();
        window.scrollTo(0, 0);
      },
      toast
    });
  }
}

moduleNav.querySelectorAll('.mod-nav-btn').forEach((btn) => {
  btn.onclick = () => {
    currentModule = btn.dataset.mod;
    renderCurrent();
    window.scrollTo(0, 0);
  };
});

orgTabsEl.querySelectorAll('.org-tab').forEach((btn) => {
  btn.onclick = () => {
    currentOrgTab = btn.dataset.tab;
    renderCurrent();
    window.scrollTo(0, 0);
  };
});

watchAuth((user) => {
  unsubs.forEach((u) => u());
  unsubs = [];
  currentUser = user;

  if (!user) {
    authView.classList.remove('hidden');
    appView.classList.add('hidden');
    return;
  }

  authView.classList.add('hidden');
  appView.classList.remove('hidden');
  setSyncStatus(navigator.onLine ? 'ok' : 'warn', navigator.onLine ? 'Sincronizado' : 'Modo offline');

  const orgRef = doc(db, 'users', user.uid, 'modules', 'organizer');
  unsubs.push(onSnapshot(orgRef, (snap) => {
    state.org = normalizeOrgData(snap.exists() ? snap.data() : null);
    if (!snap.exists()) setDoc(orgRef, { ...state.org, updatedAt: Date.now() }).catch(() => {});
    if (currentModule === 'org' && currentOrgTab !== 'pomodoro' && !isTasksModalOpen() && !isHabitsEditing()) renderCurrent();
  }));

  const bibliaRef = doc(db, 'users', user.uid, 'modules', 'biblia');
  unsubs.push(onSnapshot(bibliaRef, (snap) => {
    state.biblia = normalizeBibliaData(snap.exists() ? snap.data() : null);
    if (currentModule === 'biblia' && !isBibliaEditing()) renderCurrent();
    else if (currentModule === 'org' && (currentOrgTab === 'hoje' || currentOrgTab === 'habitos') && !isTasksModalOpen() && !isHabitsEditing()) renderCurrent();
  }));

  const livrosRef = doc(db, 'users', user.uid, 'modules', 'livros');
  unsubs.push(onSnapshot(livrosRef, (snap) => {
    state.livros = normalizeLivrosData(snap.exists() ? snap.data() : null);
    if (!snap.exists() || snap.data().version !== 2) setDoc(livrosRef, { ...state.livros, updatedAt: Date.now() }).catch(() => {});
    if (currentModule === 'livros' && !isLivrosEditing()) renderCurrent();
    else if (currentModule === 'org' && (currentOrgTab === 'hoje' || currentOrgTab === 'habitos') && !isTasksModalOpen() && !isHabitsEditing()) renderCurrent();
  }));

  const evoRef = doc(db, 'users', user.uid, 'modules', 'evolucao');
  unsubs.push(onSnapshot(evoRef, (snap) => {
    state.evolucao = normalizeEvolucaoData(snap.exists() ? snap.data() : null);
    if (!snap.exists()) setDoc(evoRef, { ...state.evolucao, updatedAt: Date.now() }).catch(() => {});
    if (currentModule === 'evolucao' && !isEvolucaoEditing()) renderCurrent();
    else if (currentModule === 'org' && (currentOrgTab === 'hoje' || currentOrgTab === 'habitos') && !isTasksModalOpen() && !isHabitsEditing()) renderCurrent();
  }));

  const facRef = doc(db, 'users', user.uid, 'modules', 'faculdade');
  unsubs.push(onSnapshot(facRef, (snap) => {
    state.faculdade = normalizeFaculdadeData(snap.exists() ? snap.data() : null);
    if (!snap.exists()) setDoc(facRef, { ...state.faculdade, updatedAt: Date.now() }).catch(() => {});
    if (currentModule === 'faculdade' && !isFaculdadeEditing()) renderCurrent();
    else if (currentModule === 'org' && (currentOrgTab === 'hoje' || currentOrgTab === 'pomodoro') && !isTasksModalOpen()) renderCurrent();
  }));

  currentModule = 'org';
  currentOrgTab = 'hoje';
  renderCurrent();
});
