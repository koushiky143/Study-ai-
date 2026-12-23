import { StudyAppData, UserSession } from '../types/study';
import { createInitialSampleData } from '../data/sampleData';

const SESSION_KEY = 'studyai_session_v1';
const DATA_KEY = 'studyai_data_v1';
const THEME_KEY = 'studyai_theme_v1';

export function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function loadStudyData(): StudyAppData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) {
      const sample = createInitialSampleData();
      localStorage.setItem(DATA_KEY, JSON.stringify(sample));
      return sample;
    }
    return JSON.parse(raw) as StudyAppData;
  } catch {
    return createInitialSampleData();
  }
}

export function saveStudyData(data: StudyAppData): void {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
