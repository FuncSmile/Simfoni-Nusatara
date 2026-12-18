import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Printer, RotateCcw } from 'lucide-react';
import { PROVINCES } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

const STORAGE_KEY = 'simfoni_mini_project_v1';

interface ProjectForm {
  studentName: string;
  schoolClass: string;
  provinceName: string;
  familyTradition: string;
  favoriteFood: string;
  preservationAction: string;
}

const EMPTY_FORM: ProjectForm = {
  studentName: '',
  schoolClass: 'IV SD',
  provinceName: 'Jawa Tengah',
  familyTradition: '',
  favoriteFood: '',
  preservationAction: '',
};

interface MiniProjectProps {
  onBack: () => void;
}

/**
 * Activity 4: Proyek Mini — Kenali Budaya Daerahku!
 * Persisted in localStorage with A4 school worksheet Print/PDF support.
 */
export function MiniProject({ onBack }: MiniProjectProps) {
  const markActivityCompleted = useAppStore((s) => s.markActivityCompleted);
  const setSemarMessage = useAppStore((s) => s.setSemarMessage);
  const { playWoodTap, playFeedback } = useAudio();

  const [form, setForm] = useState<ProjectForm>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...EMPTY_FORM, ...JSON.parse(saved) } : EMPTY_FORM;
    } catch {
      return EMPTY_FORM;
    }
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage restrictions
    }
  }, [form]);

  const handlePrint = () => {
    playWoodTap();
    playFeedback(true);
    markActivityCompleted('mini-project');
    setSavedNotice(true);
    setSemarMessage(
      'Lembar kerja Proyek Mini siap dicetak atau disimpan sebagai PDF untuk dikumpulkan ke Bapak/Ibu Guru!',
      'celebrate'
    );
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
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
          <button
            type="button"
            onClick={() => {
              playWoodTap();
              setForm(EMPTY_FORM);
            }}
            className="cursor-pointer flex items-center gap-1 rounded-xl border border-brown/30 bg-cream px-3 py-1.5 text-xs font-bold text-brown hover:bg-golden-soft"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="cursor-pointer tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-brown bg-terracotta px-4 py-2 text-xs font-extrabold text-cream hover:bg-terracotta-dark"
          >
            <Printer className="h-4 w-4" />
            Simpan / Cetak Lembar Kerja (PDF / Print)
          </button>
        </div>
      </div>

      {/* Printable A4 Worksheet Sheet */}
      <div className="print-sheet rounded-2xl border-2 border-brown bg-white/90 p-5 md:p-7">
        <div className="border-b-2 border-brown/25 pb-4 text-center">
          <p className="text-xs font-extrabold uppercase tracking-wider text-terracotta">
            Lembar Kerja Peserta Didik (LKPD) • IPAS Kelas IV SD
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-brown">
            Proyek Mini: Kenali Budaya Daerahku!
          </h3>
          <p className="mt-1 text-xs text-brown-light">
            Ceritakan keragaman budaya di keluarga atau lingkungan daerah tempat tinggalmu.
          </p>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-extrabold text-brown">Nama Siswa</label>
            <input
              type="text"
              value={form.studentName}
              onChange={(e) => setForm({ ...form, studentName: e.target.value })}
              placeholder="Contoh: Bintang Pratama"
              className="w-full rounded-xl border-2 border-brown/25 bg-cream/40 px-3 py-2 text-sm font-semibold text-brown focus:border-terracotta focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-extrabold text-brown">Kelas / Sekolah</label>
            <input
              type="text"
              value={form.schoolClass}
              onChange={(e) => setForm({ ...form, schoolClass: e.target.value })}
              placeholder="IV A - SDN Nusantara"
              className="w-full rounded-xl border-2 border-brown/25 bg-cream/40 px-3 py-2 text-sm font-semibold text-brown focus:border-terracotta focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-extrabold text-brown">Asal Provinsi</label>
            <select
              value={form.provinceName}
              onChange={(e) => setForm({ ...form, provinceName: e.target.value })}
              className="w-full rounded-xl border-2 border-brown/25 bg-cream/40 px-3 py-2 text-sm font-semibold text-brown focus:border-terracotta focus:outline-none"
            >
              {PROVINCES.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-extrabold text-brown">
              1. Bahasa daerah, pakaian adat, atau tradisi baik apa yang masih dilakukan di keluargamu?
            </label>
            <textarea
              rows={3}
              value={form.familyTradition}
              onChange={(e) => setForm({ ...form, familyTradition: e.target.value })}
              placeholder="Tuliskan cerita singkatmu di sini..."
              className="w-full rounded-xl border-2 border-brown/25 bg-cream/40 p-3 text-sm text-brown focus:border-terracotta focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-extrabold text-brown">
              2. Apa makanan khas atau kesenian (tari/alat musik) daerahmu yang paling kamu sukai? Mengapa?
            </label>
            <textarea
              rows={3}
              value={form.favoriteFood}
              onChange={(e) => setForm({ ...form, favoriteFood: e.target.value })}
              placeholder="Ceritakan alasanmu menyukainya..."
              className="w-full rounded-xl border-2 border-brown/25 bg-cream/40 p-3 text-sm text-brown focus:border-terracotta focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-extrabold text-brown">
              3. Bagaimana caramu ikut melestarikan budaya daerah tersebut bersama teman-teman?
            </label>
            <textarea
              rows={3}
              value={form.preservationAction}
              onChange={(e) => setForm({ ...form, preservationAction: e.target.value })}
              placeholder="Contoh: Memakai batik ke sekolah, belajar menari daerah, dan menghargai teman..."
              className="w-full rounded-xl border-2 border-brown/25 bg-cream/40 p-3 text-sm text-brown focus:border-terracotta focus:outline-none"
            />
          </div>
        </div>

        {savedNotice && (
          <p className="no-print mt-4 flex items-center gap-1.5 text-xs font-bold text-sage">
            <CheckCircle2 className="h-4 w-4" />
            Jawabanmu tersimpan otomatis di perangkat ini.
          </p>
        )}
      </div>
    </div>
  );
}
