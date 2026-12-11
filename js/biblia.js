const DEFAULT_SCHEDULE = [
  {"d":1,"date":"17/ago","desc":"Mateus 1:1-25"},{"d":2,"date":"18/ago","desc":"Mateus 2:1-3:12"},
  {"d":3,"date":"19/ago","desc":"Mateus 3:13-4:17"},{"d":4,"date":"20/ago","desc":"Mateus 4:18-5:20"},
  {"d":5,"date":"21/ago","desc":"Mateus 5:21-48"},{"d":6,"date":"22/ago","desc":"Mateus 6:1-24"},
  {"d":7,"date":"23/ago","desc":"Mateus 6:25-7:20"},{"d":8,"date":"24/ago","desc":"Mateus 7:21-8:22"},
  {"d":9,"date":"25/ago","desc":"Mateus 8:23-9:13"},{"d":10,"date":"26/ago","desc":"Mateus 9:14-10:4"},
  {"d":11,"date":"27/ago","desc":"Mateus 10:5-33"},{"d":12,"date":"28/ago","desc":"Mateus 10:34-11:19"},
  {"d":13,"date":"29/ago","desc":"Mateus 11:20-12:14"},{"d":14,"date":"30/ago","desc":"Mateus 12:15-42"},
  {"d":15,"date":"31/ago","desc":"Mateus 12:43-13:23"},{"d":16,"date":"01/set","desc":"Mateus 13:24-46"},
  {"d":17,"date":"02/set","desc":"Mateus 13:47-14:12"},{"d":18,"date":"03/set","desc":"Mateus 14:13-36"},
  {"d":19,"date":"04/set","desc":"Mateus 15:1-31"},{"d":20,"date":"05/set","desc":"Mateus 15:32-16:20"},
  {"d":21,"date":"06/set","desc":"Mateus 16:21-17:23"},{"d":22,"date":"07/set","desc":"Mateus 17:24-18:20"},
  {"d":23,"date":"08/set","desc":"Mateus 18:21-19:15"},{"d":24,"date":"09/set","desc":"Mateus 19:16-20:16"},
  {"d":25,"date":"10/set","desc":"Mateus 20:17-21:11"},{"d":26,"date":"11/set","desc":"Mateus 21:12-32"},
  {"d":27,"date":"12/set","desc":"Mateus 21:33-22:14"},{"d":28,"date":"13/set","desc":"Mateus 22:15-46"},
  {"d":29,"date":"14/set","desc":"Mateus 23:1-36"},{"d":30,"date":"15/set","desc":"Mateus 23:37-24:14"},
  {"d":31,"date":"16/set","desc":"Mateus 24:15-35"},{"d":32,"date":"17/set","desc":"Mateus 24:36-25:13"},
  {"d":33,"date":"18/set","desc":"Mateus 25:14-46"},{"d":34,"date":"19/set","desc":"Mateus 26:1-30"},
  {"d":35,"date":"20/set","desc":"Mateus 26:31-56"},{"d":36,"date":"21/set","desc":"Mateus 26:57-27:10"},
  {"d":37,"date":"22/set","desc":"Mateus 27:11-31"},{"d":38,"date":"23/set","desc":"Mateus 27:32-66"},
  {"d":39,"date":"24/set","desc":"Mateus 28:1-20; Marcos 1:1-3"},{"d":40,"date":"25/set","desc":"Marcos 1:4-34"},
  {"d":41,"date":"26/set","desc":"Marcos 1:35-2:17"},{"d":42,"date":"27/set","desc":"Marcos 2:18-3:12"},
  {"d":43,"date":"28/set","desc":"Marcos 3:13-35"},{"d":44,"date":"29/set","desc":"Marcos 4:1-34"},
  {"d":45,"date":"30/set","desc":"Marcos 4:35-5:20"},{"d":46,"date":"01/out","desc":"Marcos 5:21-6:6"},
  {"d":47,"date":"02/out","desc":"Marcos 6:7-29"},{"d":48,"date":"03/out","desc":"Marcos 6:30-56"},
  {"d":49,"date":"04/out","desc":"Marcos 7:1-30"},{"d":50,"date":"05/out","desc":"Marcos 7:31-8:26"},
  {"d":51,"date":"06/out","desc":"Marcos 8:27-9:13"},{"d":52,"date":"07/out","desc":"Marcos 9:14-37"},
  {"d":53,"date":"08/out","desc":"Marcos 9:38-10:16"},{"d":54,"date":"09/out","desc":"Marcos 10:17-45"},
  {"d":55,"date":"10/out","desc":"Marcos 10:46-11:19"},{"d":56,"date":"11/out","desc":"Marcos 11:20-12:17"},
  {"d":57,"date":"12/out","desc":"Marcos 12:18-44"},{"d":58,"date":"13/out","desc":"Marcos 13:1-27"},
  {"d":59,"date":"14/out","desc":"Marcos 13:28-14:11"},{"d":60,"date":"15/out","desc":"Marcos 14:12-42"},
  {"d":61,"date":"16/out","desc":"Marcos 14:43-72"},{"d":62,"date":"17/out","desc":"Marcos 15:1-32"},
  {"d":63,"date":"18/out","desc":"Marcos 15:33-16:8"},{"d":64,"date":"19/out","desc":"Marcos 16:9-20; Lucas 1:1-25"},
  {"d":65,"date":"20/out","desc":"Lucas 1:26-45"},{"d":66,"date":"21/out","desc":"Lucas 1:46-66"},
  {"d":67,"date":"22/out","desc":"Lucas 1:67-2:20"},{"d":68,"date":"23/out","desc":"Lucas 2:21-52"},
  {"d":69,"date":"24/out","desc":"Lucas 3:1-20"},{"d":70,"date":"25/out","desc":"Lucas 3:21-4:13"},
  {"d":71,"date":"26/out","desc":"Lucas 4:14-37"},{"d":72,"date":"27/out","desc":"Lucas 4:38-5:26"},
  {"d":73,"date":"28/out","desc":"Lucas 5:27-6:11"},{"d":74,"date":"29/out","desc":"Lucas 6:12-42"},
  {"d":75,"date":"30/out","desc":"Lucas 6:43-7:17"},{"d":76,"date":"31/out","desc":"Lucas 7:18-50"},
  {"d":77,"date":"01/nov","desc":"Lucas 8:1-21"},{"d":78,"date":"02/nov","desc":"Lucas 8:22-56"},
  {"d":79,"date":"03/nov","desc":"Lucas 9:1-20"},{"d":80,"date":"04/nov","desc":"Lucas 9:21-50"},
  {"d":81,"date":"05/nov","desc":"Lucas 9:51-10:24"},{"d":82,"date":"06/nov","desc":"Lucas 10:25-42"},
  {"d":83,"date":"07/nov","desc":"Lucas 11:1-28"},{"d":84,"date":"08/nov","desc":"Lucas 11:29-54"},
  {"d":85,"date":"09/nov","desc":"Lucas 12:1-34"},{"d":86,"date":"10/nov","desc":"Lucas 12:35-59"},
  {"d":87,"date":"11/nov","desc":"Lucas 13:1-30"},{"d":88,"date":"12/nov","desc":"Lucas 13:31-14:14"},
  {"d":89,"date":"13/nov","desc":"Lucas 14:15-15:10"},{"d":90,"date":"14/nov","desc":"Lucas 15:11-32"},
  {"d":91,"date":"15/nov","desc":"Lucas 16:1-31"},{"d":92,"date":"16/nov","desc":"Lucas 17:1-37"},
  {"d":93,"date":"17/nov","desc":"Lucas 18:1-17"},{"d":94,"date":"18/nov","desc":"Lucas 18:18-19:10"},
  {"d":95,"date":"19/nov","desc":"Lucas 19:11-27"},{"d":96,"date":"20/nov","desc":"Lucas 19:28-20:8"},
  {"d":97,"date":"21/nov","desc":"Lucas 20:9-40"},{"d":98,"date":"22/nov","desc":"Lucas 20:41-21:38"},
  {"d":99,"date":"23/nov","desc":"Lucas 22:1-6"},{"d":100,"date":"24/nov","desc":"Lucas 22:7-38"},
  {"d":101,"date":"25/nov","desc":"Lucas 22:39-65"},{"d":102,"date":"26/nov","desc":"Lucas 22:66-23:25"},
  {"d":103,"date":"27/nov","desc":"Lucas 23:26-49"},{"d":104,"date":"28/nov","desc":"Lucas 23:50-24:12"},
  {"d":105,"date":"29/nov","desc":"Lucas 24:13-49"},{"d":106,"date":"30/nov","desc":"Lucas 24:50-53; João 1:1-28"},
  {"d":107,"date":"01/dez","desc":"João 1:29-51"},{"d":108,"date":"02/dez","desc":"João 2:1-25"},
  {"d":109,"date":"03/dez","desc":"João 3:1-36"},{"d":110,"date":"04/dez","desc":"João 4:1-26"},
  {"d":111,"date":"05/dez","desc":"João 4:27-54"},{"d":112,"date":"06/dez","desc":"João 5:1-30"},
  {"d":113,"date":"07/dez","desc":"João 5:31-47"},{"d":114,"date":"08/dez","desc":"João 6:1-24"},
  {"d":115,"date":"09/dez","desc":"João 6:25-59"},{"d":116,"date":"10/dez","desc":"João 6:60-7:13"},
  {"d":117,"date":"11/dez","desc":"João 7:14-44"},{"d":118,"date":"12/dez","desc":"João 7:45-8:20"},
  {"d":119,"date":"13/dez","desc":"João 8:21-47"},{"d":120,"date":"14/dez","desc":"João 8:48-9:12"},
  {"d":121,"date":"15/dez","desc":"João 9:13-41"},{"d":122,"date":"16/dez","desc":"João 10:1-21"},
  {"d":123,"date":"17/dez","desc":"João 10:22-11:16"},{"d":124,"date":"18/dez","desc":"João 11:17-44"},
  {"d":125,"date":"19/dez","desc":"João 11:45-12:11"},{"d":126,"date":"20/dez","desc":"João 12:12-36"},
  {"d":127,"date":"21/dez","desc":"João 12:37-13:17"},{"d":128,"date":"22/dez","desc":"João 13:18-14:4"},
  {"d":129,"date":"23/dez","desc":"João 14:5-31"},{"d":130,"date":"24/dez","desc":"João 15:1-25"},
  {"d":131,"date":"25/dez","desc":"João 15:26-16:33"},{"d":132,"date":"26/dez","desc":"João 17:1-26"},
  {"d":133,"date":"27/dez","desc":"João 18:1-27"},{"d":134,"date":"28/dez","desc":"João 18:28-19:15"},
  {"d":135,"date":"29/dez","desc":"João 19:16-42"},{"d":136,"date":"30/dez","desc":"João 20:1-29"},
  {"d":137,"date":"31/dez","desc":"João 20:30-21:25"}
];

