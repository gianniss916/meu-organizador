import { ico, icoEl } from './icons.js';

const DEFAULT_THEMES = [
  'Teologia', 'Filosofia', 'Política', 'História',
  'Clássicos', 'Ficção / Narrativa', 'Outros'
];

const SPINE_PALETTE = [
  { hex: '#141416', name: 'Preto' },
  { hex: '#282524', name: 'Carvão' },
  { hex: '#3d2c24', name: 'Café' },
  { hex: '#7c2424', name: 'Vinho' },
  { hex: '#b53a2d', name: 'Vermelho' },
  { hex: '#c06a32', name: 'Terracota' },
  { hex: '#c89b3c', name: 'Ocre' },
  { hex: '#244736', name: 'Musgo' },
  { hex: '#1e3a56', name: 'Marinho' },
  { hex: '#375e75', name: 'Petróleo' },
  { hex: '#5a3d6b', name: 'Roxo' },
  { hex: '#8b735b', name: 'Mocha' },
  { hex: '#d8ccb8', name: 'Creme' },
  { hex: '#efeae0', name: 'Branco' }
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

const SHELVES_PER_BOOKCASE = 3;
const photoCache = new Map();

let activeTab = 'reading'; // 'reading' | 'roadmap' | 'library' | 'wishlist' | 'stats'
let libViewMode = 'shelf'; // 'shelf' | 'list'
let shelfGroupBy = 'custom'; // 'custom' | 'color' | 'theme'
let activeBookcaseIdx = 0;
let libStatusFilter = 'all';
let libThemeFilter = 'all';
let libYearFilter = 'all';
let sortMode = 'az';
let searchText = '';
let wishThemeFilter = 'all';
let editingModal = false;
let suggestNextBookId = null;

function uid(prefix = 'bk') { return `${prefix}-` + Math.random().toString(36).slice(2, 10); }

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

function hexToRgb(hex) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return { r: 30, g: 26, b: 24 };
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16)
  };
}

function isLightHex(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 155;
}

function hexToHsl(hex) {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255, g = g255 / 255, b = b255 / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: h * 360, s, l };
}

function colorGradientKey(hex) {
  const { h, s, l } = hexToHsl(hex);
  if (l < 0.17) return [0, l, h];
  if (s < 0.15 && l > 0.65) return [2, l, h];
  if (s < 0.14) return [0, 0.2 + l * 0.5, h];
  const hAdj = (h + 15) % 360;
  return [1, hAdj, 1 - l];
}

function compareByColorGradient(a, b) {
  const ka = colorGradientKey(getBookSpineColor(a));
  const kb = colorGradientKey(getBookSpineColor(b));
  for (let i = 0; i < 3; i++) {
    if (ka[i] !== kb[i]) return ka[i] - kb[i];
  }
  return a.title.localeCompare(b.title, 'pt-BR');
}

function getBookSpineColor(book) {
  if (book.spineColor) return book.spineColor;
  const idx = hashStr((book.title || '') + '|' + (book.author || '')) % SPINE_PALETTE.length;
  return SPINE_PALETTE[idx].hex;
}

function getSpineDimensions(book) {
  const h = hashStr(book.id || book.title || 'book');
  const height = 148 + (h % 34);
  if (book.spinePhotoId && book.spineAspect > 0) {
    const width = Math.max(24, Math.min(62, Math.round(height * book.spineAspect)));
    return { width, height };
  }
  const pages = Number(book.totalPages) || 0;
  const width = pages > 0
    ? Math.max(26, Math.min(50, Math.round(22 + pages / 18)))
    : 30 + (h % 10);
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
    coverPhotoId: '',
    spineColor: '',
    spinePhotoId: '',
    shelfOrder: i,
    description: ''
  }));
}

