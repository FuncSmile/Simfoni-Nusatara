import { useState } from 'react';
import { CheckCircle2, ClipboardList, Eye, HelpCircle, Scale } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ObserveGame } from './ObserveGame';
import { Compare3D } from './Compare3D';
import { QuizDragDrop } from './QuizDragDrop';
import { MiniProject } from './MiniProject';

type ActivityModule = 'hub' | 'observe' | 'compare' | 'quiz' | 'mini-project';

const CARDS = [
  {
    id: 'observe' as const,
    title: 'Ayo Mengamati Budaya Nusantara!',
    subtitle: 'Temukan ciri khas arsitektur rumah adat pada model 3D/2.5D.',
    badge: 'Pengamatan Visual',
    icon: Eye,
    accent: 'bg-terracotta text-cream',
  },
  {
    id: 'compare' as const,
    title: 'Ayo Bandingkan Keragaman Budaya!',
    subtitle: 'Bandingkan 2 budaya provinsi berdampingan beserta tabel persamaan & perbedaannya.',
    badge: 'Dual Viewport',
    icon: Scale,
    accent: 'bg-muted-blue text-cream',
  },
  {
    id: 'quiz' as const,
    title: 'Kuis Jelajah Simfoni Nusantara',
    subtitle: 'Pilihan ganda bergambar dan tantangan Drag & Drop mencocokkan wilayah.',
    badge: 'Kuis Interaktif',
    icon: HelpCircle,
    accent: 'bg-golden text-brown',
  },
  {
    id: 'mini-project' as const,
    title: 'Proyek Mini: Kenali Budaya Daerahku!',
    subtitle: 'Isi refleksi budaya keluargamu dan cetak/simpan menjadi lembar kerja PDF.',
    badge: 'Lembar Kerja A4',
    icon: ClipboardList,
    accent: 'bg-sage text-cream',
  },
];

export function ActivitiesHub() {
  const completedActivities = useAppStore((s) => s.completedActivities);
  const { playWoodTap } = useAudio();
  const [active, setActive] = useState<ActivityModule>('hub');

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto paper-surface px-4 pb-24 pt-20">
      <div className="mx-auto flex min-h-full max-w-6xl items-center">
        <div className="w-full rounded-3xl wood-frame p-3 md:p-5">
          <div className="rounded-2xl border-2 border-brown/25 bg-cream p-5 md:p-7">
            {active === 'hub' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-brown/15 pb-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-terracotta">
                      Modul Aktivitas & Tantangan IPAS
                    </p>
                    <h1 className="font-display text-2xl font-bold text-brown md:text-3xl">
                      Kotak Teka-Teki Nusantara
                    </h1>
                  </div>
                  <span className="rounded-full border-2 border-brown/25 bg-sage-soft px-3.5 py-1 text-xs font-extrabold text-brown">
                    {completedActivities.length} / 4 Aktivitas Selesai
                  </span>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {CARDS.map((card) => {
                    const Icon = card.icon;
                    const done = completedActivities.includes(card.id);
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          playWoodTap();
                          setActive(card.id);
                        }}
                        className="cursor-pointer tactile-btn flex h-full flex-col justify-between rounded-2xl border-2 border-brown/30 bg-white/90 p-5 text-left hover:bg-golden-soft/50 transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-xl border border-brown px-3 py-1 text-xs font-extrabold ${card.accent}`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              {card.badge}
                            </span>
                            {done && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-extrabold text-brown">
                                <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                                Selesai
                              </span>
                            )}
                          </div>
                          <h2 className="mt-3 font-display text-lg font-bold text-brown">
                            {card.title}
                          </h2>
                          <p className="mt-1 min-h-[2.75rem] text-xs leading-relaxed text-brown-light">
                            {card.subtitle}
                          </p>
                        </div>

                        <p className="mt-4 inline-flex items-center text-xs font-extrabold text-terracotta">
                          Mulai Aktivitas →
                        </p>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {active === 'observe' && <ObserveGame onBack={() => setActive('hub')} />}
            {active === 'compare' && <Compare3D onBack={() => setActive('hub')} />}
            {active === 'quiz' && <QuizDragDrop onBack={() => setActive('hub')} />}
            {active === 'mini-project' && <MiniProject onBack={() => setActive('hub')} />}
          </div>
        </div>
      </div>
    </div>
  );
}
