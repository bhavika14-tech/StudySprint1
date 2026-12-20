export type Page = 'dashboard' | 'subjects' | 'planner' | 'entry' | 'history' | 'analytics' | 'alerts' | 'settings';

export interface StudentPreferences {
  studentName: string;
  onboardingCompleted: boolean;
  onboardingCompletedAt: string | null;
}

export interface Subject {
  id: string;
  name: string;
  createdAt: string;
  archivedAt: string | null;
}

export interface StudyGoal {
  id: string;
  weeklyTargetHours: number;
  durationWeeks: number;
  startDate: string;
  examDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudyEntry {
  id: string;
  subjectId: string;
  date: string;
  durationMinutes: number;
  confidenceLevel: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
  updatedAt: string;
}

export interface PlannedSession {
  id: string;
  subjectId: string;
  date: string;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationSettings {
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
  demoModeEnabled: boolean;
}

export interface AppData {
  version: 1;
  preferences: StudentPreferences;
  subjects: Subject[];
  goal: StudyGoal | null;
  entries: StudyEntry[];
  sessions: PlannedSession[];
  settings: ApplicationSettings;
}

export interface AppAlert {
  id: string;
  kind: 'inactivity' | 'pace';
  title: string;
  message: string;
  subjectId?: string;
  severity: 'warning' | 'info';
}