export function getInitialLivrosData() {
  return {
    version: 2,
    themes: [...DEFAULT_THEMES],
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
    return {
      version: 2,
      themes: Array.isArray(raw.themes) && raw.themes.length ? raw.themes : [...DEFAULT_THEMES],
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

  return results.sort((a, b) => (b.coverUrl ? 1 : 0) - (a.coverUrl ? 1 : 0)).slice(0, 8);
}

// ============ RECORTADOR DE 4 PONTOS COM CORREÇÃO DE PERSPECTIVA ============
function warpQuadToRect(srcCanvas, quadPts, outW, outH) {
  const sw = srcCanvas.width;
  const sh = srcCanvas.height;
  const sctx = srcCanvas.getContext('2d', { willReadFrequently: true });
  const srcData = sctx.getImageData(0, 0, sw, sh).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const octx = outCanvas.getContext('2d');
  const outImg = octx.createImageData(outW, outH);
  const dst = outImg.data;

  const [p0, p1, p2, p3] = quadPts;
  const dx1 = p1.x - p2.x, dy1 = p1.y - p2.y;
  const dx2 = p3.x - p2.x, dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const sy = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dy1 * dx2;

  let g = 0, h = 0;
  if (Math.abs(det) > 1e-6) {
    g = (sx * dy2 - sy * dx2) / det;
    h = (dx1 * sy - dy1 * sx) / det;
  }

  const a = p1.x - p0.x + g * p1.x;
  const b = p3.x - p0.x + h * p3.x;
  const c = p0.x;
  const d = p1.y - p0.y + g * p1.y;
  const e = p3.y - p0.y + h * p3.y;
  const f = p0.y;

  const maxX = sw - 1;
  const maxY = sh - 1;
  const denomX = outW > 1 ? outW - 1 : 1;
  const denomY = outH > 1 ? outH - 1 : 1;

  for (let v = 0; v < outH; v++) {
    const ny = v / denomY;
    for (let u = 0; u < outW; u++) {
      const nx = u / denomX;
      const w = g * nx + h * ny + 1;
      const px = (a * nx + b * ny + c) / w;
      const py = (d * nx + e * ny + f) / w;

      const idx = (v * outW + u) * 4;
      if (px < 0 || py < 0 || px > maxX || py > maxY) {
        dst[idx] = 18; dst[idx + 1] = 16; dst[idx + 2] = 15; dst[idx + 3] = 255;
        continue;
      }

      const x0 = Math.floor(px);
      const y0 = Math.floor(py);
      const x1 = x0 < maxX ? x0 + 1 : maxX;
      const y1 = y0 < maxY ? y0 + 1 : maxY;
      const fx = px - x0;
      const fy = py - y0;
      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const i00 = (y0 * sw + x0) * 4;
      const i10 = (y0 * sw + x1) * 4;
      const i01 = (y1 * sw + x0) * 4;
      const i11 = (y1 * sw + x1) * 4;

      dst[idx] = srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
      dst[idx + 1] = srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11;
      dst[idx + 2] = srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11;
      dst[idx + 3] = 255;
    }
  }

  octx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function buildRotatedSourceCanvas(img, rotDeg, maxSide = 1200) {
  const is90 = rotDeg === 90 || rotDeg === 270;
  const rawW = is90 ? img.height : img.width;
  const rawH = is90 ? img.width : img.height;
  const scale = Math.min(1, maxSide / Math.max(rawW, rawH));
  const cw = Math.max(1, Math.round(rawW * scale));
  const ch = Math.max(1, Math.round(rawH * scale));

  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d');
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  return c;
}

function openQuadCropModal(file, mode, onConfirm) {
  // mode: 'spine' | 'cover'
  const prevEditing = editingModal;
  editingModal = true;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      const box = document.createElement('div');
      box.className = 'modal-box quad-crop-modal';
      const close = () => { editingModal = prevEditing; backdrop.remove(); };
      backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

      const h = document.createElement('h2');
      h.textContent = mode === 'cover' ? 'Ajustar foto da capa (4 pontos)' : 'Ajustar foto da lombada (4 pontos)';
      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.textContent = 'Arraste os 4 cantos para as extremidades do livro. A perspectiva será corrigida automaticamente.';

      const stage = document.createElement('div');
      stage.className = 'crop-stage';
      const canvas = document.createElement('canvas');
      canvas.className = 'crop-canvas quad-canvas';
      stage.appendChild(canvas);

      let rot = 0;
      let srcCanvas = buildRotatedSourceCanvas(img, rot, 1100);
      let pts = []; // em coordenadas normalizadas 0..1 da imagem fonte
      let activePt = -1;

      const resetPoints = () => {
        if (mode === 'spine') {
          pts = [
            { x: 0.36, y: 0.08 },
            { x: 0.64, y: 0.08 },
            { x: 0.64, y: 0.92 },
            { x: 0.36, y: 0.92 }
          ];
        } else {
          pts = [
            { x: 0.14, y: 0.10 },
            { x: 0.86, y: 0.10 },
            { x: 0.86, y: 0.90 },
            { x: 0.14, y: 0.90 }
          ];
        }
      };
      resetPoints();

function openQuadCropModal(file, mode, onConfirm) {
  const prevEditing = editingModal;
  editingModal = true;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      const box = document.createElement('div');
      box.className = 'modal-box quad-crop-modal';
      const close = () => { editingModal = prevEditing; backdrop.remove(); };
      backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

      const h = document.createElement('h2');
      h.textContent = mode === 'cover' ? 'Ajustar foto da capa (4 pontos)' : 'Ajustar foto da lombada (4 pontos)';
      const sub = document.createElement('div');
      sub.className = 'sub';
      sub.textContent = 'Coloque a linha "TOPO" na parte de cima do livro e arraste os 4 cantos para as quinas.';

      const stage = document.createElement('div');
      stage.className = 'crop-stage';
      const canvas = document.createElement('canvas');
      canvas.className = 'crop-canvas quad-canvas';
      const previewImg = document.createElement('img');
      previewImg.className = 'hidden';
      previewImg.style.cssText = 'max-height:340px; max-width:100%; border-radius:8px; border:1px solid var(--border); box-shadow:0 10px 26px rgba(0,0,0,0.6);';
      stage.append(canvas, previewImg);

      let rot = 0;
      let showingPreview = false;
      let srcCanvas = buildRotatedSourceCanvas(img, rot, 1100);
      let pts = [];
      let activePt = -1;

      const resetPoints = () => {
        if (mode === 'spine') {
          pts = [
            { x: 0.36, y: 0.08 },
            { x: 0.64, y: 0.08 },
            { x: 0.64, y: 0.92 },
            { x: 0.36, y: 0.92 }
          ];
        } else {
          pts = [
            { x: 0.14, y: 0.10 },
            { x: 0.86, y: 0.10 },
            { x: 0.86, y: 0.90 },
            { x: 0.14, y: 0.90 }
          ];
        }
      };
      resetPoints();

      const setupCanvasSize = () => {
        const maxW = Math.min(window.innerWidth - 64, 400);
        const maxH = Math.min(window.innerHeight * 0.54, 460);
        const ratio = Math.min(maxW / srcCanvas.width, maxH / srcCanvas.height);
        canvas.width = Math.max(180, Math.round(srcCanvas.width * ratio));
        canvas.height = Math.max(180, Math.round(srcCanvas.height * ratio));
      };
      setupCanvasSize();

      const buildWarpedResult = () => {
        const quadSrc = pts.map((p) => ({
          x: p.x * srcCanvas.width,
          y: p.y * srcCanvas.height
        }));
        const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        const quadW = (dist(quadSrc[0], quadSrc[1]) + dist(quadSrc[3], quadSrc[2])) / 2;
        const quadH = (dist(quadSrc[0], quadSrc[3]) + dist(quadSrc[1], quadSrc[2])) / 2;
        const rawAspect = quadH > 1 ? quadW / quadH : (mode === 'cover' ? 0.67 : 0.22);

        let aspect, outW, outH;
        if (mode === 'cover') {
          aspect = Math.max(0.55, Math.min(0.85, rawAspect));
          outH = 480;
          outW = Math.round(outH * aspect);
        } else {
          aspect = Math.max(0.12, Math.min(0.42, rawAspect));
          outH = 460;
          outW = Math.round(outH * aspect);
        }
        const warped = warpQuadToRect(srcCanvas, quadSrc, outW, outH);
        return { dataUrl: warped.toDataURL('image/jpeg', 0.82), aspect };
      };

      const draw = () => {
        const ctx = canvas.getContext('2d');
        const cw = canvas.width;
        const ch = canvas.height;
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(srcCanvas, 0, 0, cw, ch);

        const cPts = pts.map((p) => ({ x: p.x * cw, y: p.y * ch }));

        ctx.save();
        ctx.fillStyle = 'rgba(7, 7, 8, 0.62)';
        ctx.beginPath();
        ctx.rect(0, 0, cw, ch);
        ctx.moveTo(cPts[0].x, cPts[0].y);
        ctx.lineTo(cPts[1].x, cPts[1].y);
        ctx.lineTo(cPts[2].x, cPts[2].y);
        ctx.lineTo(cPts[3].x, cPts[3].y);
        ctx.closePath();
        ctx.fill('evenodd');

        ctx.strokeStyle = '#ede6d8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cPts[0].x, cPts[0].y);
        ctx.lineTo(cPts[1].x, cPts[1].y);
        ctx.lineTo(cPts[2].x, cPts[2].y);
        ctx.lineTo(cPts[3].x, cPts[3].y);
        ctx.closePath();
        ctx.stroke();

        // Destaque e etiqueta "TOPO" na aresta superior (p0 -> p1)
        ctx.strokeStyle = '#9c8674';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cPts[0].x, cPts[0].y);
        ctx.lineTo(cPts[1].x, cPts[1].y);
        ctx.stroke();

        const topMidX = (cPts[0].x + cPts[1].x) / 2;
        const topMidY = (cPts[0].y + cPts[1].y) / 2;
        ctx.font = '700 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(20, 18, 16, 0.85)';
        ctx.fillRect(topMidX - 20, topMidY - 16, 40, 14);
        ctx.fillStyle = '#ede6d8';
        ctx.fillText('TOPO', topMidX, topMidY - 6);

        cPts.forEach((pt, idx) => {
          const isAct = idx === activePt;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, isAct ? 15 : 13, 0, Math.PI * 2);
          ctx.fillStyle = isAct ? 'rgba(237, 230, 216, 0.35)' : 'rgba(20, 18, 16, 0.55)';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#ede6d8';
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(pt.x - 5, pt.y);
          ctx.lineTo(pt.x + 5, pt.y);
          ctx.moveTo(pt.x, pt.y - 5);
          ctx.lineTo(pt.x, pt.y + 5);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#ede6d8';
          ctx.stroke();
        });

        // Lupa 3x automática ao arrastar um ponto
        if (activePt >= 0) {
          const ap = cPts[activePt];
          const loupeR = 46;
          const placeRight = ap.x < cw * 0.5;
          const lx = placeRight ? cw - loupeR - 10 : loupeR + 10;
          const ly = loupeR + 10;
          const zoom = 3.0;
          const sx = pts[activePt].x * srcCanvas.width;
          const sy = pts[activePt].y * srcCanvas.height;
          const sampleR = (loupeR / zoom) * (srcCanvas.width / cw);

          ctx.save();
          ctx.beginPath();
          ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = '#070708';
          ctx.fillRect(lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2);
          ctx.drawImage(
            srcCanvas,
            sx - sampleR, sy - sampleR, sampleR * 2, sampleR * 2,
            lx - loupeR, ly - loupeR, loupeR * 2, loupeR * 2
          );
          ctx.strokeStyle = 'rgba(237, 230, 216, 0.92)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(lx - 11, ly); ctx.lineTo(lx + 11, ly);
          ctx.moveTo(lx, ly - 11); ctx.lineTo(lx, ly + 11);
          ctx.stroke();
          ctx.restore();

          ctx.beginPath();
          ctx.arc(lx, ly, loupeR, 0, Math.PI * 2);
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#ede6d8';
          ctx.stroke();
        }
        ctx.restore();
      };
      draw();

      const getCanvasPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - rect.left) / rect.width) * canvas.width,
          y: ((e.clientY - rect.top) / rect.height) * canvas.height
        };
      };

      canvas.onpointerdown = (e) => {
        const pos = getCanvasPos(e);
        let best = -1;
        let bestDist = 42;
        pts.forEach((p, idx) => {
          const d = Math.hypot(p.x * canvas.width - pos.x, p.y * canvas.height - pos.y);
          if (d < bestDist) { bestDist = d; best = idx; }
        });
        if (best >= 0) {
          activePt = best;
          canvas.setPointerCapture(e.pointerId);
          draw();
        }
      };

      canvas.onpointermove = (e) => {
        if (activePt < 0) return;
        const pos = getCanvasPos(e);
        pts[activePt] = {
          x: Math.max(0, Math.min(1, pos.x / canvas.width)),
          y: Math.max(0, Math.min(1, pos.y / canvas.height))
        };
        draw();
      };

      const endDrag = () => {
        if (activePt >= 0) { activePt = -1; draw(); }
      };
      canvas.onpointerup = endDrag;
      canvas.onpointercancel = endDrag;

      const tools = document.createElement('div');
      tools.className = 'crop-ctrls';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button'; prevBtn.className = 'btn mini';
      prevBtn.textContent = 'Pré-visualizar';
      prevBtn.onclick = () => {
        showingPreview = !showingPreview;
        if (showingPreview) {
          const res = buildWarpedResult();
          previewImg.src = res.dataUrl;
          canvas.classList.add('hidden');
          previewImg.classList.remove('hidden');
          prevBtn.textContent = 'Voltar e ajustar';
        } else {
          previewImg.classList.add('hidden');
          canvas.classList.remove('hidden');
          prevBtn.textContent = 'Pré-visualizar';
        }
      };

      const rotBtn = document.createElement('button');
      rotBtn.type = 'button'; rotBtn.className = 'btn mini';
      rotBtn.innerHTML = `${ico('repeat', 12)} Girar 90°`;
      rotBtn.onclick = () => {
        if (showingPreview) prevBtn.click();
        rot = (rot + 90) % 360;
        srcCanvas = buildRotatedSourceCanvas(img, rot, 1100);
        setupCanvasSize();
        resetPoints();
        draw();
      };

      const rstBtn = document.createElement('button');
      rstBtn.type = 'button'; rstBtn.className = 'btn mini';
      rstBtn.textContent = 'Resetar';
      rstBtn.onclick = () => {
        if (showingPreview) prevBtn.click();
        resetPoints();
        draw();
      };

      tools.append(prevBtn, rotBtn, rstBtn);

      const foot = document.createElement('div');
      foot.className = 'modal-foot';
      const cancel = document.createElement('button');
      cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
      cancel.onclick = close;

      const okBtn = document.createElement('button');
      okBtn.type = 'button'; okBtn.className = 'btn primary';
      okBtn.textContent = mode === 'cover' ? 'Usar capa' : 'Usar lombada';
      okBtn.onclick = () => {
        const res = buildWarpedResult();
        close();
        onConfirm(res);
      };

      foot.append(cancel, okBtn);
      box.append(h, sub, stage, tools, foot);
      backdrop.appendChild(box);
      document.body.appendChild(backdrop);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function pickImageFile(useCamera, onFile) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  if (useCamera) inp.setAttribute('capture', 'environment');
  inp.onchange = () => {
    const file = inp.files?.[0];
    if (file) onFile(file);
  };
  inp.click();
}

