# Technical Product Requirements Document (PRD)

## Website Ensiklopedia Interaktif 3D: Simfoni Nusantara

| Atribut | Spesifikasi |
| :--- | :--- |
| **Nama Produk** | Ensiklopedia Interaktif Simfoni Nusantara |
| **Versi Dokumen** | 1.0 (Technical Architecture & 3D Production Spec) |
| **Target Pengguna** | Peserta Didik Kelas IV SD (Fase B, usia 9–11 tahun) & Guru IPAS |
| **Kurikulum Acuan** | IPAS Kelas IV SD — Keragaman Budaya dan Kearifan Lokal (38 Provinsi) |
| **Konsep Visual** | *Handcrafted Tactile 3D* (Diorama Maket Nusantara — Anti-AI Slop) |
| **Platform Target** | Web Desktop, Chromebook Sekolah, Tablet, dan Smartphone (PWA-ready) |

---

## 1. Ringkasan Eksekutif & Tujuan Produk

**Simfoni Nusantara** adalah aplikasi web pembelajaran berbasis eksplorasi 3D interaktif yang mengajak siswa Kelas IV SD menjelajahi keragaman budaya dari 38 provinsi di Indonesia bersama **Semar** sebagai pemandu.

Berbeda dari web 3D generik yang berat atau penuh efek visual artifisial (*AI slop*), arsitektur ini menggabungkan **diorama 3D bergaya maket kerajinan tangan** (kayu ukir, kertas katun, tanah liat) dengan **panel cerita 2D yang ramah baca** dan **sistem aset ensiklopedia terpisah** (`assets/ensiklopedia/`) agar konten materi dapat diperbarui secara independen tanpa mengubah kode aplikasi utama.

### Tujuan Utama

1. **Pedagogis:** Mempermudah pemahaman siswa mengenai rumah adat, pakaian tradisional, bahasa, tarian, alat musik, makanan khas, tradisi, dan kearifan lokal di 38 provinsi secara proporsional.
2. **Pengalaman Pengguna (UX):** Memangkas navigasi berlapis menjadi alur eksplorasi spasial yang intuitif (maksimal 2–3 klik menuju materi provinsi).
3. **Teknis:** Menjalankan pengalaman WebGL 3D secara mulus pada perangkat sekolah kelas menengah (Chromebook/Android) dengan mekanisme *graceful fallback* ke Mode Ringan 2.5D/Teks.

---

## 2. Standar Art Direction & Kontrak Anti-AI Slop

Seluruh aset 3D, tekstur, shader, dan antarmuka wajib mematuhi spesifikasi berikut untuk menjaga konsistensi estetika museum/buku cerita:

### A. Palet Warna Resmi

| Peran Warna | Nama Palet | Kode Hex | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Latar & Kertas** | Cream | `#F6EFE2` | Latar panel baca 2D, kertas flipbook, kartu UI |
| **Aksen Utama** | Terracotta | `#C86446` | Tombol CTA, aksen atap/gerabah, highlight wilayah |
| **Sorotan / Fokus** | Golden Yellow | `#E3B23C` | Lampu *blencong*, pin provinsi aktif, badge pencapaian |
| **Elemen Alam** | Sage Green | `#7A9A7E` | Vegetasi maket kertas lipat, indikator benar |
| **Perairan** | Muted Blue | `#5C8299` | Permukaan laut diorama, aksen informatif |
| **Teks & Kayu** | Warm Brown | `#4A3525` | Tipografi utama, rangka meja diorama, border UI |

### B. Aturan Material, Pencahayaan, & Animasi

* **Permukaan Matte (Non-Plastik):** Nilai `roughness` material 3D wajib berada di rentang `0.75 – 0.95` dan `metalness` di `0.0 – 0.15` (kecuali aksen kuningan gamelan/keris). Dilarang menggunakan *post-processing bloom* berlebihan, efek neon, atau *glassmorphism* gelap.
* **Tekstur Otentik:** Gunakan peta tekstur kertas cat air, serat kayu, dan tanah liat. Motif batik/tenun wajib bersumber dari aset vektor/SVG pola tradisional asli yang di-bake ke tekstur—dilarang menggunakan tekstur motif hasil *generative AI*.
* **Pencahayaan:** Gunakan *baked ambient occlusion* dan kombinasi `HemisphereLight` + `DirectionalLight` hangat (`#FFF1D6`) untuk meniru cahaya matahari pagi di atas meja kerja.
* **Karakter Semar (Wayang-Craft 3D):**
  * Mempertahankan siluet dan detail tatah sungging wayang kulit dalam wujud figur 3D tipis berlapis kayu/kulit (*paper-craft diorama*).
  * Menggunakan **Stepped Animation (12–15 FPS)** pada *mixer* animasi agar terasa seperti *stop-motion* artisanal dan menghindari kesan kaku/robotik.

