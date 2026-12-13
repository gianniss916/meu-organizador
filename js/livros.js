const DEFAULT_THEMES = [
  'Teologia', 'Filosofia', 'Política', 'História',
  'Clássicos', 'Ficção / Narrativa', 'Outros'
];

const OLD_SEED = [
  { tipo: 'Não ficção', eixo: 'Fé & Vida Cristã', titulo: 'Da Liberdade Cristã', autor: 'Martinho Lutero', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Fé & Vida Cristã', titulo: 'O Peregrino', autor: 'John Bunyan', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Filosofia & Virtude', titulo: 'Apologia de Sócrates', autor: 'Platão', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Filosofia & Virtude', titulo: 'Antígona', autor: 'Sófocles', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Política & Social', titulo: 'O Príncipe', autor: 'Maquiavel', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Política & Social', titulo: 'Macbeth', autor: 'Shakespeare', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Fé & Vida Cristã', titulo: 'A Verdadeira Vida Cristã', autor: 'João Calvino', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Fé & Vida Cristã', titulo: 'Crime e Castigo', autor: 'Fiódor Dostoiévski', b: true, r: false },
  { tipo: 'Não ficção', eixo: 'Filosofia & Virtude', titulo: 'Ética a Nicômaco (Livros I e II)', autor: 'Aristóteles', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Filosofia & Virtude', titulo: 'A Morte de Ivan Ilitch', autor: 'Lev Tolstói', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Política & Social', titulo: 'Segundo Tratado sobre o Governo', autor: 'John Locke', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Política & Social', titulo: '1984', autor: 'George Orwell', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Fé & Vida Cristã', titulo: 'Confissões', autor: 'Santo Agostinho', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Fé & Vida Cristã', titulo: 'O Médico e o Monstro', autor: 'Robert Louis Stevenson', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Filosofia & Virtude', titulo: 'A República (Seleção da Caverna e da Alma)', autor: 'Platão', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Filosofia & Virtude', titulo: 'O Senhor das Moscas', autor: 'William Golding', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Política & Social', titulo: 'A Democracia na América (Capítulos essenciais)', autor: 'Alexis de Tocqueville', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Política & Social', titulo: 'Os Miseráveis', autor: 'Victor Hugo', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Fé & Vida Cristã', titulo: 'Calvinismo', autor: 'Abraham Kuyper', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Fé & Vida Cristã', titulo: 'Os Irmãos Karamázov', autor: 'Fiódor Dostoiévski', b: false, r: false },
  { tipo: 'Não ficção', eixo: 'Política & Social', titulo: 'Reflexões sobre a Revolução na França', autor: 'Edmund Burke', b: false, r: false },
  { tipo: 'Ficção', eixo: 'Política & Social', titulo: 'Ilíada', autor: 'Homero', b: false, r: false }
];

let activeTab = 'reading';
let libStatusFilter = 'all';
let libThemeFilter = 'all';
let libYearFilter = 'all';
let sortMode = 'az'; // 'az' | 'za' | 'recent' | 'year' | 'manual'
let searchText = '';
let wishThemeFilter = 'all';
let editingModal = false;

function uid() { return 'bk-' + Math.random().toString(36).slice(2, 10); }

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function mapOldThemes(eixo, tipo) {
  const th = [];
  if (eixo === 'Fé & Vida Cristã') th.push('Teologia');
  else if (eixo === 'Filosofia & Virtude') th.push('Filosofia');
  else if (eixo === 'Política & Social') th.push('Política');
  if (tipo === 'Ficção') th.push('Ficção / Narrativa', 'Clássicos');
  return th.length ? th : ['Outros'];
}

function convertOldBooks(list) {
  const curY = new Date().getFullYear();
  return list.map((b) => ({
    id: uid(),
    title: b.titulo || 'Sem título',
    author: b.autor || '',
    themes: mapOldThemes(b.eixo, b.tipo),
    status: b.r ? 'library' : (b.b ? 'library' : 'wishlist'),
    readCount: b.r ? 1 : 0,
    readYears: b.r ? [curY] : [],
    completions: [],
    totalPages: 0,
    currentPage: 0,
    lastReadDate: ''
  }));
}

export function getInitialLivrosData() {
  return {
    version: 2,
    themes: [...DEFAULT_THEMES],
    goalYear: 0,
    pageLogs: {},
    books: convertOldBooks(OLD_SEED)
  };
}

export function normalizeLivrosData(raw) {
  if (raw && raw.version === 2 && Array.isArray(raw.books)) {
    return {
      version: 2,
      themes: Array.isArray(raw.themes) && raw.themes.length ? raw.themes : [...DEFAULT_THEMES],
      goalYear: Number(raw.goalYear) || 0,
      pageLogs: raw.pageLogs || {},
      books: raw.books
    };
  }
  if (raw && Array.isArray(raw.cycles)) {
    const flat = raw.cycles.flatMap((c) => (c.stages || []).flatMap((s) => s.books || []));
    return {
      version: 2,
      themes: [...DEFAULT_THEMES],
      goalYear: 0,
      pageLogs: {},
      books: convertOldBooks(flat.length ? flat : OLD_SEED)
    };
  }
  return getInitialLivrosData();
}

export function isLivrosEditing() {
  return editingModal;
}

function countReadsInYear(book, year) {
  const comps = (book.completions || []).filter((c) => c.year === year).length;
  if (comps > 0) return comps;
  return (book.readYears || []).includes(year) ? 1 : 0;
}

function sortBooks(list) {
  if (sortMode === 'recent' || sortMode === 'manual') return [...list];
  if (sortMode === 'az') {
    return [...list].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' }));
  }
  if (sortMode === 'za') {
    return [...list].sort((a, b) => b.title.localeCompare(a.title, 'pt-BR', { sensitivity: 'base' }));
  }
  if (sortMode === 'year') {
    return [...list].sort((a, b) => {
      const ya = Math.max(0, ...(a.readYears || [0]));
      const yb = Math.max(0, ...(b.readYears || [0]));
      if (yb !== ya) return yb - ya;
      return a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' });
    });
  }
  return [...list];
}

function moveBookInArray(data, bookId, dir) {
  const idx = data.books.findIndex((b) => b.id === bookId);
  if (idx < 0) return;
  const targetStatus = data.books[idx].status;
  let swapIdx = idx + dir;
  while (swapIdx >= 0 && swapIdx < data.books.length) {
    const st = data.books[swapIdx].status;
    if (st === targetStatus || (targetStatus !== 'wishlist' && st !== 'wishlist')) {
      [data.books[idx], data.books[swapIdx]] = [data.books[swapIdx], data.books[idx]];
      return;
    }
    swapIdx += dir;
  }
}

function makeSortSelect(onChange) {
  const sel = document.createElement('select');
  sel.className = 'inp';
  sel.style.width = 'auto';
  [
    ['az', 'Ordem: A–Z'],
    ['za', 'Ordem: Z–A'],
    ['recent', 'Mais recentes'],
    ['year', 'Por ano lido'],
    ['manual', 'Personalizada (↑ ↓)']
  ].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (sortMode === v) o.selected = true;
    sel.appendChild(o);
  });
  sel.onchange = () => { sortMode = sel.value; onChange(); };
  return sel;
}

