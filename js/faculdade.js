import {
  uid, todayIso, addDaysIso, isoToWeekday, formatIsoBr, timeToMin,
  WEEKDAYS_SHORT, WEEKDAYS_FULL, getDayRoutineBlocks
} from './org-data.js';
import { ico, icoEl } from './icons.js';

let activeTab = 'subjects'; // 'subjects' | 'exams' | 'schedule'
let selectedSeries = null;
let periodFilter = 'all'; // 'all' | 'A' | 'S1' | 'S2'
let expandedSubjId = null;
let editingModal = false;

const PERIOD_LABEL = { A: 'Anual', S1: '1º Sem.', S2: '2º Sem.', M: 'Modular' };
const DIFF_HOURS = { tranquila: 2, media: 4, pesada: 6 };

function seedSubject(series, code, name, ch, period, finalGrade = null) {
  return {
    id: `uem-${code}`,
    code: String(code),
    series,
    name,
    ch,
    period,
    professor: '',
    maxAbsences: Math.floor(ch * 0.25),
    absencesPerDay: 2,
    absences: [],
    schedule: [],
    numStages: period === 'A' ? 4 : 2,
    stages: [],
    finalGradeManual: finalGrade,
    examGrade: null,
    status: finalGrade !== null ? 'approved' : 'pending',
    lastClassNote: ''
  };
}

function getSeedSubjects() {
  return [
    // 1ª Série (2026 — Aprovado)
    seedSubject(1, '14865', 'Bioquímica Geral', 102, 'A', 7.3),
    seedSubject(1, '14866', 'Anatomia Humana', 68, 'A', 7.5),
    seedSubject(1, '14867', 'Embriologia e Histologia', 68, 'A', 8.5),
    seedSubject(1, '14868', 'Introdução à Nutrição', 68, 'S1', 9.8),
    seedSubject(1, '14869', 'Métodos de Pesquisa em Nutrição', 68, 'S1', 8.7),
    seedSubject(1, '14870', 'Biologia Celular', 68, 'S1', 8.8),
    seedSubject(1, '14871', 'Fundamen. da Alimentação e Nutrição', 34, 'S1', 8.0),
    seedSubject(1, '14872', 'Saúde Coletiva', 34, 'S1', 8.0),
    seedSubject(1, '14873', 'Polít. Públ. em Aliment. e Nutrição', 68, 'S2', 8.4),
    seedSubject(1, '14874', 'Bioquímica Experimental', 34, 'S2', 8.0),
    seedSubject(1, '14875', 'Genética Aplicada à Nutrição', 34, 'S2', 8.3),
    seedSubject(1, '14876', 'Bioética e Exercício Profissional', 34, 'S2', 8.2),
    seedSubject(1, '14877', 'Epidemiologia', 34, 'S2', 9.0),
    seedSubject(1, '13000', 'Atenção em Saúde', 68, 'S2', 9.6),

    // 2ª Série
    seedSubject(2, '14878', 'Nutrição nos Ciclos de Vida', 136, 'A'),
    seedSubject(2, '14879', 'Fisiologia Humana e da Nutrição', 136, 'A'),
    seedSubject(2, '14880', 'Nutrição Social', 136, 'A'),
    seedSubject(2, '14881', 'Processos Patológicos', 34, 'S1'),
    seedSubject(2, '14882', 'Técnica Dietética', 68, 'S1'),
    seedSubject(2, '14883', 'Imunologia', 34, 'S1'),
    seedSubject(2, '14884', 'Microbiologia e Parasitologia', 68, 'S1'),
    seedSubject(2, '14885', 'Microbiologia de Alimentos', 68, 'S2'),
    seedSubject(2, '14886', 'Patologia Nutricional', 34, 'S2'),
    seedSubject(2, '14887', 'Bromatolog. e Tecnol. de Alimentos', 68, 'S2'),
    seedSubject(2, '14888', 'Avaliação Física e Nutricional', 68, 'S2'),
    seedSubject(2, '14889', 'Optativa I', 34, 'S2'),

    // 3ª Série
    seedSubject(3, '14890', 'Fisiopatologia e Dietoterapia I', 136, 'A'),
    seedSubject(3, '14891', 'Gestão de Unid. de Alim. e Nutrição', 136, 'A'),
    seedSubject(3, '14892', 'Educação Nutricional e Alimentar', 136, 'A'),
    seedSubject(3, '14893', 'Farmacologia Aplicada à Nutrição', 68, 'S1'),
    seedSubject(3, '14894', 'Epidemiologia Aplicada à Nutrição', 68, 'S1'),
    seedSubject(3, '14895', 'Optativa II', 34, 'S1'),
    seedSubject(3, '14896', 'Nutrição Experimental', 34, 'S1'),
    seedSubject(3, '14897', 'Est. Superv. em Nutrição Social', 272, 'A'),
    seedSubject(3, '14898', 'Nutrição e Metabolismo', 68, 'S2'),
    seedSubject(3, '14899', 'Planejamento Nutricional', 68, 'S2'),
    seedSubject(3, '14900', 'Nutrição Comportamental', 34, 'S2'),
    seedSubject(3, '14901', 'Nutrição Hospitalar', 34, 'S2'),

    // 4ª Série
    seedSubject(4, '14902', 'Est. Superv. em Nutrição Clínica', 272, 'A'),
    seedSubject(4, '14903', 'Fisiopatologia e Dietoterapia II', 68, 'S1'),
    seedSubject(4, '14904', 'Nutrição Esportiva', 68, 'S1'),
    seedSubject(4, '14905', 'Trabalho de Conclusão de Curso', 34, 'A'),
    seedSubject(4, '14906', 'Higiene, Toxicol. e Vigil. Sanitária', 68, 'S1'),
    seedSubject(4, '14907', 'Gastronomia', 34, 'S1'),
    seedSubject(4, '14908', 'Optativa III', 34, 'S1'),
    seedSubject(4, '14909', 'Est. Sup. em Unid. de Alim. e Nutr.', 272, 'A'),
    seedSubject(4, '14910', 'Nutrição Funcional e Estética', 68, 'S2'),
    seedSubject(4, '14911', 'Plantas Medicinais e Fitoterapia', 34, 'S2'),
    seedSubject(4, '14912', 'Seminários em Nutrição', 68, 'S2'),
    seedSubject(4, '14913', 'Exames Laboratoriais para Nutrição', 68, 'S2'),
    seedSubject(4, '14914', 'Planejamento e Gestão de Cardápios', 34, 'S2'),
    seedSubject(4, '14922', 'Marketing em Alimentação e Nutrição', 34, 'S2')
  ];
}

