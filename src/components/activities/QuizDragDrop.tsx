import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { ArrowLeft, Award, CheckCircle2, GripVertical, Sparkles, XCircle } from 'lucide-react';
import { ACTIVITIES, REGIONS, getProvinceById } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ProvinceIllustration } from '../lite/ProvinceIllustration';
import type { QuizMatchItem } from '../../types/schema';

interface QuizDragDropProps {
  onBack: () => void;
}

function DraggableCard({
  item,
  selected,
  onSelectTap,
}: {
  item: QuizMatchItem;
  selected: boolean;
  onSelectTap: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onSelectTap}
      className={`cursor-grab active:cursor-grabbing rounded-2xl border-2 p-3 transition-shadow ${
        isDragging
          ? 'border-terracotta bg-golden-soft shadow-xl'
          : selected
            ? 'border-terracotta bg-golden-soft shadow-md'
            : 'border-brown/30 bg-white/90 hover:bg-golden-soft/50'
      }`}
    >
      <div className="flex items-start gap-2">
        <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-brown-light" />
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-terracotta">
            {item.category}
          </p>
          <p className="font-display text-sm font-bold text-brown">{item.label}</p>
          <p className="mt-0.5 text-xs text-brown-light">{item.clue}</p>
        </div>
      </div>
    </div>
  );
}