function openBookModal(data, opts, onSave) {
  editingModal = true;
  const isNew = !opts.book;
  const b = opts.book ? JSON.parse(JSON.stringify(opts.book)) : {
    id: uid(),
    title: '',
    author: '',
    themes: [],
    status: opts.defaultStatus || 'library',
    readCount: 0,
    readYears: [],
    completions: [],
    totalPages: 0,
    currentPage: 0,
    lastReadDate: ''
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editingModal = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = isNew ? 'Adicionar Livro' : 'Editar Livro';

  const inTitle = document.createElement('input');
  inTitle.className = 'inp'; inTitle.placeholder = 'Título do livro'; inTitle.value = b.title;

  const inAuthor = document.createElement('input');
  inAuthor.className = 'inp'; inAuthor.placeholder = 'Autor'; inAuthor.value = b.author;

  const rowStatus = document.createElement('div');
  rowStatus.className = 'edit-row';
  const selStatus = document.createElement('select');
  selStatus.className = 'inp';
  [
    ['reading', '📖 Lendo agora'],
    ['library', '🏛️ Na Biblioteca'],
    ['wishlist', '🛒 Quero ter']
  ].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (b.status === v) o.selected = true;
    selStatus.appendChild(o);
  });

  const inTotalP = document.createElement('input');
  inTotalP.type = 'number'; inTotalP.min = '0'; inTotalP.className = 'inp';
  inTotalP.placeholder = 'Total de páginas (opcional)';
  inTotalP.value = b.totalPages || '';
  rowStatus.append(selStatus, inTotalP);

  const rowHist = document.createElement('div');
  rowHist.className = 'edit-row';
  const inCount = document.createElement('input');
  inCount.type = 'number'; inCount.min = '0'; inCount.className = 'inp';
  inCount.placeholder = 'Vezes lido (ex: 1)';
  inCount.value = b.readCount || '';

  const inYears = document.createElement('input');
  inYears.className = 'inp';
  inYears.placeholder = 'Anos que leu (ex: 2025, 2026)';
  inYears.value = (b.readYears || []).join(', ');
  rowHist.append(inCount, inYears);

  const thLbl = document.createElement('div');
  thLbl.className = 'sub';
  thLbl.textContent = 'Temas (pode escolher vários):';
  const thGrid = document.createElement('div');
  thGrid.className = 'theme-chips';
  const selectedThemes = new Set(b.themes || []);

  const renderThemeChips = () => {
    thGrid.innerHTML = '';
    data.themes.forEach((th) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab' + (selectedThemes.has(th) ? ' active' : '');
      btn.textContent = th;
      btn.onclick = () => {
        if (selectedThemes.has(th)) selectedThemes.delete(th);
        else selectedThemes.add(th);
        renderThemeChips();
      };
      thGrid.appendChild(btn);
    });
    const addTh = document.createElement('button');
    addTh.type = 'button'; addTh.className = 'tab'; addTh.textContent = '+ Tema';
    addTh.onclick = () => {
      const n = prompt('Nome do novo tema:');
      if (!n || !n.trim()) return;
      const clean = n.trim();
      if (!data.themes.includes(clean)) data.themes.push(clean);
      selectedThemes.add(clean);
      renderThemeChips();
    };
    thGrid.appendChild(addTh);
  };
  renderThemeChips();

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  if (!isNew) {
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn danger'; del.textContent = 'Excluir';
    del.onclick = () => {
      data.books = data.books.filter((x) => x.id !== b.id);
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
    b.title = inTitle.value.trim();
    b.author = inAuthor.value.trim();
    b.status = selStatus.value;
    b.totalPages = Math.max(0, Number(inTotalP.value) || 0);
    b.themes = [...selectedThemes];

    const yrs = inYears.value
      .split(/[,;\s]+/)
      .map((x) => Number(x.trim()))
      .filter((n) => n >= 2000 && n <= 2100);
    b.readYears = [...new Set(yrs)].sort();
    b.readCount = Math.max(0, Number(inCount.value) || 0);
    if (b.readYears.length && b.readCount === 0) b.readCount = b.readYears.length;

    if (isNew) data.books.unshift(b);
    else {
      const idx = data.books.findIndex((x) => x.id === b.id);
      if (idx >= 0) data.books[idx] = b;
    }
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(h, inTitle, inAuthor, rowStatus, rowHist, thLbl, thGrid, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inTitle.focus();
}

function openBatchImportModal(data, onSave) {
  editingModal = true;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editingModal = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = 'Importar Lista de Livros';
  const sub = document.createElement('div');
  sub.className = 'sub';
  sub.textContent = 'Cole um JSON ou 1 livro por linha no formato: Título | Autor | Temas (separados por vírgula) | Ano (ou "Não lido")';

  const ta = document.createElement('textarea');
  ta.className = 'inp';
  ta.rows = 7;
  ta.placeholder = 'Noites Brancas | Fiódor Dostoiévski | Clássicos, Ficção / Narrativa | 2025';

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const impBtn = document.createElement('button');
  impBtn.type = 'button'; impBtn.className = 'btn primary'; impBtn.textContent = 'Importar';
  impBtn.onclick = () => {
    const raw = ta.value.trim();
    if (!raw) return;
    try {
      let added = 0;
      if (raw.startsWith('[') || raw.startsWith('{')) {
        const parsed = JSON.parse(raw);
        const arr = Array.isArray(parsed) ? parsed : (parsed.books || []);
        arr.forEach((it) => {
          if (!it.title) return;
          const ths = Array.isArray(it.themes) && it.themes.length ? it.themes : ['Outros'];
          ths.forEach((t) => { if (!data.themes.includes(t)) data.themes.push(t); });
          const yrs = Array.isArray(it.readYears) ? it.readYears : [];
          data.books.unshift({
            id: uid(),
            title: String(it.title).trim(),
            author: String(it.author || '').trim(),
            themes: ths,
            status: it.status || 'library',
            readCount: Number(it.readCount) || yrs.length || 0,
            readYears: yrs,
            completions: Array.isArray(it.completions) ? it.completions : [],
            totalPages: Number(it.totalPages) || 0,
            currentPage: Number(it.currentPage) || 0,
            lastReadDate: ''
          });
          added++;
        });
      } else {
        raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line) => {
          const parts = line.split('|').map((s) => s.trim());
          const title = parts[0];
          if (!title) return;
          const author = parts[1] || '';
          const ths = parts[2] ? parts[2].split(',').map((s) => s.trim()).filter(Boolean) : ['Outros'];
          ths.forEach((t) => { if (!data.themes.includes(t)) data.themes.push(t); });
          const yearRaw = parts[3] || '';
          const yrs = yearRaw.match(/\d{4}/g)?.map(Number) || [];
          const isWish = /comprar|desejo|quero/i.test(yearRaw);
          data.books.unshift({
            id: uid(),
            title,
            author,
            themes: ths,
            status: isWish ? 'wishlist' : 'library',
            readCount: yrs.length,
            readYears: yrs,
            completions: [],
            totalPages: 0,
            currentPage: 0,
            lastReadDate: ''
          });
          added++;
        });
      }
      if (!added) { alert('Nenhum livro válido encontrado.'); return; }
      close(); onSave();
    } catch (e) {
      alert('Erro ao importar: ' + e.message);
    }
  };
  foot.append(cancel, impBtn);
  box.append(h, sub, ta, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

export function renderLivros(container, rawData, onSave, onReadToday) {
  const data = normalizeLivrosData(rawData);
  const today = todayIso();
  const curYear = new Date().getFullYear();
  const curMonth = today.slice(0, 7);

  container.innerHTML = '';

  const save = (rerender = true) => {
    onSave(data);
    if (rerender) renderLivros(container, data, onSave, onReadToday);
  };

  const readingCount = data.books.filter((b) => b.status === 'reading').length;
  const libraryCount = data.books.filter((b) => b.status === 'library' || b.status === 'reading').length;
  const wishCount = data.books.filter((b) => b.status === 'wishlist').length;

  const top = document.createElement('div');
  top.className = 'mod-top';
  top.innerHTML = `<div><h1>📚 Livros</h1><div class="sub">${libraryCount} na estante · ${readingCount} lendo agora · ${wishCount} na lista de compras</div></div>`;

  const topBtns = document.createElement('div');
  topBtns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
  const addBtn = document.createElement('button');
  addBtn.className = 'btn primary';
  addBtn.textContent = '+ Novo Livro';
  addBtn.onclick = () => openBookModal(data, { defaultStatus: activeTab === 'wishlist' ? 'wishlist' : activeTab === 'reading' ? 'reading' : 'library' }, () => save(true));

  const impBtn = document.createElement('button');
  impBtn.className = 'btn';
  impBtn.textContent = '📋 Importar lista';
  impBtn.onclick = () => openBatchImportModal(data, () => save(true));

  topBtns.append(addBtn, impBtn);
  top.appendChild(topBtns);
  container.appendChild(top);

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['reading', `📖 Lendo agora (${readingCount})`],
    ['library', `🏛️ Biblioteca (${libraryCount})`],
    ['wishlist', `🛒 Quero ter (${wishCount})`],
    ['stats', '📊 Resumo']
  ].forEach(([k, lbl]) => {
    const b = document.createElement('button');
    b.className = 'tab' + (activeTab === k ? ' active' : '');
    b.textContent = lbl;
    b.onclick = () => { activeTab = k; renderLivros(container, data, onSave, onReadToday); };
    tabs.appendChild(b);
  });
  container.appendChild(tabs);

  // ============ ABA 1: LENDO AGORA ============
  if (activeTab === 'reading') {
    const reading = sortBooks(data.books.filter((b) => b.status === 'reading'));
    if (!reading.length) {
      const box = document.createElement('div');
      box.className = 'soon-box';
      box.innerHTML = '<div class="sub">Você não marcou nenhum livro em leitura no momento. Adicione um novo ou escolha na Biblioteca!</div>';
      container.appendChild(box);
      return;
    }

    const sortRow = document.createElement('div');
    sortRow.style.cssText = 'display:flex; justify-content:flex-end; margin-bottom:10px;';
    sortRow.appendChild(makeSortSelect(() => renderLivros(container, data, onSave, onReadToday)));
    container.appendChild(sortRow);

    const grid = document.createElement('div');
    grid.className = 'books-grid';
    reading.forEach((b) => {
      const card = document.createElement('div');
      card.className = 'book-card';

      const bRow = document.createElement('div');
      bRow.className = 'badge-row';
      (b.themes || []).forEach((t) => {
        const sp = document.createElement('span');
        sp.className = 'badge type';
        sp.textContent = t;
        bRow.appendChild(sp);
      });

      const titleDiv = document.createElement('div');
      titleDiv.className = 'book-title';
      titleDiv.appendChild(document.createTextNode(b.title));
      if (b.author) {
        const aSpan = document.createElement('span');
        aSpan.className = 'author';
        aSpan.textContent = ` — ${b.author}`;
        titleDiv.appendChild(aSpan);
      }
      card.append(bRow, titleDiv);

      const progBox = document.createElement('div');
      progBox.className = 'book-prog-box';

      if (b.totalPages > 0) {
        const pct = Math.min(100, Math.round(((b.currentPage || 0) / b.totalPages) * 100));
        const lbl = document.createElement('div');
        lbl.className = 'progress-label';
        lbl.innerHTML = `<span>Pág. ${b.currentPage || 0} de ${b.totalPages}</span><span>${pct}%</span>`;
        const bar = document.createElement('div');
        bar.className = 'progress-bar';
        bar.innerHTML = `<div class="progress-fill read" style="width:${pct}%"></div>`;
        progBox.append(lbl, bar);
      }

      const pgRow = document.createElement('div');
      pgRow.className = 'book-pg-row';
      const pgLbl = document.createElement('span');
      pgLbl.className = 'sub';
      pgLbl.textContent = b.totalPages > 0 ? 'Página atual:' : 'Página/progresso (opcional):';
      const inPg = document.createElement('input');
      inPg.type = 'number'; inPg.min = '0'; inPg.className = 'inp';
      inPg.style.width = '90px';
      inPg.value = b.currentPage || '';
      const savePgBtn = document.createElement('button');
      savePgBtn.className = 'btn mini';
      savePgBtn.textContent = 'Atualizar';
      savePgBtn.onclick = () => {
        const newPg = Math.max(0, Number(inPg.value) || 0);
        const oldPg = b.currentPage || 0;
        if (newPg > oldPg) {
          data.pageLogs[today] = (data.pageLogs[today] || 0) + (newPg - oldPg);
        }
        b.currentPage = newPg;
        b.lastReadDate = today;
        if (onReadToday) onReadToday();
        save(true);
      };
      pgRow.append(pgLbl, inPg, savePgBtn);
      progBox.appendChild(pgRow);
      card.appendChild(progBox);

      const foot = document.createElement('div');
      foot.className = 'card-foot';
      const readToday = b.lastReadDate === today;

      const btnReadToday = document.createElement('button');
      btnReadToday.className = 'btn mini' + (readToday ? ' on' : '');
      btnReadToday.textContent = readToday ? '✓ Lido hoje' : '✓ Li hoje';
      btnReadToday.onclick = () => {
        b.lastReadDate = today;
        if (onReadToday) onReadToday();
        save(true);
      };

      const btnFinish = document.createElement('button');
      btnFinish.className = 'btn mini primary';
      btnFinish.textContent = '🎉 Concluir livro';
      btnFinish.onclick = () => {
        if (b.totalPages > 0 && (b.currentPage || 0) < b.totalPages) {
          data.pageLogs[today] = (data.pageLogs[today] || 0) + (b.totalPages - (b.currentPage || 0));
        }
        b.readCount = (b.readCount || 0) + 1;
        b.readYears = b.readYears || [];
        if (!b.readYears.includes(curYear)) b.readYears.push(curYear);
        b.readYears.sort();
        b.completions = b.completions || [];
        b.completions.push({ year: curYear, month: curMonth });
        b.status = 'library';
        b.currentPage = 0;
        b.lastReadDate = today;
        if (onReadToday) onReadToday();
        save(true);
      };

      const btnPause = document.createElement('button');
      btnPause.className = 'btn mini';
      btnPause.textContent = 'Pausar';
      btnPause.onclick = () => { b.status = 'library'; save(true); };

      const btnEdit = document.createElement('button');
      btnEdit.className = 'btn mini';
      btnEdit.textContent = 'Editar';
      btnEdit.onclick = () => openBookModal(data, { book: b }, () => save(true));

      foot.append(btnReadToday, btnFinish, btnPause, btnEdit);
      if (sortMode === 'manual') {
        const up = document.createElement('button'); up.className = 'btn mini'; up.textContent = '↑';
        up.onclick = () => { moveBookInArray(data, b.id, -1); save(true); };
        const dn = document.createElement('button'); dn.className = 'btn mini'; dn.textContent = '↓';
        dn.onclick = () => { moveBookInArray(data, b.id, 1); save(true); };
        foot.append(up, dn);
      }
      card.appendChild(foot);
      grid.appendChild(card);
    });
    container.appendChild(grid);
    return;
  }

  // ============ ABA 2: MINHA BIBLIOTECA ============
  if (activeTab === 'library') {
    const owned = data.books.filter((b) => b.status === 'library' || b.status === 'reading');

    const searchRow = document.createElement('div');
    searchRow.className = 'lib-search-row';
    const inSearch = document.createElement('input');
    inSearch.className = 'inp';
    inSearch.placeholder = '🔍 Buscar por título ou autor...';
    inSearch.value = searchText;

    const allYears = [...new Set(owned.flatMap((b) => b.readYears || []))].sort((a, b) => b - a);
    const selYear = document.createElement('select');
    selYear.className = 'inp';
    selYear.style.width = 'auto';
    const oyAll = document.createElement('option'); oyAll.value = 'all'; oyAll.textContent = 'Ano: Todos';
    selYear.appendChild(oyAll);
    allYears.forEach((y) => {
      const o = document.createElement('option');
      o.value = String(y); o.textContent = `Lido em ${y}`;
      if (libYearFilter === String(y)) o.selected = true;
      selYear.appendChild(o);
    });
    selYear.onchange = () => { libYearFilter = selYear.value; renderLivros(container, data, onSave, onReadToday); };

    searchRow.append(inSearch, selYear, makeSortSelect(() => renderLivros(container, data, onSave, onReadToday)));
    container.appendChild(searchRow);

    const stTabs = document.createElement('div');
    stTabs.className = 'tabs';
    stTabs.style.marginBottom = '8px';
    [['all', 'Todos'], ['read', 'Já li'], ['unread', 'Tenho, não li'], ['reading', 'Lendo agora']].forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (libStatusFilter === k ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { libStatusFilter = k; renderLivros(container, data, onSave, onReadToday); };
      stTabs.appendChild(b);
    });
    container.appendChild(stTabs);

    const thTabs = document.createElement('div');
    thTabs.className = 'tabs';
    [['all', 'Todos os temas'], ...data.themes.map((t) => [t, t])].forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (libThemeFilter === k ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { libThemeFilter = k; renderLivros(container, data, onSave, onReadToday); };
      thTabs.appendChild(b);
    });
    container.appendChild(thTabs);

    const listWrap = document.createElement('div');
    container.appendChild(listWrap);

    const renderOwnedList = () => {
      listWrap.innerHTML = '';
      const q = searchText.trim().toLowerCase();
      const filtered = sortBooks(owned.filter((b) => {
        if (q && !b.title.toLowerCase().includes(q) && !(b.author || '').toLowerCase().includes(q)) return false;
        if (libStatusFilter === 'read' && !(b.readCount > 0)) return false;
        if (libStatusFilter === 'unread' && (b.readCount > 0 || b.status === 'reading')) return false;
        if (libStatusFilter === 'reading' && b.status !== 'reading') return false;
        if (libThemeFilter !== 'all' && !(b.themes || []).includes(libThemeFilter)) return false;
        if (libYearFilter !== 'all' && !(b.readYears || []).includes(Number(libYearFilter))) return false;
        return true;
      }));

      if (!filtered.length) {
        const emp = document.createElement('div');
        emp.className = 'soon-box';
        emp.innerHTML = '<div class="sub">Nenhum livro encontrado com esses filtros.</div>';
        listWrap.appendChild(emp);
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'books-grid';
      filtered.forEach((b) => {
        const card = document.createElement('div');
        card.className = 'book-card';

        const bRow = document.createElement('div');
        bRow.className = 'badge-row';
        (b.themes || []).forEach((t) => {
          const sp = document.createElement('span');
          sp.className = 'badge type';
          sp.textContent = t;
          bRow.appendChild(sp);
        });

        const titleDiv = document.createElement('div');
        titleDiv.className = 'book-title';
        titleDiv.appendChild(document.createTextNode(b.title));
        if (b.author) {
          const aSpan = document.createElement('span');
          aSpan.className = 'author';
          aSpan.textContent = ` — ${b.author}`;
          titleDiv.appendChild(aSpan);
        }

        const stLine = document.createElement('div');
        stLine.className = 'book-status-line';
        if (b.status === 'reading') {
          stLine.textContent = '📖 Lendo agora';
        } else if (b.readCount > 0) {
          const yrs = b.readYears?.length ? ` (${b.readYears.join(', ')})` : '';
          stLine.textContent = `✓ Lido ${b.readCount}x${yrs}`;
          stLine.classList.add('read');
        } else {
          stLine.textContent = '📚 Na estante (não lido)';
        }

        const foot = document.createElement('div');
        foot.className = 'card-foot';

        if (b.status !== 'reading') {
          const startBtn = document.createElement('button');
          startBtn.className = 'btn mini primary';
          startBtn.textContent = b.readCount > 0 ? '🔁 Reler' : '📖 Começar a ler';
          startBtn.onclick = () => {
            b.status = 'reading';
            activeTab = 'reading';
            save(true);
          };
          foot.appendChild(startBtn);
        }

        const edBtn = document.createElement('button');
        edBtn.className = 'btn mini';
        edBtn.textContent = 'Editar';
        edBtn.onclick = () => openBookModal(data, { book: b }, () => save(true));
        foot.appendChild(edBtn);

        if (sortMode === 'manual') {
          const up = document.createElement('button'); up.className = 'btn mini'; up.textContent = '↑';
          up.onclick = () => { moveBookInArray(data, b.id, -1); save(true); };
          const dn = document.createElement('button'); dn.className = 'btn mini'; dn.textContent = '↓';
          dn.onclick = () => { moveBookInArray(data, b.id, 1); save(true); };
          foot.append(up, dn);
        }

        card.append(bRow, titleDiv, stLine, foot);
        grid.appendChild(card);
      });
      listWrap.appendChild(grid);
    };

    inSearch.oninput = () => { searchText = inSearch.value; renderOwnedList(); };
    renderOwnedList();
    return;
  }

  // ============ ABA 3: QUERO TER ============
  if (activeTab === 'wishlist') {
    const wish = data.books.filter((b) => b.status === 'wishlist');

    const ctrlRow = document.createElement('div');
    ctrlRow.className = 'lib-search-row';
    const inSearch = document.createElement('input');
    inSearch.className = 'inp';
    inSearch.placeholder = '🔍 Buscar na lista de compras...';
    inSearch.value = searchText;
    ctrlRow.append(inSearch, makeSortSelect(() => renderLivros(container, data, onSave, onReadToday)));
    container.appendChild(ctrlRow);

    const thTabs = document.createElement('div');
    thTabs.className = 'tabs';
    [['all', 'Todos os temas'], ...data.themes.map((t) => [t, t])].forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (wishThemeFilter === k ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { wishThemeFilter = k; renderLivros(container, data, onSave, onReadToday); };
      thTabs.appendChild(b);
    });
    container.appendChild(thTabs);

    const listWrap = document.createElement('div');
    container.appendChild(listWrap);

    const renderWishList = () => {
      listWrap.innerHTML = '';
      const q = searchText.trim().toLowerCase();
      const filtered = sortBooks(wish.filter((b) => {
        if (q && !b.title.toLowerCase().includes(q) && !(b.author || '').toLowerCase().includes(q)) return false;
        if (wishThemeFilter !== 'all' && !(b.themes || []).includes(wishThemeFilter)) return false;
        return true;
      }));

      if (!filtered.length) {
        const emp = document.createElement('div');
        emp.className = 'soon-box';
        emp.innerHTML = '<div class="sub">Nenhum livro na lista de desejos com esse filtro.</div>';
        listWrap.appendChild(emp);
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'books-grid';
      filtered.forEach((b) => {
        const card = document.createElement('div');
        card.className = 'book-card';

        const bRow = document.createElement('div');
        bRow.className = 'badge-row';
        (b.themes || []).forEach((t) => {
          const sp = document.createElement('span');
          sp.className = 'badge type';
          sp.textContent = t;
          bRow.appendChild(sp);
        });

        const titleDiv = document.createElement('div');
        titleDiv.className = 'book-title';
        titleDiv.appendChild(document.createTextNode(b.title));
        if (b.author) {
          const aSpan = document.createElement('span');
          aSpan.className = 'author';
          aSpan.textContent = ` — ${b.author}`;
          titleDiv.appendChild(aSpan);
        }

        const foot = document.createElement('div');
        foot.className = 'card-foot';
        const boughtBtn = document.createElement('button');
        boughtBtn.className = 'btn mini primary';
        boughtBtn.textContent = '✓ Comprei (mover p/ Biblioteca)';
        boughtBtn.onclick = () => { b.status = 'library'; save(true); };

        const edBtn = document.createElement('button');
        edBtn.className = 'btn mini';
        edBtn.textContent = 'Editar';
        edBtn.onclick = () => openBookModal(data, { book: b }, () => save(true));

        foot.append(boughtBtn, edBtn);
        if (sortMode === 'manual') {
          const up = document.createElement('button'); up.className = 'btn mini'; up.textContent = '↑';
          up.onclick = () => { moveBookInArray(data, b.id, -1); save(true); };
          const dn = document.createElement('button'); dn.className = 'btn mini'; dn.textContent = '↓';
          dn.onclick = () => { moveBookInArray(data, b.id, 1); save(true); };
          foot.append(up, dn);
        }
        card.append(bRow, titleDiv, foot);
        grid.appendChild(card);
      });
      listWrap.appendChild(grid);
    };

    inSearch.oninput = () => { searchText = inSearch.value; renderWishList(); };
    renderWishList();
    return;
  }

  // ============ ABA 4: RESUMO (DASHBOARD) ============
  const owned = data.books.filter((b) => b.status === 'library' || b.status === 'reading');
  const readsThisYear = owned.reduce((acc, b) => acc + countReadsInYear(b, curYear), 0);
  const readsThisMonth = owned.reduce((acc, b) => acc + (b.completions || []).filter((c) => c.month === curMonth).length, 0);
  const totalReadsEver = owned.reduce((acc, b) => acc + (b.readCount || 0), 0);

  const pagesThisYear = Object.entries(data.pageLogs || {})
    .filter(([dt]) => dt.startsWith(String(curYear)))
    .reduce((acc, [, n]) => acc + (Number(n) || 0), 0);
  const pagesThisMonth = Object.entries(data.pageLogs || {})
    .filter(([dt]) => dt.startsWith(curMonth))
    .reduce((acc, [, n]) => acc + (Number(n) || 0), 0);

  const dashGrid = document.createElement('div');
  dashGrid.className = 'dash-stats';
  [
    [`Lidos em ${curYear}`, `${readsThisYear} livros`],
    ['Lidos este mês', `${readsThisMonth} livros`],
    [`Páginas em ${curYear}`, `${pagesThisYear} pág.`],
    ['Páginas este mês', `${pagesThisMonth} pág.`],
    ['Total já lidos', `${totalReadsEver} leituras`],
    ['Na estante', `${owned.length} únicos`]
  ].forEach(([lbl, val]) => {
    const p = document.createElement('div');
    p.className = 'stat-pill';
    p.innerHTML = `<span>${lbl}</span><b>${val}</b>`;
    dashGrid.appendChild(p);
  });
  container.appendChild(dashGrid);

  const goalBox = document.createElement('div');
  goalBox.className = 'bib-panel';
  if (data.goalYear > 0) {
    const pct = Math.min(100, Math.round((readsThisYear / data.goalYear) * 100));
    goalBox.innerHTML = `
      <div class="sec-head">
        <strong>Meta de leitura ${curYear}: ${readsThisYear} / ${data.goalYear} livros (${pct}%)</strong>
      </div>
      <div class="progress-bar"><div class="progress-fill read" style="width:${pct}%"></div></div>
    `;
    const edGoal = document.createElement('button');
    edGoal.className = 'btn mini';
    edGoal.style.marginTop = '10px';
    edGoal.textContent = 'Alterar / remover meta';
    edGoal.onclick = () => {
      const v = prompt(`Nova meta de livros para ${curYear} (0 para ocultar):`, data.goalYear);
      if (v === null) return;
      data.goalYear = Math.max(0, Number(v) || 0);
      save(true);
    };
    goalBox.appendChild(edGoal);
  } else {
    const setGoalBtn = document.createElement('button');
    setGoalBtn.className = 'btn';
    setGoalBtn.textContent = `🎯 Definir meta de livros para ${curYear} (opcional)`;
    setGoalBtn.onclick = () => {
      const v = prompt(`Quantos livros quer ler em ${curYear}?`, '12');
      if (v === null) return;
      data.goalYear = Math.max(0, Number(v) || 0);
      save(true);
    };
    goalBox.appendChild(setGoalBtn);
  }
  container.appendChild(goalBox);

  // Por tema melhorado: explica total único + barra visual + clique abre Biblioteca filtrada
  const thBox = document.createElement('div');
  thBox.className = 'bib-panel';
  const thTitle = document.createElement('div');
  thTitle.className = 'sec-title';
  thTitle.textContent = `Por tema (estante: ${owned.length} livros únicos)`;
  const thSub = document.createElement('div');
  thSub.className = 'sub';
  thSub.style.marginBottom = '12px';
  thSub.textContent = 'Um livro com mais de um tema aparece em cada tema correspondente. Toque em um tema para filtrar na Biblioteca.';
  thBox.append(thTitle, thSub);

  const themeRows = data.themes.map((th) => {
    const inTheme = owned.filter((b) => (b.themes || []).includes(th));
    const readTheme = inTheme.filter((b) => b.readCount > 0).length;
    return { th, total: inTheme.length, read: readTheme };
  }).filter((r) => r.total > 0).sort((a, b) => b.total - a.total);

  themeRows.forEach((r) => {
    const pct = owned.length ? Math.round((r.total / owned.length) * 100) : 0;
    const btn = document.createElement('button');
    btn.className = 'theme-stat-row';
    btn.innerHTML = `
      <div class="theme-stat-top">
        <strong>${r.th}</strong>
        <span>${r.read} lidos · ${r.total} na estante</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;
    btn.onclick = () => {
      libThemeFilter = r.th;
      libStatusFilter = 'all';
      activeTab = 'library';
      renderLivros(container, data, onSave, onReadToday);
    };
    thBox.appendChild(btn);
  });
  container.appendChild(thBox);

  const bkBox = document.createElement('div');
  bkBox.className = 'bib-panel';
  const expBtn = document.createElement('button');
  expBtn.className = 'btn';
  expBtn.textContent = '💾 Exportar Backup JSON dos Livros';
  expBtn.onclick = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `livros-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  bkBox.appendChild(expBtn);
  container.appendChild(bkBox);
}