const BIBLE_BOOKS = [
  { n: "Gênesis", c: 50 }, { n: "Êxodo", c: 40 }, { n: "Levítico", c: 27 }, { n: "Números", c: 36 },
  { n: "Deuteronômio", c: 34 }, { n: "Josué", c: 24 }, { n: "Juízes", c: 21 }, { n: "Rute", c: 4 },
  { n: "1 Samuel", c: 31 }, { n: "2 Samuel", c: 24 }, { n: "1 Reis", c: 22 }, { n: "2 Reis", c: 25 },
  { n: "1 Crônicas", c: 29 }, { n: "2 Crônicas", c: 36 }, { n: "Esdras", c: 10 }, { n: "Neemias", c: 13 },
  { n: "Ester", c: 10 }, { n: "Jó", c: 42 }, { n: "Salmos", c: 150 }, { n: "Provérbios", c: 31 },
  { n: "Eclesiastes", c: 12 }, { n: "Cantares", c: 8 }, { n: "Isaías", c: 66 }, { n: "Jeremias", c: 52 },
  { n: "Lamentações", c: 5 }, { n: "Ezequiel", c: 48 }, { n: "Daniel", c: 12 }, { n: "Oséias", c: 14 },
  { n: "Joel", c: 3 }, { n: "Amós", c: 9 }, { n: "Obadias", c: 1 }, { n: "Jonas", c: 4 },
  { n: "Miquéias", c: 7 }, { n: "Naum", c: 3 }, { n: "Habacuque", c: 3 }, { n: "Sofonias", c: 3 },
  { n: "Ageu", c: 2 }, { n: "Zacarias", c: 14 }, { n: "Malaquias", c: 4 },
  { n: "Mateus", c: 28 }, { n: "Marcos", c: 16 }, { n: "Lucas", c: 24 }, { n: "João", c: 21 },
  { n: "Atos", c: 28 }, { n: "Romanos", c: 16 }, { n: "1 Coríntios", c: 16 }, { n: "2 Coríntios", c: 13 },
  { n: "Gálatas", c: 6 }, { n: "Efésios", c: 6 }, { n: "Filipenses", c: 4 }, { n: "Colossenses", c: 4 },
  { n: "1 Tessalonicenses", c: 5 }, { n: "2 Tessalonicenses", c: 3 }, { n: "1 Timóteo", c: 6 }, { n: "2 Timóteo", c: 4 },
  { n: "Tito", c: 3 }, { n: "Filemom", c: 1 }, { n: "Hebreus", c: 13 }, { n: "Tiago", c: 5 },
  { n: "1 Pedro", c: 5 }, { n: "2 Pedro", c: 3 }, { n: "1 João", c: 5 }, { n: "2 João", c: 1 },
  { n: "3 João", c: 1 }, { n: "Judas", c: 1 }, { n: "Apocalipse", c: 22 }
];

