import { todayIso, addDaysIso, isoToWeekday, formatIsoBr, WEEKDAYS_FULL } from './org-data.js';

let activeTab = 'weight'; // 'weight' | 'charts' | 'measures' | 'photos'
let chartMetric = 'weight';
let chartPeriod = '30d'; // '14d' | '30d' | '3m' | '6m' | '1a' | 'all'
let editing = false;
let compareA = '';
let compareB = '';

const photoCache = new Map();

function uid(p = 'ev') {
  return `${p}-${Math.random().toString(36).slice(2, 10)}`;
}

export function isEvolucaoEditing() {
  return editing;
}

export function getInitialEvolucaoData() {
  return {
    profile: {
      heightCm: 175,
      sex: 'M',
      photoWeekday: 4, // 4 = Quinta-feira
      measureIntervalDays: 90
    },
    weights: [],       // [{ date: 'YYYY-MM-DD', kg: 78.4 }]
    measurements: [],  // [{ id, date, neck, chest, waist, hip, armR, armL, thighR, thighL, calfR, calfL }]
    photos: []         // [{ id, date, weightKg, note }]
  };
}

export function normalizeEvolucaoData(raw) {
  const base = getInitialEvolucaoData();
  if (!raw || typeof raw !== 'object') return base;
  return {
    profile: {
      heightCm: Number(raw.profile?.heightCm) || 175,
      sex: raw.profile?.sex === 'F' ? 'F' : 'M',
      photoWeekday: raw.profile?.photoWeekday !== undefined ? Number(raw.profile.photoWeekday) : 4,
      measureIntervalDays: Number(raw.profile?.measureIntervalDays) || 90
    },
    weights: Array.isArray(raw.weights) ? [...raw.weights].sort((a, b) => a.date.localeCompare(b.date)) : [],
    measurements: Array.isArray(raw.measurements) ? [...raw.measurements].sort((a, b) => b.date.localeCompare(a.date)) : [],
    photos: Array.isArray(raw.photos) ? [...raw.photos].sort((a, b) => b.date.localeCompare(a.date)) : []
  };
}

export function setWeightForDate(rawEvo, iso, kgVal) {
  const data = normalizeEvolucaoData(rawEvo);
  const kg = Math.round(Number(kgVal) * 10) / 10;
  if (!kg || kg < 20 || kg > 350) return data;
  const idx = data.weights.findIndex((w) => w.date === iso);
  if (idx >= 0) data.weights[idx].kg = kg;
  else data.weights.push({ date: iso, kg });
  data.weights.sort((a, b) => a.date.localeCompare(b.date));
  return data;
}