export function getInitialFaculdadeData() {
  return {
    activeSeries: 2,
    subjects: getSeedSubjects(),
    exams: [] // { id, subjectId, title, type, date, difficulty, goalHours, confidence, topics, done, taskId }
  };
}

export function normalizeFaculdadeData(raw) {
  const base = getInitialFaculdadeData();
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.subjects) || !raw.subjects.length) return base;
  return {
    activeSeries: Number(raw.activeSeries) || 2,
    subjects: raw.subjects,
    exams: Array.isArray(raw.exams) ? raw.exams : []
  };
}

export function isFaculdadeEditing() {
  return editingModal;
}

function daysBetween(isoA, isoB) {
  const [ay, am, ad] = isoA.split('-').map(Number);
  const [by, bm, bd] = isoB.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

export function calcSubjectGrades(s) {
  if (s.finalGradeManual !== null && s.finalGradeManual !== '' && s.finalGradeManual !== undefined) {
    const g = Number(s.finalGradeManual);
    return {
      isManual: true,
      stageGrades: [],
      avg: g,
      filled: s.numStages,
      total: s.numStages,
      statusText: g >= 6 ? `Aprovado (${g.toFixed(1)})` : `Média ${g.toFixed(1)}`,
      neededExam: g < 6 ? Math.max(0, 10 - g) : null
    };
  }

  const total = Math.max(1, Number(s.numStages) || 4);
  const stageGrades = [];
  for (let i = 0; i < total; i++) {
    const st = s.stages?.[i];
    if (!st) { stageGrades.push(null); continue; }
    if (st.manualGrade !== null && st.manualGrade !== '' && st.manualGrade !== undefined) {
      stageGrades.push(Math.min(10, Math.max(0, Number(st.manualGrade))));
      continue;
    }
    const scored = (st.items || []).filter((it) => it.score !== null && it.score !== '' && it.score !== undefined);
    if (scored.length) {
      const sum = scored.reduce((a, it) => a + (Number(it.score) || 0), 0);
      stageGrades.push(Math.min(10, Math.max(0, sum)));
    } else {
      stageGrades.push(null);
    }
  }

  const filledVals = stageGrades.filter((v) => v !== null);
  const filled = filledVals.length;
  if (!filled) {
    return { isManual: false, stageGrades, avg: null, filled: 0, total, statusText: 'Sem notas lançadas' };
  }

  const sum = filledVals.reduce((a, b) => a + b, 0);
  const avg = sum / filled;

  if (filled < total) {
    const rem = total - filled;
    const neededEach = Math.max(0, (6 * total - sum) / rem);
    return {
      isManual: false, stageGrades, avg, filled, total,
      statusText: neededEach <= 10
        ? `Média parcial ${avg.toFixed(2)} · precisa de ${neededEach.toFixed(1)} nas próx. ${rem}`
        : `Média parcial ${avg.toFixed(2)} (atenção: acima de 10)`
    };
  }

  if (avg >= 6.0) {
    return { isManual: false, stageGrades, avg, filled, total, statusText: `✅ Aprovado (Média ${avg.toFixed(2)})` };
  }

  const neededExam = Math.max(0, 10 - avg);
  if (s.examGrade !== null && s.examGrade !== '' && s.examGrade !== undefined) {
    const finalM = (avg + Number(s.examGrade)) / 2;
    return {
      isManual: false, stageGrades, avg, filled, total, neededExam,
      statusText: finalM >= 5.0
        ? `✅ Aprovado no Exame (Final ${finalM.toFixed(2)})`
        : `❌ Reprovado (Final ${finalM.toFixed(2)})`
    };
  }

  return {
    isManual: false, stageGrades, avg, filled, total, neededExam,
    statusText: `⚠️ Exame Final: precisa tirar ${neededExam.toFixed(1)} para fechar com 5,0`
  };
}

export function getExamStudiedMinutes(sessions, exam) {
  return (sessions || []).reduce((acc, s) => {
    if (s.examId && s.examId === exam.id) return acc + (Number(s.minutes) || 0);
    if (!s.examId && s.subjectId && s.subjectId === exam.subjectId && daysBetween(s.date, exam.date) >= 0 && daysBetween(s.date, exam.date) <= 21) {
      return acc + (Number(s.minutes) || 0);
    }
    return acc;
  }, 0);
}

export function getSubjectStudiedMinutes(sessions, subjectId) {
  const today = todayIso();
  const weekStart = addDaysIso(today, -6);
  let total = 0, week = 0;
  (sessions || []).forEach((s) => {
    if (s.subjectId === subjectId) {
      const m = Number(s.minutes) || 0;
      total += m;
      if (s.date >= weekStart) week += m;
    }
  });
  return { total, week };
}

// Fila Inteligente Intercalada para o Pomodoro e para Hoje
export function buildTodayStudyQueue(rawFac, orgData, focusMin = 25) {
  const fac = normalizeFaculdadeData(rawFac);
  const today = todayIso();
  const todayWd = isoToWeekday(today);
  const sessions = orgData?.pomodoro?.sessions || [];

  const rotBlocks = getDayRoutineBlocks(orgData, today).filter((b) => b.kind === 'focus');
  const hasRoutineFocus = rotBlocks.length > 0;
  const capacityMin = hasRoutineFocus
    ? rotBlocks.reduce((acc, b) => acc + Math.max(0, timeToMin(b.end) - timeToMin(b.start)), 0)
    : 120;
  const maxBlocks = Math.max(1, Math.min(12, Math.floor(capacityMin / Math.max(10, focusMin))));

  const activeSubjects = fac.subjects.filter((s) => s.series === fac.activeSeries);
  const subjMap = Object.fromEntries(fac.subjects.map((s) => [s.id, s]));

  // Buckets de estudo: cada bucket gera N blocos de `focusMin`
  const buckets = [];

  // 1. Provas nos próximos 14 dias
  const upcomingExams = fac.exams
    .filter((ex) => !ex.done && ex.date >= today && daysBetween(today, ex.date) <= 14)
    .sort((a, b) => a.date.localeCompare(b.date));

  let totalNeededMin = 0;
  upcomingExams.forEach((ex) => {
    const subj = subjMap[ex.subjectId];
    if (!subj) return;
    const daysLeft = Math.max(1, daysBetween(today, ex.date));
    const goalMin = (Number(ex.goalHours) || DIFF_HOURS[ex.difficulty] || 4) * 60;
    const studiedMin = getExamStudiedMinutes(sessions, ex);
    const remMin = Math.max(0, goalMin - studiedMin);

    if (ex.confidence === 'ok' && daysLeft > 1) return;
    if (remMin <= 0 && ex.confidence !== 'need') return;

    const dailyNeed = ex.confidence === 'ok'
      ? Math.min(focusMin, remMin || focusMin)
      : Math.ceil(remMin / daysLeft);
    const count = Math.max(1, Math.min(4, Math.ceil(dailyNeed / focusMin)));
    totalNeededMin += count * focusMin;

    const nextTopic = (ex.topics || []).find((t) => !t.done)?.title || '';
    buckets.push({
      priority: daysLeft <= 3 || ex.confidence === 'need' ? 3 : 2,
      count,
      item: {
        subjectId: subj.id,
        subjectName: subj.name,
        examId: ex.id,
        examTitle: ex.title,
        reason: daysLeft === 0 ? 'Prova HOJE' : `Prova em ${daysLeft}d (${formatIsoBr(ex.date)})`,
        topicHint: nextTopic,
        minutes: focusMin
      }
    });
  });

  // 2. Matérias que tiveram aula hoje (revisão leve de consolidação)
  const todayClassSubjects = activeSubjects.filter((s) =>
    (s.schedule || []).some((sl) => Number(sl.day) === todayWd)
  );
  todayClassSubjects.forEach((s) => {
    if (buckets.some((b) => b.item.subjectId === s.id)) return;
    totalNeededMin += focusMin;
    buckets.push({
      priority: 1,
      count: 1,
      item: {
        subjectId: s.id,
        subjectName: s.name,
        examId: '',
        examTitle: '',
        reason: 'Revisão da aula de hoje',
        topicHint: s.lastClassNote || '',
        minutes: focusMin
      }
    });
  });

  // Ordena buckets por prioridade e intercala (Round-Robin: A, B, A, C...)
  buckets.sort((a, b) => b.priority - a.priority);
  const blocks = [];
  let added = true;
  while (added && blocks.length < maxBlocks) {
    added = false;
    for (const bk of buckets) {
      if (bk.count > 0 && blocks.length < maxBlocks) {
        blocks.push({ ...bk.item, idx: blocks.length + 1 });
        bk.count--;
        added = true;
      }
    }
  }

  // Quantos blocos da fila já foram feitos hoje no Pomodoro
  const todaySessions = sessions.filter((s) => s.date === today);
  const doneCount = Math.min(blocks.length, todaySessions.filter((s) => s.subjectId).length);

  let statusNote = '';
  if (!blocks.length) {
    statusNote = 'Nenhuma prova próxima nem aula cadastrada hoje — foco livre!';
  } else if (!hasRoutineFocus) {
    statusNote = `Sugestão padrão (~${(totalNeededMin / 60).toFixed(1)}h). Adicione blocos "Estudo/Foco" na Rotina para ajustar ao seu tempo livre.`;
  } else if (totalNeededMin < capacityMin) {
    statusNote = `Você tem ${(capacityMin / 60).toFixed(1)}h livres na rotina, mas ${(totalNeededMin / 60).toFixed(1)}h já dão conta com folga!`;
  } else {
    statusNote = `Rotina de hoje: ${(capacityMin / 60).toFixed(1)}h livres · blocos intercalados de ${focusMin} min para manter o foco.`;
  }

  return { capacityMin, neededMin: totalNeededMin, statusNote, blocks, doneCount };
}

function openSubjectModal(data, existing, onSave) {
  editingModal = true;
  const isNew = !existing;
  const s = existing ? JSON.parse(JSON.stringify(existing)) : seedSubject(selectedSeries || data.activeSeries, '', '', 68, 'S1');

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editingModal = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = isNew ? 'Nova Matéria' : 'Editar Matéria';

  const inName = document.createElement('input');
  inName.className = 'inp'; inName.placeholder = 'Nome da disciplina'; inName.value = s.name;

  const row1 = document.createElement('div');
  row1.className = 'edit-row';
  const inCode = document.createElement('input');
  inCode.className = 'inp'; inCode.placeholder = 'Código (ex: 14879)'; inCode.value = s.code;
  const inProf = document.createElement('input');
  inProf.className = 'inp'; inProf.placeholder = 'Professor(a)'; inProf.value = s.professor || '';
  row1.append(inCode, inProf);

  const row2 = document.createElement('div');
  row2.className = 'edit-row';
  const selPer = document.createElement('select');
  selPer.className = 'inp';
  [['A', 'Anual'], ['S1', '1º Semestre'], ['S2', '2º Semestre']].forEach(([v, l]) => {
    const o = document.createElement('option'); o.value = v; o.textContent = l;
    if (s.period === v) o.selected = true;
    selPer.appendChild(o);
  });
  const inCh = document.createElement('input');
  inCh.type = 'number'; inCh.className = 'inp'; inCh.placeholder = 'Carga Horária (ex: 68)'; inCh.value = s.ch;
  row2.append(selPer, inCh);

  const row3 = document.createElement('div');
  row3.className = 'edit-row';
  const wMax = document.createElement('label');
  wMax.innerHTML = '<span class="sub">Máx. faltas (25%)</span>';
  const inMax = document.createElement('input');
  inMax.type = 'number'; inMax.className = 'inp'; inMax.value = s.maxAbsences;
  wMax.appendChild(inMax);

  const wPerDay = document.createElement('label');
  wPerDay.innerHTML = '<span class="sub">Aulas por dia</span>';
  const inPerDay = document.createElement('input');
  inPerDay.type = 'number'; inPerDay.min = '1'; inPerDay.max = '8'; inPerDay.className = 'inp';
  inPerDay.value = s.absencesPerDay || 2;
  wPerDay.appendChild(inPerDay);
  row3.append(wMax, wPerDay);

  inCh.onchange = () => { inMax.value = Math.floor((Number(inCh.value) || 0) * 0.25); };

  const row4 = document.createElement('div');
  row4.className = 'edit-row';
  const wStages = document.createElement('label');
  wStages.innerHTML = '<span class="sub">Qtd. notas/etapas</span>';
  const inStages = document.createElement('input');
  inStages.type = 'number'; inStages.min = '1'; inStages.max = '6'; inStages.className = 'inp';
  inStages.value = s.numStages || 4;
  wStages.appendChild(inStages);

  const wManual = document.createElement('label');
  wManual.innerHTML = '<span class="sub">Nota final direta (opcional)</span>';
  const inManual = document.createElement('input');
  inManual.type = 'number'; inManual.step = '0.1'; inManual.min = '0'; inManual.max = '10'; inManual.className = 'inp';
  inManual.placeholder = 'Só p/ fechar direto';
  inManual.value = s.finalGradeManual !== null && s.finalGradeManual !== undefined ? s.finalGradeManual : '';
  wManual.appendChild(inManual);
  row4.append(wStages, wManual);

  // Horários desta matéria
  const schedLbl = document.createElement('div');
  schedLbl.className = 'sub';
  schedLbl.textContent = 'Horários das aulas:';
  const schedList = document.createElement('div');
  schedList.className = 'edit-form';
  const renderSched = () => {
    schedList.innerHTML = '';
    (s.schedule || []).forEach((sl, idx) => {
      const r = document.createElement('div');
      r.className = 'routine-ed-row';
      const selD = document.createElement('select');
      selD.className = 'inp'; selD.style.width = '90px';
      WEEKDAYS_SHORT.forEach((w, dIdx) => {
        const o = document.createElement('option'); o.value = dIdx; o.textContent = w;
        if (Number(sl.day) === dIdx) o.selected = true;
        selD.appendChild(o);
      });
      selD.onchange = () => { sl.day = Number(selD.value); };
      const iS = document.createElement('input'); iS.type = 'time'; iS.className = 'inp'; iS.style.width = '96px'; iS.value = sl.start;
      iS.onchange = () => { sl.start = iS.value; };
      const iE = document.createElement('input'); iE.type = 'time'; iE.className = 'inp'; iE.style.width = '96px'; iE.value = sl.end;
      iE.onchange = () => { sl.end = iE.value; };
      const del = document.createElement('button'); del.type = 'button'; del.className = 'btn mini danger'; del.textContent = '✕';
      del.onclick = () => { s.schedule.splice(idx, 1); renderSched(); };
      r.append(selD, iS, iE, del);
      schedList.appendChild(r);
    });
  };
  renderSched();

  const addSched = document.createElement('button');
  addSched.type = 'button'; addSched.className = 'btn mini';
  addSched.textContent = '+ Horário de aula';
  addSched.onclick = () => {
    s.schedule = s.schedule || [];
    s.schedule.push({ day: 1, start: '19:30', end: '21:10' });
    renderSched();
  };

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  if (!isNew) {
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn danger'; del.textContent = 'Excluir';
    del.onclick = () => {
      if (!confirm(`Excluir "${s.name}"?`)) return;
      data.subjects = data.subjects.filter((x) => x.id !== s.id);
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
    if (!inName.value.trim()) { inName.focus(); return; }
    s.name = inName.value.trim();
    s.code = inCode.value.trim();
    s.professor = inProf.value.trim();
    s.period = selPer.value;
    s.ch = Number(inCh.value) || 68;
    s.maxAbsences = Math.max(1, Number(inMax.value) || Math.floor(s.ch * 0.25));
    s.absencesPerDay = Math.max(1, Number(inPerDay.value) || 2);
    s.numStages = Math.max(1, Number(inStages.value) || 4);
    s.finalGradeManual = inManual.value !== '' ? Number(inManual.value) : null;
    if (isNew) data.subjects.push(s);
    else {
      const idx = data.subjects.findIndex((x) => x.id === s.id);
      if (idx >= 0) data.subjects[idx] = s;
    }
    close(); onSave();
  };
  foot.append(cancel, save);
  box.append(h, inName, row1, row2, row3, row4, schedLbl, schedList, addSched, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}

function openExamModal(data, existing, defaultSubjectId, onSaveExam, onDeleteExam) {
  editingModal = true;
  const isNew = !existing;
  const ex = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: uid('ex'),
    subjectId: defaultSubjectId || (data.subjects.find((s) => s.series === data.activeSeries)?.id || data.subjects[0]?.id || ''),
    title: '',
    type: 'Prova',
    date: todayIso(),
    difficulty: 'media',
    goalHours: 4,
    confidence: 'need',
    topics: [],
    done: false,
    taskId: ''
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const box = document.createElement('div');
  box.className = 'modal-box';
  const close = () => { editingModal = false; backdrop.remove(); };
  backdrop.onclick = (e) => { if (e.target === backdrop) close(); };

  const h = document.createElement('h2');
  h.textContent = isNew ? 'Nova Prova / Entrega' : 'Editar Prova / Entrega';

  const selSubj = document.createElement('select');
  selSubj.className = 'inp';
  const curSeriesSubjs = data.subjects.filter((s) => s.series === (selectedSeries || data.activeSeries));
  const listForSel = curSeriesSubjs.length ? curSeriesSubjs : data.subjects;
  listForSel.forEach((s) => {
    const o = document.createElement('option'); o.value = s.id; o.textContent = s.name;
    if (s.id === ex.subjectId) o.selected = true;
    selSubj.appendChild(o);
  });

  const inTitle = document.createElement('input');
  inTitle.className = 'inp'; inTitle.placeholder = 'Ex.: Prova 1, Seminário...'; inTitle.value = ex.title;

  const row1 = document.createElement('div');
  row1.className = 'edit-row';
  const selType = document.createElement('select');
  selType.className = 'inp';
  ['Prova', 'Seminário', 'Trabalho'].forEach((tp) => {
    const o = document.createElement('option'); o.value = tp; o.textContent = tp;
    if (ex.type === tp) o.selected = true;
    selType.appendChild(o);
  });
  const inDate = document.createElement('input');
  inDate.type = 'date'; inDate.className = 'inp'; inDate.value = ex.date;
  row1.append(selType, inDate);

  const row2 = document.createElement('div');
  row2.className = 'edit-row';
  const selDiff = document.createElement('select');
  selDiff.className = 'inp';
  [['tranquila', 'Tranquila (2h)'], ['media', 'Média (4h)'], ['pesada', 'Pesada (6h)']].forEach(([v, l]) => {
    const o = document.createElement('option'); o.value = v; o.textContent = l;
    if (ex.difficulty === v) o.selected = true;
    selDiff.appendChild(o);
  });
  const inGoal = document.createElement('input');
  inGoal.type = 'number'; inGoal.min = '0.5'; inGoal.step = '0.5'; inGoal.className = 'inp';
  inGoal.placeholder = 'Meta de horas';
  inGoal.value = ex.goalHours || 4;
  selDiff.onchange = () => { inGoal.value = DIFF_HOURS[selDiff.value] || 4; };
  row2.append(selDiff, inGoal);

  // Tópicos para estudar (opcional)
  const topLbl = document.createElement('div');
  topLbl.className = 'sub';
  topLbl.textContent = 'Assuntos que caem (opcional):';
  const topList = document.createElement('div');
  topList.className = 'subtask-list';
  const renderTopics = () => {
    topList.innerHTML = '';
    (ex.topics || []).forEach((tp, idx) => {
      const r = document.createElement('div');
      r.className = 'subtask-row';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!tp.done;
      cb.onchange = () => { tp.done = cb.checked; };
      const inp = document.createElement('input'); inp.className = 'inp'; inp.value = tp.title;
      inp.onchange = () => { tp.title = inp.value; };
      const del = document.createElement('button'); del.type = 'button'; del.className = 'btn mini danger'; del.textContent = '✕';
      del.onclick = () => { ex.topics.splice(idx, 1); renderTopics(); };
      r.append(cb, inp, del);
      topList.appendChild(r);
    });
  };
  renderTopics();

  const addTopRow = document.createElement('div');
  addTopRow.className = 'subtask-add';
  const inTop = document.createElement('input'); inTop.className = 'inp'; inTop.placeholder = 'Adicionar tópico...';
  const addTopBtn = document.createElement('button'); addTopBtn.type = 'button'; addTopBtn.className = 'btn'; addTopBtn.textContent = '+';
  const pushTop = () => {
    if (!inTop.value.trim()) return;
    ex.topics.push({ id: uid('tp'), title: inTop.value.trim(), done: false });
    inTop.value = ''; renderTopics();
  };
  addTopBtn.onclick = pushTop;
  inTop.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); pushTop(); } };
  addTopRow.append(inTop, addTopBtn);

  const foot = document.createElement('div');
  foot.className = 'modal-foot';
  if (!isNew) {
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn danger'; del.textContent = 'Excluir';
    del.onclick = () => {
      data.exams = data.exams.filter((x) => x.id !== ex.id);
      close();
      if (onDeleteExam) onDeleteExam(ex);
    };
    foot.appendChild(del);
  }
  const cancel = document.createElement('button');
  cancel.type = 'button'; cancel.className = 'btn'; cancel.textContent = 'Cancelar';
  cancel.onclick = close;
  const save = document.createElement('button');
  save.type = 'button'; save.className = 'btn primary'; save.textContent = 'Salvar';
  save.onclick = () => {
    ex.subjectId = selSubj.value;
    ex.title = inTitle.value.trim() || ex.type;
    ex.type = selType.value;
    ex.date = inDate.value || todayIso();
    ex.difficulty = selDiff.value;
    ex.goalHours = Math.max(0.5, Number(inGoal.value) || 4);
    if (isNew) data.exams.push(ex);
    else {
      const idx = data.exams.findIndex((x) => x.id === ex.id);
      if (idx >= 0) data.exams[idx] = ex;
    }
    close();
    onSaveExam(ex);
  };
  foot.append(cancel, save);
  box.append(h, selSubj, inTitle, row1, row2, topLbl, topList, addTopRow, foot);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
  inTitle.focus();
}