---

## 3. Alur Pengguna (*User Flow*) & State Machine

Navigasi dipusatkan pada satu ruang utama (**Meja Diorama Nusantara**) yang menyatukan fungsi *Lobby*, *Beranda*, dan *Peta Interaktif*.

### Alur Utama (Happy Path)

1. **Preloader & Deteksi Perangkat:** Sistem mengecek kapabilitas WebGL/GPU (`detect-gpu`), memuat aset inti (Semar + Meja Diorama), dan menawarkan tombol aktivasi audio.
2. **Adegan Pembuka (Real-Time 3D Opening — *Skippable*):**
   * Kamera menghadap *kelir* (layar wayang kain) dengan siluet Semar dan cahaya lampu *blencong*.
   * Narasi singkat + alunan gamelan memperkenalkan Nusantara.
   * Kamera melakukan *orbit* ke belakang layar; siluet Semar melingkar/mengembang menjadi figur 3D *wayang-craft*.
   * Tombol **"Lewati (Skip)"** selalu tersedia di pojok kanan atas.
3. **Meja Diorama Nusantara (Beranda + Peta 7 Wilayah):**
   * Kamera menukik (*dolly-in*) ke atas meja kayu berisi kepulauan Indonesia 3D yang dibagi menjadi **7 klaster wilayah**: *Sumatra, Jawa, Bali & Nusa Tenggara, Kalimantan, Sulawesi, Maluku, Papua*.
   * Di pinggir meja terdapat objek fisik interaktif sekaligus *top navbar*: **Jelajah 38 Provinsi**, **Ensiklopedia** (objek Buku Terbuka), **Aktivitas** (objek Kotak Teka-Teki Kayu), dan **Tentang**.
   * Tersedia tombol **"Daftar Wilayah & Provinsi"** (aksesibilitas teks) bagi siswa yang kesulitan memakai peta 3D.
4. **Lapis 2 — Zoom-In Wilayah (7 Klaster):**
   * Saat wilayah di-*hover*/sentuh, pulau sedikit terangkat (*pop-up*) dengan bunyi instrumen khas wilayah.
   * Saat diklik, kamera *zoom-in* ke wilayah tersebut dan memunculkan **pin kayu** untuk setiap provinsi di wilayah itu + daftar kartu provinsi di sisi layar.
5. **Lapis 3 — Halaman Eksplorasi Provinsi (38 Provinsi):**
   * Tampilan terbagi dua (*split layout* di desktop, vertikal di mobile):
     * **Kiri (60% — Meja Pamer 3D):** *Turntable pedestal* berisi 1–2 model 3D ikonik provinsi (rumah adat/alat musik/ikon budaya) yang bisa diputar 360°, di-*zoom*, dan memiliki 3–5 titik *hotspot* interaktif.
     * **Kanan (40% — Panel Cerita 2D):** Tab materi terstruktur (Gambaran Umum & Geografis, Rumah & Pakaian Adat, Bahasa & Tarian, Alat Musik & Makanan Khas, Tradisi & Kearifan Lokal) plus kartu **"Tahukah Kamu?"** / **"Temukan Keunikannya!"**.
6. **Cabang Fitur Lainnya:**
   * **Ensiklopedia:** Membuka *3D Flipbook* (desktop: 2 halaman berdampingan) atau *2D Swipe Reader* (mobile: 1 halaman) yang membaca aset langsung dari folder `public/assets/ensiklopedia/`.
   * **Aktivitas:** Membuka 4 sub-modul interaktif dengan umpan balik langsung dari Semar.
   * **Tentang Simfoni Nusantara:** Halaman statis bersih berisi tujuan pembelajaran, profil pengembang, dan daftar pustaka.

### Global App State (Zustand)

