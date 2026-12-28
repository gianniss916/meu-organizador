const DEFAULT_THEMES = [
  'Teologia', 'Filosofia', 'Política', 'História',
  'Clássicos', 'Ficção / Narrativa', 'Outros'
];

const DEFAULT_SHELVES = ['Prateleira 1', 'Prateleira 2', 'Prateleira 3'];

const SPINE_PALETTE = [
  { hex: '#141416', name: 'Preto', group: 'Escuros' },
  { hex: '#282524', name: 'Carvão', group: 'Escuros' },
  { hex: '#3d2c24', name: 'Café', group: 'Escuros' },
  { hex: '#7c2424', name: 'Vinho', group: 'Quentes' },
  { hex: '#b53a2d', name: 'Vermelho', group: 'Quentes' },
  { hex: '#c06a32', name: 'Terracota', group: 'Quentes' },
  { hex: '#c89b3c', name: 'Ocre', group: 'Quentes' },
  { hex: '#244736', name: 'Musgo', group: 'Frios' },
  { hex: '#1e3a56', name: 'Marinho', group: 'Frios' },
  { hex: '#375e75', name: 'Petróleo', group: 'Frios' },
  { hex: '#5a3d6b', name: 'Roxo', group: 'Frios' },
  { hex: '#8b735b', name: 'Mocha', group: 'Neutros' },
  { hex: '#d8ccb8', name: 'Creme', group: 'Claros' },
  { hex: '#efeae0', name: 'Branco', group: 'Claros' }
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

let activeTab = 'reading'; // 'reading' | 'roadmap' | 'library' | 'wishlist' | 'stats'
let libViewMode = 'shelf'; // 'shelf' | 'list'
let shelfGroupBy = 'custom'; // 'custom' | 'theme' | 'color'
let libStatusFilter = 'all';
let libThemeFilter = 'all';
let libYearFilter = 'all';
let sortMode = 'az';
let searchText = '';
let wishThemeFilter = 'all';
let editingModal = false;
let suggestNextBookId = null;

function uid() { return 'bk-' + Math.random().toString(36).slice(2, 10); }

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function isLightHex(hex) {
  if (!hex || !hex.startsWith('#')) return false;
  const clean = hex.slice(1);
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 155;
}

function getBookSpineColor(book) {
  if (book.spineColor) return book.spineColor;
  const idx = hashStr((book.title || '') + '|' + (book.author || '')) % SPINE_PALETTE.length;
  return SPINE_PALETTE[idx].hex;
}

function getSpineColorGroup(hex) {
  const found = SPINE_PALETTE.find((p) => p.hex.toLowerCase() === (hex || '').toLowerCase());
  if (found) return found.group;
  return isLightHex(hex) ? 'Claros' : 'Escuros';
}

function getSpineDimensions(book) {
  const h = hashStr(book.id || book.title || 'book');
  const pages = Number(book.totalPages) || 0;
  const width = pages > 0
    ? Math.max(26, Math.min(54, Math.round(22 + pages / 18)))
    : 30 + (h % 11);
  const height = 152 + (h % 34);
  return { width, height };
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
  return list.map((b, i) => ({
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
    lastReadDate: '',
    coverUrl: '',
    spineColor: '',
    shelf: DEFAULT_SHELVES[0],
    shelfOrder: i,
    description: ''
  }));
}

export function getInitialLivrosData() {
  return {
    version: 2,
    themes: [...DEFAULT_THEMES],
    shelves: [...DEFAULT_SHELVES],
    shelfTheme: 'amoled',
    goalYear: 0,
    pageLogs: {},
    roadmap: [],
    books: convertOldBooks(OLD_SEED)
  };
}

export function normalizeLivrosData(raw) {
  if (raw && raw.version === 2 && Array.isArray(raw.books)) {
    const validIds = new Set(raw.books.map((b) => b.id));
    const shelves = Array.isArray(raw.shelves) && raw.shelves.length ? raw.shelves : [...DEFAULT_SHELVES];
    return {
      version: 2,
      themes: Array.isArray(raw.themes) && raw.themes.length ? raw.themes : [...DEFAULT_THEMES],
      shelves,
      shelfTheme: raw.shelfTheme || 'amoled',
      goalYear: Number(raw.goalYear) || 0,
      pageLogs: raw.pageLogs || {},
      roadmap: Array.isArray(raw.roadmap) ? raw.roadmap.filter((id) => validIds.has(id)) : [],
      books: raw.books
    };
  }
  if (raw && Array.isArray(raw.cycles)) {
    const flat = raw.cycles.flatMap((c) => (c.stages || []).flatMap((s) => s.books || []));
    return {
      version: 2,
      themes: [...DEFAULT_THEMES],
      shelves: [...DEFAULT_SHELVES],
      shelfTheme: 'amoled',
      goalYear: 0,
      pageLogs: {},
      roadmap: [],
      books: convertOldBooks(flat.length ? flat : OLD_SEED)
    };
  }
  return getInitialLivrosData();
}

export function isLivrosEditing() {
  return editingModal;
}

// ============ BUSCA ONLINE (GOOGLE BOOKS + OPEN LIBRARY) ============
function cleanCoverUrl(url) {
  if (!url) return '';
  return url.replace(/^http:\/\//i, 'https://').replace('&edge=curl', '');
}

async function searchBooksOnline(query) {
  const q = query.trim();
  if (!q) return [];
  const results = [];

  try {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=8`);
    if (res.ok) {
      const json = await res.json();
      (json.items || []).forEach((it) => {
        const info = it.volumeInfo || {};
        const thumb = cleanCoverUrl(info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '');
        results.push({
          title: info.title || '',
          author: Array.isArray(info.authors) ? info.authors.join(', ') : '',
          totalPages: Number(info.pageCount) || 0,
          coverUrl: thumb,
          description: (info.description || '').replace(/<[^>]+>/g, '').slice(0, 380)
        });
      });
    }
  } catch (_) {}

  if (!results.length || !results.some((r) => r.coverUrl)) {
    try {
      const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=6`);
      if (res.ok) {
        const json = await res.json();
        (json.docs || []).forEach((doc) => {
          const coverUrl = doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : '';
          results.push({
            title: doc.title || '',
            author: Array.isArray(doc.author_name) ? doc.author_name.slice(0, 2).join(', ') : '',
            totalPages: Number(doc.number_of_pages_median) || 0,
            coverUrl,
            description: ''
          });
        });
      }
    } catch (_) {}
  }

  // Prioriza itens com capa
  return results.sort((a, b) => (b.coverUrl ? 1 : 0) - (a.coverUrl ? 1 : 0)).slice(0, 8);
}