function triggerBookPhotoFlow(book, mode, useCamera, photoApi, onUpdated) {
  if (!photoApi?.savePhoto) {
    alert('Função de fotos indisponível no momento.');
    return;
  }
  pickImageFile(useCamera, (file) => {
    openQuadCropModal(file, mode, async ({ dataUrl, aspect }) => {
      const field = mode === 'cover' ? 'coverPhotoId' : 'spinePhotoId';
      const prefix = mode === 'cover' ? 'cv' : 'sp';
      const id = book[field] || uid(prefix);
      photoCache.set(id, dataUrl);
      book[field] = id;
      if (mode === 'spine') book.spineAspect = aspect;
      try {
        await photoApi.savePhoto(id, dataUrl);
      } catch (_) {}
      onUpdated();
    });
  });
}

function loadPhotoFromStore(photoId, photoApi, onUrl) {
  if (!photoId) return;
  if (photoCache.has(photoId)) {
    onUrl(photoCache.get(photoId));
    return;
  }
  if (!photoApi?.loadPhoto) return;
  photoApi.loadPhoto(photoId).then((url) => {
    if (url) {
      photoCache.set(photoId, url);
      onUrl(url);
    }
  }).catch(() => {});
}

function loadSpinePhotoInto(spineEl, photoId, photoApi) {
  loadPhotoFromStore(photoId, photoApi, (url) => {
    if (!url || !spineEl.isConnected) return;
    spineEl.classList.add('has-photo');
    let img = spineEl.querySelector('.spine-photo-img');
    if (!img) {
      img = document.createElement('img');
      img.className = 'spine-photo-img';
      img.alt = '';
      img.draggable = false;
      spineEl.prepend(img);
    }
    img.style.objectFit = 'fill';
    img.src = url;
  });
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

function getOrderedOwnedBooks(data, pool) {
  return [...pool].sort((a, b) => {
    const oa = typeof a.shelfOrder === 'number' ? a.shelfOrder : 99999;
    const ob = typeof b.shelfOrder === 'number' ? b.shelfOrder : 99999;
    if (oa !== ob) return oa - ob;
    return a.title.localeCompare(b.title, 'pt-BR');
  });
}

function reorderOwnedBook(data, draggedId, targetId, insertAfter) {
  if (!draggedId || !targetId || draggedId === targetId) return false;
  const owned = getOrderedOwnedBooks(data, data.books.filter((b) => b.status === 'library' || b.status === 'reading'));
  const fromIdx = owned.findIndex((b) => b.id === draggedId);
  if (fromIdx < 0) return false;
  const [moved] = owned.splice(fromIdx, 1);
  let toIdx = owned.findIndex((b) => b.id === targetId);
  if (toIdx < 0) return false;
  if (insertAfter) toIdx++;
  owned.splice(toIdx, 0, moved);
  owned.forEach((b, i) => { b.shelfOrder = i; });
  return true;
}

function moveOwnedBookStep(data, bookId, dir) {
  const owned = getOrderedOwnedBooks(data, data.books.filter((b) => b.status === 'library' || b.status === 'reading'));
  const idx = owned.findIndex((b) => b.id === bookId);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= owned.length) return false;
  [owned[idx], owned[target]] = [owned[target], owned[idx]];
  owned.forEach((b, i) => { b.shelfOrder = i; });
  return true;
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
    ['manual', 'Personalizada']
  ].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (sortMode === v) o.selected = true;
    sel.appendChild(o);
  });
  sel.onchange = () => { sortMode = sel.value; onChange(); };
  return sel;
}

function makeFallbackCover(book, large = false) {
  const div = document.createElement('div');
  const bg = getBookSpineColor(book);
  div.className = (large ? 'book-detail-cover' : 'book-mini-cover') + ' fallback-cover';
  div.style.background = bg;
  div.style.color = isLightHex(bg) ? '#181512' : '#f2ece1';
  const t = document.createElement('span');
  t.className = 'fc-title'; t.textContent = book.title;
  div.appendChild(t);
  if (book.author) {
    const a = document.createElement('small');
    a.className = 'fc-author'; a.textContent = book.author;
    div.appendChild(a);
  }
  return div;
}

function makeBookCoverNode(book, large = false, photoApi = null) {
  const cls = large ? 'book-detail-cover' : 'book-mini-cover';
  if (book.coverPhotoId) {
    if (photoCache.has(book.coverPhotoId)) {
      const img = document.createElement('img');
      img.src = photoCache.get(book.coverPhotoId);
      img.alt = book.title;
      img.className = cls;
      return img;
    }
    const holder = makeFallbackCover(book, large);
    loadPhotoFromStore(book.coverPhotoId, photoApi, (url) => {
      if (!url || !holder.isConnected) return;
      const img = document.createElement('img');
      img.src = url;
      img.alt = book.title;
      img.className = cls;
      holder.replaceWith(img);
    });
    return holder;
  }
  if (book.coverUrl) {
    const img = document.createElement('img');
    img.src = book.coverUrl;
    img.alt = book.title;
    img.className = cls;
    img.loading = 'lazy';
    img.onerror = () => { img.replaceWith(makeFallbackCover(book, large)); };
    return img;
  }
  return makeFallbackCover(book, large);
}

