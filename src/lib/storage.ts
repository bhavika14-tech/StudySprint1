import type { AppData, PlannedSession, StudyEntry, StudyGoal, Subject } from '@/lib/types';

const STORAGE_KEY = 'studysprint.app.v1';
const now = (): string => new Date().toISOString();

export const makeId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export const todayKey = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const createEmptyData = (): AppData => ({
  version: 1,
  preferences: { studentName: '', onboardingCompleted: false, onboardingCompletedAt: null },
  subjects: [],
  goal: null,
  entries: [],
  sessions: [],
  settings: { theme: 'dark', notificationsEnabled: true, demoModeEnabled: false },
});

const isObject = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object';
const isDateKey = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isTime = (value: unknown): value is string => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const isConfidence = (value: unknown): value is 1 | 2 | 3 | 4 | 5 => [1, 2, 3, 4, 5].includes(value as number);
const cleanName = (value: unknown): string => typeof value === 'string' ? value.trim().slice(0, 80) : '';

const validSubject = (value: unknown): value is Subject => isObject(value) && typeof value.id === 'string' && Boolean(cleanName(value.name)) && typeof value.createdAt === 'string' && (value.archivedAt === null || typeof value.archivedAt === 'string');
const validEntry = (value: unknown): value is StudyEntry => isObject(value) && typeof value.id === 'string' && typeof value.subjectId === 'string' && isDateKey(value.date) && typeof value.durationMinutes === 'number' && value.durationMinutes > 0 && value.durationMinutes <= 1440 && Number.isInteger(value.durationMinutes) && isConfidence(value.confidenceLevel) && typeof value.createdAt === 'string' && typeof value.updatedAt === 'string';
const validSession = (value: unknown): value is PlannedSession => isObject(value) && typeof value.id === 'string' && typeof value.subjectId === 'string' && isDateKey(value.date) && isTime(value.startTime) && isTime(value.endTime) && typeof value.createdAt === 'string' && typeof value.updatedAt === 'string';
const validGoal = (value: unknown): value is StudyGoal => isObject(value) && typeof value.id === 'string' && typeof value.weeklyTargetHours === 'number' && value.weeklyTargetHours > 0 && value.weeklyTargetHours <= 168 && typeof value.durationWeeks === 'number' && Number.isInteger(value.durationWeeks) && value.durationWeeks >= 1 && value.durationWeeks <= 52 && isDateKey(value.startDate) && (value.examDate === null || isDateKey(value.examDate)) && typeof value.createdAt === 'string' && typeof value.updatedAt === 'string';

export const sanitizeData = (value: unknown): AppData => {
  const empty = createEmptyData();
  if (!isObject(value)) return empty;
  const preferencesValue = isObject(value.preferences) ? value.preferences : {};
  const settingsValue = isObject(value.settings) ? value.settings : {};
  const subjects = Array.isArray(value.subjects) ? value.subjects.filter(validSubject).map((subject) => ({ ...subject, name: cleanName(subject.name) })) : [];
  const subjectIds = new Set(subjects.map((subject) => subject.id));
  const entries = Array.isArray(value.entries) ? value.entries.filter(validEntry).filter((entry) => subjectIds.has(entry.subjectId)) : [];
  const sessions = Array.isArray(value.sessions) ? value.sessions.filter(validSession).filter((session) => subjectIds.has(session.subjectId)) : [];
  const goal = validGoal(value.goal) ? value.goal : null;
  const studentName = cleanName(preferencesValue.studentName);
  return {
    version: 1,
    preferences: {
      studentName,
      onboardingCompleted: preferencesValue.onboardingCompleted === true && Boolean(studentName) && subjects.length > 0 && Boolean(goal),
      onboardingCompletedAt: typeof preferencesValue.onboardingCompletedAt === 'string' ? preferencesValue.onboardingCompletedAt : null,
    },
    subjects,
    goal,
    entries,
    sessions,
    settings: {
      theme: settingsValue.theme === 'light' ? 'light' : 'dark',
      notificationsEnabled: settingsValue.notificationsEnabled !== false,
      demoModeEnabled: settingsValue.demoModeEnabled === true,
    },
  };
};

export const loadData = (): AppData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeData(JSON.parse(raw)) : createEmptyData();
  } catch {
    return createEmptyData();
  }
};

export const saveData = (data: AppData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const demoData = (): AppData => {
  const createdAt = now();
  const fourDaysAgo = new Date(`${todayKey()}T12:00:00`);
fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);

const designCreatedAt = [
  fourDaysAgo.getFullYear(),
  String(fourDaysAgo.getMonth() + 1).padStart(2, '0'),
  String(fourDaysAgo.getDate()).padStart(2, '0'),
].join('-') + 'T12:00:00.000Z';
  const subjects: Subject[] = [
    { id: makeId(), name: 'Mathematics', createdAt, archivedAt: null },
    { id: makeId(), name: 'Biology', createdAt, archivedAt: null },
    { id: makeId(), name: 'Design Theory', createdAt: designCreatedAt, archivedAt: null },
  ];
  const today = todayKey();
  const yesterday = new Date(`${today}T12:00:00`);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  const entries: StudyEntry[] = [
    { id: makeId(), subjectId: subjects[0].id, date: today, durationMinutes: 90, confidenceLevel: 4, createdAt, updatedAt: createdAt },
    { id: makeId(), subjectId: subjects[1].id, date: yesterdayKey, durationMinutes: 55, confidenceLevel: 3, createdAt, updatedAt: createdAt },
  ];
  const sessions: PlannedSession[] = [
    { id: makeId(), subjectId: subjects[2].id, date: today, startTime: '18:00', endTime: '19:00', createdAt, updatedAt: createdAt },
  ];
  return sanitizeData({
    version: 1,
    preferences: { studentName: 'Demo Student', onboardingCompleted: true, onboardingCompletedAt: createdAt },
    subjects,
    goal: { id: makeId(), weeklyTargetHours: 12, durationWeeks: 8, startDate: today, examDate: null, createdAt, updatedAt: createdAt },
    entries,
    sessions,
    settings: { theme: 'dark', notificationsEnabled: true, demoModeEnabled: true },
  });
};
