import { DragEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  Flashcard,
  NavTab,
  Quiz,
  QuizQuestionType,
  StudyMaterial,
} from '../../types/study';
import { SAMPLE_NOTE_FOR_UPLOAD } from '../../data/sampleData';
import { studyApi } from '../../services/studyApi';

interface MaterialsViewProps {
  materials: StudyMaterial[];
  onMaterialGenerated: (payload: {
    material: StudyMaterial;
    flashcards: Flashcard[];
    quiz: Quiz;
  }) => void;
  onDeleteMaterial: (materialId: string) => void;
  onNavigate: (tab: NavTab) => void;
  onSelectDeck: (materialId: string) => void;
}

export function MaterialsView({
  materials,
  onMaterialGenerated,
  onDeleteMaterial,
  onNavigate,
  onSelectDeck,
}: MaterialsViewProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [notesText, setNotesText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    mimeType: string;
    base64?: string;
    sourceType: 'pdf' | 'txt';
  } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [flashcardCount, setFlashcardCount] = useState(8);
  const [quizCount, setQuizCount] = useState(6);
  const [quizFormats, setQuizFormats] = useState<QuizQuestionType[]>([
    'mcq',
    'true_false',
    'short_answer',
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activeMaterialId, setActiveMaterialId] = useState<string>(materials[0]?.id || '');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeMaterial =
    materials.find((m) => m.id === activeMaterialId) || materials[0] || null;

  const toggleFormat = (fmt: QuizQuestionType) => {
    setQuizFormats((prev) => {
      if (prev.includes(fmt)) {
        if (prev.length === 1) return prev;
        return prev.filter((f) => f !== fmt);
      }
      return [...prev, fmt];
    });
  };

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isTxt =
      file.type.startsWith('text/') ||
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.md');

    if (!isPdf && !isTxt) {
      setErrorMsg('Unsupported file type. Please upload a PDF, TXT, or Markdown file.');
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setErrorMsg('File exceeds 12 MB limit. Please upload a smaller study document.');
      return;
    }

    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    }

    if (isTxt) {
      const text = await file.text();
      setNotesText(text);
      setSelectedFile({ name: file.name, mimeType: 'text/plain', sourceType: 'txt' });
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        setSelectedFile({
          name: file.name,
          mimeType: 'application/pdf',
          base64,
          sourceType: 'pdf',
        });
      };
      reader.onerror = () => {
        setErrorMsg('Failed to read the PDF file. Please try again.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleLoadSample = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSelectedFile(null);
    setTitle(SAMPLE_NOTE_FOR_UPLOAD.title);
    setSubject(SAMPLE_NOTE_FOR_UPLOAD.subject);
    setNotesText(SAMPLE_NOTE_FOR_UPLOAD.text);
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedFile?.base64 && notesText.trim().length < 30) {
      setErrorMsg(
        'Please upload a PDF/TXT file or paste at least a short paragraph of study notes (30+ characters).'
      );
      return;
    }

    setIsProcessing(true);
    try {
      const result = await studyApi.processMaterial({
        title: title.trim() || selectedFile?.name || 'Untitled Study Notes',
        subject: subject.trim() || 'General Studies',
        content: notesText.trim(),
        fileBase64: selectedFile?.base64,
        fileMimeType: selectedFile?.mimeType,
        fileName: selectedFile?.name || 'pasted-notes.txt',
        sourceType: selectedFile?.sourceType || 'notes',
        flashcardCount,
        quizCount,
        quizFormats,
      });

      onMaterialGenerated(result);
      setActiveMaterialId(result.material.id);
      setSuccessMsg(
        `Generated summary, ${result.flashcards.length} flashcards, and ${result.quiz.questions.length} quiz questions for "${result.material.title}".`
      );
      setTitle('');
      setSubject('');
      setNotesText('');
      setSelectedFile(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Something went wrong while analyzing your study material.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload & AI Generator Panel */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Upload Study Material
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Drop a PDF, TXT file, or paste lecture notes to generate summaries, flashcards, and quizzes with Gemini.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            disabled={isProcessing}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            Load Sample Material
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Dropzone + Notes */}
          <div className="lg:col-span-7 space-y-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
                  : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500/60 bg-slate-50/60 dark:bg-slate-800/40'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
              <div className="mx-auto w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 flex items-center justify-center mb-3">
                <Upload className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              {selectedFile ? (
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                    Ready to process · Click to replace file
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Drag &amp; drop a PDF or TXT file, or click to browse
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Supports PDF, TXT, and Markdown notes up to 12 MB
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="notes-textarea"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Or paste lecture notes directly
              </label>
              <textarea
                id="notes-textarea"
                rows={5}
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Paste chapter excerpts, formulas, definitions, or lecture transcripts here..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 resize-y"
              />
            </div>
          </div>

          {/* Right: Metadata & Generation Settings */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label
                htmlFor="mat-title"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Document Title
              </label>
              <input
                id="mat-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Thermodynamics & Entropy"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              />
            </div>

            <div>
              <label
                htmlFor="mat-subject"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Subject
              </label>
              <input
                id="mat-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Physics, Biology, History"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="fc-count"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Flashcards: <span className="font-mono tabular-nums">{flashcardCount}</span>
                </label>
                <input
                  id="fc-count"
                  type="range"
                  min={4}
                  max={16}
                  value={flashcardCount}
                  onChange={(e) => setFlashcardCount(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label
                  htmlFor="qz-count"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Quiz Questions: <span className="font-mono tabular-nums">{quizCount}</span>
                </label>
                <input
                  id="qz-count"
                  type="range"
                  min={3}
                  max={12}
                  value={quizCount}
                  onChange={(e) => setQuizCount(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                Quiz Formats to Include
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'mcq', label: 'Multiple Choice' },
                    { id: 'true_false', label: 'True / False' },
                    { id: 'short_answer', label: 'Short Answer' },
                  ] as const
                ).map((fmt) => {
                  const selected = quizFormats.includes(fmt.id);
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => toggleFormat(fmt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={isProcessing}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Summary, Cards &amp; Quiz...</span>
                </>
              ) : (
                <span>Generate Study Kit with AI</span>
              )}
            </button>
          </div>
        </div>

        {/* Status Messages */}
        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 flex items-start gap-2.5 text-sm text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </section>

      {/* Materials Library + Structured Summary Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Your Library
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {materials.length} items
            </span>
          </div>

          {materials.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 p-4 text-center">
              Upload your first document above to start building summaries.
            </p>
          ) : (
            <div className="space-y-1.5">
              {materials.map((mat) => {
                const selected = activeMaterial?.id === mat.id;
                return (
                  <div
                    key={mat.id}
                    className={`group rounded-xl p-3 flex items-start gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-indigo-50 dark:bg-indigo-500/15'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                    onClick={() => setActiveMaterialId(mat.id)}
                  >
                    <FileText
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        selected
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium truncate ${
                          selected
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {mat.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {mat.subject} · {mat.uploadedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${mat.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteMaterial(mat.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Structured Summary Viewer */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          {!activeMaterial ? (
            <div className="py-12 text-center">
              <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Select a study material to read its structured AI summary.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeMaterial.subject} · {activeMaterial.fileName} ·{' '}
                    <span className="tabular-nums">
                      {activeMaterial.wordCount.toLocaleString()} words
                    </span>
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {activeMaterial.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDeck(activeMaterial.id);
                      onNavigate('flashcards');
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Open Flashcards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('quizzes')}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-medium text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span>Take Quiz</span>
                  </button>
                </div>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                  Executive Summary
                </h4>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeMaterial.summary.overview}
                </p>
              </div>

              <div className="space-y-4">
                {activeMaterial.summary.sections.map((section) => (
                  <div
                    key={section.heading}
                    className="pt-4 border-t border-slate-100 dark:border-slate-800"
                  >
                    <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2">
                      {section.heading}
                    </h4>
                    <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {activeMaterial.summary.definitions.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
                    Key Definitions
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeMaterial.summary.definitions.map((def) => (
                      <div
                        key={def.term}
                        className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5"
                      >
                        <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                          {def.term}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {def.definition}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeMaterial.summary.keyTakeaways.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2">
                    Exam Takeaways
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                    {activeMaterial.summary.keyTakeaways.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
