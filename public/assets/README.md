# Direktori Aset Terpisah — Simfoni Nusantara

Folder ini dirancang agar tim konten/ilustrator/3D artist dapat memperbarui aset materi secara independen tanpa mengubah kode aplikasi utama (`src/`).

## Struktur Folder
- `3d/semar/` : Model `.glb` karakter Semar (opsional override atas figur procedural bawaan).
- `3d/diorama/` : Model `.glb` meja diorama & klaster wilayah (opsional override).
- `3d/provinces/` : Model `.glb` terkompresi Draco (`<= 400 KB`) untuk miniatur 38 provinsi.
- `audio/bgm/` : Musik latar ambient gamelan (`gamelan-ambient.mp3`).
- `audio/sfx/` : Efek suara organik (`wood-tap.mp3`, `page-flip.mp3`, `island-pop.mp3`).
- `audio/instruments/` : Sampel audio alat musik daerah per wilayah/provinsi.
- `ensiklopedia/` : Folder terpisah berisi `manifest.json` dan halaman gambar SVG/WebP/PNG/JPG per bab (`01-pembuka/` s.d. `12-penutup-glosarium/`).

Catatan: Aplikasi sudah dilengkapi *procedural handcrafted 3D miniatures* dan *Web Audio pentatonic synthesizer* bawaan sehingga berjalan mulus tanpa error meskipun file `.glb` atau `.mp3` eksternal belum diisi.
