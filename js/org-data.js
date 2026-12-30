import { normalizeBibliaData } from './biblia.js';

export const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const WEEKDAYS_FULL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MONTH_ABBR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const MONTH_NAMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
export const LIST_COLORS = ['#8a5a3f', '#517e57', '#3b6e8c', '#c07a3e', '#8c4b6e', '#635994', '#5c6b73'];

export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDaysIso(iso, offset) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function isoToWeekday(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function formatIsoBr(iso) {
  if (!iso) return '';
  const [, m, d] = iso.split('-');
  return `${d}/${MONTH_ABBR[Number(m) - 1]}`;
}

export function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function timeToMin(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minToTime(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isOvernightBlock(b) {
  if (!b?.start || !b?.end) return false;
  const s = timeToMin(b.start);
  const e = timeToMin(b.end);
  return e > 0 && e < s;
}

export function isEndAtMidnight(b) {
  if (!b?.start || !b?.end) return false;
  return b.end === '00:00' && timeToMin(b.start) > 0;
}

function toSameDaySegment(b, sourceDayIdx) {
  const sMin = timeToMin(b.start);
  const overnight = isOvernightBlock(b);
  const atMidnight = isEndAtMidnight(b);
  const eMin = (overnight || atMidnight) ? 1440 : timeToMin(b.end);
  return {
    ...b,
    _renderStartMin: sMin,
    _renderEndMin: eMin,
    _displayStart: b.start,
    _displayEnd: overnight ? '00:00' : b.end,
    _fullTime: `${b.start}–${b.end}`,
    _overnightPart: overnight ? 'start' : null,
    _sourceDayIdx: sourceDayIdx,
    _sourceBlock: b,
    _slotKey: b.id
  };
}

function toContinuationSegment(b, sourceDayIdx) {
  return {
    ...b,
    _renderStartMin: 0,
    _renderEndMin: timeToMin(b.end),
    _displayStart: '00:00',
    _displayEnd: b.end,
    _fullTime: `${b.start}–${b.end}`,
    _overnightPart: 'end',
    _sourceDayIdx: sourceDayIdx,
    _sourceBlock: b,
    _slotKey: `${b.id}__cont`
  };
}

export function expandWeeklyBlocksForDay(weekly, dayIdx) {
  const prevDayIdx = (dayIdx + 6) % 7;
  const own = (weekly?.[String(dayIdx)] || []).map((b) => toSameDaySegment(b, dayIdx));
  const cont = (weekly?.[String(prevDayIdx)] || [])
    .filter((b) => isOvernightBlock(b))
    .map((b) => toContinuationSegment(b, prevDayIdx));
  return [...cont, ...own].sort((a, b) => a._renderStartMin - b._renderStartMin);
}

function emptyWeek() {
  return { '0': [], '1': [], '2': [], '3': [], '4': [], '5': [], '6': [] };
}

export function getInitialOrgData() {
  return {
    lists: [
      { id: 'inbox', name: 'Inbox', color: '#8a5a3f', system: true },
      { id: 'pessoal', name: 'Pessoal', color: '#517e57' },
      { id: 'casa', name: 'Casa', color: '#c07a3e' },
      { id: 'faculdade', name: 'Faculdade (UEM)', color: '#3b6e8c', system: true }
    ],
    tasks: [],
    routine: {
      activeProfileId: 'default',
      profiles: [{ id: 'default', name: 'Padrão', weekly: emptyWeek() }],
      dayTemplates: [],
      weekly: emptyWeek(),
      overrides: {},
      slots: {}
    },
    habits: { good: [], bad: [] },
    bibleConfig: { period: 'noite', time: '', logs: {}, dismissedYesterday: {} },
    bookConfig: { period: 'noite', time: '', logs: {}, dismissedYesterday: {}, startedAt: todayIso() },
    evoConfig: { weightPeriod: 'manha', photoDismissed: {}, startedAt: todayIso() },
    pomodoro: { focusMin: 25, breakMin: 5, wakeLock: true, sound: true, tickSound: false, sessions: [] },
    uemSubjects: [],
    hiddenModules: []
  };
}

export function normalizeOrgData(raw) {
  const base = getInitialOrgData();
  if (!raw || typeof raw !== 'object') return base;

  const rawWeekly = { ...emptyWeek(), ...(raw.routine?.weekly || {}) };
  let profiles = Array.isArray(raw.routine?.profiles) && raw.routine.profiles.length
    ? raw.routine.profiles
    : [{ id: 'default', name: 'Padrão', weekly: rawWeekly }];
  const activeProfileId = profiles.some((p) => p.id === raw.routine?.activeProfileId)
    ? raw.routine.activeProfileId
    : profiles[0].id;

  const activeProf = profiles.find((p) => p.id === activeProfileId);
  if (activeProf) activeProf.weekly = rawWeekly;

  return {
    lists: Array.isArray(raw.lists) && raw.lists.length ? raw.lists : base.lists,
    tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
    routine: {
      activeProfileId,
      profiles,
      dayTemplates: Array.isArray(raw.routine?.dayTemplates) ? raw.routine.dayTemplates : [],
      weekly: rawWeekly,
      overrides: raw.routine?.overrides || {},
      slots: raw.routine?.slots || {}
    },
    habits: {
      good: Array.isArray(raw.habits?.good) ? raw.habits.good : [],
      bad: Array.isArray(raw.habits?.bad) ? raw.habits.bad : []
    },
    bibleConfig: {
      period: raw.bibleConfig?.period || 'noite',
      time: raw.bibleConfig?.time || '',
      logs: raw.bibleConfig?.logs || {},
      dismissedYesterday: raw.bibleConfig?.dismissedYesterday || {}
    },
    bookConfig: {
      period: raw.bookConfig?.period || 'noite',
      time: raw.bookConfig?.time || '',
      logs: raw.bookConfig?.logs || {},
      dismissedYesterday: raw.bookConfig?.dismissedYesterday || {},
      startedAt: raw.bookConfig?.startedAt || todayIso()
    },
    evoConfig: {
      weightPeriod: raw.evoConfig?.weightPeriod || 'manha',
      photoDismissed: raw.evoConfig?.photoDismissed || {},
      startedAt: raw.evoConfig?.startedAt || todayIso()
    },
    pomodoro: {
      focusMin: Number(raw.pomodoro?.focusMin) || 25,
      breakMin: Number(raw.pomodoro?.breakMin) || 5,
      wakeLock: raw.pomodoro?.wakeLock !== false,
      sound: raw.pomodoro?.sound !== false,
      tickSound: !!raw.pomodoro?.tickSound,
      sessions: Array.isArray(raw.pomodoro?.sessions) ? raw.pomodoro.sessions : []
    },
    uemSubjects: Array.isArray(raw.uemSubjects) ? raw.uemSubjects : [],
    hiddenModules: Array.isArray(raw.hiddenModules) ? raw.hiddenModules : []
  };
}

export function nextRepeatIso(fromIso, repeat) {
  const base = fromIso || todayIso();
  if (repeat === 'daily') return addDaysIso(base, 1);
  if (repeat === 'weekly') return addDaysIso(base, 7);
  if (repeat === 'weekdays') {
    let next = addDaysIso(base, 1);
    while ([0, 6].includes(isoToWeekday(next))) next = addDaysIso(next, 1);
    return next;
  }
  if (repeat === 'monthly') {
    const [y, m, d] = base.split('-').map(Number);
    const dt = new Date(y, m, d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }
  return base;
}

export function isoToBibleDateStrings(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const ddmm = `${String(d).padStart(2, '0')}/${MONTH_ABBR[m - 1]}`;
  return [ddmm, `${ddmm}/${String(y).slice(-2)}`];
}

export function getBibleInfoForDate(rawBiblia, iso) {
  const bData = normalizeBibliaData(rawBiblia);
  const activePlans = bData.plans.filter((p) => !p.archived);
  if (!activePlans.length) return null;

  const plan = activePlans.find((p) => p.id === bData.activePlanId) || activePlans[0];
  if (!plan || !plan.schedule.length) return null;

  const doneSet = new Set(plan.done || []);
  const targets = isoToBibleDateStrings(iso);
  let item = plan.schedule.find((it) => targets.includes(it.date));

  if (!item && iso === todayIso()) {
    item = plan.schedule.find((it) => !doneSet.has(it.d));
  }
  if (!item) return null;
  return {
    planId: plan.id,
    planTitle: plan.title,
    d: item.d,
    date: item.date,
    desc: item.desc,
    done: doneSet.has(item.d)
  };
}

export function toggleBibleDayInData(rawBiblia, planId, dayNum, checked) {
  const bData = normalizeBibliaData(rawBiblia);
  const plan = bData.plans.find((p) => p.id === planId);
  if (!plan) return bData;
  const set = new Set(plan.done || []);
  if (checked) set.add(dayNum);
  else set.delete(dayNum);
  plan.done = [...set].sort((a, b) => a - b);
  return bData;
}

export function getDayRoutineBlocks(org, iso) {
  const ov = org.routine.overrides?.[iso];
  const list = Array.isArray(ov) ? ov : (org.routine.weekly?.[String(isoToWeekday(iso))] || []);
  return [...list].sort((a, b) => timeToMin(a.start) - timeToMin(b.start));
}

export function getExpandedDayRoutineBlocks(org, iso) {
  const wd = isoToWeekday(iso);
  const prevIso = addDaysIso(iso, -1);
  const prevWd = isoToWeekday(prevIso);

  const own = getDayRoutineBlocks(org, iso).map((b) => toSameDaySegment(b, wd));
  const cont = getDayRoutineBlocks(org, prevIso)
    .filter((b) => isOvernightBlock(b))
    .map((b) => toContinuationSegment(b, prevWd));

  return [...cont, ...own].sort((a, b) => a._renderStartMin - b._renderStartMin);
}