* `appMode`: `'3d' | 'lite-2d'` (otomatis atau dipilih manual oleh pengguna)
* `currentView`: `'opening' | 'diorama' | 'region' | 'province' | 'encyclopedia' | 'activities' | 'about'`
* `activeRegionId`: `string | null` (1 dari 7 wilayah)
* `activeProvinceId`: `string | null` (1 dari 38 provinsi)
* `semarState`: `{ visible: boolean, mood: 'idle' | 'happy' | 'thinking' | 'celebrate', dialogueKey: string }`
* `audioMuted`: `boolean`
* `visitedProvinces`: `string[]` (disimpan di `localStorage` untuk progres belajar siswa)

---

## 4. Spesifikasi Fungsional per Modul

### Modul 1: Opening & Pemandu Interaktif Semar

* **Dialog Kontekstual:** Semar otomatis mengganti teks panduan sesuai `currentView` (misalnya mengajak memilih wilayah di peta, memperkenalkan keunikan provinsi, atau memberi semangat saat kuis).
* **Tombol Bantuan (Klik Semar):** Menampilkan *tooltip* panduan cara memutar objek 3D, mengganti tab materi, atau beralih ke Mode Ringan.
* **Kontrol Suara:** Mendukung *voice-over* singkat (opsional/dapat dimatikan) dan efek suara organik (ketukan kayu, lembaran kertas, petikan gamelan).

### Modul 2: Jelajah 38 Provinsi (Hierarki 3 Lapis)

* **Peta 3D 7 Wilayah:** Mendukung *raycasting* (hover/click di desktop, tap/pinch-zoom di layar sentuh).
* **Meja Pamer 3D Provinsi:** Menggunakan `OrbitControls` dengan batas sudut polar (*polar angle clamping*) agar siswa tidak tersesat melihat bagian bawah meja.
* **Hotspot 3D:** Pin angka/ikon yang menempel pada koordinat 3D objek; saat diklik, kamera fokus ke titik tersebut dan memunculkan kartu fakta singkat atau memutar sampel audio alat musik daerah.
* **Navigasi Alternatif:** Drawer pencarian & filter daftar 38 provinsi berdasarkan 7 wilayah agar materi tetap dapat diakses 100% tanpa interaksi peta 3D.

### Modul 3: Ensiklopedia Digital Terpisah (`assets/ensiklopedia/`)

* **Zero-Code Content Update:** Halaman ensiklopedia dimuat secara dinamis berdasarkan file `manifest.json` yang menunjuk ke gambar JPG/PNG/WebP di dalam folder terpisah.
* **Fitur Pembaca:** Daftar isi interaktif per bab (Pembuka, Pengenalan Budaya, 7 Wilayah, Pelestarian Budaya, Aktivitas, Glosarium, Daftar Pustaka), tombol Sebelumnya/Berikutnya, lompat halaman, dan kontrol *zoom* halaman.
* **Adaptasi Layar:** Tampilan 2 halaman berdampingan (*spread*) dengan animasi lengkung halaman di desktop/tablet lanskap; tampilan 1 halaman vertikal/geser di ponsel.

### Modul 4: Aktivitas & Tantangan Pembelajaran

1. **Ayo Mengamati Budaya Nusantara!:** Siswa mengamati model 3D atau ilustrasi budaya dan mengetuk ciri khas yang diminta (misalnya mencari bagian atap gonjong atau ukiran khas).
2. **Ayo Bandingkan Keragaman Budaya!:** Tampilan **Dual 3D Viewport** (atau dual kartu di mode ringan) yang membandingkan 2 objek budaya dari daerah berbeda secara berdampingan, dilengkapi tabel interaktif persamaan & perbedaan.
3. **Kuis Jelajah Simfoni Nusantara:** Kombinasi pilihan ganda bergambar dan aktivitas mencocokkan (*drag-and-drop* kartu/miniatur budaya ke wilayah yang tepat), dengan skor dan penjelasan jawaban benar dari Semar.
4. **Proyek Mini: Kenali Budaya Daerahku!:** Formulir refleksi terpandu bagi siswa untuk menuliskan budaya di lingkungan keluarganya, dengan fitur **"Simpan / Cetak Lembar Kerja (PDF/Print)"** agar bisa dikumpulkan ke guru.

---

## 5. Tech Stack & Daftar Package Lengkap

Aplikasi dibangun menggunakan **Vite + React + TypeScript** (SPA statis yang ringan, cepat di-*deploy* ke Vercel/Cloudflare Pages, dan optimal untuk *canvas* WebGL persisten tanpa *remount* antar halaman).

