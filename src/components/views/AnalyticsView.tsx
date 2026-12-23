import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, ArrowRight, Loader2, RefreshCw, TrendingUp } from 'lucide-react';
import { AnalyticsInsight, NavTab, StudyAppData } from '../../types/study';
import { studyApi, TopicMasteryStat } from '../../services/studyApi';

interface AnalyticsViewProps {
  data: StudyAppData;
  topicMastery: TopicMasteryStat[];
  isDark: boolean;
  onSaveInsight: (insight: AnalyticsInsight) => void;
  onNavigate: (tab: NavTab) => void;
}

export function AnalyticsView({
  data,
  topicMastery,
  isDark,
  onSaveInsight,
  onNavigate,
}: AnalyticsViewProps) {
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  const avgScore =
    data.quizHistory.length > 0
      ? Math.round(
          data.quizHistory.reduce((s, q) => s + q.score, 0) / data.quizHistory.length
        )
      : 0;
  const totalMinutes = data.studyMetrics.reduce((s, m) => s + m.minutes, 0);
  const totalTasks = data.schedule.length;
  const completedTasks = data.schedule.filter((t) => t.completed).length;
  const completionRate =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const weakTopics = topicMastery.filter((t) => t.score < 70);

  const scoreTrendData = data.quizHistory.map((q) => ({
    date: new Date(`${q.date}T00:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    score: q.score,
    title: q.quizTitle,
  }));

  const topicChartData = topicMastery.map((t) => ({
    name: t.topic.length > 18 ? `${t.topic.slice(0, 16)}…` : t.topic,
    fullTopic: t.topic,
    score: t.score,
    subject: t.subject,
  }));

  const handleRefreshInsight = async () => {
    setInsightError(null);
    setLoadingInsight(true);
    try {
      const insight = await studyApi.generateAnalyticsInsight({
        averageScore: avgScore,
        totalStudyMinutes: totalMinutes,
        completionRate,
        topicMastery,
        weakTopics,
      });
      onSaveInsight(insight);
    } catch (err) {
      setInsightError(
        err instanceof Error
          ? err.message
          : 'Could not generate AI coaching insights right now.'
      );
    } finally {
      setLoadingInsight(false);
    }
  };

  const nextTopicFallback = weakTopics[0]?.topic || topicMastery[0]?.topic || 'Your latest material';
  const defaultHeadline =
    avgScore >= 80
      ? `Strong momentum at ${avgScore}% average quiz accuracy — keep reinforcing ${nextTopicFallback} to lock in full exam readiness.`
      : `Your current quiz average is ${avgScore}%. Focusing your next session on ${nextTopicFallback} offers the highest score lift.`;

  const gridColor = isDark ? '#1E293B' : '#F1F5F9';
  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    fontSize: '12px',
    color: isDark ? '#F1F5F9' : '#0F172A',
  };

  return (
    <div className="space-y-6">
      {/* Actionable AI Insight Callout */}
      <section className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <TrendingUp className="w-4 h-4" />
              <span>Study Coaching Summary</span>
            </div>
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug">
              {data.aiInsight?.headline || defaultHeadline}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              Average score: {avgScore}% · Weekly study time: {(totalMinutes / 60).toFixed(1)} hrs · Schedule completion: {completionRate}% · Next recommended topic: <span className="font-semibold text-indigo-700 dark:text-indigo-300">{data.aiInsight?.nextTopic || nextTopicFallback}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={loadingInsight}
            onClick={() => void handleRefreshInsight()}
            className="px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/40 bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-slate-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {loadingInsight ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>Refresh AI Insights</span>
          </button>
        </div>

        {insightError && (
          <div className="mt-3 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{insightError}</span>
          </div>
        )}

        {data.aiInsight?.recommendations && data.aiInsight.recommendations.length > 0 && (
          <div className="mt-5 pt-4 border-t border-indigo-200/60 dark:border-indigo-500/20 grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.aiInsight.recommendations.map((rec, i) => (
              <div key={i} className="rounded-xl bg-white/80 dark:bg-slate-900/70 p-3.5">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {rec.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {rec.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quiz Score Trend Line Chart */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Quiz Score Trends
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Assessment accuracy over time
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scoreTrendData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisColor, fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisColor, fontSize: 12 }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown) => [`${value}%`, 'Score']}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#4F46E5' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Mastery by Topic Bar Chart */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Mastery by Topic
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Emerald ≥ 80% · Amber 70–79% · Rose &lt; 70%
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quizzes')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Practice</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topicChartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisColor, fontSize: 12 }}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisColor, fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown) => [`${value}%`, 'Mastery']}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={20}>
                  {topicChartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.score >= 80
                          ? '#10B981'
                          : entry.score >= 70
                            ? '#D97706'
                            : '#E11D48'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Study Time & Completion Rate */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Weekly Study Time &amp; Completion Rate
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Minutes invested daily across active decks and assessments
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs">
            <div>
              <p className="text-slate-500 dark:text-slate-400">Total This Week</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {(totalMinutes / 60).toFixed(1)} hrs
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Task Completion</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {completionRate}%
              </p>
            </div>
          </div>
        </div>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.studyMetrics}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: axisColor, fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: axisColor, fontSize: 12 }}
                tickFormatter={(v) => `${v}m`}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: unknown) => [`${value} min`, 'Study Time']}
              />
              <Bar dataKey="minutes" fill="#6366F1" radius={[6, 6, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