const MONTH_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTH_FULL = {
  jan: 'Janeiro', fev: 'Fevereiro', mar: 'Março', abr: 'Abril',
  mai: 'Maio', jun: 'Junho', jul: 'Julho', ago: 'Agosto',
  set: 'Setembro', out: 'Outubro', nov: 'Novembro', dez: 'Dezembro'
};

let hideDone = false;
let showNewPanel = false;
let newTab = 'gen'; // 'gen' | 'imp'
let editMode = false;

function uid() { return 'plan-' + Math.random().toString(36).slice(2, 10); }

export function normalizeBibliaData(raw) {
  if (raw && Array.isArray(raw.plans) && raw.plans.length > 0) {
    const activeId = raw.plans.some((p) => p.id === raw.activePlanId)
      ? raw.activePlanId
      : raw.plans[0].id;
    return { activePlanId: activeId, plans: raw.plans };
  }
  const oldDone = Array.isArray(raw?.done) ? raw.done : [];
  return {
    activePlanId: 'evangelhos-2026',
    plans: [{
      id: 'evangelhos-2026',
      title: 'Evangelhos — 17/ago a 31/dez',
      subtitle: '137 dias · dividido por perícopes',
      archived: false,
      schedule: DEFAULT_SCHEDULE,
      done: oldDone
    }]
  };
}