### Rincian Package & Perannya

| Kategori | Package | Versi Rekomendasi | Fungsi Teknis |
| :--- | :--- | :--- | :--- |
| **Core Framework** | `react`, `react-dom`, `vite`, `typescript` | React 19 / Vite 6 | Fondasi aplikasi SPA cepat & *type-safe* |
| **3D Engine** | `three`, `@types/three` | `^0.170.0` | Engine WebGL utama |
| **React 3D Renderer** | `@react-three/fiber` | `^9.0.0` | Deklaratif scene 3D di dalam React |
| **3D Helpers & Controls** | `@react-three/drei` | `^10.0.0` | `OrbitControls`, `Html` (hotspot), `useGLTF`, `Environment`, `ContactShadows` |
| **Animasi Kamera & UI** | `gsap`, `framer-motion` | GSAP `^3.12`, FM `^12.0` | Transisi kamera 3D mulus (*timeline*) & animasi panel cerita 2D |
| **State Management** | `zustand` | `^5.0.0` | State global ringan yang bisa dibaca di dalam `useFrame` tanpa *re-render* React |
| **Audio Engine** | `howler`, `@types/howler` | `^2.2.4` | Pemutaran *soundscape* gamelan, SFX klik kayu, dan audio alat musik daerah |
| **Flipbook Ensiklopedia** | `react-pageflip` | `^2.0.3` | Penampil halaman ensiklopedia efek buka buku fisik |
| **Drag & Drop Kuis** | `@dnd-kit/core` | `^6.3.1` | Interaksi *drag-and-drop* ramah layar sentuh untuk aktivitas kuis |
| **Styling & Ikon** | `tailwindcss`, `lucide-react`, `clsx` | Tailwind `^4.0` | Styling UI bergaya kertas/kayu & ikon navigasi bersih |
| **Deteksi Performa** | `detect-gpu` | `^5.0.0` | Deteksi tier GPU perangkat untuk aktivasi otomatis Mode Ringan 2.5D |
| **Validasi Data** | `zod` | `^3.24.0` | Validasi skema `provinces.json` dan `encyclopedia-manifest.json` |
| **Asset Pipeline (Dev)** | `@gltf-transform/cli` | `^4.0.0` | Kompresi `.glb` otomatis (Draco mesh + WebP/KTX2 texture) |

### Referensi `package.json`

```json
{
  "name": "simfoni-nusantara",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "optimize:3d": "gltf-transform optimize public/assets/3d/raw/*.glb public/assets/3d/optimized/ --compress draco --texture-compress webp"
  },
  "dependencies": {
    "@dnd-kit/core": "^6.3.1",
    "@react-three/drei": "^10.0.0",
    "@react-three/fiber": "^9.0.0",
    "clsx": "^2.1.1",
    "detect-gpu": "^5.0.60",
    "framer-motion": "^12.0.0",
    "gsap": "^3.12.5",
    "howler": "^2.2.4",
    "lucide-react": "^0.468.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-pageflip": "^2.0.3",
    "tailwindcss": "^4.0.0",
    "three": "^0.170.0",
    "zod": "^3.24.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "@gltf-transform/cli": "^4.0.0",
    "@types/howler": "^2.2.11",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/three": "^0.170.0",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "^5.7.0",
    "vite": "^6.0.0"
  }
}
```

---

## 6. Arsitektur Folder & Pengelolaan Aset Terpisah

Struktur ini memastikan tim pengembang kode (`src/`) dan tim penyusun materi visual ensiklopedia (`public/assets/ensiklopedia/`) dapat bekerja paralel tanpa konflik.