function countReadsInYear(book, year) {
  const comps = (book.completions || []).filter((c) => c.year === year).length;
  if (comps > 0) return comps;
  return (book.readYears || []).includes(year) ? 1 : 0;
}

function sortBooks(list) {
  if (sortMode === 'recent' || sortMode === 'manual') return [...list];
  if (sortMode === 'az') return [...list].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' }));
  if (sortMode === 'za') return [...list].sort((a, b) => b.title.localeCompare(a.title, 'pt-BR', { sensitivity: 'base' }));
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

function getBooksInShelf(data, shelfName, pool) {
  const defaultShelf = data.shelves[0] || DEFAULT_SHELVES[0];
  return pool
    .filter((b) => {
      const sh = b.shelf && data.shelves.includes(b.shelf) ? b.shelf : defaultShelf;
      return sh === shelfName;
    })
    .sort((a, b) => {
      const oa = typeof a.shelfOrder === 'number' ? a.shelfOrder : 9999;
      const ob = typeof b.shelfOrder === 'number' ? b.shelfOrder : 9999;
      if (oa !== ob) return oa - ob;
      return a.title.localeCompare(b.title, 'pt-BR');
    });
}

function moveBookOnShelf(data, book, dir) {
  const defaultShelf = data.shelves[0] || DEFAULT_SHELVES[0];
  const shelfName = book.shelf && data.shelves.includes(book.shelf) ? book.shelf : defaultShelf;
  const owned = data.books.filter((b) => b.status === 'library' || b.status === 'reading');
  const list = getBooksInShelf(data, shelfName, owned);
  const idx = list.findIndex((x) => x.id === book.id);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= list.length) return false;
  [list[idx], list[target]] = [list[target], list[idx]];
  list.forEach((x, i) => {
    x.shelf = shelfName;
    x.shelfOrder = i;
  });
  return true;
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

function makeBookCoverNode(book, large = false) {
  if (book.coverUrl) {
    const img = document.createElement('img');
    img.src = book.coverUrl;
    img.alt = book.title;
    img.className = large ? 'book-detail-cover' : 'book-mini-cover';
    img.loading = 'lazy';
    img.onerror = () => {
      const fb = makeFallbackCover(book, large);
      img.replaceWith(fb);
    };
    return img;
  }
  return makeFallbackCover(book, large);
}

function makeFallbackCover(book, large = false) {
  const div = document.createElement('div');
  const bg = getBookSpineColor(book);
  div.className = (large ? 'book-detail-cover' : 'book-mini-cover') + ' fallback-cover';
  div.style.background = bg;
  div.style.color = isLightHex(bg) ? '#181512' : '#f2ece1';
  div.innerHTML = `<span class="fc-title">${book.title}</span>${book.author ? `<small class="fc-author">${book.author}</small>` : ''}`;
  return div;
}

// ============ MODAL: FICHA DO LIVRO (AO TOCAR NA LOMBADA) ============
function openBookDetailModal(data, book, callbacks) {
  editingModal = true;
  const { onSave, onStartReading } = callbacks;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box book-detail-modal';
  const close = () => { editingModal = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const renderContent = () => {
    box.innerHTML = '';

    const hero = document.createElement('div');
    hero.className = 'book-detail-hero';
    hero.appendChild(makeBookCoverNode(book, true));

    const info = document.createElement('div');
    info.className = 'book-detail-info';

    const ttl = document.createElement('h2');
    ttl.textContent = book.title;
    const aut = document.createElement('div');
    aut.className = 'sub';
    aut.textContent = book.author || 'Autor não informado';

    const st = document.createElement('div');
    st.className = 'book-status-line' + (book.readCount > 0 ? ' read' : '');
    if (book.status === 'reading') {
      st.textContent = book.totalPages > 0
        ? `📖 Lendo agora · Pág. ${book.currentPage || 0}/${book.totalPages}`
        : '📖 Lendo agora';
    } else if (book.readCount > 0) {
      const yrs = book.readYears?.length ? ` (${book.readYears.join(', ')})` : '';
      st.textContent = `✓ Lido ${book.readCount}x${yrs}`;
    } else {
      st.textContent = 'Na estante (não lido)';
    }

    const pgMeta = document.createElement('div');
    pgMeta.className = 'sub';
    pgMeta.style.marginTop = '4px';
    if (book.totalPages > 0) pgMeta.textContent = `${book.totalPages} páginas`;

    const badges = document.createElement('div');
    badges.className = 'badge-row';
    badges.style.marginTop = '8px';
    (book.themes || []).forEach((t) => {
      const sp = document.createElement('span');
      sp.className = 'badge type'; sp.textContent = t;
      badges.appendChild(sp);
    });

    info.append(ttl, aut, st, pgMeta, badges);
    hero.appendChild(info);
    box.appendChild(hero);

    if (book.description) {
      const syn = document.createElement('p');
      syn.className = 'book-detail-syn';
      syn.textContent = book.description;
      box.appendChild(syn);
    }

    // Controle de posição na estante
    if (book.status === 'library' || book.status === 'reading') {
      const defaultShelf = data.shelves[0] || DEFAULT_SHELVES[0];
      const curShelf = book.shelf && data.shelves.includes(book.shelf) ? book.shelf : defaultShelf;
      const owned = data.books.filter((b) => b.status === 'library' || b.status === 'reading');
      const shelfBooks = getBooksInShelf(data, curShelf, owned);
      const posIdx = shelfBooks.findIndex((x) => x.id === book.id);

      const posBox = document.createElement('div');
      posBox.className = 'shelf-pos-box';

      const selShelf = document.createElement('select');
      selShelf.className = 'inp';
      selShelf.style.flex = '1';
      data.shelves.forEach((sh) => {
        const o = document.createElement('option');
        o.value = sh; o.textContent = sh;
        if (sh === curShelf) o.selected = true;
        selShelf.appendChild(o);
      });
      selShelf.onchange = () => {
        book.shelf = selShelf.value;
        book.shelfOrder = getBooksInShelf(data, selShelf.value, owned).length;
        onSave(false);
        renderContent();
      };

      const btnLeft = document.createElement('button');
      btnLeft.className = 'btn mini';
      btnLeft.textContent = '←';
      btnLeft.title = 'Mover para a esquerda na prateleira';
      btnLeft.disabled = posIdx <= 0;
      btnLeft.onclick = () => {
        if (moveBookOnShelf(data, book, -1)) {
          onSave(false);
          renderContent();
        }
      };

      const posLbl = document.createElement('span');
      posLbl.className = 'sub';
      posLbl.style.whiteSpace = 'nowrap';
      posLbl.textContent = `${posIdx + 1}/${shelfBooks.length}`;

      const btnRight = document.createElement('button');
      btnRight.className = 'btn mini';
      btnRight.textContent = '→';
      btnRight.title = 'Mover para a direita na prateleira';
      btnRight.disabled = posIdx < 0 || posIdx >= shelfBooks.length - 1;
      btnRight.onclick = () => {
        if (moveBookOnShelf(data, book, 1)) {
          onSave(false);
          renderContent();
        }
      };

      posBox.append(selShelf, btnLeft, posLbl, btnRight);
      box.appendChild(posBox);
    }

    const actions = document.createElement('div');
    actions.className = 'modal-foot';
    actions.style.justifyContent = 'space-between';

    const leftActs = document.createElement('div');
    leftActs.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';

    if (book.status !== 'reading') {
      const readBtn = document.createElement('button');
      readBtn.className = 'btn primary';
      readBtn.textContent = book.readCount > 0 ? '🔁 Reler' : '📖 Começar a ler';
      readBtn.onclick = () => {
        book.status = 'reading';
        close();
        if (onStartReading) onStartReading();
        else onSave(true);
      };
      leftActs.appendChild(readBtn);
    }

    if (!data.roadmap.includes(book.id)) {
      const rmBtn = document.createElement('button');
      rmBtn.className = 'btn';
      rmBtn.textContent = '+ Roteiro';
      rmBtn.onclick = () => {
        data.roadmap.push(book.id);
        onSave(false);
        renderContent();
      };
      leftActs.appendChild(rmBtn);
    }

    const rightActs = document.createElement('div');
    rightActs.style.cssText = 'display:flex; gap:6px;';
    const edBtn = document.createElement('button');
    edBtn.className = 'btn';
    edBtn.textContent = 'Editar';
    edBtn.onclick = () => {
      backdrop.remove();
      editingModal = false;
      openBookModal(data, { book }, () => onSave(true));
    };
    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn';
    closeBtn.textContent = 'Fechar';
    closeBtn.onclick = () => { close(); onSave(true); };
    rightActs.append(edBtn, closeBtn);

    actions.append(leftActs, rightActs);
    box.appendChild(actions);
  };

  renderContent();
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

// ============ MODAL: ADICIONAR / EDITAR LIVRO (+ BUSCA ONLINE) ============
function openBookModal(data, opts, onSave) {
  editingModal = true;
  const isNew = !opts.book;
  const defaultShelf = data.shelves[0] || DEFAULT_SHELVES[0];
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
    lastReadDate: '',
    coverUrl: '',
    spineColor: '',
    shelf: defaultShelf,
    shelfOrder: data.books.length,
    description: ''
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editingModal = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = isNew ? (opts.addToRoadmap ? 'Novo Livro (direto no Roteiro)' : 'Adicionar Livro') : 'Editar Livro';

  // Busca automática no Google Books / Open Library
  const searchWrap = document.createElement('div');
  searchWrap.className = 'book-online-search';
  const sRow = document.createElement('div');
  sRow.style.cssText = 'display:flex; gap:6px;';
  const inTitle = document.createElement('input');
  inTitle.className = 'inp'; inTitle.placeholder = 'Título do livro'; inTitle.value = b.title;
  const btnSearch = document.createElement('button');
  btnSearch.type = 'button'; btnSearch.className = 'btn';
  btnSearch.style.whiteSpace = 'nowrap';
  btnSearch.textContent = '🔍 Capa';
  sRow.append(inTitle, btnSearch);

  const sResults = document.createElement('div');
  sResults.className = 'online-results hidden';
  searchWrap.append(sRow, sResults);

  const inAuthor = document.createElement('input');
  inAuthor.className = 'inp'; inAuthor.placeholder = 'Autor'; inAuthor.value = b.author;

  // Preview da capa + URL manual
  const coverRow = document.createElement('div');
  coverRow.className = 'cover-edit-row';
  const coverPrevWrap = document.createElement('div');
  const inCoverUrl = document.createElement('input');
  inCoverUrl.className = 'inp';
  inCoverUrl.placeholder = 'URL da capa (preenchida pela busca ou cole um link)';
  inCoverUrl.value = b.coverUrl || '';

  const refreshCoverPreview = () => {
    coverPrevWrap.innerHTML = '';
    coverPrevWrap.appendChild(makeBookCoverNode({
      title: inTitle.value || b.title || 'Livro',
      author: inAuthor.value || b.author || '',
      coverUrl: inCoverUrl.value.trim(),
      spineColor: b.spineColor
    }, false));
  };
  inCoverUrl.oninput = refreshCoverPreview;
  coverRow.append(coverPrevWrap, inCoverUrl);

  const rowStatus = document.createElement('div');
  rowStatus.className = 'edit-row';
  const selStatus = document.createElement('select');
  selStatus.className = 'inp';
  [
    ['reading', '📖 Lendo agora'],
    ['library', '🏛️ Já tenho (Biblioteca)'],
    ['wishlist', '🛒 Falta comprar (Quero ter)']
  ].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (b.status === v) o.selected = true;
    selStatus.appendChild(o);
  });

  const inTotalP = document.createElement('input');
  inTotalP.type = 'number'; inTotalP.min = '0'; inTotalP.className = 'inp';
  inTotalP.placeholder = 'Total de páginas';
  inTotalP.value = b.totalPages || '';
  rowStatus.append(selStatus, inTotalP);

  // Prateleira + Cor da Lombada
  const selShelf = document.createElement('select');
  selShelf.className = 'inp';
  data.shelves.forEach((sh) => {
    const o = document.createElement('option');
    o.value = sh; o.textContent = `Prateleira: ${sh}`;
    if ((b.shelf || defaultShelf) === sh) o.selected = true;
    selShelf.appendChild(o);
  });

  const colorLbl = document.createElement('div');
  colorLbl.className = 'sub';
  colorLbl.textContent = 'Cor da lombada na estante:';
  const colorRow = document.createElement('div');
  colorRow.className = 'spine-color-picker';
  const renderColorDots = () => {
    colorRow.innerHTML = '';
    SPINE_PALETTE.forEach((p) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      const active = (b.spineColor || '').toLowerCase() === p.hex.toLowerCase();
      dot.className = 'color-dot' + (active ? ' on' : '');
      dot.style.background = p.hex;
      dot.title = p.name;
      if (isLightHex(p.hex)) dot.style.boxShadow = 'inset 0 0 0 1px rgba(0,0,0,0.25)';
      dot.onclick = () => {
        b.spineColor = active ? '' : p.hex;
        renderColorDots();
        refreshCoverPreview();
      };
      colorRow.appendChild(dot);
    });
  };
  renderColorDots();
  refreshCoverPreview();

  btnSearch.onclick = async () => {
    const q = `${inTitle.value.trim()} ${inAuthor.value.trim()}`.trim();
    if (!q) { inTitle.focus(); return; }
    btnSearch.disabled = true;
    btnSearch.textContent = 'Buscando...';
    sResults.classList.remove('hidden');
    sResults.innerHTML = '<div class="sub">Procurando capa e informações...</div>';
    const items = await searchBooksOnline(q);
    btnSearch.disabled = false;
    btnSearch.textContent = '🔍 Capa';

    sResults.innerHTML = '';
    if (!items.length) {
      sResults.innerHTML = '<div class="sub">Nenhum resultado encontrado. Tente só o título principal.</div>';
      return;
    }
    items.forEach((it) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'online-res-btn';
      btn.innerHTML = `
        ${it.coverUrl ? `<img src="${it.coverUrl}" alt="" class="online-res-img">` : '<div class="online-res-img empty">📚</div>'}
        <div class="online-res-txt">
          <strong>${it.title}</strong>
          <span>${it.author || 'Autor desconhecido'}${it.totalPages ? ` · ${it.totalPages} pág.` : ''}</span>
        </div>
      `;
      btn.onclick = () => {
        if (!inTitle.value.trim() || isNew) inTitle.value = it.title;
        if (!inAuthor.value.trim() && it.author) inAuthor.value = it.author;
        if (!inTotalP.value && it.totalPages) inTotalP.value = it.totalPages;
        if (it.coverUrl) inCoverUrl.value = it.coverUrl;
        if (it.description && !b.description) b.description = it.description;
        sResults.classList.add('hidden');
        refreshCoverPreview();
      };
      sResults.appendChild(btn);
    });
  };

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
      data.roadmap = data.roadmap.filter((id) => id !== b.id);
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
    b.coverUrl = cleanCoverUrl(inCoverUrl.value.trim());
    b.status = selStatus.value;
    b.shelf = selShelf.value;
    b.totalPages = Math.max(0, Number(inTotalP.value) || 0);
    b.themes = [...selectedThemes];

    const yrs = inYears.value
      .split(/[,;\s]+/)
      .map((x) => Number(x.trim()))
      .filter((n) => n >= 2000 && n <= 2100);
    b.readYears = [...new Set(yrs)].sort();
    b.readCount = Math.max(0, Number(inCount.value) || 0);
    if (b.readYears.length && b.readCount === 0) b.readCount = b.readYears.length;

    if (isNew) {
      data.books.unshift(b);
      if (opts.addToRoadmap && !data.roadmap.includes(b.id)) data.roadmap.push(b.id);
    } else {
      const idx = data.books.findIndex((x) => x.id === b.id);
      if (idx >= 0) data.books[idx] = b;
    }
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(h, searchWrap, inAuthor, coverRow, rowStatus, selShelf, colorLbl, colorRow, rowHist, thLbl, thGrid, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inTitle.focus();
}

