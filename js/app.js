import { db, loginEmail, logout, watchAuth, doc, onSnapshot, setDoc } from './firebase.js';
import { renderBiblia, normalizeBibliaData, isBibliaEditing } from './biblia.js';
import { renderLivros, getInitialLivrosData, isLivrosEditing } from './livros.js';
import { normalizeOrgData } from './org-data.js';
import { renderHoje, renderTarefas, renderCalendario, isTasksModalOpen } from './org-tasks-cal.js';
import { renderHabitos, renderRotina, isHabitsEditing } from './org-habits-routine.js';
import { renderPomodoro, setPomodoroTask } from './org-pomodoro.js';

const authView = document.getElementById('authView');
const appView = document.getElementById('appView');
const moduleView = document.getElementById('moduleView');
const topTitle = document.getElementById('topTitle');
const syncDot = document.getElementById('syncDot');
const syncText = document.getElementById('syncText');
const themeBtn = document.getElementById('themeBtn');
const toastEl = document.getElementById('toast');
const orgTabsEl = document.getElementById('orgTabs');
const moduleSelect = document.getElementById('moduleSelect');

let currentUser = null;
let currentModule = 'org';
let currentOrgTab = 'hoje';
let unsubs = [];

const state = {
  biblia: normalizeBibliaData(null),
  livros: getInitialLivrosData(),
  org: normalizeOrgData(null)
};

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
  themeBtn.textContent = dark ? '☀️' : '🌙';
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

async function saveModule(modName, payload, silent = false) {
  if (!currentUser) return;
  state[modName] = payload;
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

function getOrgCtx() {
  return {
    org: state.org,
    biblia: state.biblia,
    saveOrg: () => {
      renderCurrent();
      saveModule('org', state.org);
    },
    saveBiblia: (newBib) => {
      state.biblia = newBib;
      renderCurrent();
      saveModule('biblia', state.biblia);
    },
    startPomodoro: (task) => {
      setPomodoroTask(task);
      currentModule = 'org';
      currentOrgTab = 'pomodoro';
      renderCurrent();
    },
    toast
  };
}

function renderCurrent() {
  moduleSelect.value = currentModule;
  orgTabsEl.classList.toggle('hidden', currentModule !== 'org');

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
    renderLivros(moduleView, state.livros, (d) => saveModule('livros', d));
  } else {
    topTitle.textContent = 'Faculdade (UEM)';
    moduleView.innerHTML = `
      <div class="soon-box">
        <h2>🎓 Faculdade (UEM)</h2>
        <p class="sub">Próxima etapa! A lista "Faculdade (UEM)" já está conectada nas suas Tarefas, Agenda e Pomodoro.</p>
      </div>
    `;
  }
}

moduleSelect.onchange = () => {
  currentModule = moduleSelect.value;
  renderCurrent();
  window.scrollTo(0, 0);
};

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
    if (!snap.exists()) {
      setDoc(orgRef, { ...state.org, updatedAt: Date.now() }).catch(() => {});
    }
    if (currentModule === 'org' && currentOrgTab !== 'pomodoro' && !isTasksModalOpen() && !isHabitsEditing()) {
      renderCurrent();
    }
  }));

  const bibliaRef = doc(db, 'users', user.uid, 'modules', 'biblia');
  unsubs.push(onSnapshot(bibliaRef, (snap) => {
    state.biblia = normalizeBibliaData(snap.exists() ? snap.data() : null);
    if (currentModule === 'biblia' && !isBibliaEditing()) renderCurrent();
    else if (currentModule === 'org' && currentOrgTab === 'hoje' && !isTasksModalOpen()) renderCurrent();
  }));

  const livrosRef = doc(db, 'users', user.uid, 'modules', 'livros');
  unsubs.push(onSnapshot(livrosRef, (snap) => {
    if (snap.exists() && Array.isArray(snap.data().cycles)) {
      state.livros = { cycles: snap.data().cycles };
    } else {
      state.livros = getInitialLivrosData();
      setDoc(livrosRef, { ...state.livros, updatedAt: Date.now() }).catch(() => {});
    }
    if (currentModule === 'livros' && !isLivrosEditing()) renderCurrent();
  }));

  currentModule = 'org';
  currentOrgTab = 'hoje';
  renderCurrent();
});