```text
simfoni-nusantara/
├── public/
│   ├── draco/                          # Decoder Draco lokal (bebas ketergantungan CDN)
│   └── assets/
│       ├── 3d/
│       │   ├── semar/                  # semar-wayang.glb, semar-craft.glb
│       │   ├── diorama/                # meja-nusantara.glb, 7-wilayah-clusters.glb
│       │   └── provinces/              # 38 miniatur ikonik (mis. rumah-gadang.glb, sasando.glb)
│       ├── audio/
│       │   ├── bgm/                    # gamelan-ambient.mp3
│       │   ├── sfx/                    # wood-tap.mp3, page-flip.mp3, island-pop.mp3
│       │   └── instruments/            # sampel suara alat musik tiap wilayah/provinsi
│       └── ensiklopedia/               # FOLDER TERPISAH (Update mandiri)
│           ├── manifest.json           # Indeks bab & urutan file halaman
│           ├── 01-pembuka/
│           ├── 02-pengenalan-budaya/
│           ├── 03-sumatra/
│           ├── 04-jawa/
│           ├── 05-bali-nusra/
│           ├── 06-kalimantan/
│           ├── 07-sulawesi/
│           ├── 08-maluku/
│           ├── 09-papua/
│           ├── 10-pelestarian-budaya/
│           ├── 11-aktivitas/
│           └── 12-penutup-glosarium/
└── src/
    ├── components/
    │   ├── canvas/                     # Komponen React Three Fiber
    │   │   ├── SceneManager.tsx        # Canvas persisten & Camera Rig (GSAP)
    │   │   ├── OpeningKelirScene.tsx   # Adegan wayang kulit -> transformasi 3D
    │   │   ├── NusantaraDiorama.tsx    # Meja peta 7 wilayah + pin provinsi
    │   │   ├── ProvinceTurntable.tsx   # Meja pamer 3D + Hotspot interaktif
    │   │   └── SemarGuide3D.tsx        # Semar 3D dengan stepped animation 12-15fps
    │   ├── ui/                         # Antarmuka 2D (Kertas/Kayu)
    │   │   ├── Navbar.tsx
    │   │   ├── RegionDrawer.tsx        # Navigasi teks alternatif 38 provinsi
    │   │   ├── ProvinceStoryPanel.tsx  # Panel materi 40% + "Tahukah Kamu?"
    │   │   ├── SemarDialogueBox.tsx    # Kotak dialog & bantuan kontekstual
    │   │   └── ModeToggle.tsx          # Switcher 3D / Mode Ringan 2.5D
    │   ├── encyclopedia/               # FlipbookEngine.tsx & MobilePageReader.tsx
    │   └── activities/                 # ObserveGame, Compare3D, QuizDragDrop, MiniProject
    ├── data/
    │   ├── regions.json                # 7 klaster wilayah & koordinat kamera
    │   ├── provinces.json              # Data lengkap 38 provinsi
    │   └── activities.json             # Bank soal & pasangan perbandingan
    ├── hooks/                          # useAudio.ts, useDeviceTier.ts, useSteppedAnimation.ts
    ├── store/
    │   └── useAppStore.ts              # Zustand global state
    └── types/
        └── schema.ts                   # Interface TypeScript & skema Zod
```

---

## 7. Skema Data Inti

### A. Skema Provinsi (`src/data/provinces.json`)

```json
{
  "id": "sumatera-barat",
  "name": "Sumatera Barat",
  "regionId": "sumatra",
  "mapPinPosition": [-2.85, 0.25, 0.42],
  "showcase3D": {
    "modelUrl": "/assets/3d/provinces/rumah-gadang.glb",
    "defaultScale": 1.2,
    "ambientAudioUrl": "/assets/audio/instruments/saluang.mp3",
    "hotspots": [
      {
        "id": "atap-gonjong",
        "position": [0, 1.4, 0.2],
        "title": "Atap Gonjong",
        "fact": "Bentuknya melengkung runcing seperti tanduk kerbau, melambangkan kemenangan dan hubungan dengan Tuhan."
      }
    ]
  },
  "content": {
    "overview": "Terletak di pesisir barat Pulau Sumatra dengan bentang alam pegunungan Bukit Barisan...",
    "traditionalHouse": "Rumah Gadang",
    "traditionalClothing": "Bundo Kanduang & Penghulu",
    "regionalLanguage": "Bahasa Minangkabau",
    "traditionalDance": "Tari Piring, Tari Pasambahan",
    "musicalInstrument": "Saluang, Talempong",
    "traditionalFood": "Rendang, Sate Padang",
    "localWisdom": "Sistem kekerabatan matrilineal dan filosofi Adat Basandi Syarak.",
    "didYouKnow": "Struktur Rumah Gadang menggunakan pasak kayu tanpa paku besi sehingga lentur dan tahan gempa!"
  }
}
```

### B. Skema Manifest Ensiklopedia (`public/assets/ensiklopedia/manifest.json`)

