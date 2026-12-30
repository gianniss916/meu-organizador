import { CHAPTER_VERSES, PERICOPES } from './biblia-dados.js';
import { ico } from './icons.js';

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

const BOOK_NAMES = [
  "Gênesis","Êxodo","Levítico","Números","Deuteronômio","Josué","Juízes","Rute",
  "1 Samuel","2 Samuel","1 Reis","2 Reis","1 Crônicas","2 Crônicas","Esdras","Neemias",
  "Ester","Jó","Salmos","Provérbios","Eclesiastes","Cantares","Isaías","Jeremias",
  "Lamentações","Ezequiel","Daniel","Oséias","Joel","Amós","Obadias","Jonas",
  "Miquéias","Naum","Habacuque","Sofonias","Ageu","Zacarias","Malaquias",
  "Mateus","Marcos","Lucas","João","Atos","Romanos","1 Coríntios","2 Coríntios",
  "Gálatas","Efésios","Filipenses","Colossenses","1 Tessalonicenses","2 Tessalonicenses",
  "1 Timóteo","2 Timóteo","Tito","Filemom","Hebreus","Tiago","1 Pedro","2 Pedro",
  "1 João","2 João","3 João","Judas","Apocalipse"
];

const BOOK_INDEX_MAP = Object.fromEntries(BOOK_NAMES.map((n, i) => [n.toLowerCase(), i]));

const EXPANDED_PERICOPES = (() => {
  const out = [];
  let psalmsAdded = false;
  PERICOPES.forEach((p) => {
    if (p[0] === 18) {
      if (!psalmsAdded) {
        psalmsAdded = true;
        CHAPTER_VERSES[18].forEach((vCount, idx) => {
          const ch = idx + 1;
          out.push([18, `${ch}:1`, 18, `${ch}:${vCount}`, vCount]);
        });
      }
    } else {
      out.push(p);
    }
  });
  return out;
})();

const MONTH_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTH_FULL = {
  jan: 'Janeiro', fev: 'Fevereiro', mar: 'Março', abr: 'Abril',
  mai: 'Maio', jun: 'Junho', jul: 'Julho', ago: 'Agosto',
  set: 'Setembro', out: 'Outubro', nov: 'Novembro', dez: 'Dezembro'
};

let hideDone = false;
let showNewPanel = false;
let newTab = 'gen';
let editMode = false;
let showRebalance = false;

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
  if (!plan) return { stat: 'Sem planos', next: '' };
  const doneSet = new Set(plan.done || []);
  const tot = plan.schedule.length || 1;
  const n = doneSet.size;
  const stat = `${plan.title.split('—')[0].trim()}: ${n} / ${tot} (${Math.round((n / tot) * 100)}%)`;

  if (n >= plan.schedule.length && plan.schedule.length > 0) {
    return { stat, next: 'Plano concluído! 🎉' };
  }

  const now = new Date();
  const ddmm = `${String(now.getDate()).padStart(2, '0')}/${MONTH_ABBR[now.getMonth()]}`;
  const ddmmyy = `${ddmm}/${String(now.getFullYear()).slice(-2)}`;

  const todayUndone = plan.schedule.find(
    (it) => !doneSet.has(it.d) && (it.date === ddmmyy || it.date === ddmm)
  );
  if (todayUndone) {
    return { stat, next: `Hoje: ${todayUndone.desc}` };
  }
  const firstUndone = plan.schedule.find((it) => !doneSet.has(it.d));
  return {
    stat,
    next: firstUndone ? `Próxima (${firstUndone.date}): ${firstUndone.desc}` : ''
  };
}

function formatDateBr(dateObj, includeYear) {
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = MONTH_ABBR[dateObj.getMonth()];
  return includeYear ? `${dd}/${mm}/${String(dateObj.getFullYear()).slice(-2)}` : `${dd}/${mm}`;
}

function addDays(dateStr, offset) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d + offset);
}

