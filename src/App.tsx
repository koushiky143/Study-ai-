/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sun,
  X,
} from 'lucide-react';
import {
  AnalyticsInsight,
  ExamDate,
  Flashcard,
  FlashcardRating,
  NavTab,
  Quiz,
  QuizAttempt,
  StudyAppData,
  StudyMaterial,
  StudySessionTask,
  UserSession,
} from './types/study';
import {
  loadSession,
  loadStudyData,
  loadTheme,
  saveSession,
  saveStudyData,
  saveTheme,
} from './services/storage';
import { computeTopicMastery } from './services/studyApi';
import { LoginScreen } from './components/LoginScreen';
import { StudyLogo } from './components/StudyLogo';
import { DashboardView } from './components/views/DashboardView';
import { MaterialsView } from './components/views/MaterialsView';
import { FlashcardsView } from './components/views/FlashcardsView';
import { QuizzesView } from './components/views/QuizzesView';
import { ScheduleView } from './components/views/ScheduleView';
import { AnalyticsView } from './components/views/AnalyticsView';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  title: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', title: 'Dashboard', icon: LayoutDashboard },
  {
    id: 'materials',
    label: 'Study Materials',
    title: 'Study Materials',
    icon: BookOpen,
  },
  { id: 'flashcards', label: 'Flashcards', title: 'Flashcards', icon: Layers },
  {
    id: 'quizzes',
    label: 'Quizzes & Assessments',
    title: 'Quizzes & Assessments',
    icon: ClipboardList,
  },
  { id: 'schedule', label: 'Study Schedule', title: 'Study Schedule', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', title: 'Learning Analytics', icon: BarChart3 },
];

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => loadSession());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [data, setData] = useState<StudyAppData>(() => loadStudyData());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDeckId, setSelectedDeckId] = useState<string>('all');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveStudyData(data);
  }, [data]);

  const handleAuthenticated = (newSession: UserSession) => {
    saveSession(newSession);
    setSession(newSession);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
    setMobileMenuOpen(false);
  };

  const topicMastery = useMemo(
    () => computeTopicMastery(data.quizHistory),
    [data.quizHistory]
  );

  const weakTopics = useMemo(
    () => topicMastery.filter((t) => t.score < 70),
    [topicMastery]
  );

  const nextExamInfo = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcoming = [...data.exams]
      .filter((e) => e.date)
      .map((e) => {
        const d = new Date(`${e.date}T00:00:00`);
        const days = Math.ceil((d.getTime() - today.getTime()) / 86400000);
        return { ...e, days };
      })
      .filter((e) => e.days >= 0)
      .sort((a, b) => a.days - b.days);

    return upcoming[0] || null;
  }, [data.exams]);

  const handleMaterialGenerated = (payload: {
    material: StudyMaterial;
    flashcards: Flashcard[];
    quiz: Quiz;
  }) => {
    setData((prev) => ({
      ...prev,
      materials: [payload.material, ...prev.materials],
      flashcards: [...payload.flashcards, ...prev.flashcards],
      quizzes: [payload.quiz, ...prev.quizzes],
    }));
  };

  const handleDeleteMaterial = (materialId: string) => {
    setData((prev) => ({
      ...prev,
      materials: prev.materials.filter((m) => m.id !== materialId),
      flashcards: prev.flashcards.filter((c) => c.materialId !== materialId),
      quizzes: prev.quizzes.filter((q) => q.materialId !== materialId),
    }));
  };

  const handleRateFlashcard = (cardId: string, rating: FlashcardRating) => {
    setData((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((card) =>
        card.id === cardId
          ? {
              ...card,
              rating,
              reviewCount: card.reviewCount + 1,
              lastReviewedAt: new Date().toISOString().split('T')[0],
            }
          : card
      ),
    }));
  };

  const handleQuizCreated = (quiz: Quiz) => {
    setData((prev) => ({
      ...prev,
      quizzes: [quiz, ...prev.quizzes],
    }));
  };

  const handleQuizCompleted = (quiz: Quiz, attempt: QuizAttempt) => {
    setData((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((q) =>
        q.id === quiz.id ? { ...q, lastAttempt: attempt } : q
      ),
      quizHistory: [
        ...prev.quizHistory,
        {
          id: attempt.id,
          quizTitle: quiz.title,
          subject: quiz.subject,
          date: attempt.completedAt,
          score: attempt.score,
          topicScores: attempt.topicScores,
        },
      ],
    }));
  };

  const handleToggleTask = (taskId: string) => {
    setData((prev) => ({
      ...prev,
      schedule: prev.schedule.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      ),
    }));
  };

  const handleAddExam = (exam: ExamDate) => {
    setData((prev) => ({
      ...prev,
      exams: [...prev.exams, exam],
    }));
  };

  const handleDeleteExam = (examId: string) => {
    setData((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== examId),
    }));
  };

  const handleUpdateDailyHours = (hours: number) => {
    setData((prev) => ({ ...prev, dailyStudyHours: hours }));
  };

  const handleReplaceSchedule = (tasks: StudySessionTask[]) => {
    setData((prev) => ({ ...prev, schedule: tasks }));
  };

  const handleSaveInsight = (insight: AnalyticsInsight) => {
    setData((prev) => ({ ...prev, aiInsight: insight }));
  };

  const handlePracticeTopic = (topic: string, subject: string) => {
    const matchedMat = data.materials.find(
      (m) => m.subject.toLowerCase() === subject.toLowerCase()
    );
    const hasCardForTopic = data.flashcards.some((c) => c.topic === topic);
    if (matchedMat && hasCardForTopic) {
      setSelectedDeckId(matchedMat.id);
      setActiveTab('flashcards');
    } else {
      setActiveTab('quizzes');
    }
  };

  if (!session) {
    return <LoginScreen onAuthenticated={handleAuthenticated} />;
  }

  const activeNavMeta = NAV_ITEMS.find((i) => i.id === activeTab) || NAV_ITEMS[0];
  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 transition-[width] duration-200 sticky top-0 h-screen ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[256px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <StudyLogo className="w-8 h-8" />
            {!sidebarCollapsed && (
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                StudyAI
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((p) => !p)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={sidebarCollapsed ? item.label : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <div
            className={`flex items-center gap-3 px-2 py-2 rounded-xl ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {session.initials}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {session.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {session.email}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title={sidebarCollapsed ? 'Log Out' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[270px] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col lg:hidden"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <StudyLogo className="w-8 h-8" />
                  <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    StudyAI
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-3 px-2 py-2">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {session.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {session.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {session.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white truncate whitespace-nowrap">
              {activeNavMeta.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            {nextExamInfo && (
              <button
                type="button"
                onClick={() => setActiveTab('schedule')}
                className="hidden sm:inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span className="font-mono tabular-nums font-semibold">
                  {nextExamInfo.days}d
                </span>
                <span className="hidden md:inline text-slate-500 dark:text-slate-400">
                  until {nextExamInfo.subject} exam
                </span>
              </button>
            )}

            <button
              type="button"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('materials')}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Upload Material</span>
              <span className="sm:hidden">Upload</span>
            </button>
          </div>
        </header>

        {/* Animated Page Container */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'dashboard' && (
                <DashboardView
                  user={session}
                  data={data}
                  topicMastery={topicMastery}
                  daysUntilNextExam={nextExamInfo ? nextExamInfo.days : null}
                  nextExamTitle={nextExamInfo ? nextExamInfo.title : null}
                  onNavigate={setActiveTab}
                  onToggleTask={handleToggleTask}
                  onPracticeTopic={handlePracticeTopic}
                  isDark={isDark}
                />
              )}

              {activeTab === 'materials' && (
                <MaterialsView
                  materials={data.materials}
                  onMaterialGenerated={handleMaterialGenerated}
                  onDeleteMaterial={handleDeleteMaterial}
                  onNavigate={setActiveTab}
                  onSelectDeck={(matId) => setSelectedDeckId(matId)}
                />
              )}

              {activeTab === 'flashcards' && (
                <FlashcardsView
                  flashcards={data.flashcards}
                  materials={data.materials}
                  selectedMaterialId={selectedDeckId}
                  onSelectMaterialId={setSelectedDeckId}
                  onRateCard={handleRateFlashcard}
                />
              )}

              {activeTab === 'quizzes' && (
                <QuizzesView
                  quizzes={data.quizzes}
                  materials={data.materials}
                  weakTopics={weakTopics}
                  onQuizCreated={handleQuizCreated}
                  onQuizCompleted={handleQuizCompleted}
                />
              )}

              {activeTab === 'schedule' && (
                <ScheduleView
                  exams={data.exams}
                  materials={data.materials}
                  schedule={data.schedule}
                  dailyStudyHours={data.dailyStudyHours}
                  weakTopics={weakTopics}
                  onAddExam={handleAddExam}
                  onDeleteExam={handleDeleteExam}
                  onUpdateDailyHours={handleUpdateDailyHours}
                  onReplaceSchedule={handleReplaceSchedule}
                  onToggleTask={handleToggleTask}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsView
                  data={data}
                  topicMastery={topicMastery}
                  isDark={isDark}
                  onSaveInsight={handleSaveInsight}
                  onNavigate={setActiveTab}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
