import {
  AnalyticsInsight,
  ExamDate,
  Flashcard,
  MaterialSummary,
  Quiz,
  QuizQuestion,
  QuizQuestionType,
  StudyMaterial,
  StudySessionTask,
} from '../types/study';

export interface ProcessMaterialInput {
  title: string;
  subject: string;
  content: string;
  fileBase64?: string;
  fileMimeType?: string;
  fileName: string;
  sourceType: 'pdf' | 'txt' | 'notes';
  flashcardCount: number;
  quizCount: number;
  quizFormats: QuizQuestionType[];
}

export interface ProcessMaterialResponse {
  title: string;
  subject: string;
  summary: MaterialSummary;
  flashcards: Array<{
    front: string;
    back: string;
    topic: string;
    difficulty: 'easy' | 'medium' | 'hard';
  }>;
  quizQuestions: Array<{
    type: QuizQuestionType;
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    topic: string;
  }>;
}

export interface GenerateQuizInput {
  material: StudyMaterial;
  questionCount: number;
  formats: QuizQuestionType[];
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  focusTopics: string[];
}

export interface TopicMasteryStat {
  topic: string;
  subject: string;
  score: number;
  correct: number;
  total: number;
}

const API_BASE = '/api';

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed with status ${res.status}.`);
  }
  return payload as T;
}

export const studyApi = {
  async processMaterial(input: ProcessMaterialInput): Promise<{
    material: StudyMaterial;
    flashcards: Flashcard[];
    quiz: Quiz;
  }> {
    const response = await postJson<ProcessMaterialResponse>('/study/process', {
      title: input.title,
      subject: input.subject,
      content: input.content,
      fileBase64: input.fileBase64,
      fileMimeType: input.fileMimeType,
      fileName: input.fileName,
      flashcardCount: input.flashcardCount,
      quizCount: input.quizCount,
      quizFormats: input.quizFormats,
    });

    const materialId = `mat-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];

    const summaryText = [
      response.summary.overview,
      ...response.summary.sections.flatMap((s) => [s.heading, ...s.bullets]),
      ...response.summary.definitions.map((d) => `${d.term}: ${d.definition}`),
    ].join('\n');

    const rawText = input.content?.trim() || summaryText;

    const material: StudyMaterial = {
      id: materialId,
      title: response.title || input.title || input.fileName,
      subject: response.subject || input.subject || 'General Studies',
      fileName: input.fileName || 'study-notes.txt',
      sourceType: input.sourceType,
      uploadedAt: today,
      wordCount: rawText.split(/\s+/).filter(Boolean).length,
      rawText,
      summary: response.summary,
    };

    const flashcards: Flashcard[] = (response.flashcards || []).map((card, index) => ({
      id: `fc-${Date.now()}-${index}`,
      materialId,
      topic: card.topic || material.subject,
      front: card.front,
      back: card.back,
      difficulty:
        card.difficulty === 'easy' || card.difficulty === 'hard' ? card.difficulty : 'medium',
      rating: 'new',
      reviewCount: 0,
    }));

    const questions: QuizQuestion[] = (response.quizQuestions || []).map((q, index) => ({
      id: `q-${Date.now()}-${index}`,
      type:
        q.type === 'true_false' || q.type === 'short_answer' ? q.type : 'mcq',
      question: q.question,
      options:
        q.type === 'true_false'
          ? ['True', 'False']
          : q.type === 'short_answer'
            ? []
            : q.options || [],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      topic: q.topic || material.subject,
    }));

    const quiz: Quiz = {
      id: `quiz-${Date.now()}`,
      materialId,
      title: `${material.title} Quiz`,
      subject: material.subject,
      createdAt: today,
      difficulty: 'mixed',
      formats: input.quizFormats,
      questions,
    };

    return { material, flashcards, quiz };
  },

  async generateQuiz(input: GenerateQuizInput): Promise<Quiz> {
    const summaryText = [
      input.material.summary.overview,
      ...input.material.summary.sections.map(
        (s) => `${s.heading}\n${s.bullets.join('\n')}`
      ),
      ...input.material.summary.definitions.map((d) => `${d.term}: ${d.definition}`),
    ].join('\n\n');

    const response = await postJson<{
      title: string;
      questions: Array<{
        type: QuizQuestionType;
        question: string;
        options: string[];
        correctAnswer: string;
        explanation: string;
        topic: string;
      }>;
    }>('/study/quiz', {
      materialTitle: input.material.title,
      subject: input.material.subject,
      summaryText,
      rawContent: input.material.rawText,
      questionCount: input.questionCount,
      formats: input.formats,
      difficulty: input.difficulty,
      focusTopics: input.focusTopics,
    });

    const questions: QuizQuestion[] = (response.questions || []).map((q, idx) => ({
      id: `q-${Date.now()}-${idx}`,
      type:
        q.type === 'true_false' || q.type === 'short_answer' ? q.type : 'mcq',
      question: q.question,
      options:
        q.type === 'true_false'
          ? ['True', 'False']
          : q.type === 'short_answer'
            ? []
            : q.options || [],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      topic: q.topic || input.material.subject,
    }));

    return {
      id: `quiz-${Date.now()}`,
      materialId: input.material.id,
      title: response.title || `${input.material.title} Practice Quiz`,
      subject: input.material.subject,
      createdAt: new Date().toISOString().split('T')[0],
      difficulty: input.difficulty,
      formats: input.formats,
      questions,
    };
  },

  async generateAnalyticsInsight(params: {
    averageScore: number;
    totalStudyMinutes: number;
    completionRate: number;
    topicMastery: TopicMasteryStat[];
    weakTopics: TopicMasteryStat[];
  }): Promise<AnalyticsInsight> {
    const response = await postJson<{
      headline: string;
      nextTopic: string;
      recommendations: { title: string; detail: string }[];
    }>('/study/insights', params);

    return {
      ...response,
      generatedAt: new Date().toISOString(),
    };
  },
};

