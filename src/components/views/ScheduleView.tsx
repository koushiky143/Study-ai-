import { FormEvent, useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { ExamDate, StudyMaterial, StudySessionTask } from '../../types/study';
import { buildAdaptiveSchedule, TopicMasteryStat } from '../../services/studyApi';

interface ScheduleViewProps {
  exams: ExamDate[];
  materials: StudyMaterial[];
  schedule: StudySessionTask[];
  dailyStudyHours: number;
  weakTopics: TopicMasteryStat[];
  onAddExam: (exam: ExamDate) => void;
  onDeleteExam: (examId: string) => void;
  onUpdateDailyHours: (hours: number) => void;
  onReplaceSchedule: (tasks: StudySessionTask[]) => void;
  onToggleTask: (taskId: string) => void;
}

export function ScheduleView({
  exams,
  materials,
  schedule,
  dailyStudyHours,
  weakTopics,
  onAddExam,
  onDeleteExam,
  onUpdateDailyHours,
  onReplaceSchedule,
  onToggleTask,
}: ScheduleViewProps) {
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState('');
  const [examDate, setExamDate] = useState('');
  const [justGenerated, setJustGenerated] = useState(false);

  const groupedDays = useMemo(() => {
    const map = new Map<string, { dayLabel: string; tasks: StudySessionTask[] }>();
    for (const task of schedule) {
      const existing = map.get(task.date) || { dayLabel: task.dayLabel, tasks: [] };
      existing.tasks.push(task);
      map.set(task.date, existing);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [schedule]);

  const totalTasks = schedule.length;
  const completedTasks = schedule.filter((t) => t.completed).length;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleAddExam = (e: FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examDate) return;
    onAddExam({
      id: `exam-${Date.now()}`,
      title: examTitle.trim(),
      subject: examSubject.trim() || 'General Studies',
      date: examDate,
      materialId: materials.find(
        (m) => m.subject.toLowerCase() === examSubject.trim().toLowerCase()
      )?.id,
    });
    setExamTitle('');
    setExamSubject('');
    setExamDate('');
  };

  const handleGeneratePlan = () => {
    const tasks = buildAdaptiveSchedule({
      exams,
      materials,
      weakTopics,
      dailyStudyHours,
    });
    onReplaceSchedule(tasks);
    setJustGenerated(true);
    window.setTimeout(() => setJustGenerated(false), 2500);
  };

  const getDaysUntil = (iso: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${iso}T00:00:00`);
    return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / 86400000));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Configuration Column */}
      <div className="lg:col-span-5 space-y-6">
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Plan Parameters
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Set your daily study availability and regenerate your prioritized 7-day plan.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="daily-hours" className="font-medium text-slate-700 dark:text-slate-200">
                Daily Available Study Hours
              </label>
              <span className="font-mono font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                {dailyStudyHours.toFixed(1)} hrs / day
              </span>
            </div>
            <input
              id="daily-hours"
              type="range"
              min={0.5}
              max={6}
              step={0.5}
              value={dailyStudyHours}
              onChange={(e) => onUpdateDailyHours(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <button
            type="button"
            onClick={handleGeneratePlan}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{justGenerated ? 'Adaptive Plan Updated' : 'Generate Adaptive Plan'}</span>
          </button>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500 dark:text-slate-400">Plan Completion</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {completedTasks}/{totalTasks} ({completionPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </section>

        {/* Upcoming Exams Manager */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Upcoming Exam Dates
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {exams.length === 0 ? (
              <p className="py-3 text-xs text-slate-500 dark:text-slate-400">
                Add your exam dates below so StudyAI can prioritize urgent subjects.
              </p>
            ) : (
              exams
                .slice()
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((exam) => {
                  const daysLeft = getDaysUntil(exam.date);
                  return (
                    <div
                      key={exam.id}
                      className="py-3 flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                          {exam.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {exam.subject} · {exam.date} ·{' '}
                          <span
                            className={
                              daysLeft <= 7
                                ? 'text-amber-600 dark:text-amber-400 font-medium'
                                : ''
                            }
                          >
                            {daysLeft === 0 ? 'Today' : `${daysLeft}d left`}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${exam.title}`}
                        onClick={() => onDeleteExam(exam.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
            )}
          </div>

          <form onSubmit={handleAddExam} className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder="Exam title (e.g., Physics Midterm)"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              required
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={examSubject}
                onChange={(e) => setExamSubject(e.target.value)}
                placeholder="Subject"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Exam Date</span>
            </button>
          </form>
        </section>
      </div>

      {/* Right Day-by-Day Adaptive Schedule Checklist */}
      <section className="lg:col-span-7 space-y-4">
        {groupedDays.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
            <CalendarDays className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Click &ldquo;Generate Adaptive Plan&rdquo; to build a personalized study checklist.
            </p>
          </div>
        ) : (
          groupedDays.map(([dateKey, group]) => {
            const totalMin = group.tasks.reduce((s, t) => s + t.durationMinutes, 0);
            const doneCount = group.tasks.filter((t) => t.completed).length;
            return (
              <div
                key={dateKey}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
              >
                <div className="flex items-center justify-between gap-2 pb-3 mb-1 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {group.dayLabel}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {dateKey} · {totalMin} min scheduled
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {doneCount}/{group.tasks.length} done
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {group.tasks.map((task) => (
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
                          className={`text-sm font-medium ${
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
                                Priority
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