export function isBibliaEditing() {
  return editMode || showNewPanel;
}

export function getBibliaSummary(raw) {
  const data = normalizeBibliaData(raw);
  const plan = data.plans.find((p) => p.id === data.activePlanId) || data.plans[0];
  if (!plan) return 'Sem planos';
  const tot = plan.schedule.length || 1;
  const n = (plan.done || []).length;
  return `${plan.title.split('—')[0].trim()}: ${n} / ${tot} (${Math.round((n / tot) * 100)}%)`;
}

function formatDateBr(dateObj, includeYear) {
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = MONTH_ABBR[dateObj.getMonth()];
  if (!includeYear) return `${dd}/${mm}`;
  return `${dd}/${mm}/${String(dateObj.getFullYear()).slice(-2)}`;
}

function addDays(dateStr, offset) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return dt;
}

function getMonthLabel(dateStr) {
  if (!dateStr || !dateStr.includes('/')) return 'Leituras';
  const parts = dateStr.split('/');
  const mName = MONTH_FULL[parts[1]] || parts[1];
  return parts[2] ? `${mName} 20${parts[2]}` : mName;
}

function buildGeneratedSchedule(fromIdx, toIdx, startDateStr, totalDays, reverseChapters) {
  const chapters = [];
  const step = fromIdx <= toIdx ? 1 : -1;
  for (let i = fromIdx; step > 0 ? i <= toIdx : i >= toIdx; i += step) {
    const bk = BIBLE_BOOKS[i];
    if (step < 0 && reverseChapters) {
      for (let ch = bk.c; ch >= 1; ch--) chapters.push({ b: bk.n, c: ch });
    } else {
      for (let ch = 1; ch <= bk.c; ch++) chapters.push({ b: bk.n, c: ch });
    }
  }

  const totalCh = chapters.length;
  const days = Math.max(1, Math.min(totalDays, totalCh));
  const startDt = addDays(startDateStr, 0);
  const endDt = addDays(startDateStr, days - 1);
  const spansYears = startDt.getFullYear() !== endDt.getFullYear();

  const schedule = [];
  let prevEnd = 0;

  for (let d = 1; d <= days; d++) {
    const end = Math.round((d / days) * totalCh);
    const slice = chapters.slice(prevEnd, end);
    prevEnd = end;

    // Agrupar capítulos consecutivos do mesmo livro
    const groups = [];
    slice.forEach((item) => {
      const last = groups[groups.length - 1];
      if (last && last.b === item.b) last.chs.push(item.c);
      else groups.push({ b: item.b, chs: [item.c] });
    });

    const desc = groups.map((g) => {
      if (g.chs.length === 1) return `${g.b} ${g.chs[0]}`;
      return `${g.b} ${g.chs[0]}-${g.chs[g.chs.length - 1]}`;
    }).join('; ');

    const dt = addDays(startDateStr, d - 1);
    schedule.push({
      d,
      date: formatDateBr(dt, spansYears),
      desc
    });
  }
  return schedule;
}