// ============ MODAL: FICHA DO LIVRO (AO TOCAR NA LOMBADA) ============
function openBookDetailModal(data, book, callbacks) {
  editingModal = true;
  const { onSave, onStartReading, photoApi } = callbacks;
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
    hero.appendChild(makeBookCoverNode(book, true, photoApi));

    const info = document.createElement('div');
    info.className = 'book-detail-info';

    const ttl = document.createElement('h2');
    ttl.textContent = book.title;
    const aut = document.createElement('div');
    aut.className = 'sub';
    aut.textContent = book.author || 'Autor não informado';

    const st = document.createElement('div');
    st.className = 'book-status-line ico-text' + (book.readCount > 0 ? ' read' : '');
    if (book.status === 'reading') {
      st.append(icoEl('book-open', 13), document.createTextNode(
        book.totalPages > 0 ? `Lendo agora · Pág. ${book.currentPage || 0}/${book.totalPages}` : 'Lendo agora'
      ));
    } else if (book.readCount > 0) {
      const yrs = book.readYears?.length ? ` (${book.readYears.join(', ')})` : '';
      st.append(icoEl('check', 13), document.createTextNode(`Lido ${book.readCount}x${yrs}`));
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

    // Bloco rápido de Fotos (Capa & Lombada com Câmera direta ou Galeria)
    const photoPanel = document.createElement('div');
    photoPanel.className = 'book-photo-panel';

    const mkPhotoRow = (labelText, mode) => {
      const row = document.createElement('div');
      row.className = 'book-photo-row';
      const lbl = document.createElement('span');
      lbl.className = 'sub';
      lbl.textContent = labelText;

      const btns = document.createElement('div');
      btns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';

      const camBtn = document.createElement('button');
      camBtn.type = 'button'; camBtn.className = 'btn mini';
      camBtn.innerHTML = `${ico('camera', 12)} Câmera`;
      camBtn.onclick = () => {
        triggerBookPhotoFlow(book, mode, true, photoApi, () => {
          onSave(false);
          renderContent();
        });
      };

      const galBtn = document.createElement('button');
      galBtn.type = 'button'; galBtn.className = 'btn mini';
      galBtn.innerHTML = `${ico('upload', 12)} Galeria`;
      galBtn.onclick = () => {
        triggerBookPhotoFlow(book, mode, false, photoApi, () => {
          onSave(false);
          renderContent();
        });
      };

      btns.append(camBtn, galBtn);
      row.append(lbl, btns);
      return row;
    };

    photoPanel.append(
      mkPhotoRow('Foto da capa:', 'cover'),
      mkPhotoRow('Foto da lombada:', 'spine')
    );
    box.appendChild(photoPanel);

    // Ordem na estante
    if (book.status === 'library' || book.status === 'reading') {
      const owned = getOrderedOwnedBooks(data, data.books.filter((b) => b.status === 'library' || b.status === 'reading'));
      const posIdx = owned.findIndex((x) => x.id === book.id);

      const posBox = document.createElement('div');
      posBox.className = 'shelf-pos-box';

      const posTitle = document.createElement('span');
      posTitle.className = 'sub';
      posTitle.textContent = 'Posição na estante:';
      posTitle.style.flex = '1';

      const btnLeft = document.createElement('button');
      btnLeft.className = 'btn mini';
      btnLeft.innerHTML = ico('arrow-left', 13);
      btnLeft.disabled = posIdx <= 0;
      btnLeft.onclick = () => {
        if (moveOwnedBookStep(data, book.id, -1)) {
          onSave(false);
          renderContent();
        }
      };

      const posLbl = document.createElement('span');
      posLbl.className = 'sub';
      posLbl.style.whiteSpace = 'nowrap';
      posLbl.textContent = `#${posIdx + 1}`;

      const btnRight = document.createElement('button');
      btnRight.className = 'btn mini';
      btnRight.innerHTML = ico('arrow-right', 13);
      btnRight.disabled = posIdx < 0 || posIdx >= owned.length - 1;
      btnRight.onclick = () => {
        if (moveOwnedBookStep(data, book.id, 1)) {
          onSave(false);
          renderContent();
        }
      };

      posBox.append(posTitle, btnLeft, posLbl, btnRight);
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
      readBtn.innerHTML = book.readCount > 0 ? `${ico('repeat', 13)} Reler` : `${ico('book-open', 13)} Começar a ler`;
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
      rmBtn.innerHTML = `${ico('plus', 13)} Roteiro`;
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
      openBookModal(data, { book, photoApi }, () => onSave(true));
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

// ============ MODAL: ADICIONAR / EDITAR LIVRO ============
function openBookModal(data, opts, onSave) {
  editingModal = true;
  const photoApi = opts.photoApi;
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
    lastReadDate: '',
    coverUrl: '',
    coverPhotoId: '',
    spineColor: '',
    spinePhotoId: '',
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

  const searchWrap = document.createElement('div');
  searchWrap.className = 'book-online-search';
  const sRow = document.createElement('div');
  sRow.style.cssText = 'display:flex; gap:6px;';
  const inTitle = document.createElement('input');
  inTitle.className = 'inp'; inTitle.placeholder = 'Título do livro'; inTitle.value = b.title;
  const btnSearch = document.createElement('button');
  btnSearch.type = 'button'; btnSearch.className = 'btn';
  btnSearch.style.whiteSpace = 'nowrap';
  btnSearch.innerHTML = `${ico('search', 13)} Buscar`;
  sRow.append(inTitle, btnSearch);

  const sResults = document.createElement('div');
  sResults.className = 'online-results hidden';
  searchWrap.append(sRow, sResults);

  const inAuthor = document.createElement('input');
  inAuthor.className = 'inp'; inAuthor.placeholder = 'Autor'; inAuthor.value = b.author;

  // Bloco da Capa (preview + URL + Câmera/Galeria)
  const coverSection = document.createElement('div');
  coverSection.className = 'book-photo-panel';

  const coverRow = document.createElement('div');
  coverRow.className = 'cover-edit-row';
  const coverPrevWrap = document.createElement('div');

  const coverRight = document.createElement('div');
  coverRight.style.cssText = 'flex:1; display:grid; gap:6px; min-width:0;';

  const inCoverUrl = document.createElement('input');
  inCoverUrl.className = 'inp';
  inCoverUrl.placeholder = 'Link da capa (opcional)';
  inCoverUrl.value = b.coverUrl || '';

  const coverBtns = document.createElement('div');
  coverBtns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';

  const btnCoverCam = document.createElement('button');
  btnCoverCam.type = 'button'; btnCoverCam.className = 'btn mini';
  btnCoverCam.innerHTML = `${ico('camera', 12)} Capa (Câmera)`;

  const btnCoverGal = document.createElement('button');
  btnCoverGal.type = 'button'; btnCoverGal.className = 'btn mini';
  btnCoverGal.innerHTML = `${ico('upload', 12)} Capa (Galeria)`;

  const btnRmCoverPhoto = document.createElement('button');
  btnRmCoverPhoto.type = 'button';
  btnRmCoverPhoto.className = 'btn mini danger' + (b.coverPhotoId ? '' : ' hidden');
  btnRmCoverPhoto.textContent = 'Remover foto';

  const refreshCoverPreview = () => {
    coverPrevWrap.innerHTML = '';
    coverPrevWrap.appendChild(makeBookCoverNode({
      title: inTitle.value || b.title || 'Livro',
      author: inAuthor.value || b.author || '',
      coverUrl: inCoverUrl.value.trim(),
      coverPhotoId: b.coverPhotoId,
      spineColor: b.spineColor
    }, false, photoApi));
    btnRmCoverPhoto.classList.toggle('hidden', !b.coverPhotoId);
  };

  btnCoverCam.onclick = () => triggerBookPhotoFlow(b, 'cover', true, photoApi, refreshCoverPreview);
  btnCoverGal.onclick = () => triggerBookPhotoFlow(b, 'cover', false, photoApi, refreshCoverPreview);
  btnRmCoverPhoto.onclick = () => {
    const oldId = b.coverPhotoId;
    b.coverPhotoId = '';
    photoCache.delete(oldId);
    if (oldId && photoApi?.deletePhoto) photoApi.deletePhoto(oldId).catch(() => {});
    refreshCoverPreview();
  };
  inCoverUrl.oninput = refreshCoverPreview;

  coverBtns.append(btnCoverCam, btnCoverGal, btnRmCoverPhoto);
  coverRight.append(inCoverUrl, coverBtns);
  coverRow.append(coverPrevWrap, coverRight);

  // Linha da Foto real da Lombada (Câmera ou Galeria)
  const spineRow = document.createElement('div');
  spineRow.className = 'book-photo-row';
  spineRow.style.paddingTop = '8px';
  spineRow.style.borderTop = '1px dashed var(--border)';

  const spineLbl = document.createElement('span');
  spineLbl.className = 'sub';
  const updateSpineLbl = () => {
    spineLbl.textContent = b.spinePhotoId ? 'Lombada: foto salva' : 'Foto da lombada:';
  };
  updateSpineLbl();

  const spineBtns = document.createElement('div');
  spineBtns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';

  const btnSpineCam = document.createElement('button');
  btnSpineCam.type = 'button'; btnSpineCam.className = 'btn mini';
  btnSpineCam.innerHTML = `${ico('camera', 12)} Câmera`;

  const btnSpineGal = document.createElement('button');
  btnSpineGal.type = 'button'; btnSpineGal.className = 'btn mini';
  btnSpineGal.innerHTML = `${ico('upload', 12)} Galeria`;

  const btnRmSpinePhoto = document.createElement('button');
  btnRmSpinePhoto.type = 'button';
  btnRmSpinePhoto.className = 'btn mini danger' + (b.spinePhotoId ? '' : ' hidden');
  btnRmSpinePhoto.textContent = 'Remover';

  const afterSpineChange = () => {
    updateSpineLbl();
    btnRmSpinePhoto.classList.toggle('hidden', !b.spinePhotoId);
  };
  btnSpineCam.onclick = () => triggerBookPhotoFlow(b, 'spine', true, photoApi, afterSpineChange);
  btnSpineGal.onclick = () => triggerBookPhotoFlow(b, 'spine', false, photoApi, afterSpineChange);
  btnRmSpinePhoto.onclick = () => {
    const oldId = b.spinePhotoId;
    b.spinePhotoId = '';
    photoCache.delete(oldId);
    if (oldId && photoApi?.deletePhoto) photoApi.deletePhoto(oldId).catch(() => {});
    afterSpineChange();
  };

  spineBtns.append(btnSpineCam, btnSpineGal, btnRmSpinePhoto);
  spineRow.append(spineLbl, spineBtns);
  coverSection.append(coverRow, spineRow);

  const rowStatus = document.createElement('div');
  rowStatus.className = 'edit-row';
  const selStatus = document.createElement('select');
  selStatus.className = 'inp';
  [
    ['reading', 'Lendo agora'],
    ['library', 'Já tenho (Biblioteca)'],
    ['wishlist', 'Falta comprar (Quero ter)']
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

  const colorLbl = document.createElement('div');
  colorLbl.className = 'sub';
  colorLbl.textContent = 'Cor da lombada (usada quando sem foto e para ordenar por cor):';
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
    btnSearch.innerHTML = `${ico('search', 13)} Buscar`;

    sResults.innerHTML = '';
    if (!items.length) {
      sResults.innerHTML = '<div class="sub">Nenhum resultado encontrado. Tente só o título principal ou tire foto da capa.</div>';
      return;
    }
    items.forEach((it) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'online-res-btn';

      if (it.coverUrl) {
        const im = document.createElement('img');
        im.src = it.coverUrl; im.alt = ''; im.className = 'online-res-img';
        btn.appendChild(im);
      } else {
        const emp = document.createElement('div');
        emp.className = 'online-res-img empty';
        emp.innerHTML = ico('books', 16);
        btn.appendChild(emp);
      }

      const txt = document.createElement('div');
      txt.className = 'online-res-txt';
      const st = document.createElement('strong');
      st.textContent = it.title;
      const sp = document.createElement('span');
      sp.textContent = `${it.author || 'Autor desconhecido'}${it.totalPages ? ` · ${it.totalPages} pág.` : ''}`;
      txt.append(st, sp);
      btn.appendChild(txt);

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
    addTh.type = 'button'; addTh.className = 'tab ico-text'; addTh.innerHTML = `${ico('plus', 11)} Tema`;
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
      if (b.spinePhotoId && photoApi?.deletePhoto) {
        photoApi.deletePhoto(b.spinePhotoId).catch(() => {});
        photoCache.delete(b.spinePhotoId);
      }
      if (b.coverPhotoId && photoApi?.deletePhoto) {
        photoApi.deletePhoto(b.coverPhotoId).catch(() => {});
        photoCache.delete(b.coverPhotoId);
      }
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
  box.append(h, searchWrap, inAuthor, coverSection, rowStatus, colorLbl, colorRow, rowHist, thLbl, thGrid, foot);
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
  inQ.className = 'inp'; inQ.placeholder = 'Filtrar por título ou autor...';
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
      btn.className = 'slot-pick-btn ico-text';
      const ic = b.status === 'wishlist' ? 'bag' : b.status === 'reading' ? 'book-open' : 'books';
      btn.append(icoEl(ic, 14), document.createTextNode(`${b.title}${b.author ? ' — ' + b.author : ''}`));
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
  sub.textContent = 'Cole um JSON ou 1 livro por linha: Título | Autor | Temas (vírgula) | Ano (ou "Não lido")';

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
            lastReadDate: '',
            coverUrl: it.coverUrl || '',
            coverPhotoId: '',
            spineColor: it.spineColor || '',
            spinePhotoId: '',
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
            coverPhotoId: '',
            spineColor: '',
            spinePhotoId: '',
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

// ============ EMPACOTAMENTO EM PRATELEIRAS FIXAS E ESTANTES (3 POR ESTANTE) ============
function packBooksIntoRows(books, maxRowWidth, labelPrefix = '') {
  const rows = [];
  const gap = 3;
  let cur = [];
  let accW = 0;

  books.forEach((b) => {
    const { width } = getSpineDimensions(b);
    const needed = cur.length ? width + gap : width;
    if (cur.length && accW + needed > maxRowWidth) {
      rows.push({
        label: labelPrefix ? (rows.length === 0 ? labelPrefix : `${labelPrefix} (cont.)`) : '',
        books: cur
      });
      cur = [b];
      accW = width;
    } else {
      cur.push(b);
      accW += needed;
    }
  });
  if (cur.length) {
    rows.push({
      label: labelPrefix ? (rows.length === 0 ? labelPrefix : `${labelPrefix} (cont.)`) : '',
      books: cur
    });
  }
  return rows;
}

function attachSpineDrag(spine, book, canDrag, data, caseEl, onReorder, onTap) {
  let holdTimer = null;
  let isDragging = false;
  let startX = 0, startY = 0;
  let ghost = null;
  let dropTargetId = null;
  let dropAfter = false;

  const clearIndicators = () => {
    caseEl.querySelectorAll('.book-spine.drop-before, .book-spine.drop-after').forEach((el) => {
      el.classList.remove('drop-before', 'drop-after');
    });
  };

  const cleanup = () => {
    clearTimeout(holdTimer);
    holdTimer = null;
    if (ghost) { ghost.remove(); ghost = null; }
    spine.classList.remove('is-dragging');
    caseEl.classList.remove('is-reordering');
    clearIndicators();
  };

  spine.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    isDragging = false;
    dropTargetId = null;

    if (!canDrag) return;

    holdTimer = setTimeout(() => {
      isDragging = true;
      if (navigator.vibrate) navigator.vibrate(18);
      spine.classList.add('is-dragging');
      caseEl.classList.add('is-reordering');

      const rect = spine.getBoundingClientRect();
      ghost = spine.cloneNode(true);
      ghost.classList.remove('is-dragging');
      ghost.classList.add('spine-drag-ghost');
      ghost.style.width = `${rect.width}px`;
      ghost.style.height = `${rect.height}px`;
      ghost.style.left = `${e.clientX - rect.width / 2}px`;
      ghost.style.top = `${e.clientY - rect.height / 2}px`;
      document.body.appendChild(ghost);
      try { spine.setPointerCapture(e.pointerId); } catch (_) {}
    }, 260);
  });

  spine.addEventListener('pointermove', (e) => {
    if (!isDragging) {
      if (holdTimer && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      return;
    }
    e.preventDefault();
    if (ghost) {
      const r = ghost.getBoundingClientRect();
      ghost.style.left = `${e.clientX - r.width / 2}px`;
      ghost.style.top = `${e.clientY - r.height / 2}px`;
    }

    clearIndicators();
    dropTargetId = null;
    const els = document.elementsFromPoint(e.clientX, e.clientY);
    const over = els.find((el) => el.classList?.contains('book-spine') && el !== spine && !el.classList.contains('spine-drag-ghost'));
    if (over && over.dataset.bookId) {
      const or = over.getBoundingClientRect();
      dropTargetId = over.dataset.bookId;
      dropAfter = e.clientX > (or.left + or.width / 2);
      over.classList.add(dropAfter ? 'drop-after' : 'drop-before');
    }
  });

  spine.addEventListener('pointerup', (e) => {
    if (isDragging) {
      const moved = dropTargetId && reorderOwnedBook(data, book.id, dropTargetId, dropAfter);
      cleanup();
      isDragging = false;
      if (moved) onReorder();
      return;
    }
    cleanup();
    if (Math.hypot(e.clientX - startX, e.clientY - startY) < 12) {
      onTap();
    }
  });

  spine.addEventListener('pointercancel', () => {
    cleanup();
    isDragging = false;
  });
}

// ============ RENDERIZADOR DA ESTANTE VIRTUAL V2 ============
function buildVirtualShelf(data, filteredBooks, containerWidth, callbacks) {
  const { onSave, onStartReading, photoApi } = callbacks;
  const wrap = document.createElement('div');
  wrap.className = `bookshelf-stage theme-${data.shelfTheme || 'amoled'}`;

  const ctrl = document.createElement('div');
  ctrl.className = 'shelf-controls';

  const grpSel = document.createElement('select');
  grpSel.className = 'inp';
  grpSel.style.width = 'auto';
  [
    ['custom', 'Organizar: Minha estante'],
    ['color', 'Organizar: Gradiente de cor'],
    ['theme', 'Organizar: Por tema']
  ].forEach(([v, l]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = l;
    if (shelfGroupBy === v) o.selected = true;
    grpSel.appendChild(o);
  });
  grpSel.onchange = () => {
    shelfGroupBy = grpSel.value;
    activeBookcaseIdx = 0;
    onSave(true, false);
  };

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

  ctrl.append(grpSel, themeSel);

  const missingCovers = filteredBooks.filter((b) => !b.coverUrl && !b.coverPhotoId);
  if (missingCovers.length) {
    const autoBtn = document.createElement('button');
    autoBtn.className = 'btn mini';
    autoBtn.innerHTML = `${ico('sparkles', 13)} Buscar capas (${missingCovers.length})`;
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

  const maxRowWidth = Math.max(240, containerWidth - 52);

  let allShelves = [];
  if (shelfGroupBy === 'custom') {
    const ordered = getOrderedOwnedBooks(data, filteredBooks);
    allShelves = packBooksIntoRows(ordered, maxRowWidth);
  } else if (shelfGroupBy === 'color') {
    const ordered = [...filteredBooks].sort(compareByColorGradient);
    allShelves = packBooksIntoRows(ordered, maxRowWidth);
  } else {
    const map = new Map();
    filteredBooks.forEach((b) => {
      const th = (b.themes && b.themes[0]) || 'Outros';
      if (!map.has(th)) map.set(th, []);
      map.get(th).push(b);
    });
    [...map.entries()].forEach(([thName, books]) => {
      const sortedTh = [...books].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
      allShelves.push(...packBooksIntoRows(sortedTh, maxRowWidth, thName));
    });
  }

  const bookcases = [];
  for (let i = 0; i < allShelves.length; i += SHELVES_PER_BOOKCASE) {
    const slice = allShelves.slice(i, i + SHELVES_PER_BOOKCASE);
    while (slice.length < SHELVES_PER_BOOKCASE) {
      slice.push({ label: '', books: [] });
    }
    bookcases.push(slice);
  }
  if (!bookcases.length) {
    bookcases.push([
      { label: '', books: [] },
      { label: '', books: [] },
      { label: '', books: [] }
    ]);
  }

  if (activeBookcaseIdx >= bookcases.length) activeBookcaseIdx = bookcases.length - 1;
  if (activeBookcaseIdx < 0) activeBookcaseIdx = 0;

  if (bookcases.length > 1) {
    const navBar = document.createElement('div');
    navBar.className = 'bookcase-nav';

    const prevBtn = document.createElement('button');
    prevBtn.className = 'btn mini';
    prevBtn.innerHTML = ico('arrow-left', 13);
    prevBtn.disabled = activeBookcaseIdx <= 0;
    prevBtn.onclick = () => { activeBookcaseIdx--; onSave(true, false); };

    const navCenter = document.createElement('div');
    navCenter.className = 'bookcase-nav-center';
    const navTitle = document.createElement('span');
    navTitle.className = 'bookcase-nav-title';
    navTitle.textContent = `Estante ${activeBookcaseIdx + 1} de ${bookcases.length}`;
    navCenter.appendChild(navTitle);

    const dots = document.createElement('div');
    dots.className = 'bookcase-dots';
    bookcases.forEach((_, idx) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'bookcase-dot' + (idx === activeBookcaseIdx ? ' active' : '');
      d.setAttribute('aria-label', `Estante ${idx + 1}`);
      d.onclick = () => { activeBookcaseIdx = idx; onSave(true, false); };
      dots.appendChild(d);
    });
    navCenter.appendChild(dots);

    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn mini';
    nextBtn.innerHTML = ico('arrow-right', 13);
    nextBtn.disabled = activeBookcaseIdx >= bookcases.length - 1;
    nextBtn.onclick = () => { activeBookcaseIdx++; onSave(true, false); };

    navBar.append(prevBtn, navCenter, nextBtn);
    wrap.appendChild(navBar);
  }

  const caseEl = document.createElement('div');
  caseEl.className = 'bookcase';

  if (bookcases.length > 1) {
    let swX = 0, swY = 0;
    caseEl.addEventListener('touchstart', (e) => {
      if (caseEl.classList.contains('is-reordering')) return;
      swX = e.touches[0].clientX;
      swY = e.touches[0].clientY;
    }, { passive: true });
    caseEl.addEventListener('touchend', (e) => {
      if (caseEl.classList.contains('is-reordering')) return;
      const dx = e.changedTouches[0].clientX - swX;
      const dy = e.changedTouches[0].clientY - swY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0 && activeBookcaseIdx < bookcases.length - 1) {
          activeBookcaseIdx++;
          onSave(true, false);
        } else if (dx > 0 && activeBookcaseIdx > 0) {
          activeBookcaseIdx--;
          onSave(true, false);
        }
      }
    }, { passive: true });
  }

  const canDrag = shelfGroupBy === 'custom' && !searchText.trim() && libStatusFilter === 'all' && libThemeFilter === 'all';
  const curShelves = bookcases[activeBookcaseIdx];

  curShelves.forEach((sh) => {
    const shelfUnit = document.createElement('div');
    shelfUnit.className = 'shelf-unit';

    if (sh.label) {
      const sHead = document.createElement('div');
      sHead.className = 'shelf-head';
      const sLabel = document.createElement('span');
      sLabel.className = 'shelf-label';
      sLabel.textContent = `${sh.label} · ${sh.books.length}`;
      sHead.appendChild(sLabel);
      shelfUnit.appendChild(sHead);
    }

    const row = document.createElement('div');
    row.className = 'shelf-row fixed-row';

    sh.books.forEach((b) => {
      const bg = getBookSpineColor(b);
      const light = isLightHex(bg);
      const { width, height } = getSpineDimensions(b);

      const spine = document.createElement('button');
      spine.type = 'button';
      spine.dataset.bookId = b.id;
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

      if (b.spinePhotoId) {
        loadSpinePhotoInto(spine, b.spinePhotoId, photoApi);
      }

      if (b.status === 'reading') {
        const ribbon = document.createElement('span');
        ribbon.className = 'spine-ribbon';
        spine.appendChild(ribbon);
      } else if (b.readCount > 0) {
        const mark = document.createElement('span');
        mark.className = 'spine-read-dot';
        spine.appendChild(mark);
      }

      attachSpineDrag(
        spine,
        b,
        canDrag,
        data,
        caseEl,
        () => onSave(true, true),
        () => openBookDetailModal(data, b, {
          onSave: (rerender) => onSave(rerender, true),
          onStartReading,
          photoApi
        })
      );
      row.appendChild(spine);
    });

    const plank = document.createElement('div');
    plank.className = 'shelf-plank';

    shelfUnit.append(row, plank);
    caseEl.appendChild(shelfUnit);
  });

  if (canDrag) {
    const hint = document.createElement('div');
    hint.className = 'shelf-drag-hint';
    hint.textContent = 'Toque no livro para abrir · Segure e arraste para mudar de lugar';
    caseEl.appendChild(hint);
  }

  wrap.appendChild(caseEl);
  return wrap;
}

export function renderLivros(container, rawData, onSave, onReadToday, photoApi) {
  const data = normalizeLivrosData(rawData);
  const today = todayIso();
  const curYear = new Date().getFullYear();
  const curMonth = today.slice(0, 7);

  container.innerHTML = '';

  const save = (rerender = true, persist = true) => {
    if (persist) onSave(data);
    if (rerender) {
      const prevY = window.scrollY;
      const prevH = container.offsetHeight;
      if (prevH > 0) container.style.minHeight = `${prevH}px`;
      renderLivros(container, data, onSave, onReadToday, photoApi);
      requestAnimationFrame(() => {
        window.scrollTo(0, prevY);
        container.style.minHeight = '';
      });
    }
  };

  const readingCount = data.books.filter((b) => b.status === 'reading').length;
  const libraryCount = data.books.filter((b) => b.status === 'library' || b.status === 'reading').length;
  const wishCount = data.books.filter((b) => b.status === 'wishlist').length;

  const top = document.createElement('div');
  top.className = 'mod-top';
  const topLeft = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.className = 'ico-text';
  h1.append(icoEl('books', 22), document.createTextNode('Livros'));
  const sub = document.createElement('div');
  sub.className = 'sub';
  sub.textContent = `${libraryCount} na estante · ${readingCount} lendo agora · ${wishCount} na lista`;
  topLeft.append(h1, sub);

  const topBtns = document.createElement('div');
  topBtns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
  const addBtn = document.createElement('button');
  addBtn.className = 'btn primary';
  addBtn.innerHTML = `${ico('plus', 14)} Novo Livro`;
  addBtn.onclick = () => openBookModal(
    data,
    { defaultStatus: activeTab === 'wishlist' ? 'wishlist' : activeTab === 'reading' ? 'reading' : 'library', addToRoadmap: activeTab === 'roadmap', photoApi },
    () => save(true)
  );

  const impBtn = document.createElement('button');
  impBtn.className = 'btn';
  impBtn.innerHTML = `${ico('upload', 14)} Importar`;
  impBtn.onclick = () => openBatchImportModal(data, () => save(true));

  topBtns.append(addBtn, impBtn);
  top.append(topLeft, topBtns);
  container.appendChild(top);

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['reading', 'book-open', `Lendo (${readingCount})`],
    ['roadmap', 'route', `Roteiro (${data.roadmap.length})`],
    ['library', 'books', `Biblioteca (${libraryCount})`],
    ['wishlist', 'bag', `Quero ter (${wishCount})`],
    ['stats', 'chart', 'Resumo']
  ].forEach(([k, ic, lbl]) => {
    const b = document.createElement('button');
    b.className = 'tab ico-text' + (activeTab === k ? ' active' : '');
    b.innerHTML = `${ico(ic, 13)} ${lbl}`;
    b.onclick = () => { activeTab = k; renderLivros(container, data, onSave, onReadToday, photoApi); };
    tabs.appendChild(b);
  });
  container.appendChild(tabs);

  if (suggestNextBookId && activeTab === 'reading') {
    const nextBk = data.books.find((x) => x.id === suggestNextBookId);
    if (nextBk) {
      const sug = document.createElement('div');
      sug.className = 'checkin-box';
      const r = document.createElement('div');
      r.className = 'checkin-row';
      const sp = document.createElement('span');
      sp.className = 'ico-text';
      const bEl = document.createElement('b');
      bEl.textContent = nextBk.title;
      sp.append(icoEl('route', 14), document.createTextNode('Próximo no seu Roteiro: '), bEl);
      const btns = document.createElement('div');
      btns.className = 'checkin-btns';
      if (nextBk.status === 'library') {
        const go = document.createElement('button');
        go.className = 'btn mini primary'; go.innerHTML = `${ico('book-open', 12)} Começar agora`;
        go.onclick = () => { nextBk.status = 'reading'; suggestNextBookId = null; save(true); };
        btns.appendChild(go);
      } else if (nextBk.status === 'wishlist') {
        const go = document.createElement('button');
        go.className = 'btn mini primary'; go.innerHTML = `${ico('check', 12)} Comprei & Começar`;
        go.onclick = () => { nextBk.status = 'reading'; suggestNextBookId = null; save(true); };
        btns.appendChild(go);
      }
      const dis = document.createElement('button');
      dis.className = 'btn mini'; dis.innerHTML = ico('x', 12);
      dis.onclick = () => { suggestNextBookId = null; renderLivros(container, data, onSave, onReadToday, photoApi); };
      btns.appendChild(dis);
      r.append(sp, btns);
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
      box.innerHTML = '<div class="sub">Você não marcou nenhum livro em leitura no momento. Adicione um novo, escolha na Estante ou no seu Roteiro.</div>';
      container.appendChild(box);
      return;
    }

    const sortRow = document.createElement('div');
    sortRow.style.cssText = 'display:flex; justify-content:flex-end; margin-bottom:10px;';
    sortRow.appendChild(makeSortSelect(() => renderLivros(container, data, onSave, onReadToday, photoApi)));
    container.appendChild(sortRow);

    const grid = document.createElement('div');
    grid.className = 'books-grid';
    reading.forEach((b) => {
      const card = document.createElement('div');
      card.className = 'book-card';

      const headWrap = document.createElement('div');
      headWrap.className = 'book-card-head';
      if (b.coverPhotoId || b.coverUrl) headWrap.appendChild(makeBookCoverNode(b, false, photoApi));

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
      pgLbl.textContent = b.totalPages > 0 ? 'Página atual:' : 'Página/progresso:';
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
      btnReadToday.innerHTML = `${ico('check', 12)} ${readToday ? 'Lido hoje' : 'Li hoje'}`;
      btnReadToday.onclick = () => {
        b.lastReadDate = today;
        if (onReadToday) onReadToday();
        save(true);
      };

      const btnFinish = document.createElement('button');
      btnFinish.className = 'btn mini primary';
      btnFinish.innerHTML = `${ico('award', 12)} Concluir livro`;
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
      btnEdit.onclick = () => openBookModal(data, { book: b, photoApi }, () => save(true));

      foot.append(btnReadToday, btnFinish, btnPause, btnEdit);
      if (sortMode === 'manual') {
        const up = document.createElement('button'); up.className = 'btn mini'; up.innerHTML = ico('arrow-up', 12);
        up.onclick = () => { moveBookInArray(data, b.id, -1); save(true); };
        const dn = document.createElement('button'); dn.className = 'btn mini'; dn.innerHTML = ico('arrow-down', 12);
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
    pickBtn.innerHTML = `${ico('plus', 13)} Escolher da Biblioteca / Desejos`;
    pickBtn.onclick = () => openPickRoadmapModal(data, () => save(true));

    const newRmBtn = document.createElement('button');
    newRmBtn.className = 'btn';
    newRmBtn.innerHTML = `${ico('plus', 13)} Criar livro direto aqui`;
    newRmBtn.onclick = () => openBookModal(data, { defaultStatus: 'wishlist', addToRoadmap: true, photoApi }, () => save(true));

    rmBtns.append(pickBtn, newRmBtn);
    rmHead.appendChild(rmBtns);
    container.appendChild(rmHead);

    if (!data.roadmap.length) {
      const emp = document.createElement('div');
      emp.className = 'soon-box';
      emp.innerHTML = '<div class="sub">Seu roteiro ainda está vazio. Adicione livros na ordem que deseja ler.</div>';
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
        ? 'Lendo agora'
        : b.status === 'wishlist'
          ? 'Falta comprar'
          : (b.readCount > 0 ? `Lido ${b.readCount}x` : 'Na estante');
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
      up.className = 'btn mini'; up.innerHTML = ico('arrow-up', 12); up.disabled = idx === 0;
      up.onclick = () => {
        [data.roadmap[idx], data.roadmap[idx - 1]] = [data.roadmap[idx - 1], data.roadmap[idx]];
        save(true);
      };
      const dn = document.createElement('button');
      dn.className = 'btn mini'; dn.innerHTML = ico('arrow-down', 12); dn.disabled = idx === data.roadmap.length - 1;
      dn.onclick = () => {
        [data.roadmap[idx], data.roadmap[idx + 1]] = [data.roadmap[idx + 1], data.roadmap[idx]];
        save(true);
      };
      foot.append(up, dn);

      if (b.status === 'wishlist') {
        const buyBtn = document.createElement('button');
        buyBtn.className = 'btn mini primary';
        buyBtn.innerHTML = `${ico('check', 12)} Comprei`;
        buyBtn.onclick = () => { b.status = 'library'; save(true); };
        foot.appendChild(buyBtn);
      } else if (b.status === 'library') {
        const stBtn = document.createElement('button');
        stBtn.className = 'btn mini primary';
        stBtn.innerHTML = `${ico('book-open', 12)} Começar a ler`;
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

  // ============ ABA 3: MINHA BIBLIOTECA (ESTANTE V2 + LISTA) ============
  if (activeTab === 'library') {
    const owned = data.books.filter((b) => b.status === 'library' || b.status === 'reading');

    const searchRow = document.createElement('div');
    searchRow.className = 'lib-search-row';

    const modeSwitch = document.createElement('div');
    modeSwitch.className = 'view-switch';
    [['shelf', 'Estante'], ['list', 'Lista']].forEach(([m, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (libViewMode === m ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { libViewMode = m; renderLivros(container, data, onSave, onReadToday, photoApi); };
      modeSwitch.appendChild(b);
    });

    const inSearch = document.createElement('input');
    inSearch.className = 'inp';
    inSearch.placeholder = 'Buscar por título ou autor...';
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
      selYear.onchange = () => { libYearFilter = selYear.value; renderLivros(container, data, onSave, onReadToday, photoApi); };
      searchRow.append(selYear, makeSortSelect(() => renderLivros(container, data, onSave, onReadToday, photoApi)));
    }
    container.appendChild(searchRow);

    const stTabs = document.createElement('div');
    stTabs.className = 'tabs';
    stTabs.style.marginBottom = '8px';
    [['all', 'Todos'], ['read', 'Já li'], ['unread', 'Tenho, não li'], ['reading', 'Lendo agora']].forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (libStatusFilter === k ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { libStatusFilter = k; activeBookcaseIdx = 0; renderLivros(container, data, onSave, onReadToday, photoApi); };
      stTabs.appendChild(b);
    });
    container.appendChild(stTabs);

    const thTabs = document.createElement('div');
    thTabs.className = 'tabs';
    [['all', 'Todos os temas'], ...data.themes.map((t) => [t, t])].forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (libThemeFilter === k ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { libThemeFilter = k; activeBookcaseIdx = 0; renderLivros(container, data, onSave, onReadToday, photoApi); };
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
        const w = listWrap.clientWidth || container.clientWidth || Math.min(window.innerWidth - 32, 1188);
        listWrap.appendChild(buildVirtualShelf(data, filtered, w, {
          onSave: (rerender, persist) => {
            if (persist) onSave(data);
            if (!rerender) return;
            const prevY = window.scrollY;
            const prevH = listWrap.offsetHeight;
            if (prevH > 0) listWrap.style.minHeight = `${prevH}px`;
            renderOwnedView();
            requestAnimationFrame(() => {
              window.scrollTo(0, prevY);
              listWrap.style.minHeight = '';
            });
          },
          onStartReading: () => { activeTab = 'reading'; save(true); },
          photoApi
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
        if (b.coverPhotoId || b.coverUrl) headWrap.appendChild(makeBookCoverNode(b, false, photoApi));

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
        stLine.className = 'book-status-line ico-text';
        if (b.status === 'reading') {
          stLine.append(icoEl('book-open', 13), document.createTextNode('Lendo agora'));
        } else if (b.readCount > 0) {
          const yrs = b.readYears?.length ? ` (${b.readYears.join(', ')})` : '';
          stLine.append(icoEl('check', 13), document.createTextNode(`Lido ${b.readCount}x${yrs}`));
          stLine.classList.add('read');
        } else {
          stLine.textContent = 'Na estante (não lido)';
        }

        headInfo.append(bRow, titleDiv, stLine);
        headWrap.appendChild(headInfo);

        const foot = document.createElement('div');
        foot.className = 'card-foot';

        if (b.status !== 'reading') {
          const startBtn = document.createElement('button');
          startBtn.className = 'btn mini primary';
          startBtn.innerHTML = b.readCount > 0 ? `${ico('repeat', 12)} Reler` : `${ico('book-open', 12)} Começar a ler`;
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
          rmBtn.innerHTML = `${ico('plus', 12)} Roteiro`;
          rmBtn.onclick = () => { data.roadmap.push(b.id); save(true); };
          foot.appendChild(rmBtn);
        }

        const edBtn = document.createElement('button');
        edBtn.className = 'btn mini';
        edBtn.textContent = 'Editar';
        edBtn.onclick = () => openBookModal(data, { book: b, photoApi }, () => save(true));
        foot.appendChild(edBtn);

        if (sortMode === 'manual') {
          const up = document.createElement('button'); up.className = 'btn mini'; up.innerHTML = ico('arrow-up', 12);
          up.onclick = () => { moveBookInArray(data, b.id, -1); save(true); };
          const dn = document.createElement('button'); dn.className = 'btn mini'; dn.innerHTML = ico('arrow-down', 12);
          dn.onclick = () => { moveBookInArray(data, b.id, 1); save(true); };
          foot.append(up, dn);
        }

        card.append(headWrap, foot);
        grid.appendChild(card);
      });
      listWrap.appendChild(grid);
    };

    inSearch.oninput = () => { searchText = inSearch.value; activeBookcaseIdx = 0; renderOwnedView(); };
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
    inSearch.placeholder = 'Buscar na lista de compras...';
    inSearch.value = searchText;
    ctrlRow.append(inSearch, makeSortSelect(() => renderLivros(container, data, onSave, onReadToday, photoApi)));
    container.appendChild(ctrlRow);

    const thTabs = document.createElement('div');
    thTabs.className = 'tabs';
    [['all', 'Todos os temas'], ...data.themes.map((t) => [t, t])].forEach(([k, lbl]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (wishThemeFilter === k ? ' active' : '');
      b.textContent = lbl;
      b.onclick = () => { wishThemeFilter = k; renderLivros(container, data, onSave, onReadToday, photoApi); };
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
        if (b.coverPhotoId || b.coverUrl) headWrap.appendChild(makeBookCoverNode(b, false, photoApi));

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
        boughtBtn.innerHTML = `${ico('check', 12)} Comprei`;
        boughtBtn.onclick = () => { b.status = 'library'; save(true); };

        if (!data.roadmap.includes(b.id)) {
          const rmBtn = document.createElement('button');
          rmBtn.className = 'btn mini';
          rmBtn.innerHTML = `${ico('plus', 12)} Roteiro`;
          rmBtn.onclick = () => { data.roadmap.push(b.id); save(true); };
          foot.appendChild(rmBtn);
        }

        const edBtn = document.createElement('button');
        edBtn.className = 'btn mini';
        edBtn.textContent = 'Editar';
        edBtn.onclick = () => openBookModal(data, { book: b, photoApi }, () => save(true));

        foot.append(boughtBtn, edBtn);
        if (sortMode === 'manual') {
          const up = document.createElement('button'); up.className = 'btn mini'; up.innerHTML = ico('arrow-up', 12);
          up.onclick = () => { moveBookInArray(data, b.id, -1); save(true); };
          const dn = document.createElement('button'); dn.className = 'btn mini'; dn.innerHTML = ico('arrow-down', 12);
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
    setGoalBtn.innerHTML = `${ico('target', 14)} Definir meta de livros para ${curYear}`;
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
  thSub.textContent = 'Toque em um tema para filtrar na Biblioteca.';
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
      activeBookcaseIdx = 0;
      renderLivros(container, data, onSave, onReadToday, photoApi);
    };
    thBox.appendChild(btn);
  });
  container.appendChild(thBox);

  const bkBox = document.createElement('div');
  bkBox.className = 'bib-panel';
  const expBtn = document.createElement('button');
  expBtn.className = 'btn';
  expBtn.innerHTML = `${ico('download', 14)} Exportar Backup JSON dos Livros`;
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
