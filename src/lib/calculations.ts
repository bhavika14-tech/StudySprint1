import type { AppAlert, AppData, PlannedSession, StudyEntry, Subject } from '@/lib/types';
import { todayKey } from '@/lib/storage';

export const parseDateKey = (key: string): Date => new Date(`${key}T12:00:00`);

export const dateKeyFromDate = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const addDays = (key: string, amount: number): string => {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return dateKeyFromDate(date);
};

export const dateDifference = (from: string, to: string): number => Math.round((parseDateKey(to).getTime() - parseDateKey(from).getTime()) / 86400000);

export const formatDate = (key: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }): string => parseDateKey(key).toLocaleDateString(undefined, options);

export const formatLongDate = (key: string): string => formatDate(key, { weekday: 'long', month: 'long', day: 'numeric' });

export const getWeekStart = (key: string): string => {
  const date = parseDateKey(key);
  const day = date.getDay();
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
  return dateKeyFromDate(date);
};

export const getWeekKeys = (start: string): string[] => Array.from({ length: 7 }, (_, index) => addDays(start, index));

export const getRollingSevenDays = (): string[] => Array.from({ length: 7 }, (_, index) => addDays(todayKey(), index - 6));

export const timeToMinutes = (value: string): number => {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
};

export const sessionDuration = (session: Pick<PlannedSession, 'startTime' | 'endTime'>): number => timeToMinutes(session.endTime) - timeToMinutes(session.startTime);

export const isOverlapping = (candidate: Pick<PlannedSession, 'date' | 'startTime' | 'endTime'>, other: PlannedSession): boolean => candidate.date === other.date && timeToMinutes(candidate.startTime) < timeToMinutes(other.endTime) && timeToMinutes(candidate.endTime) > timeToMinutes(other.startTime);

export const entriesForDate = (entries: StudyEntry[], date: string): StudyEntry[] => entries.filter((entry) => entry.date === date);

export const minutesForDates = (entries: StudyEntry[], dates: string[]): number => {
  const dateSet = new Set(dates);
  return entries.filter((entry) => dateSet.has(entry.date)).reduce((sum, entry) => sum + entry.durationMinutes, 0);
};

export const minutesForSubject = (entries: StudyEntry[], subjectId: string): number => entries.filter((entry) => entry.subjectId === subjectId).reduce((sum, entry) => sum + entry.durationMinutes, 0);

export const uniqueStudyDates = (entries: StudyEntry[]): string[] => [...new Set(entries.map((entry) => entry.date))].sort();

export const currentStreak = (entries: StudyEntry[]): number => {
  const dates = new Set(uniqueStudyDates(entries));
  let streak = 0;
  let cursor = todayKey();
  while (dates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

export const longestStreak = (entries: StudyEntry[]): number => {
  const dates = uniqueStudyDates(entries);
  if (!dates.length) return 0;
  let longest = 1;
  let run = 1;
  for (let index = 1; index < dates.length; index += 1) {
    if (dateDifference(dates[index - 1], dates[index]) === 1) run += 1;
    else run = 1;
    longest = Math.max(longest, run);
  }
  return longest;
};

export const confidenceBySubject = (entries: StudyEntry[], subjectId: string): number[] => entries.filter((entry) => entry.subjectId === subjectId).map((entry) => entry.confidenceLevel);


export const latestConfidenceBySubject = (
  entries: StudyEntry[],
  subjectId: string
): number | null => {
  const latestEntry = entries
    .filter((entry) => entry.subjectId === subjectId)
    .sort((a, b) => {
      const dateComparison = b.date.localeCompare(a.date);
      if (dateComparison !== 0) return dateComparison;
      return b.createdAt.localeCompare(a.createdAt);
    })[0];

  return latestEntry?.confidenceLevel ?? null;
};

export const weakestSubjects = (
  entries: StudyEntry[],
  subjects: Subject[]
): Subject[] => {
  const scored = subjects
    .filter((subject) => !subject.archivedAt)
    .map((subject) => ({
      subject,
      score: latestConfidenceBySubject(entries, subject.id),
    }))
    .filter(
      (item): item is { subject: Subject; score: number } =>
        item.score !== null
    );

  if (!scored.length) return [];

  const lowest = Math.min(...scored.map((item) => item.score));

  return scored
    .filter((item) => item.score === lowest)
    .map((item) => item.subject);
};


export const averageConfidence = (entries: StudyEntry[], subjectId?: string): number | null => {
  const values = entries.filter((entry) => !subjectId || entry.subjectId === subjectId).map((entry) => entry.confidenceLevel);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
};

export const activeSubjects = (subjects: Subject[]): Subject[] => subjects.filter((subject) => !subject.archivedAt);

export const makeAlerts = (data: AppData): AppAlert[] => {
  if (!data.settings.notificationsEnabled) return [];

  const alerts: AppAlert[] = [];
  const today = todayKey();
  activeSubjects(data.subjects).forEach((subject) => {
    const activity = data.entries
      .filter((entry) => entry.subjectId === subject.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const lastDate = activity[0]?.date ?? subject.createdAt.slice(0, 10);
    const days = dateDifference(lastDate, today);
    if (days >= 3) {
      alerts.push({
        id: `inactive-${subject.id}`,
        kind: 'inactivity',
        subjectId: subject.id,
        severity: 'warning',
        title: `${subject.name} needs attention`,
        message: `You haven't studied ${subject.name} for ${days} days. Time to revise it!`,
      });
    }
  });

  if (data.goal) {
    const lastSevenDays = getRollingSevenDays();
    const actualHours = minutesForDates(data.entries, lastSevenDays) / 60;
    const short = data.goal.weeklyTargetHours - actualHours;
    if (short > 0.05) {
      alerts.push({
        id: 'weekly-pace',
        kind: 'pace',
        severity: 'info',
        title: 'Weekly target',
        message: `You're ${short.toFixed(1)} hours short of this week's target.`,
      });
    }
  }
  return alerts;
};

export const subjectDurationRows = (entries: StudyEntry[], subjects: Subject[]): Array<{ subject: Subject; minutes: number }> => activeSubjects(subjects).map((subject) => ({ subject, minutes: minutesForSubject(entries, subject.id) })).sort((a, b) => b.minutes - a.minutes);

export const plannedMinutesForDates = (sessions: PlannedSession[], dates: string[]): number => {
  const dateSet = new Set(dates);
  return sessions.filter((session) => dateSet.has(session.date)).reduce((sum, session) => sum + Math.max(0, sessionDuration(session)), 0);
};
