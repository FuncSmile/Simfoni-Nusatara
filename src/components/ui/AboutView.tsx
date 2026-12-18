import { BookOpen, Compass, Cpu, FolderOpen, Heart } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

export function AboutView() {
  const enterDiorama = useAppStore((s) => s.enterDiorama);
  const { playWoodTap } = useAudio();

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto paper-surface px-4 pb-24 pt-20">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl wood-frame p-4 md:p-6">
          <div className="rounded-2xl border-2 border-brown/25 bg-cream p-6 md:p-8">
            <p className="text-xs font-extrabold uppercase tracking-wider text-terracotta">
              Tentang Produk Edukasi
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-brown">
              Ensiklopedia Interaktif Simfoni Nusantara
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-brown">
              Simfoni Nusantara adalah media pembelajaran digital berbasis eksplorasi 3D interaktif
              untuk peserta didik <strong>Kelas IV SD (Fase B, usia 9–11 tahun)</strong> mata
              pelajaran IPAS dengan topik <em>Keragaman Budaya dan Kearifan Lokal 38 Provinsi</em>.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border-2 border-brown/20 bg-white/75 p-4">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-terracotta">
                  <Compass className="h-5 w-5" />
                  Tujuan Pembelajaran
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-brown">
                  <li>
                    • Mengenal rumah adat, pakaian tradisional, bahasa, tarian, alat musik, makanan
                    khas, dan kearifan lokal dari 38 provinsi di 7 wilayah Indonesia.
                  </li>
                  <li>
                    • Memahami hubungan antara bentuk rumah adat dengan kondisi geografis alam
                    sekitarnya.
                  </li>
                  <li>
                    • Menumbuhkan sikap bangga, toleransi, dan semangat melestarikan budaya bangsa.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border-2 border-brown/20 bg-white/75 p-4">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-terracotta">
                  <Cpu className="h-5 w-5" />
                  Konsep Visual & Ramah Perangkat
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-brown">
                  <li>
                    • Mengusung estetika <strong>Handcrafted Tactile 3D</strong> layaknya maket
                    kayu, kertas katun, dan tanah liat museum anak.
                  </li>
                  <li>
                    • Dilengkapi <strong>Mode Ringan 2.5D</strong> otomatis maupun manual agar lancar
                    di Chromebook sekolah dan ponsel kelas menengah.
                  </li>
                  <li>
                    • Progres penjelajahan 38 provinsi tersimpan otomatis di perangkat siswa.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border-2 border-brown/20 bg-white/75 p-4">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-terracotta">
                  <FolderOpen className="h-5 w-5" />
                  Arsitektur Aset Terpisah
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-brown">
                  Konten buku ensiklopedia dibaca secara dinamis dari folder terpisah{' '}
                  <code className="rounded bg-cream-dark px-1.5 py-0.5 font-mono text-[11px]">
                    public/assets/ensiklopedia/manifest.json
                  </code>
                  , sehingga tim guru atau ilustrator dapat memperbarui halaman gambar (SVG/WebP/PNG)
                  tanpa menyentuh kode aplikasi utama.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-brown/20 bg-white/75 p-4">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-terracotta">
                  <BookOpen className="h-5 w-5" />
                  Daftar Pustaka Acuan
                </h2>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-brown">
                  <li>
                    • Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI — Buku Panduan
                    IPAS Kelas IV SD Kurikulum Merdeka.
                  </li>
                  <li>
                    • Kemendikbudristek — Data Pokok Kebudayaan & Warisan Budaya Takbenda Indonesia
                    (38 Provinsi).
                  </li>
                  <li>
                    • Dokumentasi Arsitektur Vernakular Nusantara & Alat Musik Tradisional Indonesia.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-brown/15 pt-5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-brown-light">
                <Heart className="h-4 w-4 text-terracotta" />
                Dibuat untuk pembelajaran IPAS Indonesia yang hangat dan menyenangkan.
              </p>
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  enterDiorama();
                }}
                className="cursor-pointer tactile-btn rounded-2xl border-2 border-brown bg-terracotta px-5 py-2.5 text-sm font-extrabold text-cream hover:bg-terracotta-dark"
              >
                Kembali ke Meja Diorama
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
