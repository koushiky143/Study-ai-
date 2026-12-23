import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  Quiz,
  QuizAttempt,
  QuizQuestion,
  QuizQuestionType,
  StudyMaterial,
} from '../../types/study';
import { studyApi, TopicMasteryStat } from '../../services/studyApi';

interface QuizzesViewProps {
  quizzes: Quiz[];
  materials: StudyMaterial[];
  weakTopics: TopicMasteryStat[];
  initialQuizId?: string | null;
  onQuizCreated: (quiz: Quiz) => void;
  onQuizCompleted: (quiz: Quiz, attempt: QuizAttempt) => void;
}

function gradeQuestion(question: QuizQuestion, answer: string): boolean {
  const userAns = (answer || '').trim().toLowerCase();
  const target = (question.correctAnswer || '').trim().toLowerCase();
  if (!userAns) return false;
  if (question.type !== 'short_answer') {
    return userAns === target;
  }
  const keywords = target
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);
  if (keywords.length === 0) return userAns.includes(target);
  const hits = keywords.filter((kw) => userAns.includes(kw)).length;
  return hits / keywords.length >= 0.35;
}

export function QuizzesView({
  quizzes,
  materials,
  weakTopics,
  onQuizCreated,
  onQuizCompleted,
}: QuizzesViewProps) {
  // Generator state
  const [genMaterialId, setGenMaterialId] = useState(materials[0]?.id || '');
  const [genCount, setGenCount] = useState(6);
  const [genDifficulty, setGenDifficulty] = useState<'easy' | 'medium' | 'hard' | 'mixed'>(
    'mixed'
  );
  const [genFormats, setGenFormats] = useState<QuizQuestionType[]>([
    'mcq',
    'true_false',
    'short_answer',
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Active runner state
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);

  const activeQuiz = useMemo(
    () => quizzes.find((q) => q.id === activeQuizId) || null,
    [quizzes, activeQuizId]
  );

  const toggleFormat = (fmt: QuizQuestionType) => {
    setGenFormats((prev) => {
      if (prev.includes(fmt)) {
        if (prev.length === 1) return prev;
        return prev.filter((f) => f !== fmt);
      }
      return [...prev, fmt];
    });
  };

  const handleGenerateQuiz = async () => {
    setGenError(null);
    const mat = materials.find((m) => m.id === genMaterialId) || materials[0];
    if (!mat) {
      setGenError('Upload a study material first before generating a quiz.');
      return;
    }

    setIsGenerating(true);
    try {
      const relevantWeak = weakTopics
        .filter((t) => t.subject.toLowerCase() === mat.subject.toLowerCase())
        .map((t) => t.topic);
      const quiz = await studyApi.generateQuiz({
        material: mat,
        questionCount: genCount,
        formats: genFormats,
        difficulty: genDifficulty,
        focusTopics: relevantWeak,
      });
      onQuizCreated(quiz);
      startQuiz(quiz.id);
    } catch (err) {
      setGenError(
        err instanceof Error ? err.message : 'Unable to generate quiz with Gemini.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const startQuiz = (quizId: string) => {
    setActiveQuizId(quizId);
    setCurrentIdx(0);
    setAnswers({});
    setRevealedIds({});
    setSubmittedAttempt(null);
  };

  const handleAnswer = (questionId: string, value: string) => {
    if (submittedAttempt) return;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    let correctCount = 0;
    const topicScores: Record<string, { correct: number; total: number }> = {};

    for (const q of activeQuiz.questions) {
      const isCorrect = gradeQuestion(q, answers[q.id] || '');
      if (isCorrect) correctCount += 1;
      const bucket = topicScores[q.topic] || { correct: 0, total: 0 };
      bucket.total += 1;
      if (isCorrect) bucket.correct += 1;
      topicScores[q.topic] = bucket;
    }

    const totalQuestions = activeQuiz.questions.length;
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const attempt: QuizAttempt = {
      id: `att-${Date.now()}`,
      quizId: activeQuiz.id,
      completedAt: new Date().toISOString().split('T')[0],
      score,
      correctCount,
      totalQuestions,
      answers,
      topicScores,
    };
    setSubmittedAttempt(attempt);
    onQuizCompleted(activeQuiz, attempt);
  };

  if (activeQuiz) {
    const question = activeQuiz.questions[currentIdx];
    const progressPct =
      activeQuiz.questions.length > 0
        ? Math.round(((currentIdx + 1) / activeQuiz.questions.length) * 100)
        : 0;
    const userAnswer = answers[question.id] || '';
    const isRevealed = Boolean(submittedAttempt) || (instantFeedback && revealedIds[question.id]);
    const isCorrect = gradeQuestion(question, userAnswer);

    if (submittedAttempt) {
      const missedTopics = Object.entries(submittedAttempt.topicScores)
        .filter(([, s]) => s.total > 0 && (s.correct / s.total) * 100 < 70)
        .map(([topic]) => topic);

      return (
        <div className="max-w-3xl mx-auto space-y-6">
          <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {activeQuiz.subject} · Assessment Complete
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {activeQuiz.title}
            </h2>
            <p
              className={`mt-4 font-display text-5xl font-bold tabular-nums ${
                submittedAttempt.score >= 80
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : submittedAttempt.score >= 70
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {submittedAttempt.score}%
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              {submittedAttempt.correctCount} of {submittedAttempt.totalQuestions} questions answered correctly
            </p>

            {missedTopics.length > 0 && (
              <p className="mt-4 text-xs text-rose-600 dark:text-rose-400">
                Tagged for extra review: {missedTopics.join(', ')}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => startQuiz(activeQuiz.id)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveQuizId(null)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-medium text-white cursor-pointer"
              >
                Back to Quizzes
              </button>
            </div>
          </section>

          {/* Detailed Question Breakdown */}
          <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 divide-y divide-slate-100 dark:divide-slate-800">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white pb-3">
              Answer Review &amp; Explanations
            </h3>
            {activeQuiz.questions.map((q, idx) => {
              const ans = submittedAttempt.answers[q.id] || '';
              const ok = gradeQuestion(q, ans);
              return (
                <div key={q.id} className="py-4 space-y-2">
                  <div className="flex items-start gap-2.5">
                    {ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-1 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 mt-1 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {idx + 1}. {q.question}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Your answer:{' '}
                        <span className={ok ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-rose-600 dark:text-rose-400 font-medium'}>
                          {ans || 'No answer provided'}
                        </span>
                      </p>
                      {!ok && (
                        <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                          Correct answer: <span className="font-semibold">{q.correctAnswer}</span>
                        </p>
                      )}
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-lg p-2.5">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveQuizId(null)}
            className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Exit Quiz</span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={instantFeedback}
              onChange={(e) => setInstantFeedback(e.target.checked)}
              className="accent-indigo-600 rounded"
            />
            <span>Instant feedback mode</span>
          </label>
        </div>

        {/* Progress Bar */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-medium text-slate-900 dark:text-white truncate">
              {activeQuiz.title}
            </span>
            <span className="font-mono tabular-nums shrink-0">
              {currentIdx + 1} / {activeQuiz.questions.length}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {question.topic} ·{' '}
            <span>
              {question.type === 'mcq'
                ? 'Multiple Choice'
                : question.type === 'true_false'
                  ? 'True / False'
                  : 'Short Answer'}
            </span>
          </div>

          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white leading-snug">
            {question.question}
          </h3>

          {question.type === 'short_answer' ? (
            <textarea
              rows={4}
              value={userAnswer}
              onChange={(e) => handleAnswer(question.id, e.target.value)}
              placeholder="Write a concise answer in your own words..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          ) : (
            <div className="space-y-2.5">
              {question.options.map((opt) => {
                const selected = userAnswer === opt;
                const isOptCorrect = opt === question.correctAnswer;
                let style =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200';
                if (isRevealed) {
                  if (isOptCorrect) {
                    style =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                  } else if (selected && !isOptCorrect) {
                    style =
                      'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-800 dark:text-rose-200';
                  }
                } else if (selected) {
                  style =
                    'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-200';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(question.id, opt)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {instantFeedback && userAnswer && !revealedIds[question.id] && (
            <button
              type="button"
              onClick={() => setRevealedIds((prev) => ({ ...prev, [question.id]: true }))}
              className="px-4 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/10 text-xs font-medium text-indigo-700 dark:text-indigo-300 cursor-pointer"
            >
              Check Answer
            </button>
          )}

          {isRevealed && (
            <div
              className={`rounded-xl p-4 text-xs leading-relaxed border ${
                isCorrect
                  ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-200'
              }`}
            >
              <p className="font-semibold mb-1">
                {isCorrect ? 'Correct!' : `Correct answer: ${question.correctAnswer}`}
              </p>
              <p>{question.explanation}</p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {currentIdx < activeQuiz.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((p) => p + 1)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white cursor-pointer"
              >
                Submit &amp; Grade Quiz
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Custom AI Quiz Builder */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Generate a Custom Quiz
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
          Choose a study material, question count, and formats. Weak topics are prioritized automatically.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label htmlFor="quiz-mat" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Source Material
            </label>
            <select
              id="quiz-mat"
              value={genMaterialId}
              onChange={(e) => setGenMaterialId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.subject})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="quiz-count" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Questions
            </label>
            <select
              id="quiz-count"
              value={genCount}
              onChange={(e) => setGenCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
            >
              {[4, 6, 8, 10, 12].map((n) => (
                <option key={n} value={n}>
                  {n} questions
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="quiz-diff" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Difficulty
            </label>
            <select
              id="quiz-diff"
              value={genDifficulty}
              onChange={(e) =>
                setGenDifficulty(e.target.value as 'easy' | 'medium' | 'hard' | 'mixed')
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="mixed">Mixed</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <button
              type="button"
              disabled={isGenerating || materials.length === 0}
              onClick={() => void handleGenerateQuiz()}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Quiz...</span>
                </>
              ) : (
                <span>Generate Quiz with AI</span>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Formats:</span>
          {(
            [
              { id: 'mcq', label: 'Multiple Choice' },
              { id: 'true_false', label: 'True / False' },
              { id: 'short_answer', label: 'Short Answer' },
            ] as const
          ).map((fmt) => {
            const active = genFormats.includes(fmt.id);
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => toggleFormat(fmt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {fmt.label}
              </button>
            );
          })}
        </div>

        {genError && (
          <div className="mt-4 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 flex items-start gap-2 text-sm text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{genError}</span>
          </div>
        )}
      </section>

      {/* Saved Quizzes Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {quizzes.map((quiz) => (
          <div
            key={quiz.id}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{quiz.subject}</span>
                <span className="capitalize">{quiz.difficulty}</span>
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                {quiz.title}
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {quiz.questions.length} questions · Created {quiz.createdAt}
              </p>
              {quiz.lastAttempt && (
                <p
                  className={`mt-2 text-xs font-medium tabular-nums ${
                    quiz.lastAttempt.score >= 80
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : quiz.lastAttempt.score >= 70
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  Last score: {quiz.lastAttempt.score}% ({quiz.lastAttempt.correctCount}/
                  {quiz.lastAttempt.totalQuestions})
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => startQuiz(quiz.id)}
              className="w-full py-2.5 px-4 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-xs font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>{quiz.lastAttempt ? 'Retake Assessment' : 'Start Assessment'}</span>
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