function openPickRoadmapModal(data, onSave) {
  editingModal = true;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editingModal = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = 'Adicionar ao Roteiro';
  const inQ = document.createElement('input');
  inQ.className = 'inp'; inQ.placeholder = '🔍 Filtrar por título ou autor...';
  const list = document.createElement('div');
  list.className = 'slot-pick-list';
  list.style.maxHeight = '50dvh';
  list.style.overflowY = 'auto';

  const renderList = () => {
    list.innerHTML = '';
    const q = inQ.value.trim().toLowerCase();
    const candidates = data.books
      .filter((b) => !data.roadmap.includes(b.id))
      .filter((b) => !q || b.title.toLowerCase().includes(q) || (b.author || '').toLowerCase().includes(q))
      .sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));

    if (!candidates.length) {
      const p = document.createElement('div'); p.className = 'sub';
      p.textContent = 'Nenhum livro disponível fora do roteiro.';
      list.appendChild(p);
      return;
    }
    candidates.forEach((b) => {
      const btn = document.createElement('button');
      btn.className = 'slot-pick-btn';
      const st = b.status === 'wishlist' ? '🛒' : b.status === 'reading' ? '📖' : '🏛️';
      btn.textContent = `${st} ${b.title}${b.author ? ' — ' + b.author : ''}`;
      btn.onclick = () => {
        data.roadmap.push(b.id);
        close(); onSave();
      };
      list.appendChild(btn);
    });
  };
  renderList();
  inQ.oninput = renderList;

  const cancel = document.createElement('button');
  cancel.className = 'btn full'; cancel.textContent = 'Fechar';
  cancel.onclick = close;
  box.append(h, inQ, list, cancel);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inQ.focus();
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
      const defaultShelf = data.shelves[0] || DEFAULT_SHELVES[0];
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
            lastReadDate: '',
            coverUrl: it.coverUrl || '',
            spineColor: it.spineColor || '',
            shelf: it.shelf || defaultShelf,
            shelfOrder: data.books.length,
            description: it.description || ''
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
            lastReadDate: '',
            coverUrl: '',
            spineColor: '',
            shelf: defaultShelf,
            shelfOrder: data.books.length,
            description: ''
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