function daysDiff(isoA, isoB) {
  const [ay, am, ad] = isoA.split('-').map(Number);
  const [by, bm, bd] = isoB.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

export function getEvolucaoStatusForDate(rawEvo, iso) {
  const data = normalizeEvolucaoData(rawEvo);
  const wEntry = data.weights.find((w) => w.date === iso);
  const isPhotoDay = isoToWeekday(iso) === data.profile.photoWeekday;
  const hasPhotoOnDate = data.photos.some((p) => p.date === iso);

  const lastM = data.measurements[0];
  let daysUntilMeasure = 0;
  let measureDue = false;
  if (lastM) {
    const passed = daysDiff(lastM.date, iso);
    daysUntilMeasure = data.profile.measureIntervalDays - passed;
    measureDue = daysUntilMeasure <= 0;
  }

  return {
    todayWeight: wEntry ? wEntry.kg : null,
    isPhotoDay,
    hasPhotoOnDate,
    lastMeasureDate: lastM ? lastM.date : null,
    daysUntilMeasure,
    measureDue
  };
}

function avgSide(a, b) {
  const na = Number(a) || 0, nb = Number(b) || 0;
  if (na > 0 && nb > 0) return (na + nb) / 2;
  return na || nb || 0;
}

function closestWeight(weights, iso) {
  if (!weights.length) return null;
  let best = null, bestDiff = Infinity;
  weights.forEach((w) => {
    const diff = Math.abs(daysDiff(w.date, iso));
    if (diff < bestDiff && diff <= 14) { bestDiff = diff; best = w.kg; }
  });
  return best ?? weights[weights.length - 1].kg;
}

function calcMetrics(m, weightKg, profile) {
  const hCm = profile.heightCm || 175;
  const hM = hCm / 100;
  const sex = profile.sex || 'M';

  const imc = weightKg ? weightKg / (hM * hM) : null;
  const rce = m?.waist ? m.waist / hCm : null;
  const rcq = (m?.waist && m?.hip) ? m.waist / m.hip : null;

  let bf = null;
  if (m?.waist && m?.neck && hCm > 0) {
    if (sex === 'M' && m.waist > m.neck) {
      bf = 495 / (1.0324 - 0.19077 * Math.log10(m.waist - m.neck) + 0.15456 * Math.log10(hCm)) - 450;
    } else if (sex === 'F' && m.hip && (m.waist + m.hip) > m.neck) {
      bf = 495 / (1.29579 - 0.35004 * Math.log10(m.waist + m.hip - m.neck) + 0.22100 * Math.log10(hCm)) - 450;
    }
    if (bf !== null && (bf < 3 || bf > 60 || Number.isNaN(bf))) bf = null;
  }
  const leanKg = (bf !== null && weightKg) ? weightKg * (1 - bf / 100) : null;

  return {
    imc,
    rce,
    rcq,
    bf,
    leanKg,
    armAvg: m ? avgSide(m.armR, m.armL) : 0,
    thighAvg: m ? avgSide(m.thighR, m.thighL) : 0,
    calfAvg: m ? avgSide(m.calfR, m.calfL) : 0
  };
}

function analyzeThermometer(mNow, mPrev, weights) {
  if (!mNow || !mPrev) return null;
  const wNow = closestWeight(weights, mNow.date);
  const wPrev = closestWeight(weights, mPrev.date);
  if (!wNow || !wPrev) return null;

  const dW = wNow - wPrev;
  const dWaist = (mNow.waist && mPrev.waist) ? (mNow.waist - mPrev.waist) : null;

  const diffs = [];
  const aNow = avgSide(mNow.armR, mNow.armL), aPrev = avgSide(mPrev.armR, mPrev.armL);
  if (aNow && aPrev) diffs.push(aNow - aPrev);
  if (mNow.chest && mPrev.chest) diffs.push(mNow.chest - mPrev.chest);
  const tNow = avgSide(mNow.thighR, mNow.thighL), tPrev = avgSide(mPrev.thighR, mPrev.thighL);
  if (tNow && tPrev) diffs.push(tNow - tPrev);
  const dMuscle = diffs.length ? (diffs.reduce((a, b) => a + b, 0) / diffs.length) : 0;

  let tone = 'neutral', title = 'Estabilidade corporal', desc = 'Peso e medidas estáveis em relação à medição anterior.';

  if (dW > 0.3) {
    if (dWaist !== null && dWaist <= 0.5 && dMuscle >= 0) {
      tone = 'good';
      title = '💪 Ganho limpo (tendência de massa magra)';
      desc = `Peso subiu +${dW.toFixed(1)} kg mantendo a cintura (${dWaist >= 0 ? '+' : ''}${dWaist.toFixed(1)} cm) e ganhando medidas musculares.`;
    } else if (dWaist !== null && dWaist > 1.2 && dWaist > dMuscle) {
      tone = 'warn';
      title = '⚠️ Atenção: cintura subindo rápido';
      desc = `Peso subiu +${dW.toFixed(1)} kg, mas a cintura cresceu +${dWaist.toFixed(1)} cm acima das medidas musculares. Vale revisar o superávit.`;
    } else {
      tone = 'neutral';
      title = '📈 Ganho misto em andamento';
      desc = `Peso +${dW.toFixed(1)} kg com medidas subindo em ritmo equilibrado.`;
    }
  } else if (dW < -0.3) {
    if (dWaist !== null && dWaist <= -0.5 && dMuscle >= -0.5) {
      tone = 'good';
      title = '🔥 Secando bem (preservando massa)';
      desc = `Peso caiu ${dW.toFixed(1)} kg com redução de ${dWaist.toFixed(1)} cm na cintura e boa preservação muscular.`;
    } else if (dMuscle < -0.7 && (dWaist === null || dWaist > -0.5)) {
      tone = 'warn';
      title = '🛡️ Alerta: possível perda de massa magra';
      desc = `Peso caiu ${dW.toFixed(1)} kg com queda nas medidas de braço/peito/coxa sem redução proporcional na cintura.`;
    } else {
      tone = 'neutral';
      title = '📉 Redução de peso em andamento';
      desc = `Peso ${dW.toFixed(1)} kg no período. Acompanhe cintura e braços na próxima medição.`;
    }
  } else if (dWaist !== null && dWaist <= -0.5 && dMuscle >= 0.3) {
    tone = 'good';
    title = '✨ Recomposição corporal';
    desc = `Peso estável (${dW >= 0 ? '+' : ''}${dW.toFixed(1)} kg), mas cintura diminuiu ${dWaist.toFixed(1)} cm e medidas musculares subiram.`;
  }

  return { tone, title, desc, dW, dWaist, dMuscle };
}

function getCutoffIso(period) {
  const today = todayIso();
  const map = { '14d': 14, '30d': 30, '3m': 90, '6m': 180, '1a': 365 };
  if (!map[period]) return '0000-00-00';
  return addDaysIso(today, -map[period]);
}

function getSeriesForChart(data, metric, period) {
  const cutoff = getCutoffIso(period);
  const { profile, weights, measurements } = data;
  const sex = profile.sex || 'M';

  if (metric === 'weight') {
    let pts = weights.filter((w) => w.date >= cutoff).map((w) => ({ date: w.date, val: w.kg }));
    let avgPts = [];
    if (pts.length > 45) {
      // Agrega por média semanal para janelas longas
      const buckets = [];
      pts.forEach((p) => {
        const last = buckets[buckets.length - 1];
        if (!last || daysDiff(last.startDate, p.date) >= 7) {
          buckets.push({ startDate: p.date, vals: [p.val] });
        } else {
          last.vals.push(p.val);
        }
      });
      pts = buckets.map((b) => ({
        date: b.startDate,
        val: Number((b.vals.reduce((a, x) => a + x, 0) / b.vals.length).toFixed(2))
      }));
    } else if (pts.length >= 3) {
      // Média móvel de 7 dias sobre os registros recentes
      avgPts = pts.map((p) => {
        const win = pts.filter((x) => x.date <= p.date && daysDiff(x.date, p.date) <= 6);
        const avg = win.reduce((a, x) => a + x.val, 0) / win.length;
        return { date: p.date, val: Number(avg.toFixed(2)) };
      });
    }
    return { pts, avgPts, unit: 'kg', bands: null, title: 'Peso (kg)' };
  }

  if (metric === 'imc') {
    const hM = (profile.heightCm || 175) / 100;
    let pts = weights.filter((w) => w.date >= cutoff).map((w) => ({
      date: w.date,
      val: Number((w.kg / (hM * hM)).toFixed(2))
    }));
    if (pts.length > 45) {
      const buckets = [];
      pts.forEach((p) => {
        const last = buckets[buckets.length - 1];
        if (!last || daysDiff(last.startDate, p.date) >= 7) buckets.push({ startDate: p.date, vals: [p.val] });
        else last.vals.push(p.val);
      });
      pts = buckets.map((b) => ({
        date: b.startDate,
        val: Number((b.vals.reduce((a, x) => a + x, 0) / b.vals.length).toFixed(2))
      }));
    }
    return {
      pts, avgPts: [], unit: '',
      bands: { minOk: 18.5, maxOk: 24.9, labelMin: '18,5', labelMax: '24,9' },
      title: 'IMC (OMS: 18,5 – 24,9)'
    };
  }

  // Métricas baseadas em medições (ordem cronológica)
  const ms = [...measurements].reverse().filter((m) => m.date >= cutoff);
  const pts = [];
  ms.forEach((m) => {
    const w = closestWeight(weights, m.date);
    const calc = calcMetrics(m, w, profile);
    let val = null;
    if (metric === 'rce') val = calc.rce ? Number(calc.rce.toFixed(3)) : null;
    else if (metric === 'rcq') val = calc.rcq ? Number(calc.rcq.toFixed(3)) : null;
    else if (metric === 'bf') val = calc.bf ? Number(calc.bf.toFixed(1)) : null;
    else if (metric === 'waist') val = m.waist || null;
    else if (metric === 'chest') val = m.chest || null;
    else if (metric === 'hip') val = m.hip || null;
    else if (metric === 'arm') val = calc.armAvg || null;
    else if (metric === 'thigh') val = calc.thighAvg || null;
    else if (metric === 'calf') val = calc.calfAvg || null;
    if (val !== null && val > 0) pts.push({ date: m.date, val: Number(val.toFixed(2)) });
  });

  const bandsMap = {
    rce: { minOk: 0.40, maxOk: 0.50, labelMin: '0,40', labelMax: '0,50 (limite)' },
    rcq: { minOk: 0.75, maxOk: sex === 'F' ? 0.85 : 0.90, labelMin: '', labelMax: sex === 'F' ? '0,85 OMS' : '0,90 OMS' },
    waist: { minOk: 65, maxOk: sex === 'F' ? 80 : 94, labelMin: '', labelMax: sex === 'F' ? '80 cm OMS' : '94 cm OMS' }
  };
  const labels = {
    rce: 'Razão Cintura-Estatura (RCE)', rcq: 'Razão Cintura-Quadril (RCQ)',
    bf: 'Gordura Corporal Estimada (%)', waist: 'Cintura (cm)', chest: 'Peito (cm)',
    hip: 'Quadril (cm)', arm: 'Braço — média D/E (cm)', thigh: 'Coxa — média D/E (cm)',
    calf: 'Panturrilha — média D/E (cm)'
  };
  const unit = metric === 'bf' ? '%' : (['rce', 'rcq'].includes(metric) ? '' : 'cm');
  return { pts, avgPts: [], unit, bands: bandsMap[metric] || null, title: labels[metric] || metric };
}

function buildChartSvg(series) {
  const { pts, avgPts, bands, unit } = series;
  const W = 640, H = 230, PL = 48, PR = 16, PT = 16, PB = 30;
  const IW = W - PL - PR, IH = H - PT - PB;

  let allVals = [...pts.map((p) => p.val), ...avgPts.map((p) => p.val)];
  if (bands) {
    if (bands.minOk) allVals.push(bands.minOk);
    if (bands.maxOk) allVals.push(bands.maxOk);
  }
  let vMin = Math.min(...allVals);
  let vMax = Math.max(...allVals);
  if (vMin === vMax) { vMin -= 1; vMax += 1; }
  const pad = (vMax - vMin) * 0.14;
  vMin -= pad; vMax += pad;

  const xOf = (idx, total) => total <= 1 ? PL + IW / 2 : PL + (idx / (total - 1)) * IW;
  const yOf = (val) => PT + (1 - (val - vMin) / (vMax - vMin)) * IH;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'evo-svg');

  const mk = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  };

  // Faixa saudável OMS
  if (bands && bands.maxOk) {
    const yTop = Math.max(PT, yOf(bands.maxOk));
    const yBot = bands.minOk ? Math.min(PT + IH, yOf(bands.minOk)) : PT + IH;
    if (yBot > yTop) {
      svg.appendChild(mk('rect', {
        x: PL, y: yTop, width: IW, height: yBot - yTop,
        fill: '#517e57', opacity: '0.12'
      }));
    }
    svg.appendChild(mk('line', {
      x1: PL, y1: yOf(bands.maxOk), x2: W - PR, y2: yOf(bands.maxOk),
      stroke: '#517e57', 'stroke-width': 1.3, 'stroke-dasharray': '4 4'
    }));
    const tMax = mk('text', { x: W - PR - 2, y: yOf(bands.maxOk) - 4, 'text-anchor': 'end', class: 'svg-ref-lbl' });
    tMax.textContent = bands.labelMax;
    svg.appendChild(tMax);

    if (bands.minOk && bands.labelMin) {
      svg.appendChild(mk('line', {
        x1: PL, y1: yOf(bands.minOk), x2: W - PR, y2: yOf(bands.minOk),
        stroke: '#517e57', 'stroke-width': 1.1, 'stroke-dasharray': '4 4'
      }));
      const tMin = mk('text', { x: W - PR - 2, y: yOf(bands.minOk) + 11, 'text-anchor': 'end', class: 'svg-ref-lbl' });
      tMin.textContent = bands.labelMin;
      svg.appendChild(tMin);
    }
  }

  // Grades Y (4 marcas)
  for (let i = 0; i <= 3; i++) {
    const v = vMin + (i / 3) * (vMax - vMin);
    const y = yOf(v);
    svg.appendChild(mk('line', { x1: PL, y1: y, x2: W - PR, y2: y, stroke: 'currentColor', opacity: '0.1' }));
    const lbl = mk('text', { x: PL - 6, y: y + 4, 'text-anchor': 'end', class: 'svg-axis-lbl' });
    lbl.textContent = Math.abs(v) < 2 ? v.toFixed(2) : v.toFixed(1);
    svg.appendChild(lbl);
  }

  // Linha principal
  if (pts.length > 1) {
    const dAttr = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(i, pts.length).toFixed(1)},${yOf(p.val).toFixed(1)}`).join(' ');
    svg.appendChild(mk('path', {
      d: dAttr, fill: 'none',
      stroke: avgPts.length ? 'var(--muted)' : 'var(--accent)',
      'stroke-width': avgPts.length ? 1.5 : 2.6,
      opacity: avgPts.length ? 0.55 : 1
    }));
  }

  // Linha da média móvel (7 dias)
  if (avgPts.length > 1) {
    const dAvg = avgPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(i, avgPts.length).toFixed(1)},${yOf(p.val).toFixed(1)}`).join(' ');
    svg.appendChild(mk('path', { d: dAvg, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.8 }));
  }

  // Pontos
  pts.forEach((p, i) => {
    const cx = xOf(i, pts.length);
    const cy = yOf(p.val);
    const dot = mk('circle', {
      cx, cy, r: pts.length > 25 ? 2.6 : 4,
      fill: avgPts.length ? 'var(--muted)' : 'var(--accent)'
    });
    const t = mk('title', {});
    t.textContent = `${formatIsoBr(p.date)}: ${p.val} ${unit}`;
    dot.appendChild(t);
    svg.appendChild(dot);
  });

  // Datas início / meio / fim no eixo X
  if (pts.length) {
    const idxs = pts.length === 1 ? [0] : (pts.length <= 2 ? [0, 1] : [0, Math.floor(pts.length / 2), pts.length - 1]);
    idxs.forEach((idx) => {
      const tx = mk('text', {
        x: xOf(idx, pts.length), y: H - 8,
        'text-anchor': idx === 0 ? 'start' : idx === pts.length - 1 ? 'end' : 'middle',
        class: 'svg-axis-lbl'
      });
      tx.textContent = formatIsoBr(pts[idx].date);
      svg.appendChild(tx);
    });
  }
  return svg;
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 840;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round((h / w) * maxDim); w = maxDim; }
        else { w = Math.round((w / h) * maxDim); h = maxDim; }
      }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.76));
    };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}