function DroppableRegion({
  regionId,
  regionName,
  color,
  placedItems,
  onTapPlace,
  hasSelectedCard,
}: {
  regionId: string;
  regionName: string;
  color: string;
  placedItems: QuizMatchItem[];
  onTapPlace: () => void;
  hasSelectedCard: boolean;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: regionId });

  return (
    <div
      ref={setNodeRef}
      onClick={onTapPlace}
      className={`rounded-2xl border-2 p-3 transition-colors ${
        isOver
          ? 'border-terracotta bg-golden-soft'
          : hasSelectedCard
            ? 'cursor-pointer border-dashed border-terracotta bg-cream hover:bg-golden-soft/60'
            : 'border-brown/25 bg-cream/85'
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className="h-3.5 w-3.5 rounded-full border border-brown"
          style={{ backgroundColor: color }}
        />
        <span className="font-display text-sm font-bold text-brown">{regionName}</span>
      </div>
      <div className="mt-2 space-y-1">
        {placedItems.length === 0 ? (
          <p className="text-[11px] italic text-brown-light">
            {hasSelectedCard ? 'Ketuk di sini untuk meletakkan kartu' : 'Seret kartu ke sini'}
          </p>
        ) : (
          placedItems.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-1 rounded-lg border border-sage bg-sage-soft px-2 py-1 text-[11px] font-bold text-brown"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sage" />
              <span>{p.label}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/**
 * Activity 3: Kuis Jelajah Simfoni Nusantara
 * Part A: Illustrated Multiple Choice (8 questions)
 * Part B: Drag-and-Drop Culture-to-Region Matching (@dnd-kit/core + tap accessibility)
 */
export function QuizDragDrop({ onBack }: QuizDragDropProps) {
  const markActivityCompleted = useAppStore((s) => s.markActivityCompleted);
  const setSemarMessage = useAppStore((s) => s.setSemarMessage);
  const { playWoodTap, playFeedback } = useAudio();

  const [phase, setPhase] = useState<'mcq' | 'match' | 'summary'>('mcq');
  const [mcqIdx, setMcqIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [mcqScore, setMcqScore] = useState(0);

  const [remainingIds, setRemainingIds] = useState<string[]>(() =>
    ACTIVITIES.quizMatch.map((m) => m.id)
  );
  const [placedMap, setPlacedMap] = useState<Record<string, QuizMatchItem[]>>({});
  const [selectedTapId, setSelectedTapId] = useState<string | null>(null);
  const [matchErrors, setMatchErrors] = useState(0);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } })
  );

  const questions = ACTIVITIES.quizMCQ;
  const currentQ = questions[mcqIdx];
  const currentQProvince = getProvinceById(currentQ?.provinceId ?? null);

  const handlePickMCQ = (optIdx: number) => {
    if (pickedOption !== null || !currentQ) return;
    setPickedOption(optIdx);
    const isCorrect = optIdx === currentQ.correctIndex;
    playFeedback(isCorrect);
    if (isCorrect) {
      setMcqScore((s) => s + 1);
      setSemarMessage(`Benar! ${currentQ.explanation}`, 'celebrate');
    } else {
      setSemarMessage(`Belum tepat. ${currentQ.explanation}`, 'thinking');
    }
  };

  const handleNextMCQ = () => {
    playWoodTap();
    if (mcqIdx < questions.length - 1) {
      setMcqIdx((i) => i + 1);
      setPickedOption(null);
    } else {
      setPhase('match');
      setSemarMessage(
        'Hebat! Sekarang cocokkan kartu budaya dengan wilayah kepulauannya ya!',
        'happy'
      );
    }
  };

  const attemptPlace = (itemId: string, regionId: string) => {
    const item = ACTIVITIES.quizMatch.find((m) => m.id === itemId);
    if (!item) return;

    if (item.regionId === regionId) {
      playFeedback(true);
      const nextRemaining = remainingIds.filter((id) => id !== itemId);
      setRemainingIds(nextRemaining);
      setPlacedMap((prev) => ({
        ...prev,
        [regionId]: [...(prev[regionId] ?? []), item],
      }));
      setSelectedTapId(null);
      setSemarMessage(`Tepat sekali! ${item.label} memang berasal dari wilayah tersebut!`, 'celebrate');

      if (nextRemaining.length === 0) {
        markActivityCompleted('quiz');
        setPhase('summary');
      }
    } else {
      playFeedback(false);
      setMatchErrors((e) => e + 1);
      setSemarMessage(`Coba baca petunjuknya lagi: "${item.clue}"`, 'thinking');
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    attemptPlace(String(active.id), String(over.id));
  };

  const remainingItems = ACTIVITIES.quizMatch.filter((m) => remainingIds.includes(m.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playWoodTap();
            onBack();
          }}
          className="cursor-pointer flex items-center gap-1.5 rounded-xl border-2 border-brown bg-cream px-3 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft"
        >
          <ArrowLeft className="h-4 w-4" />
          Daftar Aktivitas
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-extrabold ${
              phase === 'mcq'
                ? 'border-brown bg-terracotta text-cream'
                : 'border-brown/25 bg-cream text-brown'
            }`}
          >
            Bagian 1: Pilihan Ganda
          </span>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-extrabold ${
              phase === 'match'
                ? 'border-brown bg-terracotta text-cream'
                : 'border-brown/25 bg-cream text-brown'
            }`}
          >
            Bagian 2: Cocokkan Wilayah
          </span>
        </div>
      </div>

      {/* PART A: MULTIPLE CHOICE */}
      {phase === 'mcq' && currentQ && (
        <div className="grid gap-4 rounded-2xl border-2 border-brown/25 bg-white/85 p-5 lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-brown/20 bg-cream-dark/50 p-4 lg:col-span-5">
            {currentQProvince && (
              <ProvinceIllustration
                modelType={currentQProvince.showcase3D.modelType}
                accentColor={currentQProvince.showcase3D.accentColor}
                roofColor={currentQProvince.showcase3D.roofColor}
                className="h-48 w-full"
              />
            )}
            <p className="mt-2 text-xs font-bold text-brown-light">
              Soal {mcqIdx + 1} dari {questions.length} • Skor Sementara: {mcqScore}
            </p>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <h3 className="font-display text-lg font-bold text-brown">
                {currentQ.question}
              </h3>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {currentQ.options.map((opt, idx) => {
                  const isPicked = pickedOption === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let style =
                    'border-brown/30 bg-cream hover:bg-golden-soft text-brown';
                  if (pickedOption !== null) {
                    if (isCorrect) style = 'border-sage bg-sage-soft text-brown';
                    else if (isPicked) style = 'border-terracotta bg-terracotta/20 text-brown';
                    else style = 'border-brown/15 bg-white/50 text-brown-light';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={pickedOption !== null}
                      onClick={() => handlePickMCQ(idx)}
                      className={`cursor-pointer flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-bold transition-colors ${style}`}
                    >
                      <span>{opt}</span>
                      {pickedOption !== null && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 text-sage shrink-0" />
                      )}
                      {pickedOption !== null && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 text-terracotta shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null && (
                <div className="mt-4 rounded-xl border-2 border-golden bg-golden-soft/75 p-3">
                  <p className="text-xs font-extrabold text-brown">Penjelasan Semar:</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-brown">
                    {currentQ.explanation}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={pickedOption === null}
                onClick={handleNextMCQ}
                className="cursor-pointer tactile-btn rounded-2xl border-2 border-brown bg-terracotta px-5 py-2.5 text-sm font-extrabold text-cream hover:bg-terracotta-dark disabled:opacity-45"
              >
                {mcqIdx < questions.length - 1
                  ? 'Soal Berikutnya'
                  : 'Lanjut ke Tantangan Drag & Drop'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PART B: DRAG & DROP REGION MATCHING */}
      {phase === 'match' && (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="rounded-2xl border-2 border-brown/25 bg-white/85 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-brown">
                  Cocokkan Warisan Budaya ke Wilayahnya!
                </h3>
                <p className="text-xs text-brown-light">
                  Seret kartu budaya ke kotak wilayah yang tepat (atau ketuk kartu lalu ketuk
                  wilayah tujuannya).
                </p>
              </div>
              <span className="rounded-full bg-golden-soft px-3 py-1 text-xs font-extrabold text-brown">
                Tersisa {remainingItems.length} Kartu
              </span>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-5">
                {remainingItems.map((item) => (
                  <DraggableCard
                    key={item.id}
                    item={item}
                    selected={selectedTapId === item.id}
                    onSelectTap={() => {
                      playWoodTap();
                      setSelectedTapId((prev) => (prev === item.id ? null : item.id));
                    }}
                  />
                ))}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7">
                {REGIONS.map((reg) => (
                  <DroppableRegion
                    key={reg.id}
                    regionId={reg.id}
                    regionName={reg.shortName}
                    color={reg.color}
                    placedItems={placedMap[reg.id] ?? []}
                    hasSelectedCard={selectedTapId !== null}
                    onTapPlace={() => {
                      if (selectedTapId) {
                        attemptPlace(selectedTapId, reg.id);
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </DndContext>
      )}

      {/* SUMMARY CELEBRATION */}
      {phase === 'summary' && (
        <div className="rounded-3xl border-2 border-brown bg-cream p-6 text-center shadow-lg md:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-brown bg-golden">
            <Award className="h-9 w-9 text-brown" />
          </div>
          <h3 className="mt-3 font-display text-2xl font-bold text-brown">
            Selamat! Kuis Jelajah Selesai!
          </h3>
          <p className="mt-2 text-sm text-brown">
            Skor Pilihan Ganda: <strong>{mcqScore} / {questions.length}</strong> • Percobaan
            Drag & Drop selesai ({matchErrors} salah tebak).
          </p>
          <p className="mt-2 text-xs font-semibold text-terracotta">
            Semar bangga dengan semangat belajarmu mengenal 7 wilayah Nusantara!
          </p>
          <button
            type="button"
            onClick={() => {
              playWoodTap();
              onBack();
            }}
            className="cursor-pointer tactile-btn mt-5 inline-flex items-center gap-2 rounded-2xl border-2 border-brown bg-terracotta px-6 py-3 text-sm font-extrabold text-cream hover:bg-terracotta-dark"
          >
            <Sparkles className="h-4 w-4" />
            Kembali ke Menu Aktivitas
          </button>
        </div>
      )}
    </div>
  );
}