// ============ RENDERIZADOR DA ESTANTE VIRTUAL ============
function buildVirtualShelf(data, filteredBooks, callbacks) {
  const { onSave, onStartReading } = callbacks;
  const wrap = document.createElement('div');
  wrap.className = `bookshelf-stage theme-${data.shelfTheme || 'amoled'}`;

  // Barra superior da estante (agrupamento + visual + buscar capas)
  const ctrl = document.createElement('div');
  ctrl.className = 'shelf-controls';

  const grpSel = document.createElement('select');
  grpSel.className = 'inp';
  grpSel.style.width = 'auto';
  [
    ['custom', 'Organizar: Minhas prateleiras'],
    ['theme', 'Organizar: Por tema'],
    ['color', 'Organizar: Por cor']
  ].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (shelfGroupBy === v) o.selected = true;
    grpSel.appendChild(o);
  });
  grpSel.onchange = () => { shelfGroupBy = grpSel.value; onSave(true, false); };

  const themeSel = document.createElement('select');
  themeSel.className = 'inp';
  themeSel.style.width = 'auto';
  [
    ['amoled', 'Estante: AMOLED'],
    ['wood', 'Estante: Madeira Mocha'],
    ['walnut', 'Estante: Nogueira']
  ].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if ((data.shelfTheme || 'amoled') === v) o.selected = true;
    themeSel.appendChild(o);
  });
  themeSel.onchange = () => { data.shelfTheme = themeSel.value; onSave(true, true); };

  const missingCovers = filteredBooks.filter((b) => !b.coverUrl);
  ctrl.append(grpSel, themeSel);

  if (missingCovers.length) {
    const autoBtn = document.createElement('button');
    autoBtn.className = 'btn mini';
    autoBtn.textContent = `✨ Buscar capas (${missingCovers.length})`;
    autoBtn.onclick = async () => {
      if (!navigator.onLine) { alert('Você está offline. Conecte-se para buscar capas.'); return; }
      editingModal = true;
      autoBtn.disabled = true;
      let found = 0;
      for (let i = 0; i < missingCovers.length; i++) {
        const bk = missingCovers[i];
        autoBtn.textContent = `Buscando ${i + 1}/${missingCovers.length}...`;
        const res = await searchBooksOnline(`${bk.title} ${bk.author || ''}`);
        const match = res.find((r) => r.coverUrl) || res[0];
        if (match) {
          if (match.coverUrl) { bk.coverUrl = match.coverUrl; found++; }
          if (!bk.totalPages && match.totalPages) bk.totalPages = match.totalPages;
          if (!bk.description && match.description) bk.description = match.description;
        }
      }
      editingModal = false;
      onSave(true, true);
      if (!found) alert('Não foi possível encontrar capas novas no momento.');
    };
    ctrl.appendChild(autoBtn);
  }

  wrap.appendChild(ctrl);

  // Monta as prateleiras conforme o agrupamento escolhido
  let groups = [];
  if (shelfGroupBy === 'custom') {
    groups = data.shelves.map((shName, sIdx) => ({
      name: shName,
      customIdx: sIdx,
      books: getBooksInShelf(data, shName, filteredBooks)
    }));
  } else if (shelfGroupBy === 'theme') {
    const map = new Map();
    filteredBooks.forEach((b) => {
      const th = (b.themes && b.themes[0]) || 'Outros';
      if (!map.has(th)) map.set(th, []);
      map.get(th).push(b);
    });
    groups = [...map.entries()].map(([name, books]) => ({ name, books }));
  } else {
    const order = ['Escuros', 'Quentes', 'Frios', 'Neutros', 'Claros'];
    const map = new Map(order.map((k) => [k, []]));
    filteredBooks.forEach((b) => {
      const g = getSpineColorGroup(getBookSpineColor(b));
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(b);
    });
    groups = [...map.entries()].filter(([, arr]) => arr.length > 0).map(([name, books]) => ({ name, books }));
  }

  const caseEl = document.createElement('div');
  caseEl.className = 'bookcase';

  groups.forEach((grp) => {
    const shelfUnit = document.createElement('div');
    shelfUnit.className = 'shelf-unit';

    const sHead = document.createElement('div');
    sHead.className = 'shelf-head';
    const sLabel = document.createElement('span');
    sLabel.className = 'shelf-label';
    sLabel.textContent = `${grp.name} · ${grp.books.length}`;
    sHead.appendChild(sLabel);

    if (typeof grp.customIdx === 'number') {
      const sTools = document.createElement('div');
      sTools.style.cssText = 'display:flex; gap:4px;';
      const renBtn = document.createElement('button');
      renBtn.className = 'btn mini';
      renBtn.textContent = 'Renomear';
      renBtn.onclick = () => {
        const n = prompt('Novo nome da prateleira:', grp.name);
        if (!n || !n.trim()) return;
        const clean = n.trim();
        const old = data.shelves[grp.customIdx];
        data.shelves[grp.customIdx] = clean;
        data.books.forEach((b) => { if (b.shelf === old) b.shelf = clean; });
        onSave(true, true);
      };
      sTools.appendChild(renBtn);

      if (data.shelves.length > 1 && grp.books.length === 0) {
        const delBtn = document.createElement('button');
        delBtn.className = 'btn mini danger';
        delBtn.textContent = '✕';
        delBtn.onclick = () => {
          data.shelves.splice(grp.customIdx, 1);
          onSave(true, true);
        };
        sTools.appendChild(delBtn);
      }
      sHead.appendChild(sTools);
    }

    const row = document.createElement('div');
    row.className = 'shelf-row';

    if (!grp.books.length) {
      const empty = document.createElement('div');
      empty.className = 'shelf-empty';
      empty.textContent = 'Prateleira vazia — toque em um livro para mover pra cá';
      row.appendChild(empty);
    } else {
      grp.books.forEach((b) => {
        const bg = getBookSpineColor(b);
        const light = isLightHex(bg);
        const { width, height } = getSpineDimensions(b);

        const spine = document.createElement('button');
        spine.type = 'button';
        spine.className = 'book-spine'
          + (light ? ' light' : ' dark')
          + (b.status === 'reading' ? ' reading' : '')
          + (b.readCount > 0 ? ' read' : '');
        spine.style.width = `${width}px`;
        spine.style.height = `${height}px`;
        spine.style.backgroundColor = bg;
        spine.title = `${b.title}${b.author ? ' — ' + b.author : ''}`;

        const txt = document.createElement('span');
        txt.className = 'spine-title';
        txt.textContent = b.title;
        spine.appendChild(txt);

        if (b.status === 'reading') {
          const ribbon = document.createElement('span');
          ribbon.className = 'spine-ribbon';
          spine.appendChild(ribbon);
        } else if (b.readCount > 0) {
          const mark = document.createElement('span');
          mark.className = 'spine-read-dot';
          spine.appendChild(mark);
        }

        spine.onclick = () => openBookDetailModal(data, b, {
          onSave: (rerender) => onSave(rerender, true),
          onStartReading
        });
        row.appendChild(spine);
      });
    }

    const plank = document.createElement('div');
    plank.className = 'shelf-plank';

    shelfUnit.append(sHead, row, plank);
    caseEl.appendChild(shelfUnit);
  });

  if (shelfGroupBy === 'custom') {
    const addShelfBtn = document.createElement('button');
    addShelfBtn.className = 'btn mini';
    addShelfBtn.style.marginTop = '10px';
    addShelfBtn.textContent = '+ Nova prateleira';
    addShelfBtn.onclick = () => {
      const n = prompt('Nome da nova prateleira:', `Prateleira ${data.shelves.length + 1}`);
      if (!n || !n.trim()) return;
      if (!data.shelves.includes(n.trim())) {
        data.shelves.push(n.trim());
        onSave(true, true);
      }
    };
    caseEl.appendChild(addShelfBtn);
  }

  wrap.appendChild(caseEl);
  return wrap;
}