function openProfileModal(data, onSave) {
  editing = true;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = 'Perfil & Lembretes';

  const row1 = document.createElement('div');
  row1.className = 'edit-row';
  const wH = document.createElement('label');
  wH.innerHTML = '<span class="sub">Altura (cm)</span>';
  const inH = document.createElement('input');
  inH.type = 'number'; inH.className = 'inp'; inH.value = data.profile.heightCm;
  wH.appendChild(inH);

  const wS = document.createElement('label');
  wS.innerHTML = '<span class="sub">Ref. OMS / BF%</span>';
  const selS = document.createElement('select');
  selS.className = 'inp';
  [['M', 'Masculino'], ['F', 'Feminino']].forEach(([v, l]) => {
    const o = document.createElement('option'); o.value = v; o.textContent = l;
    if (data.profile.sex === v) o.selected = true;
    selS.appendChild(o);
  });
  wS.appendChild(selS);
  row1.append(wH, wS);

  const row2 = document.createElement('div');
  row2.className = 'edit-row';
  const wPh = document.createElement('label');
  wPh.innerHTML = '<span class="sub">Dia da foto semanal</span>';
  const selPh = document.createElement('select');
  selPh.className = 'inp';
  WEEKDAYS_FULL.forEach((lbl, idx) => {
    const o = document.createElement('option'); o.value = idx; o.textContent = lbl;
    if (data.profile.photoWeekday === idx) o.selected = true;
    selPh.appendChild(o);
  });
  wPh.appendChild(selPh);

  const wInt = document.createElement('label');
  wInt.innerHTML = '<span class="sub">Medidas a cada (dias)</span>';
  const inInt = document.createElement('input');
  inInt.type = 'number'; inInt.min = '7'; inInt.className = 'inp'; inInt.value = data.profile.measureIntervalDays;
  wInt.appendChild(inInt);
  row2.append(wPh, wInt);

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const save = document.createElement('button');
  save.type = 'button'; save.className = 'btn primary'; save.textContent = 'Salvar';
  save.onclick = () => {
    data.profile.heightCm = Math.max(100, Math.min(250, Number(inH.value) || 175));
    data.profile.sex = selS.value;
    data.profile.photoWeekday = Number(selPh.value);
    data.profile.measureIntervalDays = Math.max(7, Number(inInt.value) || 90);
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(h, row1, row2, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

function openMeasureModal(data, existing, onSave) {
  editing = true;
  const isNew = !existing;
  const m = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: uid('ms'), date: todayIso(),
    neck: '', chest: '', waist: '', hip: '',
    armR: '', armL: '', thighR: '', thighL: '', calfR: '', calfL: ''
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editing = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = isNew ? 'Registrar Medidas (cm)' : 'Editar Medidas';

  const inDate = document.createElement('input');
  inDate.type = 'date'; inDate.className = 'inp'; inDate.value = m.date;

  const inputs = {};
  const mkPair = (k1, l1, k2, l2) => {
    const row = document.createElement('div');
    row.className = 'edit-row';
    [[k1, l1], [k2, l2]].forEach(([k, l]) => {
      if (!k) return;
      const w = document.createElement('label');
      w.innerHTML = `<span class="sub">${l}</span>`;
      const inp = document.createElement('input');
      inp.type = 'number'; inp.step = '0.1'; inp.min = '0'; inp.className = 'inp';
      inp.placeholder = 'cm'; inp.value = m[k] || '';
      inputs[k] = inp;
      w.appendChild(inp);
      row.appendChild(w);
    });
    return row;
  };

  const subHint = document.createElement('div');
  subHint.className = 'sub';
  subHint.textContent = 'Cintura, Quadril e Pescoço alimentam os índices OMS e % de Gordura.';

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  if (!isNew) {
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn danger'; del.textContent = 'Excluir';
    del.onclick = () => {
      data.measurements = data.measurements.filter((x) => x.id !== m.id);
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
    m.date = inDate.value || todayIso();
    Object.entries(inputs).forEach(([k, inp]) => {
      m[k] = Number(inp.value) > 0 ? Number(inp.value) : 0;
    });
    if (isNew) data.measurements.unshift(m);
    else {
      const idx = data.measurements.findIndex((x) => x.id === m.id);
      if (idx >= 0) data.measurements[idx] = m;
    }
    data.measurements.sort((a, b) => b.date.localeCompare(a.date));
    close(); onSave();
  };
  foot.append(cancel, save);

  box.append(
    h, inDate, subHint,
    mkPair('waist', 'Cintura (OMS)', 'hip', 'Quadril (OMS)'),
    mkPair('chest', 'Peito', 'neck', 'Pescoço (p/ BF%)'),
    mkPair('armR', 'Braço Direito', 'armL', 'Braço Esquerdo'),
    mkPair('thighR', 'Coxa Direita', 'thighL', 'Coxa Esquerda'),
    mkPair('calfR', 'Panturrilha D', 'calfL', 'Panturrilha E'),
    foot
  );
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

export function renderEvolucao(container, rawData, ctx) {
  const data = normalizeEvolucaoData(rawData);
  const { saveEvo, loadPhoto, savePhoto, deletePhoto, toast } = ctx;
  const today = todayIso();

  container.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'mod-top';
  top.innerHTML = `<div><h1>💪 Evolução Física</h1><div class="sub">Altura: ${data.profile.heightCm} cm · Foto: toda ${WEEKDAYS_FULL[data.profile.photoWeekday]} · Medidas: a cada ${data.profile.measureIntervalDays} dias</div></div>`;
  const profBtn = document.createElement('button');
  profBtn.className = 'btn';
  profBtn.textContent = '⚙️ Perfil';
  profBtn.onclick = () => openProfileModal(data, () => saveEvo(data));
  top.appendChild(profBtn);
  container.appendChild(top);

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['weight', '⚖️ Peso'],
    ['charts', '📊 Gráficos'],
    ['measures', '📏 Medidas & OMS'],
    ['photos', '📸 Fotos']
  ].forEach(([k, lbl]) => {
    const b = document.createElement('button');
    b.className = 'tab' + (activeTab === k ? ' active' : '');
    b.textContent = lbl;
    b.onclick = () => { activeTab = k; renderEvolucao(container, data, ctx); };
    tabs.appendChild(b);
  });
  container.appendChild(tabs);

  // ============ ABA 1: PESO ============
  if (activeTab === 'weight') {
    const curW = data.weights[data.weights.length - 1];
    const todayW = data.weights.find((w) => w.date === today);

    const w7 = data.weights.filter((w) => daysDiff(w.date, today) <= 6);
    const prevW7 = data.weights.filter((w) => { const d = daysDiff(w.date, today); return d >= 7 && d <= 13; });
    const avg7 = w7.length ? (w7.reduce((a, x) => a + x.kg, 0) / w7.length) : null;
    const avgPrev7 = prevW7.length ? (prevW7.reduce((a, x) => a + x.kg, 0) / prevW7.length) : null;

    const formBox = document.createElement('div');
    formBox.className = 'bib-panel';
    const fHead = document.createElement('div');
    fHead.className = 'sec-title';
    fHead.style.marginBottom = '10px';
    fHead.textContent = 'Registrar peso';

    const fRow = document.createElement('div');
    fRow.className = 'evo-weight-form';
    const inDt = document.createElement('input');
    inDt.type = 'date'; inDt.className = 'inp'; inDt.value = today;
    const inKg = document.createElement('input');
    inKg.type = 'number'; inKg.step = '0.1'; inKg.className = 'inp';
    inKg.placeholder = 'Peso (kg)';
    inKg.value = todayW ? todayW.kg : (curW ? curW.kg : '');
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn primary';
    saveBtn.textContent = 'Salvar';
    saveBtn.onclick = () => {
      const updated = setWeightForDate(data, inDt.value || today, inKg.value);
      saveEvo(updated);
    };
    fRow.append(inDt, inKg, saveBtn);
    formBox.append(fHead, fRow);
    container.appendChild(formBox);

    // Cards de resumo
    const stats = document.createElement('div');
    stats.className = 'dash-stats';
    const hM = (data.profile.heightCm || 175) / 100;
    const curImc = curW ? (curW.kg / (hM * hM)).toFixed(1) : '—';
    const diffWeek = (avg7 && avgPrev7) ? (avg7 - avgPrev7) : null;
    [
      ['Último peso', curW ? `${curW.kg} kg (${formatIsoBr(curW.date)})` : '—'],
      ['Média 7 dias', avg7 ? `${avg7.toFixed(1)} kg${diffWeek !== null ? ` (${diffWeek >= 0 ? '+' : ''}${diffWeek.toFixed(1)})` : ''}` : '—'],
      ['IMC atual', curImc]
    ].forEach(([l, v]) => {
      const p = document.createElement('div');
      p.className = 'stat-pill';
      p.innerHTML = `<span>${l}</span><b>${v}</b>`;
      stats.appendChild(p);
    });
    container.appendChild(stats);

    // Mini gráfico rápido dos últimos 30 dias
    const s30 = getSeriesForChart(data, 'weight', '30d');
    if (s30.pts.length >= 1) {
      const chBox = document.createElement('div');
      chBox.className = 'bib-panel';
      chBox.innerHTML = '<div class="sec-head"><strong>Últimos 30 dias (com média móvel 7d)</strong></div>';
      chBox.appendChild(buildChartSvg(s30));
      container.appendChild(chBox);
    }

    // Histórico recente
    if (data.weights.length) {
      const hBox = document.createElement('div');
      hBox.className = 'bib-panel';
      hBox.innerHTML = '<div class="sec-title" style="margin-bottom:8px;">Registros recentes</div>';
      [...data.weights].reverse().slice(0, 20).forEach((w) => {
        const r = document.createElement('div');
        r.className = 'checkin-row';
        r.style.marginBottom = '6px';
        const txt = document.createElement('span');
        txt.textContent = `${formatIsoBr(w.date)} — ${w.kg} kg`;
        const del = document.createElement('button');
        del.className = 'btn mini danger'; del.textContent = '✕';
        del.onclick = () => {
          data.weights = data.weights.filter((x) => x.date !== w.date);
          saveEvo(data);
        };
        r.append(txt, del);
        hBox.appendChild(r);
      });
      container.appendChild(hBox);
    }
    return;
  }

  // ============ ABA 2: GRÁFICOS AJUSTÁVEIS ============
  if (activeTab === 'charts') {
    const ctrl = document.createElement('div');
    ctrl.className = 'bib-panel';

    const rowM = document.createElement('div');
    rowM.className = 'chart-ctrl-row';
    const selMetric = document.createElement('select');
    selMetric.className = 'inp';
    [
      ['weight', '⚖️ Peso (kg)'],
      ['imc', '📊 IMC (OMS)'],
      ['rce', '📐 Razão Cintura-Estatura (RCE)'],
      ['rcq', '📐 Razão Cintura-Quadril (RCQ - OMS)'],
      ['bf', '🔥 % Gordura Estimada (US Navy)'],
      ['waist', '📏 Cintura (cm)'],
      ['chest', '📏 Peito (cm)'],
      ['arm', '📏 Braço — média D/E (cm)'],
      ['hip', '📏 Quadril (cm)'],
      ['thigh', '📏 Coxa — média D/E (cm)'],
      ['calf', '📏 Panturrilha — média D/E (cm)']
    ].forEach(([v, l]) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = l;
      if (chartMetric === v) o.selected = true;
      selMetric.appendChild(o);
    });
    selMetric.onchange = () => { chartMetric = selMetric.value; renderEvolucao(container, data, ctx); };
    rowM.appendChild(selMetric);

    const perTabs = document.createElement('div');
    perTabs.className = 'tabs';
    perTabs.style.margin = '10px 0 0';
    [['14d', '14 dias'], ['30d', '30 dias'], ['3m', '3 meses'], ['6m', '6 meses'], ['1a', '1 ano'], ['all', 'Tudo']].forEach(([k, l]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (chartPeriod === k ? ' active' : '');
      b.textContent = l;
      b.onclick = () => { chartPeriod = k; renderEvolucao(container, data, ctx); };
      perTabs.appendChild(b);
    });

    ctrl.append(rowM, perTabs);
    container.appendChild(ctrl);

    const series = getSeriesForChart(data, chartMetric, chartPeriod);
    const chBox = document.createElement('div');
    chBox.className = 'bib-panel';
    const chTitle = document.createElement('div');
    chTitle.className = 'sec-title';
    chTitle.style.marginBottom = '8px';
    chTitle.textContent = series.title;
    chBox.appendChild(chTitle);

    if (!series.pts.length) {
      const emp = document.createElement('div');
      emp.className = 'sub';
      emp.textContent = 'Ainda não há dados suficientes nesse período para essa métrica.';
      chBox.appendChild(emp);
      container.appendChild(chBox);
      return;
    }

    chBox.appendChild(buildChartSvg(series));
    container.appendChild(chBox);

    const vals = series.pts.map((p) => p.val);
    const firstV = vals[0], lastV = vals[vals.length - 1];
    const minV = Math.min(...vals), maxV = Math.max(...vals);
    const delta = lastV - firstV;
    const fmt = (n) => Math.abs(n) < 2 ? n.toFixed(2) : n.toFixed(1);

    const summary = document.createElement('div');
    summary.className = 'dash-stats';
    [
      ['Atual', `${fmt(lastV)} ${series.unit}`],
      ['Variação no período', `${delta >= 0 ? '+' : ''}${fmt(delta)} ${series.unit}`],
      ['Mín / Máx', `${fmt(minV)} / ${fmt(maxV)} ${series.unit}`]
    ].forEach(([l, v]) => {
      const p = document.createElement('div');
      p.className = 'stat-pill';
      p.innerHTML = `<span>${l}</span><b>${v}</b>`;
      summary.appendChild(p);
    });
    container.appendChild(summary);
    return;
  }

  // ============ ABA 3: MEDIDAS & OMS ============
  if (activeTab === 'measures') {
    const status = getEvolucaoStatusForDate(data, today);
    const topBar = document.createElement('div');
    topBar.className = 'sec-head';
    const remTxt = status.lastMeasureDate
      ? (status.measureDue ? '⏰ Prazo vencido: hora de tirar novas medidas!' : `Próxima medição em ${status.daysUntilMeasure} dias`)
      : 'Registre sua primeira medição para ativar o termômetro e razões da OMS';
    topBar.innerHTML = `<div class="sub">${remTxt}</div>`;
    const addM = document.createElement('button');
    addM.className = 'btn primary';
    addM.textContent = '+ Nova Medição';
    addM.onclick = () => openMeasureModal(data, null, () => saveEvo(data));
    topBar.appendChild(addM);
    container.appendChild(topBar);

    const latest = data.measurements[0];
    const prev = data.measurements[1];

    if (latest) {
      const wLatest = closestWeight(data.weights, latest.date);
      const calc = calcMetrics(latest, wLatest, data.profile);
      const sex = data.profile.sex || 'M';

      // Termômetro Inteligente
      const thermo = analyzeThermometer(latest, prev, data.weights);
      if (thermo) {
        const tCard = document.createElement('div');
        tCard.className = `thermo-card ${thermo.tone}`;
        tCard.innerHTML = `<strong>${thermo.title}</strong><div class="sub" style="margin-top:4px;">${thermo.desc}</div>`;
        container.appendChild(tCard);
      }

      // Índices OMS & Composição
      const omsBox = document.createElement('div');
      omsBox.className = 'bib-panel';
      omsBox.innerHTML = '<div class="sec-title" style="margin-bottom:10px;">Índices OMS &amp; Composição (última medição)</div>';
      const omsGrid = document.createElement('div');
      omsGrid.className = 'dash-stats';

      const cards = [];
      if (calc.imc) {
        const st = calc.imc < 18.5 ? 'Abaixo' : calc.imc < 25 ? 'Normal OMS' : calc.imc < 30 ? 'Sobrepeso' : 'Obesidade';
        cards.push(['IMC', `${calc.imc.toFixed(1)} (${st})`]);
      }
      if (calc.rce) {
        const st = calc.rce < 0.50 ? 'Dentro (<0,50)' : 'Acima (≥0,50)';
        cards.push(['Cintura / Altura', `${calc.rce.toFixed(2)} · ${st}`]);
      }
      if (calc.rcq) {
        const lim = sex === 'F' ? 0.85 : 0.90;
        const st = calc.rcq < lim ? `Saudável (<${lim})` : `Risco OMS (≥${lim})`;
        cards.push(['Cintura / Quadril', `${calc.rcq.toFixed(2)} · ${st}`]);
      }
      if (latest.waist) {
        const lim = sex === 'F' ? 80 : 94;
        cards.push(['Cintura OMS', `${latest.waist} cm (${latest.waist < lim ? 'Ideal' : 'Atenção'})`]);
      }
      if (calc.bf !== null) {
        cards.push(['Gordura % (US Navy)', `${calc.bf.toFixed(1)}%`]);
        if (calc.leanKg) cards.push(['Massa magra est.', `${calc.leanKg.toFixed(1)} kg`]);
      }

      if (!cards.length) {
        omsBox.innerHTML += '<div class="sub">Preencha Cintura, Quadril e Pescoço para calcular os índices.</div>';
      } else {
        cards.forEach(([l, v]) => {
          const p = document.createElement('div');
          p.className = 'stat-pill';
          p.innerHTML = `<span>${l}</span><b>${v}</b>`;
          omsGrid.appendChild(p);
        });
        omsBox.appendChild(omsGrid);
      }
      container.appendChild(omsBox);
    }

    // Lista das medições salvas
    if (!data.measurements.length) {
      const emp = document.createElement('div');
      emp.className = 'soon-box';
      emp.innerHTML = '<div class="sub">Nenhuma medição registrada ainda.</div>';
      container.appendChild(emp);
      return;
    }

    data.measurements.forEach((m) => {
      const card = document.createElement('div');
      card.className = 'hab-card';
      card.style.marginBottom = '10px';
      const head = document.createElement('div');
      head.className = 'sec-head';
      head.innerHTML = `<strong>📏 ${formatIsoBr(m.date)} (${m.date.slice(0, 4)})</strong>`;
      const ed = document.createElement('button');
      ed.className = 'btn mini'; ed.textContent = 'Editar';
      ed.onclick = () => openMeasureModal(data, m, () => saveEvo(data));
      head.appendChild(ed);

      const items = [];
      if (m.waist) items.push(`Cintura: ${m.waist} cm`);
      if (m.hip) items.push(`Quadril: ${m.hip} cm`);
      if (m.chest) items.push(`Peito: ${m.chest} cm`);
      if (m.neck) items.push(`Pescoço: ${m.neck} cm`);
      if (m.armR || m.armL) items.push(`Braço: D ${m.armR || '-'} / E ${m.armL || '-'} (média ${avgSide(m.armR, m.armL).toFixed(1)})`);
      if (m.thighR || m.thighL) items.push(`Coxa: D ${m.thighR || '-'} / E ${m.thighL || '-'} (média ${avgSide(m.thighR, m.thighL).toFixed(1)})`);
      if (m.calfR || m.calfL) items.push(`Panturrilha: D ${m.calfR || '-'} / E ${m.calfL || '-'} (média ${avgSide(m.calfR, m.calfL).toFixed(1)})`);

      const body = document.createElement('div');
      body.className = 'sub';
      body.textContent = items.join(' · ');
      card.append(head, body);
      container.appendChild(card);
    });
    return;
  }

  // ============ ABA 4: FOTOS ============
  const addBox = document.createElement('div');
  addBox.className = 'bib-panel';
  addBox.innerHTML = '<div class="sec-title" style="margin-bottom:8px;">Nova foto de evolução (Frente)</div>';

  const fRow = document.createElement('div');
  fRow.className = 'edit-form';
  const r1 = document.createElement('div');
  r1.className = 'edit-row';
  const inDate = document.createElement('input');
  inDate.type = 'date'; inDate.className = 'inp'; inDate.value = today;
  const inNote = document.createElement('input');
  inNote.className = 'inp'; inNote.placeholder = 'Nota opcional (ex.: em jejum)';
  r1.append(inDate, inNote);

  const fileLbl = document.createElement('label');
  fileLbl.className = 'btn primary';
  fileLbl.textContent = '📷 Escolher ou tirar foto';
  const fileInp = document.createElement('input');
  fileInp.type = 'file'; fileInp.accept = 'image/*'; fileInp.style.display = 'none';
  fileInp.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    fileLbl.textContent = 'Comprimindo e salvando...';
    try {
      const dataUrl = await compressImageFile(file);
      const id = uid('ph');
      const dt = inDate.value || today;
      const wKg = closestWeight(data.weights, dt);
      await savePhoto(id, dataUrl);
      photoCache.set(id, dataUrl);
      data.photos.unshift({ id, date: dt, weightKg: wKg, note: inNote.value.trim() });
      data.photos.sort((a, b) => b.date.localeCompare(a.date));
      saveEvo(data);
      toast('Foto salva!');
    } catch (err) {
      alert('Não consegui processar a foto: ' + err.message);
      fileLbl.textContent = '📷 Escolher ou tirar foto';
    }
  };
  fileLbl.appendChild(fileInp);
  fRow.append(r1, fileLbl);
  addBox.appendChild(fRow);
  container.appendChild(addBox);

  if (!data.photos.length) {
    const emp = document.createElement('div');
    emp.className = 'soon-box';
    emp.innerHTML = '<div class="sub">Nenhuma foto salva ainda. Toda quinta-feira aparecerá o lembrete no Hoje!</div>';
    container.appendChild(emp);
    return;
  }

  const mountPhotoImg = (imgEl, id) => {
    if (photoCache.has(id)) {
      imgEl.src = photoCache.get(id);
      return;
    }
    loadPhoto(id).then((url) => {
      if (url) {
        photoCache.set(id, url);
        imgEl.src = url;
      }
    }).catch(() => {});
  };

  // Comparador Antes x Depois (quando há 2+ fotos)
  if (data.photos.length >= 2) {
    if (!compareA || !data.photos.some((p) => p.id === compareA)) compareA = data.photos[data.photos.length - 1].id;
    if (!compareB || !data.photos.some((p) => p.id === compareB)) compareB = data.photos[0].id;

    const cmpBox = document.createElement('div');
    cmpBox.className = 'bib-panel';
    cmpBox.innerHTML = '<div class="sec-title" style="margin-bottom:8px;">Antes × Depois</div>';

    const selRow = document.createElement('div');
    selRow.className = 'edit-row';
    const mkSel = (curVal, onCh) => {
      const s = document.createElement('select');
      s.className = 'inp';
      data.photos.forEach((p) => {
        const o = document.createElement('option');
        o.value = p.id;
        o.textContent = `${formatIsoBr(p.date)}/${p.date.slice(2, 4)}${p.weightKg ? ` (${p.weightKg}kg)` : ''}`;
        if (p.id === curVal) o.selected = true;
        s.appendChild(o);
      });
      s.onchange = () => { onCh(s.value); renderEvolucao(container, data, ctx); };
      return s;
    };
    selRow.append(mkSel(compareA, (v) => { compareA = v; }), mkSel(compareB, (v) => { compareB = v; }));

    const pA = data.photos.find((p) => p.id === compareA);
    const pB = data.photos.find((p) => p.id === compareB);
    const pair = document.createElement('div');
    pair.className = 'photo-compare';
    [pA, pB].forEach((p) => {
      const col = document.createElement('div');
      col.className = 'photo-slot';
      const img = document.createElement('img');
      img.alt = p.date;
      mountPhotoImg(img, p.id);
      const cap = document.createElement('div');
      cap.className = 'sub';
      cap.textContent = `${formatIsoBr(p.date)}/${p.date.slice(2, 4)}` + (p.weightKg ? ` · ${p.weightKg} kg` : '');
      col.append(img, cap);
      pair.appendChild(col);
    });

    cmpBox.append(selRow, pair);
    if (pA?.weightKg && pB?.weightKg) {
      const dw = pB.weightKg - pA.weightKg;
      const dTxt = document.createElement('div');
      dTxt.className = 'sub';
      dTxt.style.marginTop = '8px';
      dTxt.textContent = `Diferença de peso entre as duas fotos: ${dw >= 0 ? '+' : ''}${dw.toFixed(1)} kg`;
      cmpBox.appendChild(dTxt);
    }
    container.appendChild(cmpBox);
  }

  // Galeria cronológica
  const gal = document.createElement('div');
  gal.className = 'photos-grid';
  data.photos.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'photo-card';
    const img = document.createElement('img');
    img.alt = p.date;
    mountPhotoImg(img, p.id);
    const meta = document.createElement('div');
    meta.className = 'photo-meta';
    const txt = document.createElement('div');
    txt.innerHTML = `<strong>${formatIsoBr(p.date)}/${p.date.slice(2, 4)}</strong>` +
      (p.weightKg ? ` · ${p.weightKg} kg` : '') +
      (p.note ? `<div class="sub">${p.note}</div>` : '');
    const del = document.createElement('button');
    del.className = 'btn mini danger'; del.textContent = '✕';
    del.onclick = async () => {
      if (!confirm('Excluir esta foto?')) return;
      data.photos = data.photos.filter((x) => x.id !== p.id);
      photoCache.delete(p.id);
      await deletePhoto(p.id).catch(() => {});
      saveEvo(data);
    };
    meta.append(txt, del);
    card.append(img, meta);
    gal.appendChild(card);
  });
  container.appendChild(gal);
}