```json
{
  "version": "1.0.0",
  "aspectRatio": "3/4",
  "sections": [
    {
      "id": "pembuka",
      "title": "Halaman Pembuka",
      "pages": [
        { "pageNumber": 1, "src": "/assets/ensiklopedia/01-pembuka/cover.webp", "alt": "Sampul Simfoni Nusantara" },
        { "pageNumber": 2, "src": "/assets/ensiklopedia/01-pembuka/pengantar.webp", "alt": "Kata Pengantar Semar" }
      ]
    }
  ]
}
```

---

## 8. Anggaran Performa (*Performance Budget*) & Responsivitas

Agar website tetap stabil di Chromebook sekolah (RAM 4 GB, Intel Celeron/UHD) dan ponsel Android menengah:

| Metrik / Komponen | Batas Maksimal (*Budget*) | Strategi Teknis |
| :--- | :--- | :--- |
| **Scene Utama (Meja Diorama)** | ≤ 35.000 *triangles* total | *InstancedMesh* untuk pepohonan kertas lipat & ombak laut |
| **Objek 3D per Provinsi** | 3.000 – 8.000 *triangles* | *Lazy-load* `.glb` hanya saat provinsi diklik; *dispose* geometri & tekstur saat keluar |
| **Ukuran File `.glb`** | ≤ 400 KB per provinsi | Kompresi Draco + tekstur WebP maks. `1024x1024` (di-bake bersama AO) |
| **Draw Calls** | ≤ 40 *draw calls* per frame | Gabungkan material serupa (*texture atlas*) untuk elemen diorama |
| **Frame Rate Target** | Stabil 30–60 FPS (Desktop), ≥ 30 FPS (Mobile) | `dpr={[1, 1.5]}` di `<Canvas>`, matikan bayangan dinamis di tier GPU rendah |
| **Mode Ringan (Fallback)** | GPU Tier 0–1 atau toggle manual | Mengganti `<Canvas>` dengan peta ilustrasi SVG/2.5D + foto 360°/ilustrasi statis; seluruh materi, ensiklopedia, dan kuis tetap 100% berfungsi |

---

## 9. Tahapan Pengembangan (*Development Roadmap*)

1. **Fase 1 — Fondasi, State, & Asset Pipeline (Minggu 1–2):**
   * Setup Vite + React + R3F + Tailwind + Zustand + skema Zod.
   * Implementasi `detect-gpu`, `SceneManager` persisten, dan sistem *draco loader* lokal.
   * Produksi *prototype* 1 model Semar 3D (*stepped animation* 12 fps) dan 1 objek uji coba (Rumah Gadang) untuk mengunci *lighting* & material *matte*.
2. **Fase 2 — Opening & Meja Diorama Nusantara (Minggu 3–4):**
   * Bangun adegan *kelir* wayang kulit + transisi kamera GSAP ke Meja Diorama 7 Wilayah.
   * Implementasi interaksi *hover/tap* 7 wilayah, pin provinsi, *RegionDrawer* (navigasi teks alternatif), dan *soundscape* Howler.js.
3. **Fase 3 — Modul 38 Provinsi & Ensiklopedia Terpisah (Minggu 5–7):**
   * Bangun `ProvinceTurntable` + sistem *hotspot* 3D + `ProvinceStoryPanel`.
   * Pengisian data `provinces.json` dan produksi bertahap aset 3D miniatur (dimulai dari 7 ikon utama per wilayah, lalu dilengkapi hingga 38 provinsi).
   * Integrasi `FlipbookEngine` yang membaca langsung `public/assets/ensiklopedia/manifest.json`.
4. **Fase 4 — Modul Aktivitas & Pemandu Semar (Minggu 8–9):**
   * Bangun 4 aktivitas (*Ayo Mengamati*, *Ayo Bandingkan Dual-3D*, *Kuis Drag-and-Drop*, *Proyek Mini + Cetak Lembar Kerja*).
   * Integrasi dialog kontekstual Semar di seluruh halaman dan penyimpanan progres `localStorage`.
5. **Fase 5 — Optimasi, Mode Ringan, & Uji Coba Siswa (Minggu 10):**
   * Audit memori WebGL (*memory leak check* saat berpindah antar 38 provinsi).
   * Pengujian langsung pada Chromebook/HP kelas menengah untuk memverifikasi transisi otomatis ke Mode Ringan 2.5D dan keterbacaan tipografi oleh siswa Kelas IV SD.