export function renderLivros(container, rawData, onSave, onReadToday) {
  const data = normalizeLivrosData(rawData);
  const today = todayIso();
  const curYear = new Date().getFullYear();
  const curMonth = today.slice(0, 7);

  container.innerHTML = '';

  const save = (rerender = true, persist = true) => {
    if (persist) onSave(data);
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
  addBtn.onclick = () => openBookModal(
    data,
    { defaultStatus: activeTab === 'wishlist' ? 'wishlist' : activeTab === 'reading' ? 'reading' : 'library', addToRoadmap: activeTab === 'roadmap' },
    () => save(true)
  );

  const impBtn = document.createElement('button');
  impBtn.className = 'btn';
  impBtn.textContent = '📋 Importar';
  impBtn.onclick = () => openBatchImportModal(data, () => save(true));

  topBtns.append(addBtn, impBtn);
  top.appendChild(topBtns);
  container.appendChild(top);

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['reading', `📖 Lendo (${readingCount})`],
    ['roadmap', `🛣️ Roteiro (${data.roadmap.length})`],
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

  // Banner "Próximo do Roteiro" após concluir um livro
  if (suggestNextBookId && activeTab === 'reading') {
    const nextBk = data.books.find((x) => x.id === suggestNextBookId);
    if (nextBk) {
      const sug = document.createElement('div');
      sug.className = 'checkin-box';
      const r = document.createElement('div');
      r.className = 'checkin-row';
      r.innerHTML = `<span>🛣️ Próximo no seu Roteiro: <b>${nextBk.title}</b></span>`;
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      if (nextBk.status === 'library') {
        const go = document.createElement('button');
        go.className = 'btn mini primary'; go.textContent = '📖 Começar agora';
        go.onclick = () => { nextBk.status = 'reading'; suggestNextBookId = null; save(true); };
        btns.appendChild(go);
      } else if (nextBk.status === 'wishlist') {
        const go = document.createElement('button');
        go.className = 'btn mini primary'; go.textContent = '✓ Comprei & Começar';
        go.onclick = () => { nextBk.status = 'reading'; suggestNextBookId = null; save(true); };
        btns.appendChild(go);
      }
      const dis = document.createElement('button');
      dis.className = 'btn mini'; dis.textContent = '✕';
      dis.onclick = () => { suggestNextBookId = null; renderLivros(container, data, onSave, onReadToday); };
      btns.appendChild(dis);
      r.appendChild(btns);
      sug.appendChild(r);
      container.appendChild(sug);
    }
  }

  // ============ ABA 1: LENDO AGORA ============
  if (activeTab === 'reading') {
    const reading = sortBooks(data.books.filter((b) => b.status === 'reading'));
    if (!reading.length) {
      const box = document.createElement('div');
      box.className = 'soon-box';
      box.innerHTML = '<div class="sub">Você não marcou nenhum livro em leitura no momento. Adicione um novo, escolha na Estante ou no seu Roteiro!</div>';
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

      const headWrap = document.createElement('div');
      headWrap.className = 'book-card-head';
      if (b.coverUrl) headWrap.appendChild(makeBookCoverNode(b, false));

      const headInfo = document.createElement('div');
      headInfo.style.flex = '1';
      headInfo.style.minWidth = '0';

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
      headInfo.append(bRow, titleDiv);
      headWrap.appendChild(headInfo);
      card.appendChild(headWrap);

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

        const nextId = data.roadmap.find((id) => {
          if (id === b.id) return false;
          const x = data.books.find((bk) => bk.id === id);
          return x && x.status !== 'reading' && !(x.readCount > 0);
        });
        suggestNextBookId = nextId || null;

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

  // ============ ABA 2: ROTEIRO (FILA DE LEITURA) ============
  if (activeTab === 'roadmap') {
    const rmHead = document.createElement('div');
    rmHead.className = 'bib-panel';
    rmHead.innerHTML = '<div class="sub" style="margin-bottom:10px;">Sua sequência planejada de leituras (pode misturar livros que você já tem e livros que ainda vai comprar).</div>';
    const rmBtns = document.createElement('div');
    rmBtns.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';
    const pickBtn = document.createElement('button');
    pickBtn.className = 'btn primary';
    pickBtn.textContent = '+ Escolher da Biblioteca / Desejos';
    pickBtn.onclick = () => openPickRoadmapModal(data, () => save(true));

    const newRmBtn = document.createElement('button');
    newRmBtn.className = 'btn';
    newRmBtn.textContent = '+ Criar livro direto aqui';
    newRmBtn.onclick = () => openBookModal(data, { defaultStatus: 'wishlist', addToRoadmap: true }, () => save(true));

    rmBtns.append(pickBtn, newRmBtn);
    rmHead.appendChild(rmBtns);
    container.appendChild(rmHead);

    if (!data.roadmap.length) {
      const emp = document.createElement('div');
      emp.className = 'soon-box';
      emp.innerHTML = '<div class="sub">Seu roteiro ainda está vazio. Adicione livros na ordem que deseja ler!</div>';
      container.appendChild(emp);
      return;
    }

    data.roadmap.forEach((bookId, idx) => {
      const b = data.books.find((x) => x.id === bookId);
      if (!b) return;
      const card = document.createElement('div');
      card.className = 'book-card';
      card.style.marginBottom = '10px';

      const bRow = document.createElement('div');
      bRow.className = 'badge-row';
      const ordBadge = document.createElement('span');
      ordBadge.className = 'badge type';
      ordBadge.textContent = `#${idx + 1}`;
      bRow.appendChild(ordBadge);

      const stBadge = document.createElement('span');
      stBadge.className = 'badge type';
      stBadge.textContent = b.status === 'reading'
        ? '📖 Lendo agora'
        : b.status === 'wishlist'
          ? '🛒 Falta comprar'
          : (b.readCount > 0 ? `✓ Lido ${b.readCount}x` : '🏛️ Na estante');
      bRow.appendChild(stBadge);

      (b.themes || []).forEach((t) => {
        const sp = document.createElement('span');
        sp.className = 'badge type'; sp.textContent = t;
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

      const up = document.createElement('button');
      up.className = 'btn mini'; up.textContent = '↑'; up.disabled = idx === 0;
      up.onclick = () => {
        [data.roadmap[idx], data.roadmap[idx - 1]] = [data.roadmap[idx - 1], data.roadmap[idx]];
        save(true);
      };
      const dn = document.createElement('button');
      dn.className = 'btn mini'; dn.textContent = '↓'; dn.disabled = idx === data.roadmap.length - 1;
      dn.onclick = () => {
        [data.roadmap[idx], data.roadmap[idx + 1]] = [data.roadmap[idx + 1], data.roadmap[idx]];
        save(true);
      };
      foot.append(up, dn);

      if (b.status === 'wishlist') {
        const buyBtn = document.createElement('button');
        buyBtn.className = 'btn mini primary';
        buyBtn.textContent = '✓ Comprei';
        buyBtn.onclick = () => { b.status = 'library'; save(true); };
        foot.appendChild(buyBtn);
      } else if (b.status === 'library') {
        const stBtn = document.createElement('button');
        stBtn.className = 'btn mini primary';
        stBtn.textContent = '📖 Começar a ler';
        stBtn.onclick = () => { b.status = 'reading'; activeTab = 'reading'; save(true); };
        foot.appendChild(stBtn);
      }

      const rmBtn = document.createElement('button');
      rmBtn.className = 'btn mini danger';
      rmBtn.textContent = 'Tirar da fila';
      rmBtn.onclick = () => {
        data.roadmap.splice(idx, 1);
        save(true);
      };
      foot.appendChild(rmBtn);

      card.append(bRow, titleDiv, foot);
      container.appendChild(card);
    });
    return;
  }

  // ============ ABA 3: MINHA BIBLIOTECA (ESTANTE VIRTUAL + LISTA) ============
  if (activeTab === 'library') {
    const owned = data.books.filter((b) => b.status === 'library' || b.status === 'reading');

    // Toggle Estante | Lista + Busca
    const searchRow = document.createElement('div');
    searchRow.className = 'lib-search-row';

    const modeSwitch = document.createElement('div');
    modeSwitch.className = 'view-switch';
    [['shelf', 'Estante'], ['list', 'Lista']].forEach(([m, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (libViewMode === m ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { libViewMode = m; renderLivros(container, data, onSave, onReadToday); };
      modeSwitch.appendChild(b);
    });

    const inSearch = document.createElement('input');
    inSearch.className = 'inp';
    inSearch.placeholder = '🔍 Buscar por título ou autor...';
    inSearch.value = searchText;

    searchRow.append(modeSwitch, inSearch);

    if (libViewMode === 'list') {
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
      searchRow.append(selYear, makeSortSelect(() => renderLivros(container, data, onSave, onReadToday)));
    }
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

    const renderOwnedView = () => {
      listWrap.innerHTML = '';
      const q = searchText.trim().toLowerCase();
      const filtered = owned.filter((b) => {
        if (q && !b.title.toLowerCase().includes(q) && !(b.author || '').toLowerCase().includes(q)) return false;
        if (libStatusFilter === 'read' && !(b.readCount > 0)) return false;
        if (libStatusFilter === 'unread' && (b.readCount > 0 || b.status === 'reading')) return false;
        if (libStatusFilter === 'reading' && b.status !== 'reading') return false;
        if (libThemeFilter !== 'all' && !(b.themes || []).includes(libThemeFilter)) return false;
        if (libYearFilter !== 'all' && !(b.readYears || []).includes(Number(libYearFilter))) return false;
        return true;
      });

      if (!filtered.length) {
        const emp = document.createElement('div');
        emp.className = 'soon-box';
        emp.innerHTML = '<div class="sub">Nenhum livro encontrado com esses filtros.</div>';
        listWrap.appendChild(emp);
        return;
      }

      if (libViewMode === 'shelf') {
        listWrap.appendChild(buildVirtualShelf(data, filtered, {
          onSave: (rerender, persist) => save(rerender, persist),
          onStartReading: () => { activeTab = 'reading'; save(true); }
        }));
        return;
      }

      const sorted = sortBooks(filtered);
      const grid = document.createElement('div');
      grid.className = 'books-grid';
      sorted.forEach((b) => {
        const card = document.createElement('div');
        card.className = 'book-card';

        const headWrap = document.createElement('div');
        headWrap.className = 'book-card-head';
        if (b.coverUrl) headWrap.appendChild(makeBookCoverNode(b, false));

        const headInfo = document.createElement('div');
        headInfo.style.flex = '1';
        headInfo.style.minWidth = '0';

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

        headInfo.append(bRow, titleDiv, stLine);
        headWrap.appendChild(headInfo);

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

        if (!data.roadmap.includes(b.id)) {
          const rmBtn = document.createElement('button');
          rmBtn.className = 'btn mini';
          rmBtn.textContent = '+ Roteiro';
          rmBtn.onclick = () => { data.roadmap.push(b.id); save(true); };
          foot.appendChild(rmBtn);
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

        card.append(headWrap, foot);
        grid.appendChild(card);
      });
      listWrap.appendChild(grid);
    };

    inSearch.oninput = () => { searchText = inSearch.value; renderOwnedView(); };
    renderOwnedView();
    return;
  }

  // ============ ABA 4: QUERO TER ============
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

        const headWrap = document.createElement('div');
        headWrap.className = 'book-card-head';
        if (b.coverUrl) headWrap.appendChild(makeBookCoverNode(b, false));

        const headInfo = document.createElement('div');
        headInfo.style.flex = '1';
        headInfo.style.minWidth = '0';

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

        headInfo.append(bRow, titleDiv);
        headWrap.appendChild(headInfo);

        const foot = document.createElement('div');
        foot.className = 'card-foot';
        const boughtBtn = document.createElement('button');
        boughtBtn.className = 'btn mini primary';
        boughtBtn.textContent = '✓ Comprei (mover p/ Estante)';
        boughtBtn.onclick = () => { b.status = 'library'; save(true); };

        if (!data.roadmap.includes(b.id)) {
          const rmBtn = document.createElement('button');
          rmBtn.className = 'btn mini';
          rmBtn.textContent = '+ Roteiro';
          rmBtn.onclick = () => { data.roadmap.push(b.id); save(true); };
          foot.appendChild(rmBtn);
        }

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
        card.append(headWrap, foot);
        grid.appendChild(card);
      });
      listWrap.appendChild(grid);
    };

    inSearch.oninput = () => { searchText = inSearch.value; renderWishList(); };
    renderWishList();
    return;
  }

  // ============ ABA 5: RESUMO (DASHBOARD) ============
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