export function computeTopicMastery(
  quizHistory: Array<{
    subject: string;
    topicScores: Record<string, { correct: number; total: number }>;
  }>
): TopicMasteryStat[] {
  const map = new Map<string, { subject: string; correct: number; total: number }>();

  for (const entry of quizHistory) {
    for (const [topic, counts] of Object.entries(entry.topicScores || {})) {
      const existing = map.get(topic) || { subject: entry.subject, correct: 0, total: 0 };
      existing.correct += counts.correct;
      existing.total += counts.total;
      map.set(topic, existing);
    }
  }

  return Array.from(map.entries())
    .map(([topic, data]) => ({
      topic,
      subject: data.subject,
      correct: data.correct,
      total: data.total,
      score: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    }))
    .sort((a, b) => a.score - b.score);
}

export function buildAdaptiveSchedule(params: {
  exams: ExamDate[];
  materials: StudyMaterial[];
  weakTopics: TopicMasteryStat[];
  dailyStudyHours: number;
}): StudySessionTask[] {
  const { exams, materials, weakTopics, dailyStudyHours } = params;
  const dailyMinutes = Math.max(30, Math.round(dailyStudyHours * 60));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sortedExams = [...exams]
    .filter((e) => e.date)
    .sort((a, b) => a.date.localeCompare(b.date));

  const pool: Array<{
    title: string;
    subject: string;
    topic: string;
    materialId?: string;
    durationMinutes: number;
    taskType: StudySessionTask['taskType'];
    priority: StudySessionTask['priority'];
    urgency: number;
  }> = [];

  for (const weak of weakTopics.slice(0, 6)) {
    const matchedMat = materials.find(
      (m) => m.subject.toLowerCase() === weak.subject.toLowerCase()
    );
    pool.push({
      title: `Strengthen weak topic: ${weak.topic}`,
      subject: weak.subject,
      topic: weak.topic,
      materialId: matchedMat?.id,
      durationMinutes: 40,
      taskType: 'review',
      priority: 'high',
      urgency: 100 - weak.score + 40,
    });
    pool.push({
      title: `Flashcard active recall: ${weak.topic}`,
      subject: weak.subject,
      topic: weak.topic,
      materialId: matchedMat?.id,
      durationMinutes: 25,
      taskType: 'flashcards',
      priority: 'high',
      urgency: 100 - weak.score + 25,
    });
  }

  for (const exam of sortedExams) {
    const examDate = new Date(`${exam.date}T00:00:00`);
    const daysAway = Math.max(0, Math.ceil((examDate.getTime() - today.getTime()) / 86400000));
    const mat =
      materials.find((m) => m.id === exam.materialId) ||
      materials.find((m) => m.subject.toLowerCase() === exam.subject.toLowerCase());
    const urgencyBoost = daysAway <= 7 ? 70 : daysAway <= 14 ? 45 : 25;

    pool.push({
      title: `Timed mock quiz for ${exam.title}`,
      subject: exam.subject,
      topic: mat?.title || exam.subject,
      materialId: mat?.id,
      durationMinutes: 45,
      taskType: 'quiz',
      priority: daysAway <= 7 ? 'high' : 'medium',
      urgency: urgencyBoost + 20,
    });
    pool.push({
      title: `Summary review: ${mat?.title || exam.subject}`,
      subject: exam.subject,
      topic: mat?.subject || exam.subject,
      materialId: mat?.id,
      durationMinutes: 35,
      taskType: 'reading',
      priority: daysAway <= 7 ? 'high' : 'normal',
      urgency: urgencyBoost + 10,
    });
  }

  for (const mat of materials) {
    if (!pool.some((p) => p.materialId === mat.id && p.taskType === 'flashcards')) {
      pool.push({
        title: `Flashcard deck sprint: ${mat.title}`,
        subject: mat.subject,
        topic: mat.subject,
        materialId: mat.id,
        durationMinutes: 30,
        taskType: 'flashcards',
        priority: 'normal',
        urgency: 20,
      });
    }
  }

  pool.sort((a, b) => b.urgency - a.urgency);

  const tasks: StudySessionTask[] = [];
  const daysToPlan = 7;
  let dayIdx = 0;
  let usedMinutes = 0;

  for (let i = 0; i < pool.length && dayIdx < daysToPlan; i++) {
    const item = pool[i];
    if (usedMinutes + item.durationMinutes > dailyMinutes && usedMinutes > 0) {
      dayIdx += 1;
      usedMinutes = 0;
      if (dayIdx >= daysToPlan) break;
    }

    const d = new Date(today);
    d.setDate(today.getDate() + dayIdx);
    const iso = d.toISOString().split('T')[0];
    const label =
      dayIdx === 0
        ? 'Today'
        : dayIdx === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    tasks.push({
      id: `sched-${Date.now()}-${i}`,
      date: iso,
      dayLabel: label,
      title: item.title,
      subject: item.subject,
      topic: item.topic,
      materialId: item.materialId,
      durationMinutes: item.durationMinutes,
      taskType: item.taskType,
      priority: item.priority,
      completed: false,
    });
    usedMinutes += item.durationMinutes;
  }

  return tasks;
}