function parseImportedText(text, startDateStr) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  // Tenta JSON primeiro
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    const arr = Array.isArray(parsed) ? parsed : parsed.schedule;
    if (!Array.isArray(arr) || !arr.length) throw new Error('JSON sem lista de dias.');
    const schedule = arr.map((it, idx) => ({
      d: Number(it.d) || (idx + 1),
      date: String(it.date || `Dia ${idx + 1}`),
      desc: String(it.desc || '').trim()
    })).filter((it) => it.desc);
    return {
      title: !Array.isArray(parsed) && parsed.title ? String(parsed.title) : '',
      subtitle: !Array.isArray(parsed) && parsed.subtitle ? String(parsed.subtitle) : '',
      schedule
    };
  }

  // Formato texto (1 linha por dia)
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const schedule = lines.map((line, idx) => {
    const pipeIdx = line.indexOf('|');
    if (pipeIdx > 0) {
      return {
        d: idx + 1,
        date: line.slice(0, pipeIdx).trim(),
        desc: line.slice(pipeIdx + 1).trim()
      };
    }
    const dt = addDays(startDateStr, idx);
    return {
      d: idx + 1,
      date: formatDateBr(dt, false),
      desc: line
    };
  });
  return { title: '', subtitle: '', schedule };
}

export function renderBiblia(container, rawData, onSave) {
  const data = normalizeBibliaData(rawData);
  const plan = data.plans.find((p) => p.id === data.activePlanId) || data.plans[0];
  const doneSet = new Set(plan?.done || []);
  container.innerHTML = '';

  const saveAll = (rerender = false) => {
    onSave(data);
    if (rerender) renderBiblia(container, data, onSave);
  };

  // Topo + Seletor de planos
  const top = document.createElement('div');
  top.className = 'mod-top';
  const titleWrap = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.textContent = plan ? plan.title : 'Bíblia';
  const sub = document.createElement('div');
  sub.className = 'sub';
  sub.textContent = plan ? (plan.subtitle || `${plan.schedule.length} dias`) : '';
  titleWrap.append(h1, sub);

  const actions = document.createElement('div');
  actions.className = 'bib-actions';

  const newBtn = document.createElement('button');
  newBtn.className = 'btn' + (showNewPanel ? ' on' : '');
  newBtn.textContent = showNewPanel ? 'Fechar' : '+ Novo Plano';
  newBtn.onclick = () => { showNewPanel = !showNewPanel; editMode = false; renderBiblia(container, data, onSave); };

  const hideBtn = document.createElement('button');
  hideBtn.className = 'btn' + (hideDone ? ' on' : '');
  hideBtn.textContent = hideDone ? 'Mostrar lidos' : 'Ocultar lidos';
  hideBtn.onclick = () => { hideDone = !hideDone; renderBiblia(container, data, onSave); };

  const editBtn = document.createElement('button');
  editBtn.className = 'btn' + (editMode ? ' on' : '');
  editBtn.textContent = editMode ? 'Concluir' : 'Editar';
  editBtn.onclick = () => { editMode = !editMode; showNewPanel = false; renderBiblia(container, data, onSave); };

  actions.append(newBtn, hideBtn, editBtn);
  top.append(titleWrap, actions);
  container.appendChild(top);

  // Barra de seleção de planos (quando há mais de 1 ou para ver arquivados)
  if (data.plans.length > 1 || plan?.archived) {
    const planBar = document.createElement('div');
    planBar.className = 'bib-plan-bar';
    const sel = document.createElement('select');
    data.plans.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      const pct = p.schedule.length ? Math.round(((p.done || []).length / p.schedule.length) * 100) : 0;
      opt.textContent = `${p.archived ? '📦 [Arquivado] ' : ''}${p.title} (${pct}%)`;
      if (p.id === plan.id) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.onchange = () => {
      data.activePlanId = sel.value;
      saveAll(true);
    };
    planBar.appendChild(sel);
    container.appendChild(planBar);
  }

  // PAINEL: NOVO PLANO (Gerador + Importador)
  if (showNewPanel) {
    const panel = document.createElement('div');
    panel.className = 'bib-panel';

    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    [['gen', '⚡ Gerador Automático'], ['imp', '📋 Importar Texto / JSON']].forEach(([k, lbl]) => {
      const t = document.createElement('button');
      t.className = 'tab' + (newTab === k ? ' active' : '');
      t.textContent = lbl;
      t.onclick = () => { newTab = k; renderBiblia(container, data, onSave); };
      tabs.appendChild(t);
    });
    panel.appendChild(tabs);

    const todayIso = new Date().toISOString().slice(0, 10);

    if (newTab === 'gen') {
      const form = document.createElement('div');
      form.className = 'edit-form';

      const inTitle = document.createElement('input');
      inTitle.placeholder = 'Nome do plano (ex.: Apocalipse a Gênesis 2027)';

      const rowBooks = document.createElement('div');
      rowBooks.className = 'edit-row';

      const selFrom = document.createElement('select');
      const selTo = document.createElement('select');
      BIBLE_BOOKS.forEach((b, idx) => {
        const o1 = document.createElement('option'); o1.value = idx; o1.textContent = `De: ${b.n}`;
        const o2 = document.createElement('option'); o2.value = idx; o2.textContent = `Até: ${b.n}`;
        selFrom.appendChild(o1); selTo.appendChild(o2);
      });
      selFrom.value = '65'; // Apocalipse como exemplo rápido ou 0
      selTo.value = '0';

      rowBooks.append(selFrom, selTo);

      const rowConfig = document.createElement('div');
      rowConfig.className = 'edit-row';

      const inStart = document.createElement('input');
      inStart.type = 'date';
      inStart.value = todayIso;

      const inDays = document.createElement('input');
      inDays.type = 'number';
      inDays.min = '1';
      inDays.max = '1189';
      inDays.value = '365';
      inDays.placeholder = 'Qtd. de dias';

      rowConfig.append(inStart, inDays);

      const revWrap = document.createElement('label');
      revWrap.className = 'bib-check-inline';
      const revCheck = document.createElement('input');
      revCheck.type = 'checkbox';
      revWrap.append(revCheck, document.createTextNode('Quando for de trás para frente, inverter também os capítulos (ex.: 22→1)'));

      const preview = document.createElement('div');
      preview.className = 'sub';

      const updatePreview = () => {
        const f = Number(selFrom.value);
        const t = Number(selTo.value);
        const step = f <= t ? 1 : -1;
        let totalCh = 0;
        for (let i = f; step > 0 ? i <= t : i >= t; i += step) totalCh += BIBLE_BOOKS[i].c;
        const d = Math.max(1, Number(inDays.value) || 1);
        const actualD = Math.min(d, totalCh);
        const avg = (totalCh / actualD).toFixed(1);
        const dirText = f > t ? 'Ordem inversa' : 'Ordem normal';
        revWrap.style.display = f > t ? 'flex' : 'none';
        preview.textContent = `${dirText}: ${BIBLE_BOOKS[f].n} → ${BIBLE_BOOKS[t].n} · ${totalCh} capítulos em ${actualD} dias (~${avg} cap/dia)`;
      };

      selFrom.onchange = updatePreview;
      selTo.onchange = updatePreview;
      inDays.oninput = updatePreview;
      updatePreview();

      const createBtn = document.createElement('button');
      createBtn.className = 'btn primary full';
      createBtn.textContent = 'Criar Plano Gerado';
      createBtn.onclick = () => {
        const f = Number(selFrom.value);
        const t = Number(selTo.value);
        const d = Math.max(1, Number(inDays.value) || 30);
        const sched = buildGeneratedSchedule(f, t, inStart.value || todayIso, d, revCheck.checked);
        const autoTitle = `${BIBLE_BOOKS[f].n} a ${BIBLE_BOOKS[t].n}`;
        const id = uid();
        data.plans.unshift({
          id,
          title: inTitle.value.trim() || autoTitle,
          subtitle: `${sched.length} dias · gerado automaticamente`,
          archived: false,
          schedule: sched,
          done: []
        });
        data.activePlanId = id;
        showNewPanel = false;
        saveAll(true);
      };

      form.append(inTitle, rowBooks, rowConfig, revWrap, preview, createBtn);
      panel.appendChild(form);
    } else {
      const form = document.createElement('div');
      form.className = 'edit-form';

      const inTitle = document.createElement('input');
      inTitle.placeholder = 'Nome do plano (ex.: Plano Litúrgico 2027)';

      const inStart = document.createElement('input');
      inStart.type = 'date';
      inStart.value = todayIso;

      const help = document.createElement('div');
      help.className = 'sub';
      help.textContent = 'Cole um JSON ou 1 leitura por linha (ex.: "01/jan | Apocalipse 22-21" ou só a passagem):';

      const ta = document.createElement('textarea');
      ta.rows = 6;
      ta.placeholder = '01/jan | Apocalipse 22-21\n02/jan | Apocalipse 20-18\n03/jan | Apocalipse 17-15';

      const impBtn = document.createElement('button');
      impBtn.className = 'btn primary full';
      impBtn.textContent = 'Importar e Ativar Plano';
      impBtn.onclick = () => {
        try {
          const parsed = parseImportedText(ta.value, inStart.value || todayIso);
          if (!parsed || !parsed.schedule.length) {
            alert('Cole pelo menos 1 dia de leitura.');
            return;
          }
          const id = uid();
          data.plans.unshift({
            id,
            title: inTitle.value.trim() || parsed.title || 'Plano Importado',
            subtitle: parsed.subtitle || `${parsed.schedule.length} dias · importado`,
            archived: false,
            schedule: parsed.schedule,
            done: []
          });
          data.activePlanId = id;
          showNewPanel = false;
          saveAll(true);
        } catch (err) {
          alert('Não consegui ler esse formato: ' + err.message);
        }
      };

      form.append(inTitle, inStart, help, ta, impBtn);
      panel.appendChild(form);
    }

    container.appendChild(panel);
  }

  // PAINEL: EDIÇÃO DO PLANO ATIVO
  if (editMode && plan) {
    const edBox = document.createElement('div');
    edBox.className = 'bib-panel';
    const form = document.createElement('div');
    form.className = 'edit-form';

    const inT = document.createElement('input');
    inT.value = plan.title;
    inT.placeholder = 'Título do plano';
    inT.onchange = () => { plan.title = inT.value; saveAll(false); };

    const inS = document.createElement('input');
    inS.value = plan.subtitle || '';
    inS.placeholder = 'Subtítulo';
    inS.onchange = () => { plan.subtitle = inS.value; saveAll(false); };

    const rowTools = document.createElement('div');
    rowTools.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';

    const markUntilBtn = document.createElement('button');
    markUntilBtn.className = 'btn';
    markUntilBtn.textContent = '✓ Marcar até o dia...';
    markUntilBtn.onclick = () => {
      const n = Number(prompt(`Marcar todos os dias do 1 até qual dia? (1 a ${plan.schedule.length})`));
      if (!n || n < 1) return;
      plan.schedule.forEach((it) => { if (it.d <= n) doneSet.add(it.d); });
      plan.done = [...doneSet].sort((a, b) => a - b);
      saveAll(true);
    };

    const archBtn = document.createElement('button');
    archBtn.className = 'btn';
    archBtn.textContent = plan.archived ? 'Desarquivar plano' : '📦 Arquivar plano';
    archBtn.onclick = () => {
      plan.archived = !plan.archived;
      if (plan.archived) {
        const nextActive = data.plans.find((p) => !p.archived && p.id !== plan.id);
        if (nextActive) data.activePlanId = nextActive.id;
      }
      editMode = false;
      saveAll(true);
    };

    const delBtn = document.createElement('button');
    delBtn.className = 'btn danger';
    delBtn.textContent = 'Excluir plano';
    delBtn.disabled = data.plans.length <= 1;
    delBtn.onclick = () => {
      if (!confirm(`Excluir "${plan.title}"?`)) return;
      data.plans = data.plans.filter((p) => p.id !== plan.id);
      data.activePlanId = data.plans[0].id;
      editMode = false;
      saveAll(true);
    };

    rowTools.append(markUntilBtn, archBtn, delBtn);
    form.append(inT, inS, rowTools);
    edBox.appendChild(form);
    container.appendChild(edBox);
  }

  if (!plan) return;

  // BARRA DE PROGRESSO
  const tot = plan.schedule.length;
  const pct = tot ? Math.round((doneSet.size / tot) * 100) : 0;
  const prog = document.createElement('div');
  prog.className = 'progress-wrap';
  prog.innerHTML = `
    <div class="progress-label">
      <span id="bibPt">${doneSet.size} / ${tot} dias</span>
      <span id="bibPp">${pct}%</span>
    </div>
    <div class="progress-bar"><div class="progress-fill read" id="bibPf" style="width:${pct}%"></div></div>
  `;
  container.appendChild(prog);

  // LISTA DE DIAS
  let curMonth = null;
  let grp = null;

  plan.schedule.forEach((it) => {
    const isDone = doneSet.has(it.d);
    if (!editMode && hideDone && isDone) return;

    const mLabel = getMonthLabel(it.date);
    if (mLabel !== curMonth) {
      curMonth = mLabel;
      grp = document.createElement('div');
      const h = document.createElement('div');
      h.className = 'month-title';
      h.textContent = mLabel;
      grp.appendChild(h);
      container.appendChild(grp);
    }

    if (editMode) {
      const row = document.createElement('div');
      row.className = 'bib-card bib-edit-row';
      const inD = document.createElement('input');
      inD.type = 'text';
      inD.value = it.date;
      inD.style.width = '86px';
      inD.onchange = () => { it.date = inD.value.trim(); saveAll(false); };

      const inDesc = document.createElement('input');
      inDesc.type = 'text';
      inDesc.value = it.desc;
      inDesc.style.flex = '1';
      inDesc.onchange = () => { it.desc = inDesc.value.trim(); saveAll(false); };

      row.append(inD, inDesc);
      grp.appendChild(row);
      return;
    }

    const label = document.createElement('label');
    label.className = 'bib-card' + (isDone ? ' done' : '');
    label.dataset.date = it.date;
    label.dataset.day = String(it.d);

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isDone;
    cb.addEventListener('change', () => {
      if (cb.checked) doneSet.add(it.d);
      else doneSet.delete(it.d);

      plan.done = [...doneSet].sort((a, b) => a - b);
      label.classList.toggle('done', cb.checked);
      const n = doneSet.size;
      const p = tot ? Math.round((n / tot) * 100) : 0;
      prog.querySelector('#bibPt').textContent = `${n} / ${tot} dias`;
      prog.querySelector('#bibPp').textContent = `${p}%`;
      prog.querySelector('#bibPf').style.width = `${p}%`;

      saveAll(false);
      if (hideDone && cb.checked) label.remove();
    });

    const info = document.createElement('div');
    const meta = document.createElement('div');
    meta.className = 'day-meta';
    meta.textContent = `Dia ${it.d} · ${it.date}`;
    const desc = document.createElement('div');
    desc.className = 'day-desc-text';
    desc.textContent = it.desc;

    info.append(meta, desc);
    label.append(cb, info);
    grp.appendChild(label);
  });

  // BOTÃO FLUTUANTE: IR PARA HOJE / PRÓXIMO
  if (!editMode && plan.schedule.length > 0) {
    const fab = document.createElement('button');
    fab.className = 'fab-today';
    fab.textContent = '📍 Ir para hoje';
    fab.onclick = () => {
      const now = new Date();
      const ddmm = `${String(now.getDate()).padStart(2, '0')}/${MONTH_ABBR[now.getMonth()]}`;
      const ddmmyy = `${ddmm}/${String(now.getFullYear()).slice(-2)}`;

      const cards = [...container.querySelectorAll('.bib-card[data-day]')];
      let target =
        cards.find((c) => c.dataset.date === ddmmyy) ||
        cards.find((c) => c.dataset.date === ddmm) ||
        cards.find((c) => !c.classList.contains('done')) ||
        cards[cards.length - 1];

      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.remove('flash-focus');
      void target.offsetWidth;
      target.classList.add('flash-focus');
    };
    container.appendChild(fab);
  }
}