function daysBetweenIso(startIso, endIso) {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  return Math.round((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86400000) + 1;
}

function guessEndDateIso(plan) {
  const now = new Date();
  const last = plan?.schedule?.[plan.schedule.length - 1];
  if (last?.date && last.date.includes('/')) {
    const parts = last.date.split('/');
    const d = Number(parts[0]);
    const mIdx = MONTH_ABBR.indexOf(parts[1]);
    const y = parts[2] ? 2000 + Number(parts[2]) : now.getFullYear();
    if (d >= 1 && mIdx >= 0) {
      return `${y}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  return `${now.getFullYear()}-12-31`;
}

function getMonthLabel(dateStr) {
  if (!dateStr || !dateStr.includes('/')) return 'Leituras';
  const parts = dateStr.split('/');
  const mName = MONTH_FULL[parts[1]] || parts[1];
  return parts[2] ? `${mName} 20${parts[2]}` : mName;
}

function estimateVerses(desc) {
  const m = desc.trim().match(/^(.+?)\s+(\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$/);
  if (!m) return 20;
  const bIdx = BOOK_INDEX_MAP[m[1].trim().toLowerCase()];
  if (bIdx === undefined) return 20;
  const chList = CHAPTER_VERSES[bIdx] || [];
  const c1 = Number(m[2]);

  if (m[3] && m[4] && m[5]) {
    // Ex: 2:1-3:12
    const v1 = Number(m[3]), c2 = Number(m[4]), v2 = Number(m[5]);
    if (c1 === c2) return Math.max(1, v2 - v1 + 1);
    let total = Math.max(1, (chList[c1 - 1] || 25) - v1 + 1);
    for (let c = c1 + 1; c < c2; c++) total += (chList[c - 1] || 25);
    total += v2;
    return Math.max(1, total);
  }
  if (m[3] && m[4]) {
    // Ex: 1:1-25
    return Math.max(1, Number(m[4]) - Number(m[3]) + 1);
  }
  if (m[4]) {
    // Ex: 1-3 (capítulos)
    const c2 = Number(m[4]);
    let total = 0;
    for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) total += (chList[c - 1] || 25);
    return Math.max(1, total);
  }
  return m[3] ? 1 : (chList[c1 - 1] || 20);
}

function mergeReadingStrings(parts) {
  const parsed = parts.map((p) => {
    const m = p.trim().match(/^(.+?)\s+(\d+:\d+)-(\d+:\d+|\d+)$/);
    if (!m) return { raw: p.trim() };
    const book = m[1].trim();
    const start = m[2];
    const end = m[3].includes(':') ? m[3] : `${start.split(':')[0]}:${m[3]}`;
    return { raw: p.trim(), book, s: start, e: end };
  });

  const out = [];
  parsed.forEach((cur) => {
    const prev = out[out.length - 1];
    if (prev && prev.book && cur.book && prev.book === cur.book) {
      prev.e = cur.e;
    } else {
      out.push({ ...cur });
    }
  });

  return out.map((g) => {
    if (!g.book) return g.raw;
    const [sc, sv] = g.s.split(':');
    const [ec, ev] = g.e.split(':');
    if (g.s === g.e) return `${g.book} ${g.s}`;
    if (sc === ec) return `${g.book} ${sc}:${sv}-${ev}`;
    return `${g.book} ${g.s}-${g.e}`;
  }).join('; ');
}

function rebalancePlan(plan, doneSet, startIso, endIso) {
  const doneItems = plan.schedule.filter((it) => doneSet.has(it.d));
  const undoneItems = plan.schedule.filter((it) => !doneSet.has(it.d));

  const units = [];
  undoneItems.forEach((it) => {
    it.desc.split(';').map((s) => s.trim()).filter(Boolean).forEach((part) => {
      units.push({ desc: part, v: estimateVerses(part) });
    });
  });

  const M = units.length;
  if (!M) return;
  const availDays = Math.max(1, daysBetweenIso(startIso, endIso));
  const N = Math.min(availDays, M);
  const totalV = units.reduce((acc, u) => acc + u.v, 0);

  const startDt = addDays(startIso, 0);
  const endDt = addDays(startIso, N - 1);
  const spansYears = startDt.getFullYear() !== endDt.getFullYear();

  const newSchedule = doneItems.map((it, idx) => ({
    d: idx + 1,
    date: it.date,
    desc: it.desc
  }));
  const newDone = newSchedule.map((it) => it.d);

  let idx = 0;
  let cumV = 0;

  for (let d = 1; d <= N; d++) {
    const targetCum = (d / N) * totalV;
    const maxEnd = M - (N - d);

    const slice = [];
    slice.push(units[idx]);
    cumV += units[idx].v;
    idx++;

    while (idx < maxEnd) {
      const nextV = cumV + units[idx].v;
      if (Math.abs(nextV - targetCum) <= Math.abs(cumV - targetCum)) {
        slice.push(units[idx]);
        cumV = nextV;
        idx++;
      } else {
        break;
      }
    }

    newSchedule.push({
      d: newSchedule.length + 1,
      date: formatDateBr(addDays(startIso, d - 1), spansYears),
      desc: mergeReadingStrings(slice.map((u) => u.desc))
    });
  }

  plan.schedule = newSchedule;
  plan.done = newDone;
}

function getRangeUnits(fromIdx, toIdx, mode, reverseInsideBook) {
  const step = fromIdx <= toIdx ? 1 : -1;
  const units = [];

  for (let b = fromIdx; step > 0 ? b <= toIdx : b >= toIdx; b += step) {
    if (mode === 'pericope') {
      let list = EXPANDED_PERICOPES.filter((p) => p[0] === b);
      if (step < 0 && reverseInsideBook) list = [...list].reverse();
      list.forEach((p) => {
        units.push({ b, s: p[1], e: p[3], v: p[4] });
      });
    } else if (mode === 'chapters') {
      const chs = CHAPTER_VERSES[b];
      const chList = chs.map((vCount, idx) => ({ b, ch: idx + 1, v: vCount }));
      if (step < 0 && reverseInsideBook) chList.reverse();
      chList.forEach((c) => {
        units.push({ b: c.b, s: `${c.ch}:1`, e: `${c.ch}:${c.v}`, ch: c.ch, v: c.v });
      });
    } else {
      const chs = CHAPTER_VERSES[b];
      const vList = [];
      chs.forEach((vCount, idx) => {
        const ch = idx + 1;
        for (let vs = 1; vs <= vCount; vs++) {
          vList.push({ b, s: `${ch}:${vs}`, e: `${ch}:${vs}`, v: 1 });
        }
      });
      if (step < 0 && reverseInsideBook) vList.reverse();
      units.push(...vList);
    }
  }
  return units;
}

function formatDaySlice(slice, mode) {
  if (mode === 'chapters') {
    const groups = [];
    slice.forEach((u) => {
      const last = groups[groups.length - 1];
      if (last && last.b === u.b) last.chs.push(u.ch);
      else groups.push({ b: u.b, chs: [u.ch] });
    });
    return groups.map((g) => {
      const name = BOOK_NAMES[g.b];
      return g.chs.length === 1 ? `${name} ${g.chs[0]}` : `${name} ${g.chs[0]}-${g.chs[g.chs.length - 1]}`;
    }).join('; ');
  }

  const groups = [];
  slice.forEach((u) => {
    const last = groups[groups.length - 1];
    if (last && last.b === u.b) last.e = u.e;
    else groups.push({ b: u.b, s: u.s, e: u.e });
  });

  return groups.map((g) => {
    const name = BOOK_NAMES[g.b];
    const [sc, sv] = g.s.split(':');
    const [ec, ev] = g.e.split(':');
    if (g.s === g.e) return `${name} ${g.s}`;
    if (sc === ec) return `${name} ${sc}:${sv}-${ev}`;
    return `${name} ${g.s}-${g.e}`;
  }).join('; ');
}

function buildSmartSchedule(fromIdx, toIdx, startDateStr, requestedDays, mode, reverseInsideBook) {
  const units = getRangeUnits(fromIdx, toIdx, mode, reverseInsideBook);
  const M = units.length;
  const N = Math.max(1, Math.min(requestedDays, M));
  const totalV = units.reduce((acc, u) => acc + u.v, 0);

  const startDt = addDays(startDateStr, 0);
  const endDt = addDays(startDateStr, N - 1);
  const spansYears = startDt.getFullYear() !== endDt.getFullYear();

  const schedule = [];
  let idx = 0;
  let cumV = 0;

  for (let d = 1; d <= N; d++) {
    const targetCum = (d / N) * totalV;
    const maxEnd = M - (N - d);

    const slice = [];
    slice.push(units[idx]);
    cumV += units[idx].v;
    idx++;

    while (idx < maxEnd) {
      const nextV = cumV + units[idx].v;
      if (Math.abs(nextV - targetCum) <= Math.abs(cumV - targetCum)) {
        slice.push(units[idx]);
        cumV = nextV;
        idx++;
      } else {
        break;
      }
    }

    schedule.push({
      d,
      date: formatDateBr(addDays(startDateStr, d - 1), spansYears),
      desc: formatDaySlice(slice, mode)
    });
  }
  return schedule;
}

function parseImportedText(text, startDateStr) {
  const trimmed = text.trim();
  if (!trimmed) return null;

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

  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const schedule = lines.map((line, idx) => {
    const pipeIdx = line.indexOf('|');
    if (pipeIdx > 0) {
      return { d: idx + 1, date: line.slice(0, pipeIdx).trim(), desc: line.slice(pipeIdx + 1).trim() };
    }
    return { d: idx + 1, date: formatDateBr(addDays(startDateStr, idx), false), desc: line };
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

  // Topo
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
  newBtn.innerHTML = showNewPanel ? `${ico('x', 13)} Fechar` : `${ico('plus', 13)} Novo Plano`;
  newBtn.onclick = () => { showNewPanel = !showNewPanel; editMode = false; showRebalance = false; renderBiblia(container, data, onSave); };

  const hideBtn = document.createElement('button');
  hideBtn.className = 'btn' + (hideDone ? ' on' : '');
  hideBtn.textContent = hideDone ? 'Mostrar lidos' : 'Ocultar lidos';
  hideBtn.onclick = () => { hideDone = !hideDone; renderBiblia(container, data, onSave); };

  const editBtn = document.createElement('button');
  editBtn.className = 'btn' + (editMode ? ' on' : '');
  editBtn.textContent = editMode ? 'Concluir' : 'Editar';
  editBtn.onclick = () => { editMode = !editMode; showNewPanel = false; showRebalance = false; renderBiblia(container, data, onSave); };

  actions.append(newBtn, hideBtn, editBtn);
  top.append(titleWrap, actions);
  container.appendChild(top);

  // Seletor de planos
  if (data.plans.length > 1 || plan?.archived) {
    const planBar = document.createElement('div');
    planBar.className = 'bib-plan-bar';
    const sel = document.createElement('select');
    data.plans.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      const pct = p.schedule.length ? Math.round(((p.done || []).length / p.schedule.length) * 100) : 0;
      opt.textContent = `${p.archived ? '[Arquivado] ' : ''}${p.title} (${pct}%)`;
      if (p.id === plan.id) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.onchange = () => { data.activePlanId = sel.value; saveAll(true); };
    planBar.appendChild(sel);
    container.appendChild(planBar);
  }

  const todayIso = new Date().toISOString().slice(0, 10);

  // PAINEL: NOVO PLANO
  if (showNewPanel) {
    const panel = document.createElement('div');
    panel.className = 'bib-panel';

    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    [['gen', 'sparkles', 'Gerador Inteligente'], ['imp', 'upload', 'Importar Texto / JSON']].forEach(([k, ic, lbl]) => {
      const t = document.createElement('button');
      t.className = 'tab ico-text' + (newTab === k ? ' active' : '');
      t.innerHTML = `${ico(ic, 13)} ${lbl}`;
      t.onclick = () => { newTab = k; renderBiblia(container, data, onSave); };
      tabs.appendChild(t);
    });
    panel.appendChild(tabs);

    if (newTab === 'gen') {
      const form = document.createElement('div');
      form.className = 'edit-form';

      const inTitle = document.createElement('input');
      inTitle.className = 'inp';
      inTitle.placeholder = 'Nome do plano (ex.: Apocalipse a Gênesis 2027)';

      const rowBooks = document.createElement('div');
      rowBooks.className = 'edit-row';
      const selFrom = document.createElement('select');
      selFrom.className = 'inp';
      const selTo = document.createElement('select');
      selTo.className = 'inp';
      BOOK_NAMES.forEach((n, idx) => {
        const o1 = document.createElement('option'); o1.value = idx; o1.textContent = `De: ${n}`;
        const o2 = document.createElement('option'); o2.value = idx; o2.textContent = `Até: ${n}`;
        selFrom.appendChild(o1); selTo.appendChild(o2);
      });
      selFrom.value = '0';
      selTo.value = '65';
      rowBooks.append(selFrom, selTo);

      const selMode = document.createElement('select');
      selMode.className = 'inp';
      [
        ['pericope', 'Por Perícopes (não corta histórias no meio)'],
        ['chapters', 'Por Capítulos (equilibrado por versículos)'],
        ['verses', 'Por Versículos (qualquer duração até no mesmo livro)']
      ].forEach(([val, lbl]) => {
        const o = document.createElement('option');
        o.value = val; o.textContent = lbl;
        selMode.appendChild(o);
      });

      const rowConfig = document.createElement('div');
      rowConfig.className = 'edit-row';
      const inStart = document.createElement('input');
      inStart.type = 'date'; inStart.className = 'inp'; inStart.value = todayIso;
      const inDays = document.createElement('input');
      inDays.type = 'number'; inDays.className = 'inp'; inDays.min = '1'; inDays.max = '31102';
      inDays.value = '365'; inDays.placeholder = 'Qtd. de dias';
      rowConfig.append(inStart, inDays);

      const revWrap = document.createElement('label');
      revWrap.className = 'bib-check-inline';
      const revCheck = document.createElement('input');
      revCheck.type = 'checkbox';
      revWrap.append(revCheck, document.createTextNode('Ordem inversa também dentro de cada livro (do fim para o começo)'));

      const preview = document.createElement('div');
      preview.className = 'sub';

      const updatePreview = () => {
        const f = Number(selFrom.value);
        const t = Number(selTo.value);
        const mode = selMode.value;
        const units = getRangeUnits(f, t, mode, revCheck.checked);
        const totalUnits = units.length;
        const totalVerses = units.reduce((acc, u) => acc + u.v, 0);
        const reqDays = Math.max(1, Number(inDays.value) || 1);
        const actualD = Math.min(reqDays, totalUnits);

        revWrap.style.display = f > t ? 'flex' : 'none';

        const unitName = mode === 'pericope' ? 'perícopes' : mode === 'chapters' ? 'capítulos' : 'versículos';
        const avgV = Math.round(totalVerses / actualD);
        let msg = `${f > t ? 'Ordem inversa' : 'Ordem normal'}: ${BOOK_NAMES[f]} → ${BOOK_NAMES[t]} · ${totalUnits} ${unitName} (${totalVerses} vers.) · ~${avgV} vers./dia em ${actualD} dias.`;
        if (reqDays > totalUnits) {
          msg += ` Atenção: esse trecho tem no máximo ${totalUnits} ${unitName}; para ${reqDays} dias, troque para "Por Versículos".`;
        }
        preview.textContent = msg;
      };

      selFrom.onchange = updatePreview;
      selTo.onchange = updatePreview;
      selMode.onchange = updatePreview;
      inDays.oninput = updatePreview;
      revCheck.onchange = updatePreview;
      updatePreview();

      const createBtn = document.createElement('button');
      createBtn.className = 'btn primary full';
      createBtn.textContent = 'Criar Plano Gerado';
      createBtn.onclick = () => {
        const f = Number(selFrom.value);
        const t = Number(selTo.value);
        const mode = selMode.value;
        const d = Math.max(1, Number(inDays.value) || 30);
        const sched = buildSmartSchedule(f, t, inStart.value || todayIso, d, mode, revCheck.checked);
        const autoTitle = `${BOOK_NAMES[f]} a ${BOOK_NAMES[t]}`;
        const modeLabel = mode === 'pericope' ? 'por perícopes' : mode === 'chapters' ? 'por capítulos' : 'por versículos';
        const id = uid();
        data.plans.unshift({
          id,
          title: inTitle.value.trim() || autoTitle,
          subtitle: `${sched.length} dias · ${modeLabel}`,
          archived: false,
          schedule: sched,
          done: []
        });
        data.activePlanId = id;
        showNewPanel = false;
        saveAll(true);
      };

      form.append(inTitle, rowBooks, selMode, rowConfig, revWrap, preview, createBtn);
      panel.appendChild(form);
    } else {
      const form = document.createElement('div');
      form.className = 'edit-form';

      const inTitle = document.createElement('input');
      inTitle.className = 'inp';
      inTitle.placeholder = 'Nome do plano (ex.: Plano Cronológico 2027)';

      const inStart = document.createElement('input');
      inStart.type = 'date'; inStart.className = 'inp'; inStart.value = todayIso;

      const help = document.createElement('div');
      help.className = 'sub';
      help.textContent = 'Cole um JSON ou 1 leitura por linha (ex.: "01/jan | Gênesis 1-3" ou só a passagem):';

      const ta = document.createElement('textarea');
      ta.rows = 6;
      ta.placeholder = '01/jan | Apocalipse 22:1-21\n02/jan | Apocalipse 21:1-27';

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

  // PAINEL: EDIÇÃO
  if (editMode && plan) {
    const edBox = document.createElement('div');
    edBox.className = 'bib-panel';
    const form = document.createElement('div');
    form.className = 'edit-form';

    const inT = document.createElement('input');
    inT.className = 'inp';
    inT.value = plan.title;
    inT.placeholder = 'Título do plano';
    inT.onchange = () => { plan.title = inT.value; saveAll(false); };

    const inS = document.createElement('input');
    inS.className = 'inp';
    inS.value = plan.subtitle || '';
    inS.placeholder = 'Subtítulo';
    inS.onchange = () => { plan.subtitle = inS.value; saveAll(false); };

    const rowTools = document.createElement('div');
    rowTools.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap;';

    const markUntilBtn = document.createElement('button');
    markUntilBtn.className = 'btn';
    markUntilBtn.innerHTML = `${ico('check', 13)} Marcar até o dia...`;
    markUntilBtn.onclick = () => {
      const n = Number(prompt(`Marcar todos os dias do 1 até qual dia? (1 a ${plan.schedule.length})`));
      if (!n || n < 1) return;
      plan.schedule.forEach((it) => { if (it.d <= n) doneSet.add(it.d); });
      plan.done = [...doneSet].sort((a, b) => a - b);
      saveAll(true);
    };

    const rebalBtn = document.createElement('button');
    rebalBtn.className = 'btn' + (showRebalance ? ' on' : '');
    rebalBtn.innerHTML = `${ico('calendar', 13)} Reagrupar até data final`;
    rebalBtn.onclick = () => { showRebalance = !showRebalance; renderBiblia(container, data, onSave); };

    const archBtn = document.createElement('button');
    archBtn.className = 'btn';
    archBtn.innerHTML = plan.archived ? `${ico('inbox', 13)} Desarquivar` : `${ico('inbox', 13)} Arquivar`;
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
    delBtn.textContent = 'Excluir';
    delBtn.disabled = data.plans.length <= 1;
    delBtn.onclick = () => {
      if (!confirm(`Excluir "${plan.title}"?`)) return;
      data.plans = data.plans.filter((p) => p.id !== plan.id);
      data.activePlanId = data.plans[0].id;
      editMode = false;
      saveAll(true);
    };

    rowTools.append(markUntilBtn, rebalBtn, archBtn, delBtn);
    form.append(inT, inS, rowTools);

    if (showRebalance) {
      const undoneCount = plan.schedule.filter((it) => !doneSet.has(it.d)).length;
      const box = document.createElement('div');
      box.className = 'bib-rebalance-box';

      const info = document.createElement('div');
      info.className = 'sub';
      info.textContent = 'Mantém os dias já lidos intactos e redistribui as leituras pendentes sem quebrar perícopes até a data limite:';

      const rowDates = document.createElement('div');
      rowDates.className = 'edit-row';

      const wrapStart = document.createElement('label');
      wrapStart.innerHTML = '<span class="sub">Recomeçar em:</span>';
      const inReStart = document.createElement('input');
      inReStart.type = 'date'; inReStart.className = 'inp';
      inReStart.value = todayIso;
      wrapStart.appendChild(inReStart);

      const wrapEnd = document.createElement('label');
      wrapEnd.innerHTML = '<span class="sub">Terminar em (fixo):</span>';
      const inReEnd = document.createElement('input');
      inReEnd.type = 'date'; inReEnd.className = 'inp';
      inReEnd.value = guessEndDateIso(plan);
      wrapEnd.appendChild(inReEnd);

      rowDates.append(wrapStart, wrapEnd);

      const prevRe = document.createElement('div');
      prevRe.className = 'sub';

      const applyReBtn = document.createElement('button');
      applyReBtn.className = 'btn primary full';
      applyReBtn.textContent = 'Aplicar Reagrupamento';

      const updateRePreview = () => {
        if (!undoneCount) {
          prevRe.textContent = 'Todas as leituras desse plano já foram concluídas!';
          applyReBtn.disabled = true;
          return;
        }
        const days = daysBetweenIso(inReStart.value, inReEnd.value);
        if (days < 1) {
          prevRe.textContent = 'A data final precisa ser igual ou maior que a data inicial.';
          applyReBtn.disabled = true;
          return;
        }
        applyReBtn.disabled = false;
        if (undoneCount > days) {
          prevRe.textContent = `${undoneCount} leituras pendentes serão reagrupadas em ${days} dias (alguns dias ficarão com 2 passagens curtas para terminar na data limite).`;
        } else {
          prevRe.textContent = `${undoneCount} leituras pendentes em ${days} dias disponíveis (como há dias de folga, continuará 1 por dia e terminará antes do prazo).`;
        }
      };

      inReStart.onchange = updateRePreview;
      inReEnd.onchange = updateRePreview;
      updateRePreview();

      applyReBtn.onclick = () => {
        rebalancePlan(plan, doneSet, inReStart.value, inReEnd.value);
        showRebalance = false;
        editMode = false;
        saveAll(true);
      };

      box.append(info, rowDates, prevRe, applyReBtn);
      form.appendChild(box);
    }

    edBox.appendChild(form);
    container.appendChild(edBox);
  }

  if (!plan) return;

  // PROGRESSO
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
      inD.type = 'text'; inD.value = it.date; inD.style.width = '86px';
      inD.onchange = () => { it.date = inD.value.trim(); saveAll(false); };

      const inDesc = document.createElement('input');
      inDesc.type = 'text'; inDesc.value = it.desc; inDesc.style.flex = '1';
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

  // BOTÃO FLUTUANTE: IR PARA HOJE
  if (!editMode && plan.schedule.length > 0) {
    const fab = document.createElement('button');
    fab.className = 'fab-today ico-text';
    fab.innerHTML = `${ico('pin', 14)} Ir para hoje`;
    fab.onclick = () => {
      const now = new Date();
      const ddmm = `${String(now.getDate()).padStart(2, '0')}/${MONTH_ABBR[now.getMonth()]}`;
      const ddmmyy = `${ddmm}/${String(now.getFullYear()).slice(-2)}`;

      const cards = [...container.querySelectorAll('.bib-card[data-day]')];
      const target =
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
