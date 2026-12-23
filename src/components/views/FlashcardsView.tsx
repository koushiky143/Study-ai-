import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  RefreshCw,
  ThumbsUp,
} from 'lucide-react';
import { Flashcard, FlashcardRating, StudyMaterial } from '../../types/study';

interface FlashcardsViewProps {
  flashcards: Flashcard[];
  materials: StudyMaterial[];
  selectedMaterialId: string;
  onSelectMaterialId: (id: string) => void;
  onRateCard: (cardId: string, rating: FlashcardRating) => void;
}

export function FlashcardsView({
  flashcards,
  materials,
  selectedMaterialId,
  onSelectMaterialId,
  onRateCard,
}: FlashcardsViewProps) {
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const deckCards = useMemo(() => {
    return flashcards.filter((c) => {
      const matMatch =
        selectedMaterialId === 'all' || c.materialId === selectedMaterialId;
      const topicMatch = topicFilter === 'all' || c.topic === topicFilter;
      return matMatch && topicMatch;
    });
  }, [flashcards, selectedMaterialId, topicFilter]);

  const availableTopics = useMemo(() => {
    const filtered =
      selectedMaterialId === 'all'
        ? flashcards
        : flashcards.filter((c) => c.materialId === selectedMaterialId);
    return Array.from(new Set(filtered.map((c) => c.topic))).sort();
  }, [flashcards, selectedMaterialId]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedMaterialId, topicFilter]);

  const safeIndex = deckCards.length > 0 ? Math.min(currentIndex, deckCards.length - 1) : 0;
  const currentCard = deckCards[safeIndex] || null;

  const goPrev = useCallback(() => {
    if (deckCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev === 0 ? deckCards.length - 1 : prev - 1));
  }, [deckCards.length]);

  const goNext = useCallback(() => {
    if (deckCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deckCards.length);
  }, [deckCards.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const handleRate = (rating: FlashcardRating) => {
    if (!currentCard) return;
    onRateCard(currentCard.id, rating);
    if (safeIndex < deckCards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex((prev) => prev + 1), 160);
    } else {
      setIsFlipped(false);
    }
  };

  const masteredCount = deckCards.filter((c) => c.rating === 'mastered').length;
  const reviewCount = deckCards.filter((c) => c.rating === 'review').length;
  const goodCount = deckCards.filter((c) => c.rating === 'good').length;
  const masteredPct =
    deckCards.length > 0 ? Math.round((masteredCount / deckCards.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="deck-select" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Study Material Deck
            </label>
            <select
              id="deck-select"
              value={selectedMaterialId}
              onChange={(e) => {
                onSelectMaterialId(e.target.value);
                setTopicFilter('all');
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="all">All Decks ({flashcards.length} cards)</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="topic-select" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Topic Filter
            </label>
            <select
              id="topic-select"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="all">All Topics</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Mastered</p>
            <p className="font-mono text-base font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {masteredCount}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Good</p>
            <p className="font-mono text-base font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
              {goodCount}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Need Review</p>
            <p className="font-mono text-base font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {reviewCount}
            </p>
          </div>
        </div>
      </section>

      {/* Progress Bar */}
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span className="tabular-nums">
            {deckCards.length > 0 ? `Card ${safeIndex + 1} of ${deckCards.length}` : '0 cards'}
          </span>
          <span className="tabular-nums font-medium text-emerald-600 dark:text-emerald-400">
            {masteredPct}% deck mastered
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${masteredPct}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card Stage */}
      {!currentCard ? (
        <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No flashcards match this filter. Try selecting another deck or uploading new study material.
          </p>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-5">
          <div
            onClick={() => setIsFlipped((prev) => !prev)}
            role="button"
            tabIndex={0}
            aria-label={isFlipped ? 'Flip card to show question' : 'Flip card to show answer'}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
            className="perspective-1200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-3xl"
          >
            <div
              className={`relative w-full min-h-[320px] sm:min-h-[350px] transition-transform duration-500 preserve-3d ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
              style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              {/* Front Face */}
              <div className="absolute inset-0 backface-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {currentCard.topic} · <span className="capitalize">{currentCard.difficulty}</span>
                  </span>
                  <span className="capitalize font-medium text-indigo-600 dark:text-indigo-400">
                    Question
                  </span>
                </div>
                <div className="my-auto py-6 text-center">
                  <p className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white leading-snug text-balance">
                    {currentCard.front}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                  <span>Click or press Space to flip</span>
                  <span className="capitalize">
                    Status: {currentCard.rating === 'review' ? 'Need Review' : currentCard.rating}
                  </span>
                </div>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border border-indigo-200 dark:border-indigo-500/40 bg-indigo-50 dark:bg-slate-800 p-8 flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between text-xs text-indigo-700/80 dark:text-indigo-300">
                  <span>{currentCard.topic}</span>
                  <span className="font-medium">Answer</span>
                </div>
                <div className="my-auto py-6 text-center">
                  <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed max-w-lg mx-auto">
                    {currentCard.back}
                  </p>
                </div>
                <div className="flex items-center justify-center text-xs text-indigo-700/70 dark:text-indigo-300/80">
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" />
                    Rate your confidence below to advance
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation + Self-Rating Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous card"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsFlipped((prev) => !prev)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isFlipped ? 'Show Question' : 'Flip Card'}
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next card"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRate('review')}
                className="px-3.5 py-2.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-xs font-semibold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Need Review</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('good')}
                className="px-3.5 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-xs font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Good</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('mastered')}
                className="px-3.5 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mastered</span>
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 dark:text-slate-500">
            Keyboard shortcuts: Space to flip · Left / Right arrows to navigate
          </p>
        </div>
      )}
    </div>
  );
}
