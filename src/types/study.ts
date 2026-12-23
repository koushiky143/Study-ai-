export type NavTab =
  | 'dashboard'
  | 'materials'
  | 'flashcards'
  | 'quizzes'
  | 'schedule'
  | 'analytics';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  initials: string;
  provider: 'email' | 'google' | 'demo';
  signedInAt: string;
}

export interface SummarySection {
  heading: string;
  bullets: string[];
}

export interface KeyDefinition {
  term: string;
  definition: string;
}

export interface MaterialSummary {
  overview: string;
  sections: SummarySection[];
  definitions: KeyDefinition[];
  keyTakeaways: string[];
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  fileName: string;
  sourceType: 'pdf' | 'txt' | 'notes';
  uploadedAt: string;
  wordCount: number;
  rawText: string;
  summary: MaterialSummary;
}

export type FlashcardRating = 'new' | 'review' | 'good' | 'mastered';

export interface Flashcard {
  id: string;
  materialId: string;
  topic: string;
  front: string;
  back: string;
  difficulty: 'easy' | 'medium' | 'hard';
  rating: FlashcardRating;
  reviewCount: number;
  lastReviewedAt?: string;
}

export type QuizQuestionType = 'mcq' | 'true_false' | 'short_answer';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  topic: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  completedAt: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  answers: Record<string, string>;
  topicScores: Record<string, { correct: number; total: number }>;
}

export interface Quiz {
  id: string;
  materialId: string;
  title: string;
  subject: string;
  createdAt: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  formats: QuizQuestionType[];
  questions: QuizQuestion[];
  lastAttempt?: QuizAttempt;
}

export interface ExamDate {
  id: string;
  subject: string;
  title: string;
  date: string; // YYYY-MM-DD
  materialId?: string;
}

export interface StudySessionTask {
  id: string;
  date: string; // YYYY-MM-DD
  dayLabel: string;
  title: string;
  subject: string;
  topic: string;
  materialId?: string;
  durationMinutes: number;
  taskType: 'review' | 'flashcards' | 'quiz' | 'reading';
  priority: 'high' | 'medium' | 'normal';
  completed: boolean;
}

export interface DailyStudyMetric {
  day: string;
  minutes: number;
  sessionsCompleted: number;
}

export interface AnalyticsInsight {
  headline: string;
  nextTopic: string;
  recommendations: { title: string; detail: string }[];
  generatedAt: string;
}

export interface StudyAppData {
  materials: StudyMaterial[];
  flashcards: Flashcard[];
  quizzes: Quiz[];
  quizHistory: {
    id: string;
    quizTitle: string;
    subject: string;
    date: string;
    score: number;
    topicScores: Record<string, { correct: number; total: number }>;
  }[];
  exams: ExamDate[];
  dailyStudyHours: number;
  schedule: StudySessionTask[];
  studyMetrics: DailyStudyMetric[];
  aiInsight?: AnalyticsInsight;
}