export function renderFaculdade(container, rawData, ctx) {
  const data = normalizeFaculdadeData(rawData);
  const { org, saveFac, syncExamTask, deleteExamTask, syncRoutine, startStudyBlock, toast } = ctx;
  const sessions = org?.pomodoro?.sessions || [];
  const today = todayIso();

  if (selectedSeries === null) selectedSeries = data.activeSeries || 2;

  container.innerHTML = '';

  const save = (rerender = true) => {
    saveFac(data);
    if (rerender) renderFaculdade(container, data, ctx);
  };

  // Topo
  const top = document.createElement('div');
  top.className = 'mod-top';
  const topLeft = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.className = 'ico-text';
  h1.append(icoEl('grad-cap', 22), document.createTextNode('Faculdade (UEM)'));
  const sub = document.createElement('div');
  sub.className = 'sub';
  sub.textContent = `Nutrição · Série ativa atual: ${data.activeSeries}ª Série · Média 6,0 (Exame 5,0)`;
  topLeft.append(h1, sub);

  const topBtns = document.createElement('div');
  topBtns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
  const addExBtn = document.createElement('button');
  addExBtn.className = 'btn primary';
  addExBtn.innerHTML = `${ico('plus', 13)} Prova / Entrega`;
  addExBtn.onclick = () => openExamModal(
    data, null, null,
    (ex) => { syncExamTask(ex, data); save(true); },
    (ex) => { deleteExamTask(ex); save(true); }
  );

  const addSubjBtn = document.createElement('button');
  addSubjBtn.className = 'btn';
  addSubjBtn.innerHTML = `${ico('plus', 13)} Matéria`;
  addSubjBtn.onclick = () => openSubjectModal(data, null, () => save(true));

  topBtns.append(addExBtn, addSubjBtn);
  top.append(topLeft, topBtns);
  container.appendChild(top);

  // Abas principais da UEM
  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['subjects', 'books', 'Matérias & Notas'],
    ['exams', 'file-text', 'Provas & Estudo'],
    ['schedule', 'clock', 'Horários']
  ].forEach(([k, ic, lbl]) => {
    const b = document.createElement('button');
    b.className = 'tab ico-text' + (activeTab === k ? ' active' : '');
    b.innerHTML = `${ico(ic, 13)} ${lbl}`;
    b.onclick = () => { activeTab = k; renderFaculdade(container, data, ctx); };
    tabs.appendChild(b);
  });
  container.appendChild(tabs);

  // ============ ABA 1: MATÉRIAS & NOTAS ============
  if (activeTab === 'subjects') {
    const serRow = document.createElement('div');
    serRow.className = 'uem-series-row';
    [1, 2, 3, 4].forEach((sr) => {
      const b = document.createElement('button');
      b.className = 'tab' + (selectedSeries === sr ? ' active' : '');
      b.textContent = `${sr}ª Série` + (data.activeSeries === sr ? ' · Atual' : '');
      b.onclick = () => { selectedSeries = sr; renderFaculdade(container, data, ctx); };
      serRow.appendChild(b);
    });
    if (selectedSeries !== data.activeSeries) {
      const setAct = document.createElement('button');
      setAct.className = 'btn mini';
      setAct.textContent = `Definir ${selectedSeries}ª como atual`;
      setAct.onclick = () => { data.activeSeries = selectedSeries; save(true); };
      serRow.appendChild(setAct);
    }
    container.appendChild(serRow);

    const perRow = document.createElement('div');
    perRow.className = 'tabs';
    [['all', 'Todas'], ['A', 'Anuais'], ['S1', '1º Semestre'], ['S2', '2º Semestre']].forEach(([k, l]) => {
      const b = document.createElement('button');
      b.className = 'tab' + (periodFilter === k ? ' active' : '');
      b.textContent = l;
      b.onclick = () => { periodFilter = k; renderFaculdade(container, data, ctx); };
      perRow.appendChild(b);
    });
    container.appendChild(perRow);

    const list = data.subjects.filter((s) =>
      s.series === selectedSeries && (periodFilter === 'all' || s.period === periodFilter)
    );

    const grid = document.createElement('div');
    grid.className = 'books-grid';

    list.forEach((s) => {
      const isOpen = expandedSubjId === s.id;
      const gInfo = calcSubjectGrades(s);
      const totalAbs = (s.absences || []).reduce((a, x) => a + (Number(x.count) || 0), 0);
      const absPct = s.maxAbsences ? Math.min(100, Math.round((totalAbs / s.maxAbsences) * 100)) : 0;
      const absRem = Math.max(0, s.maxAbsences - totalAbs);
      const studied = getSubjectStudiedMinutes(sessions, s.id);

      const card = document.createElement('div');
      card.className = 'book-card uem-subj-card' + (isOpen ? ' expanded' : '');

      const head = document.createElement('div');
      head.className = 'uem-subj-head';
      head.onclick = () => { expandedSubjId = isOpen ? null : s.id; renderFaculdade(container, data, ctx); };

      const bRow = document.createElement('div');
      bRow.className = 'badge-row';
      bRow.innerHTML = `
        <span class="badge type">${PERIOD_LABEL[s.period] || s.period}</span>
        <span class="badge type">${s.ch}h</span>
        ${s.code ? `<span class="badge type">${s.code}</span>` : ''}
      `;
      if (studied.total > 0) {
        bRow.innerHTML += `<span class="badge type ico-text">${ico('timer', 11)} ${(studied.total / 60).toFixed(1)}h estudadas</span>`;
      }

      const title = document.createElement('div');
      title.className = 'book-title';
      title.textContent = s.name;

      const subLine = document.createElement('div');
      subLine.className = 'sub';
      subLine.textContent = (s.professor ? `Prof. ${s.professor} · ` : '') + gInfo.statusText.replace(/[✅❌⚠️]\s*/g, '');

      head.append(bRow, title, subLine);
      card.appendChild(head);

      if (s.series > 1 || totalAbs > 0) {
        const absBox = document.createElement('div');
        absBox.className = 'uem-abs-row';
        const barCls = absPct >= 85 ? 'danger' : absPct >= 65 ? 'warn' : 'read';
        absBox.innerHTML = `
          <div style="flex:1;">
            <div class="progress-label">
              <span>Faltas: <b>${totalAbs} / ${s.maxAbsences}</b></span>
              <span>Pode faltar: ${absRem}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill ${barCls}" style="width:${absPct}%"></div></div>
          </div>
        `;
        const btnPlus = document.createElement('button');
        btnPlus.className = 'btn mini';
        btnPlus.textContent = `+${s.absencesPerDay || 2} Faltei`;
        btnPlus.onclick = (e) => {
          e.stopPropagation();
          s.absences = s.absences || [];
          s.absences.unshift({ date: today, count: s.absencesPerDay || 2 });
          save(true);
          toast('Falta registrada');
        };
        absBox.appendChild(btnPlus);
        card.appendChild(absBox);
      }

      if (isOpen) {
        const body = document.createElement('div');
        body.className = 'uem-subj-body';

        const noteRow = document.createElement('div');
        noteRow.className = 'edit-row';
        noteRow.style.gridTemplateColumns = '1fr auto';
        const inClassNote = document.createElement('input');
        inClassNote.className = 'inp';
        inClassNote.placeholder = 'Assunto da aula de hoje (opcional, p/ revisão)...';
        inClassNote.value = s.lastClassNote || '';
        inClassNote.onchange = () => { s.lastClassNote = inClassNote.value.trim(); save(false); };
        const edSubjBtn = document.createElement('button');
        edSubjBtn.className = 'btn mini';
        edSubjBtn.innerHTML = `${ico('sliders', 12)} Editar matéria`;
        edSubjBtn.onclick = () => openSubjectModal(data, s, () => save(true));
        noteRow.append(inClassNote, edSubjBtn);
        body.appendChild(noteRow);

        if (!gInfo.isManual) {
          const stWrap = document.createElement('div');
          stWrap.className = 'uem-stages';
          for (let i = 0; i < (s.numStages || 4); i++) {
            s.stages = s.stages || [];
            if (!s.stages[i]) s.stages[i] = { manualGrade: null, items: [] };
            const st = s.stages[i];
            const stGrade = gInfo.stageGrades[i];

            const stBox = document.createElement('div');
            stBox.className = 'uem-stage-box';
            const stHead = document.createElement('div');
            stHead.className = 'sec-head';
            stHead.style.marginBottom = '6px';
            stHead.innerHTML = `<strong>${i + 1}ª Nota / Etapa</strong><span>${stGrade !== null ? `Nota: ${stGrade.toFixed(1)}` : 'Sem nota'}</span>`;

            const itemsEl = document.createElement('div');
            itemsEl.className = 'edit-form';
            (st.items || []).forEach((it, idx) => {
              const r = document.createElement('div');
              r.className = 'uem-eval-row';
              const tIn = document.createElement('input');
              tIn.className = 'inp'; tIn.value = it.title; tIn.placeholder = 'Prova/Trab/Extra';
              tIn.onchange = () => { it.title = tIn.value; save(false); };
              const vIn = document.createElement('input');
              vIn.type = 'number'; vIn.step = '0.1'; vIn.className = 'inp'; vIn.style.width = '74px';
              vIn.placeholder = 'Nota'; vIn.value = it.score !== null && it.score !== undefined ? it.score : '';
              vIn.onchange = () => { it.score = vIn.value !== '' ? Number(vIn.value) : null; save(true); };
              const del = document.createElement('button');
              del.className = 'btn mini danger'; del.innerHTML = ico('x', 12);
              del.onclick = () => { st.items.splice(idx, 1); save(true); };
              r.append(tIn, vIn, del);
              itemsEl.appendChild(r);
            });

            const stTools = document.createElement('div');
            stTools.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap; align-items:center;';
            const addEv = document.createElement('button');
            addEv.className = 'btn mini'; addEv.innerHTML = `${ico('plus', 12)} Avaliação / Extra`;
            addEv.onclick = () => {
              st.items = st.items || [];
              st.items.push({ id: uid('ev'), title: 'Prova', score: null });
              save(true);
            };
            const inDir = document.createElement('input');
            inDir.type = 'number'; inDir.step = '0.1'; inDir.min = '0'; inDir.max = '10';
            inDir.className = 'inp'; inDir.style.width = '110px';
            inDir.placeholder = 'Ou nota direta';
            inDir.value = st.manualGrade !== null && st.manualGrade !== undefined ? st.manualGrade : '';
            inDir.onchange = () => { st.manualGrade = inDir.value !== '' ? Number(inDir.value) : null; save(true); };

            stTools.append(addEv, inDir);
            stBox.append(stHead, itemsEl, stTools);
            stWrap.appendChild(stBox);
          }

          if (gInfo.neededExam !== null && gInfo.neededExam !== undefined) {
            const exRow = document.createElement('div');
            exRow.className = 'uem-stage-box';
            exRow.innerHTML = `<div class="sub">Nota do Exame Final (precisa de ${gInfo.neededExam.toFixed(1)}):</div>`;
            const inEx = document.createElement('input');
            inEx.type = 'number'; inEx.step = '0.1'; inEx.min = '0'; inEx.max = '10'; inEx.className = 'inp';
            inEx.style.marginTop = '6px';
            inEx.value = s.examGrade !== null && s.examGrade !== undefined ? s.examGrade : '';
            inEx.onchange = () => { s.examGrade = inEx.value !== '' ? Number(inEx.value) : null; save(true); };
            exRow.appendChild(inEx);
            stWrap.appendChild(exRow);
          }
          body.appendChild(stWrap);
        }

        if ((s.absences || []).length) {
          const abHist = document.createElement('div');
          abHist.className = 'sub';
          abHist.style.marginTop = '8px';
          abHist.textContent = 'Faltas registradas: ';
          s.absences.slice(0, 6).forEach((ab, idx) => {
            const chip = document.createElement('button');
            chip.className = 'btn mini';
            chip.style.margin = '2px';
            chip.innerHTML = `${formatIsoBr(ab.date)} (+${ab.count}) ${ico('x', 11)}`;
            chip.onclick = () => { s.absences.splice(idx, 1); save(true); };
            abHist.appendChild(chip);
          });
          body.appendChild(abHist);
        }

        card.appendChild(body);
      }

      grid.appendChild(card);
    });
    container.appendChild(grid);
    return;
  }

  // ============ ABA 2: PROVAS & ESTUDO ============
  if (activeTab === 'exams') {
    const queue = buildTodayStudyQueue(data, org, org?.pomodoro?.focusMin || 25);

    const in14 = data.exams
      .filter((ex) => !ex.done && ex.date >= today && daysBetween(today, ex.date) <= 14)
      .sort((a, b) => a.date.localeCompare(b.date));

    const radarBar = document.createElement('div');
    radarBar.className = 'bib-panel';
    const rTitle = document.createElement('div');
    rTitle.className = 'sec-title';
    rTitle.style.marginBottom = '6px';
    rTitle.textContent = 'Próximas 2 semanas';
    const rLine = document.createElement('div');
    rLine.className = 'sub';
    rLine.textContent = in14.length
      ? in14.map((ex) => {
        const s = data.subjects.find((x) => x.id === ex.subjectId);
        return `${formatIsoBr(ex.date)}: ${ex.title} (${s ? s.name : ''})`;
      }).join(' · ')
      : 'Nenhuma prova ou entrega nos próximos 14 dias.';
    radarBar.append(rTitle, rLine);
    container.appendChild(radarBar);

    if (queue.blocks.length) {
      const qBox = document.createElement('div');
      qBox.className = 'bib-panel';
      qBox.innerHTML = `
        <div class="sec-head">
          <strong class="ico-text">${ico('target', 14)} Sugestão intercalada de hoje (${queue.doneCount}/${queue.blocks.length} blocos feitos)</strong>
        </div>
        <div class="sub" style="margin-bottom:10px;">${queue.statusNote}</div>
      `;
      queue.blocks.forEach((bk, idx) => {
        const row = document.createElement('div');
        row.className = 'checkin-row';
        row.style.marginBottom = '6px';
        const txt = document.createElement('span');
        txt.textContent = `${idx + 1}. ${bk.minutes} min · ${bk.subjectName} (${bk.reason}${bk.topicHint ? ' — ' + bk.topicHint : ''})`;
        const btn = document.createElement('button');
        btn.className = 'btn mini primary';
        btn.innerHTML = `${ico('play', 11)} Estudar`;
        btn.onclick = () => startStudyBlock(bk);
        row.append(txt, btn);
        qBox.appendChild(row);
      });
      container.appendChild(qBox);
    }

    const pendingExams = data.exams.filter((e) => !e.done).sort((a, b) => a.date.localeCompare(b.date));
    if (!pendingExams.length) {
      const emp = document.createElement('div');
      emp.className = 'soon-box';
      emp.innerHTML = '<div class="sub">Nenhuma prova ou entrega pendente. Clique em "+ Prova / Entrega" para cadastrar.</div>';
      container.appendChild(emp);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'books-grid';
    pendingExams.forEach((ex) => {
      const subj = data.subjects.find((s) => s.id === ex.subjectId);
      const dLeft = daysBetween(today, ex.date);
      const studiedMin = getExamStudiedMinutes(sessions, ex);
      const goalMin = (Number(ex.goalHours) || 4) * 60;
      const pct = Math.min(100, Math.round((studiedMin / goalMin) * 100));

      const card = document.createElement('div');
      card.className = 'book-card';

      const bRow = document.createElement('div');
      bRow.className = 'badge-row';
      const dBadge = dLeft < 0 ? 'Atrasada' : dLeft === 0 ? 'HOJE' : `Em ${dLeft} dias (${formatIsoBr(ex.date)})`;
      bRow.innerHTML = `
        <span class="badge type">${ex.type}</span>
        <span class="badge type">${dBadge}</span>
        <span class="badge type">${ex.difficulty === 'pesada' ? 'Pesada' : ex.difficulty === 'media' ? 'Média' : 'Tranquila'}</span>
      `;

      const ttl = document.createElement('div');
      ttl.className = 'book-title';
      ttl.textContent = `${ex.title} — ${subj ? subj.name : ''}`;

      const prog = document.createElement('div');
      prog.className = 'book-prog-box';
      prog.innerHTML = `
        <div class="progress-label">
          <span>Pomodoro: ${(studiedMin / 60).toFixed(1)}h / ${ex.goalHours}h</span>
          <span>${pct}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill read" style="width:${pct}%"></div></div>
      `;

      const confRow = document.createElement('div');
      confRow.className = 'tabs';
      confRow.style.margin = '10px 0 6px';
      [
        ['need', 'Preciso estudar'],
        ['meh', 'Mais ou menos'],
        ['ok', 'Confiante']
      ].forEach(([ck, cl]) => {
        const b = document.createElement('button');
        b.className = 'tab' + (ex.confidence === ck ? ' active' : '');
        b.textContent = cl;
        b.onclick = () => { ex.confidence = ck; save(true); };
        confRow.appendChild(b);
      });

      card.append(bRow, ttl, prog, confRow);

      if ((ex.topics || []).length) {
        const tpBox = document.createElement('div');
        tpBox.className = 'uem-topics-list';
        ex.topics.forEach((tp) => {
          const l = document.createElement('label');
          l.className = 'habit-pill' + (tp.done ? ' done' : '');
          const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!tp.done;
          cb.onchange = () => { tp.done = cb.checked; save(true); };
          l.append(cb, document.createTextNode(tp.title));
          tpBox.appendChild(l);
        });
        card.appendChild(tpBox);
      }

      const foot = document.createElement('div');
      foot.className = 'card-foot';
      const stBtn = document.createElement('button');
      stBtn.className = 'btn mini primary';
      stBtn.innerHTML = `${ico('play', 11)} Pomodoro`;
      stBtn.onclick = () => startStudyBlock({
        subjectId: ex.subjectId,
        subjectName: subj ? subj.name : '',
        examId: ex.id,
        examTitle: ex.title
      });

      const doneBtn = document.createElement('button');
      doneBtn.className = 'btn mini';
      doneBtn.innerHTML = `${ico('check', 12)} Concluir`;
      doneBtn.onclick = () => {
        ex.done = true;
        syncExamTask(ex, data);
        save(true);
      };

      const edBtn = document.createElement('button');
      edBtn.className = 'btn mini';
      edBtn.textContent = 'Editar';
      edBtn.onclick = () => openExamModal(
        data, ex, null,
        (updated) => { syncExamTask(updated, data); save(true); },
        (deleted) => { deleteExamTask(deleted); save(true); }
      );

      foot.append(stBtn, doneBtn, edBtn);
      card.appendChild(foot);
      grid.appendChild(card);
    });
    container.appendChild(grid);
    return;
  }

  // ============ ABA 3: HORÁRIOS ============
  const curSubjs = data.subjects.filter((s) => s.series === data.activeSeries);
  const syncBar = document.createElement('div');
  syncBar.className = 'bib-panel';
  syncBar.innerHTML = `<div class="sec-head"><div><strong>Grade de aulas (${data.activeSeries}ª Série)</strong><div class="sub">Cadastre os horários dentro de cada matéria (ex: 19:30–21:10) e sincronize com sua Rotina.</div></div></div>`;
  const syncBtn = document.createElement('button');
  syncBtn.className = 'btn primary';
  syncBtn.style.marginTop = '8px';
  syncBtn.innerHTML = `${ico('calendar', 14)} Sincronizar aulas com a Rotina Semanal`;
  syncBtn.onclick = () => {
    syncRoutine(curSubjs);
    toast('Aulas enviadas para a Rotina!');
  };
  syncBar.appendChild(syncBtn);
  container.appendChild(syncBar);

  const daysGrid = document.createElement('div');
  daysGrid.className = 'books-grid';
  [1, 2, 3, 4, 5, 6].forEach((dIdx) => {
    const slots = [];
    curSubjs.forEach((s) => {
      (s.schedule || []).forEach((sl) => {
        if (Number(sl.day) === dIdx) slots.push({ subj: s, ...sl });
      });
    });
    slots.sort((a, b) => timeToMin(a.start) - timeToMin(b.start));

    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `<div class="sec-title" style="margin-bottom:8px;">${WEEKDAYS_FULL[dIdx]}</div>`;
    if (!slots.length) {
      card.innerHTML += '<div class="sub">Sem aulas cadastradas</div>';
    } else {
      slots.forEach((sl) => {
        const r = document.createElement('div');
        r.className = 'checkin-row';
        r.style.marginBottom = '6px';
        r.innerHTML = `<span><b>${sl.start}–${sl.end}</b> · ${sl.subj.name}</span>`;
        const ed = document.createElement('button');
        ed.className = 'btn mini'; ed.textContent = 'Editar';
        ed.onclick = () => openSubjectModal(data, sl.subj, () => save(true));
        r.appendChild(ed);
        card.appendChild(r);
      });
    }
    daysGrid.appendChild(card);
  });
  container.appendChild(daysGrid);
}
