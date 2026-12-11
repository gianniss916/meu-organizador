import { db, loginEmail, logout, watchAuth, doc, onSnapshot, setDoc } from './firebase.js';
import { renderBiblia, getBibliaSummary, normalizeBibliaData, isBibliaEditing } from './biblia.js';
import { renderLivros, getLivrosSummary, getInitialLivrosData, isLivrosEditing } from './livros.js';

const authView = document.getElementById('authView');
const appView = document.getElementById('appView');
const homeView = document.getElementById('homeView');
const moduleView = document.getElementById('moduleView');
const backBtn = document.getElementById('backBtn');
const topTitle = document.getElementById('topTitle');
const syncDot = document.getElementById('syncDot');
const syncText = document.getElementById('syncText');
const themeBtn = document.getElementById('themeBtn');
const toastEl = document.getElementById('toast');

let currentUser = null;
let currentRoute = 'home';
let unsubs = [];

const state = {
  biblia: normalizeBibliaData(null),
  livros: getInitialLivrosData()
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

async function saveModule(modName, payload) {
  if (!currentUser) return;
  state[modName] = payload;
  updateHomeStats();
  setSyncStatus('warn', 'Salvando...');
  try {
    await setDoc(doc(db, 'users', currentUser.uid, 'modules', modName), {
      ...payload,
      updatedAt: Date.now()
    });
    setSyncStatus(navigator.onLine ? 'ok' : 'warn', navigator.onLine ? 'Sincronizado' : 'Salvo offline');
    toast('Salvo!');
  } catch (err) {
    setSyncStatus('warn', 'Erro ao sincronizar');
  }
}

function updateHomeStats() {
  const bibInfo = getBibliaSummary(state.biblia);
  const statBibEl = document.getElementById('statBiblia');
  statBibEl.innerHTML = '';
  const line1 = document.createElement('div');
  line1.textContent = bibInfo.stat;
  statBibEl.appendChild(line1);
  if (bibInfo.next) {
    const line2 = document.createElement('div');
    line2.className = 'mod-next';
    line2.textContent = bibInfo.next;
    statBibEl.appendChild(line2);
  }
  document.getElementById('statLivros').textContent = getLivrosSummary(state.livros);
}

function openRoute(route) {
  currentRoute = route;
  if (route === 'home') {
    homeView.classList.remove('hidden');
    moduleView.classList.add('hidden');
    backBtn.classList.add('hidden');
    topTitle.textContent = 'Meu Organizador';
    updateHomeStats();
    return;
  }

  homeView.classList.add('hidden');
  moduleView.classList.remove('hidden');
  backBtn.classList.remove('hidden');

  if (route === 'biblia') {
    topTitle.textContent = 'Bíblia';
    renderBiblia(moduleView, state.biblia, (d) => saveModule('biblia', d));
  } else if (route === 'livros') {
    topTitle.textContent = 'Livros';
    renderLivros(moduleView, state.livros, (d) => saveModule('livros', d));
  } else {
    const names = { hoje: 'Hoje & Hábitos', faculdade: 'Faculdade (UEM)', pomodoro: 'Pomodoro' };
    topTitle.textContent = names[route] || 'Módulo';
    moduleView.innerHTML = `
      <div class="soon-box">
        <h2>${names[route]}</h2>
        <p class="sub">Espaço reservado na Base. Vamos desenhar e ligar este módulo na próxima etapa!</p>
      </div>
    `;
  }
  window.scrollTo(0, 0);
}

backBtn.onclick = () => openRoute('home');
document.querySelectorAll('.mod-card').forEach((card) => {
  card.onclick = () => openRoute(card.dataset.route);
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

  const bibliaRef = doc(db, 'users', user.uid, 'modules', 'biblia');
  unsubs.push(onSnapshot(bibliaRef, (snap) => {
    state.biblia = normalizeBibliaData(snap.exists() ? snap.data() : null);
    updateHomeStats();
    if (currentRoute === 'biblia' && !isBibliaEditing()) {
      renderBiblia(moduleView, state.biblia, (d) => saveModule('biblia', d));
    }
  }));

  const livrosRef = doc(db, 'users', user.uid, 'modules', 'livros');
  unsubs.push(onSnapshot(livrosRef, (snap) => {
    if (snap.exists() && Array.isArray(snap.data().cycles)) {
      state.livros = { cycles: snap.data().cycles };
    } else {
      state.livros = getInitialLivrosData();
      setDoc(livrosRef, { ...state.livros, updatedAt: Date.now() }).catch(() => {});
    }
    updateHomeStats();
    if (currentRoute === 'livros' && !isLivrosEditing()) {
      renderLivros(moduleView, state.livros, (d) => saveModule('livros', d));
    }
  }));

  openRoute('home');
});
