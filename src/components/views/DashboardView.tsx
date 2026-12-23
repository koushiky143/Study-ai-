import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Layers,
  Target,
} from 'lucide-react';
import {
  NavTab,
  StudyAppData,
  UserSession,
} from '../../types/study';
import { TopicMasteryStat } from '../../services/studyApi';

interface DashboardViewProps {
  user: UserSession;
  data: StudyAppData;
  topicMastery: TopicMasteryStat[];
  daysUntilNextExam: number | null;
  nextExamTitle: string | null;
  onNavigate: (tab: NavTab) => void;
  onToggleTask: (taskId: string) => void;
  onPracticeTopic: (topic: string, subject: string) => void;
  isDark: boolean;
}

export function DashboardView({
  user,
  data,
  topicMastery,
  daysUntilNextExam,
  nextExamTitle,
  onNavigate,
  onToggleTask,
  onPracticeTopic,
  isDark,
}: DashboardViewProps) {
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const averageScore =
    data.quizHistory.length > 0
      ? Math.round(
          data.quizHistory.reduce((acc, q) => acc + q.score, 0) / data.quizHistory.length
        )
      : 0;
  const masteredCount = data.flashcards.filter((c) => c.rating === 'mastered').length;
  const totalFlashcards = data.flashcards.length;
  const masteryPct = totalFlashcards > 0 ? Math.round((masteredCount / totalFlashcards) * 100) : 0;

  const weakTopics = topicMastery.filter((t) => t.score < 70);
  const todayIso = new Date().toISOString().split('T')[0];
  const todayTasks = data.schedule.filter((t) => t.date === todayIso || t.dayLabel === 'Today');
  const displayTasks = todayTasks.length > 0 ? todayTasks : data.schedule.slice(0, 4);
  const completedToday = displayTasks.filter((t) => t.completed).length;

  const trendData = data.quizHistory.slice(-6).map((item) => ({
    label: new Date(`${item.date}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    score: item.score,
    quiz: item.quizTitle,
  }));

  const kpis = [
    {
      label: 'Documents Uploaded',
      value: String(data.materials.length),
      sub: `${data.materials.reduce((s, m) => s + m.wordCount, 0).toLocaleString()} words indexed`,
      icon: FileText,
      accent: 'text-indigo-600 dark:text-indigo-400',
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
    },
    {
      label: 'Average Quiz Score',
      value: `${averageScore}%`,
      sub: `${data.quizHistory.length} assessments completed`,
      icon: Target,
      accent:
        averageScore >= 80
          ? 'text-emerald-600 dark:text-emerald-400'
          : averageScore >= 70
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-rose-600 dark:text-rose-400',
      iconBg:
        averageScore >= 80
          ? 'bg-emerald-50 dark:bg-emerald-500/10'
          : averageScore >= 70
            ? 'bg-amber-50 dark:bg-amber-500/10'
            : 'bg-rose-50 dark:bg-rose-500/10',
    },
    {
      label: 'Flashcards Mastered',
      value: `${masteredCount}/${totalFlashcards}`,
      sub: `${masteryPct}% deck mastery`,
      icon: Layers,
      accent: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
    },
    {
      label: 'Days Until Next Exam',
      value: daysUntilNextExam === null ? '—' : String(daysUntilNextExam),
      sub: nextExamTitle ? nextExamTitle : 'Add an exam date',
      icon: CalendarDays,
      accent:
        daysUntilNextExam !== null && daysUntilNextExam <= 7
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-violet-600 dark:text-violet-400',
      iconBg:
        daysUntilNextExam !== null && daysUntilNextExam <= 7
          ? 'bg-amber-50 dark:bg-amber-500/10'
          : 'bg-violet-50 dark:bg-violet-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Welcome back, {firstName}.
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {weakTopics.length > 0
              ? `You have ${weakTopics.length} topic${weakTopics.length > 1 ? 's' : ''} below 70% mastery ready for focused review.`
              : 'All tracked topics are currently above 70% mastery. Keep your streak going.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('flashcards')}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            Review Flashcards
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quizzes')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-medium text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            Start a Quiz
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${kpi.iconBg}`}
                >
                  <Icon className={`w-4 h-4 ${kpi.accent}`} />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Split: Weak Topics + Recent Score Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Weak Topics Panel */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Weak Topics to Review
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Topics currently scoring below 70%
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-rose-600 dark:text-rose-400">
              {weakTopics.length} flagged
            </span>
          </div>

          {weakTopics.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                No weak topics right now
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                Take a new quiz to check mastery across your latest study materials.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
              {weakTopics.map((topic) => (
                <div
                  key={topic.topic}
                  className="py-3.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {topic.topic}
                      </p>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{topic.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-rose-600 dark:text-rose-400 font-medium">
                        {topic.score}% ({topic.correct}/{topic.total})
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          topic.score < 50 ? 'bg-rose-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.max(8, topic.score)}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPracticeTopic(topic.topic, topic.subject)}
                    className="px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-xs font-medium text-indigo-700 dark:text-indigo-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Practice Now
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Mini Score Trend Chart */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Recent Score Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Performance across your latest assessments
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Full Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashScoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#E2E8F0',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: isDark ? '#F1F5F9' : '#0F172A',
                  }}
                  formatter={(value: unknown) => [`${value}%`, 'Score']}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#dashScoreGrad)"
                  dot={{ r: 4, fill: '#4F46E5', strokeWidth: 2, stroke: isDark ? '#0F172A' : '#FFFFFF' }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom Split: Today's Adaptive Tasks + Recent Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Tasks Checklist */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Today&apos;s Adaptive Study Tasks
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {completedToday} of {displayTasks.length} sessions completed
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              View Schedule
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {displayTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="w-full py-3 flex items-start gap-3 text-left group cursor-pointer"
              >
                <span className="mt-0.5 shrink-0">
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium transition-colors ${
                      task.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{task.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{task.taskType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />
                      {task.durationMinutes} min
                    </span>
                    {task.priority === 'high' && !task.completed && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-rose-600 dark:text-rose-400 font-medium">
                          High priority
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Recent Study Library */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Recent Materials
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('materials')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Manage Library
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.materials.slice(0, 4).map((mat) => (
              <div
                key={mat.id}
                onClick={() => onNavigate('materials')}
                className="py-3 first:pt-1 last:pb-0 flex items-center gap-3 cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/15 transition-colors">
                  <BookOpen className="w-4 h-4 text-slate-600 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {mat.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {mat.subject} · {mat.wordCount.toLocaleString()} words · {mat.uploadedAt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
