import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'public', 'assets', 'ensiklopedia');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapLines(text, maxChars = 46) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

function renderIllustration(kind, accent) {
  switch (kind) {
    case 'cover':
      return `
        <g transform="translate(300, 340)">
          <circle cx="0" cy="0" r="145" fill="#E3B23C" fill-opacity="0.22" stroke="#C86446" stroke-width="3" stroke-dasharray="10 6"/>
          <path d="M-110,40 Q-50,-110 0,-135 Q50,-110 110,40 Z" fill="#C86446" opacity="0.9"/>
          <path d="M-75,40 Q0,-85 75,40 Z" fill="#E3B23C" opacity="0.88"/>
          <rect x="-120" y="40" width="240" height="18" rx="6" fill="#4A3525"/>
          <circle cx="0" cy="-25" r="34" fill="#F6EFE2" stroke="#4A3525" stroke-width="4"/>
          <path d="M-18,-22 Q0,-45 18,-22 Q12,-5 0,-8 Q-12,-5 -18,-22 Z" fill="#4A3525"/>
          <circle cx="-10" cy="-20" r="3" fill="#4A3525"/>
          <circle cx="10" cy="-20" r="3" fill="#4A3525"/>
          <path d="M-10,-8 Q0,2 10,-8" fill="none" stroke="#C86446" stroke-width="3" stroke-linecap="round"/>
        </g>`;
    case 'map':
      return `
        <g transform="translate(75, 250)">
          <rect x="0" y="0" width="450" height="220" rx="18" fill="#5C8299" fill-opacity="0.2" stroke="#5C8299" stroke-width="2.5"/>
          <path d="M35,55 L95,110 L135,165 L105,175 L25,75 Z" fill="#C86446"/>
          <path d="M145,175 L240,185 L235,202 L140,192 Z" fill="#E3B23C"/>
          <path d="M250,192 L345,198 L340,210 L250,204 Z" fill="#D47A52"/>
          <path d="M155,70 L215,50 L240,105 L205,140 L150,120 Z" fill="#7A9A7E"/>
          <path d="M265,65 L310,55 L290,105 L310,140 L265,135 Z" fill="#5C8299"/>
          <path d="M335,80 L360,80 L360,125 L335,125 Z" fill="#9B7B56"/>
          <path d="M370,85 L430,90 L435,155 L385,130 Z" fill="#8C5E47"/>
          <circle cx="80" cy="115" r="6" fill="#F6EFE2" stroke="#4A3525" stroke-width="2"/>
          <circle cx="190" cy="185" r="6" fill="#F6EFE2" stroke="#4A3525" stroke-width="2"/>
          <circle cx="195" cy="95" r="6" fill="#F6EFE2" stroke="#4A3525" stroke-width="2"/>
          <circle cx="285" cy="105" r="6" fill="#F6EFE2" stroke="#4A3525" stroke-width="2"/>
          <circle cx="405" cy="115" r="6" fill="#F6EFE2" stroke="#4A3525" stroke-width="2"/>
        </g>`;
    case 'house':
      return `
        <g transform="translate(300, 355)">
          <rect x="-150" y="65" width="300" height="14" rx="7" fill="#7A9A7E" opacity="0.5"/>
          <rect x="-85" y="15" width="14" height="52" fill="#4A3525"/>
          <rect x="71" y="15" width="14" height="52" fill="#4A3525"/>
          <rect x="-95" y="-35" width="190" height="56" rx="4" fill="#EAE0CE" stroke="#4A3525" stroke-width="3"/>
          <rect x="-22" y="-12" width="44" height="33" fill="#C86446"/>
          <path d="M-135,-30 Q-60,-75 -95,-125 Q-25,-70 0,-120 Q25,-70 95,-125 Q60,-75 135,-30 Z" fill="${accent}" stroke="#4A3525" stroke-width="3.5"/>
          <circle cx="0" cy="-58" r="14" fill="#E3B23C"/>
        </g>`;
    case 'music':
      return `
        <g transform="translate(300, 360)">
          <ellipse cx="0" cy="45" rx="140" ry="26" fill="${accent}" opacity="0.22"/>
          <rect x="-105" y="-5" width="210" height="42" rx="10" fill="#4A3525"/>
          <rect x="-88" y="-22" width="24" height="22" rx="4" fill="#E3B23C"/>
          <rect x="-54" y="-26" width="24" height="26" rx="4" fill="#E3B23C"/>
          <rect x="-20" y="-30" width="24" height="30" rx="4" fill="#E3B23C"/>
          <rect x="14" y="-26" width="24" height="26" rx="4" fill="#E3B23C"/>
          <rect x="48" y="-22" width="24" height="22" rx="4" fill="#E3B23C"/>
          <circle cx="-115" cy="-45" r="10" fill="#C86446"/>
          <line x1="-107" y1="-45" x2="-40" y2="-15" stroke="#4A3525" stroke-width="4" stroke-linecap="round"/>
          <path d="M90,-75 Q110,-95 120,-65" fill="none" stroke="#C86446" stroke-width="4" stroke-linecap="round"/>
        </g>`;
    default:
      return `
        <g transform="translate(300, 355)">
          <circle cx="0" cy="-20" r="95" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="3"/>
          <path d="M-55,15 L0,-75 L55,15 Z" fill="${accent}" opacity="0.9"/>
          <circle cx="0" cy="-22" r="24" fill="#E3B23C"/>
          <rect x="-75" y="25" width="150" height="16" rx="8" fill="#4A3525"/>
        </g>`;
  }
}

function buildPageSvg({ pageNumber, chapterTitle, pageTitle, body, highlight, illustration, accent }) {
  const bodyLines = wrapLines(body, 48);
  const highlightLines = wrapLines(highlight, 44);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
  <defs>
    <pattern id="kawung" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="16" cy="8" r="5" fill="none" stroke="#4A3525" stroke-opacity="0.08" stroke-width="1.2"/>
      <circle cx="16" cy="24" r="5" fill="none" stroke="#4A3525" stroke-opacity="0.08" stroke-width="1.2"/>
      <circle cx="8" cy="16" r="5" fill="none" stroke="#4A3525" stroke-opacity="0.08" stroke-width="1.2"/>
      <circle cx="24" cy="16" r="5" fill="none" stroke="#4A3525" stroke-opacity="0.08" stroke-width="1.2"/>
    </pattern>
  </defs>

  <!-- Cotton paper background -->
  <rect width="600" height="800" fill="#F6EFE2"/>
  <rect x="18" y="18" width="564" height="764" rx="14" fill="url(#kawung)" stroke="#4A3525" stroke-opacity="0.28" stroke-width="2.5"/>
  <rect x="28" y="28" width="544" height="744" rx="10" fill="#F6EFE2" fill-opacity="0.88" stroke="${accent}" stroke-opacity="0.55" stroke-width="1.5"/>

  <!-- Header ribbon -->
  <rect x="48" y="48" width="504" height="36" rx="8" fill="${accent}" fill-opacity="0.16"/>
  <text x="64" y="71" font-family="Nunito, Arial, sans-serif" font-size="14" font-weight="700" fill="#4A3525" letter-spacing="0.6">${escapeXml(chapterTitle.toUpperCase())}</text>
  <text x="536" y="71" text-anchor="end" font-family="Nunito, Arial, sans-serif" font-size="14" font-weight="700" fill="${accent}">Hal. ${pageNumber}</text>

  <!-- Page Title -->
  <text x="300" y="132" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="27" font-weight="700" fill="#4A3525">${escapeXml(pageTitle)}</text>
  <line x1="160" y1="148" x2="440" y2="148" stroke="#E3B23C" stroke-width="3" stroke-linecap="round"/>

  <!-- Handcrafted vector illustration -->
  ${renderIllustration(illustration, accent)}

  <!-- Story text block -->
  <g font-family="Nunito, Arial, sans-serif" font-size="17" fill="#4A3525">
    ${bodyLines
      .map(
        (line, idx) =>
          `<text x="56" y="${505 + idx * 26}">${escapeXml(line)}</text>`
      )
      .join('\n    ')}
  </g>

  <!-- Golden Highlight Box -->
  <rect x="48" y="625" width="504" height="106" rx="12" fill="#E3B23C" fill-opacity="0.22" stroke="#E3B23C" stroke-width="2"/>
  <text x="68" y="652" font-family="Nunito, Arial, sans-serif" font-size="14" font-weight="800" fill="#4A3525">CATATAN SEMAR:</text>
  <g font-family="Nunito, Arial, sans-serif" font-size="15.5" font-weight="600" fill="#4A3525">
    ${highlightLines
      .map(
        (line, idx) =>
          `<text x="68" y="${677 + idx * 22}">${escapeXml(line)}</text>`
      )
      .join('\n    ')}
  </g>

  <!-- Footer -->
  <text x="300" y="758" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-size="12" fill="#765B45">Ensiklopedia Interaktif Simfoni Nusantara • IPAS Kelas IV SD</text>
</svg>
`;
}

const sectionsSpec = [
  {
    id: 'pembuka',
    folder: '01-pembuka',
    title: 'Halaman Pembuka',
    accent: '#C86446',
    pages: [
      {
        file: 'cover.svg',
        pageTitle: 'Simfoni Nusantara',
        body: 'Selamat datang di buku ensiklopedia bergambar Simfoni Nusantara! Bersama Semar, kita akan berpetualang mengenal kekayaan rumah adat, pakaian tradisional, tarian, musik, dan kearifan lokal dari 38 provinsi Indonesia.',
        highlight: 'Setiap bab dilengkapi fakta seru dan ilustrasi budaya dari Sabang sampai Merauke untuk menemani belajarmu!',
        illustration: 'cover',
        alt: 'Sampul Ensiklopedia Simfoni Nusantara',
      },
      {
        file: 'pengantar.svg',
        pageTitle: 'Kata Pengantar Semar',
        body: 'Halo sahabat Kelas IV! Nusantara kita terbentang dari Sabang sampai Merauke dengan ribuan pulau indah. Meskipun bahasa dan baju adat kita beragam, kita tetap satu bangsa yang saling menghargai.',
        highlight: 'Gunakan tombol panah atau geser halaman untuk membaca bab demi bab dengan santai.',
        illustration: 'default',
        alt: 'Kata Pengantar Semar',
      },
    ],
  },
  {
    id: 'pengenalan-budaya',
    folder: '02-pengenalan-budaya',
    title: 'Mengenal Budaya & Kearifan Lokal',
    accent: '#E3B23C',
    pages: [
      {
        file: 'apa-itu-budaya.svg',
        pageTitle: 'Peta 7 Wilayah Nusantara',
        body: 'Untuk memudahkan belajar, 38 provinsi Indonesia dikelompokkan dalam 7 wilayah besar: Sumatra, Jawa, Bali & Nusa Tenggara, Kalimantan, Sulawesi, Maluku, dan Papua.',
        highlight: 'Bentuk rumah adat selalu menyesuaikan alam sekitar, seperti rumah panggung di tepi sungai dan Honai di gunung dingin.',
        illustration: 'map',
        alt: 'Peta 7 Wilayah Budaya Indonesia',
      },
      {
        file: 'kearifan-lokal.svg',
        pageTitle: 'Bhinneka Tunggal Ika',
        body: 'Kearifan lokal adalah kebiasaan baik yang diwariskan nenek moyang untuk hidup rukun dengan sesama dan menjaga kelestarian alam, seperti tradisi Subak di Bali dan Sasi di Maluku.',
        highlight: 'Berbeda-beda tetapi tetap satu jua menjadi kekuatan utama bangsa Indonesia!',
        illustration: 'default',
        alt: 'Semangat Bhinneka Tunggal Ika',
      },
    ],
  },
  {
    id: 'sumatra',
    folder: '03-sumatra',
    title: 'Wilayah Sumatra (10 Provinsi)',
    accent: '#C86446',
    pages: [
      {
        file: 'sumatra-arsitektur.svg',
        pageTitle: 'Arsitektur Panggung Sumatra',
        body: 'Dari Rumoh Aceh, Rumah Bolon Batak, Rumah Gadang Minangkabau, hingga Rumah Limas Palembang, mayoritas rumah adat Sumatra berbentuk panggung dengan pasak kayu tanpa paku besi.',
        highlight: 'Atap Gonjong Rumah Gadang melengkung runcing seperti tanduk kerbau dan lentur saat gempa!',
        illustration: 'house',
        alt: 'Arsitektur Rumah Adat Sumatra',
      },
      {
        file: 'sumatra-seni.svg',
        pageTitle: 'Alunan Saluang & Tari Saman',
        body: 'Sumatra kaya seni gerak dan musik: Tari Saman dari Aceh terkenal sangat kompak, kain tenun Ulos dan Songket berkilau indah, serta seruling bambu Saluang mengalun lembut.',
        highlight: 'Coba cicipi kelezatan Rendang, Pempek, dan Mie Aceh saat menjelajahi 10 provinsi Sumatra!',
        illustration: 'music',
        alt: 'Seni Musik dan Tari Sumatra',
      },
    ],
  },
  {
    id: 'jawa',
    folder: '04-jawa',
    title: 'Wilayah Jawa (6 Provinsi)',
    accent: '#E3B23C',
    pages: [
      {
        file: 'jawa-joglo.svg',
        pageTitle: 'Rumah Joglo & Kebaya',
        body: 'Di Pulau Jawa kita menjumpai Rumah Kebaya khas Betawi dengan hiasan Gigi Balang, Rumah Jolopong Sunda, hingga Rumah Joglo berpendopo terbuka yang ditopang empat tiang Soko Guru.',
        highlight: 'Pendopo tanpa dinding di bagian depan rumah Joglo melambangkan sifat ramah menyambut tamu.',
        illustration: 'house',
        alt: 'Rumah Joglo dan Kebaya Jawa',
      },
      {
        file: 'jawa-gamelan.svg',
        pageTitle: 'Gamelan, Angklung, & Wayang',
        body: 'Musik Jawa memadukan denting bambu Angklung di Jawa Barat dengan harmoni perunggu Gamelan di Jawa Tengah, Yogyakarta, dan Jawa Timur. Seni wayang kulit pun sarat nasihat kebaikan.',
        highlight: 'Falsafah Hamemayu Hayuning Bawana mengajak kita selalu menjaga keindahan dan kelestarian bumi.',
        illustration: 'music',
        alt: 'Gamelan dan Angklung Jawa',
      },
    ],
  },
  {
    id: 'bali-nusra',
    folder: '05-bali-nusra',
    title: 'Bali & Nusa Tenggara (3 Provinsi)',
    accent: '#D47A52',
    pages: [
      {
        file: 'bali-nusra-gerbang.svg',
        pageTitle: 'Candi Bentar hingga Mbaru Niang',
        body: 'Bali memesona lewat gerbang bata Candi Bentar, Lombok memiliki Bale Tani beratap alang-alang, dan Flores di NTT punya rumah kerucut tinggi Mbaru Niang di desa berkabut Wae Rebo.',
        highlight: 'Tenun Ikat dari Nusa Tenggara diwarnai secara alami menggunakan akar mengkudu dan daun tarum.',
        illustration: 'house',
        alt: 'Arsitektur Bali dan Nusa Tenggara',
      },
      {
        file: 'bali-nusra-sasando.svg',
        pageTitle: 'Tari Kecak & Petikan Sasando',
        body: 'Di Bali, puluhan penari Tari Kecak berpadu suara tanpa alat musik. Sementara di Pulau Rote NTT, alat musik Sasando memakai daun lontar kering untuk memantulkan suara merdu.',
        highlight: 'Sistem pengairan sawah Subak di Bali diakui dunia karena keadilan dan gotong royongnya.',
        illustration: 'music',
        alt: 'Sasando dan Seni Bali Nusa Tenggara',
      },
    ],
  },
  {
    id: 'kalimantan',
    folder: '06-kalimantan',
    title: 'Wilayah Kalimantan (5 Provinsi)',
    accent: '#7A9A7E',
    pages: [
      {
        file: 'kalimantan-betang.svg',
        pageTitle: 'Rumah Panjang Betang & Lamin',
        body: 'Di pulau yang dilalui sungai-sungai besar seperti Kapuas dan Mahakam ini, Suku Dayak membangun rumah panggung panjang (Betang, Radakng, Lamin) dari kayu ulin yang sangat kuat.',
        highlight: 'Puluhan keluarga hidup rukun bersama di bawah satu atap dengan falsafah Huma Betang.',
        illustration: 'house',
        alt: 'Rumah Betang Kalimantan',
      },
      {
        file: 'kalimantan-sape.svg',
        pageTitle: 'Pasar Terapung & Kecapi Sape',
        body: 'Kain Sasirangan dari Kalimantan Selatan dibuat dengan teknik ikat jelujur warna-warni. Di tepian sungai terdengar petikan lembut kecapi Sape dan tari topeng Hudoq sebagai rasa syukur panen.',
        highlight: 'Pasar Terapung di Sungai Barito dan Martapura membuktikan perahu jukung menyatukan warga.',
        illustration: 'music',
        alt: 'Kecapi Sape Kalimantan',
      },
    ],
  },
  {
    id: 'sulawesi',
    folder: '07-sulawesi',
    title: 'Wilayah Sulawesi (6 Provinsi)',
    accent: '#5C8299',
    pages: [
      {
        file: 'sulawesi-tongkonan.svg',
        pageTitle: 'Tongkonan & Pelaut Pinisi',
        body: 'Pulau Sulawesi memiliki Rumah Tongkonan Toraja dengan atap melengkung menyerupai perahu, Rumah Walewangko Minahasa bertangga dua, serta istana kayu Malige Buton tanpa paku besi.',
        highlight: 'Kapal layar Pinisi dari Sulawesi Selatan dan perahu Sandeq Mandar terkenal tangguh mengarungi samudra.',
        illustration: 'house',
        alt: 'Rumah Tongkonan Sulawesi',
      },
      {
        file: 'sulawesi-kolintang.svg',
        pageTitle: 'Denting Kolintang & Mapalus',
        body: 'Alat musik pukul kayu Kolintang dari Minahasa menghasilkan nada merdu yang hangat. Masyarakat Sulawesi menjunjung tradisi gotong royong Mapalus, Huyula, dan Siri na Pacce.',
        highlight: 'Sulaman kain Karawo dari Gorontalo dikerjakan penuh ketelitian dengan mengiris dan menyulam benang kain.',
        illustration: 'music',
        alt: 'Kolintang dan Musik Sulawesi',
      },
    ],
  },
  {
    id: 'maluku',
    folder: '08-maluku',
    title: 'Wilayah Maluku (2 Provinsi)',
    accent: '#9B7B56',
    pages: [
      {
        file: 'maluku-baileo.svg',
        pageTitle: 'Rumah Baileo & Sasadu',
        body: 'Kepulauan rempah Maluku Utara dan Maluku memiliki balai musyawarah terbuka bernama Baileo dan Sasadu. Tidak adanya dinding penuh melambangkan keterbukaan hati untuk bermufakat.',
        highlight: 'Pohon cengkih tertua di dunia bernama Afo tumbuh subur di lereng gunung Pulau Ternate.',
        illustration: 'house',
        alt: 'Rumah Baileo Maluku',
      },
      {
        file: 'maluku-pela-gandong.svg',
        pageTitle: 'Pela Gandong & Sasi Laut',
        body: 'Irama Tifa dan Totobuang mengiringi Tari Cakalele yang penuh semangat. Warga menjaga persaudaraan lewat Pela Gandong serta melestarikan hasil laut dengan aturan adat Sasi.',
        highlight: 'Kota Ambon di Maluku diakui oleh UNESCO sebagai Kota Musik Dunia karena kekayaan musikalitas warganya!',
        illustration: 'music',
        alt: 'Tifa dan Budaya Maluku',
      },
    ],
  },
  {
    id: 'papua',
    folder: '09-papua',
    title: 'Wilayah Papua (6 Provinsi)',
    accent: '#8C5E47',
    pages: [
      {
        file: 'papua-honai.svg',
        pageTitle: 'Honai hingga Kaki Seribu',
        body: 'Di enam provinsi Papua terdapat ragam arsitektur adaptif: Rumah Honai bundar di pegunungan dingin, Rumah Kaki Seribu di Arfak, Kariwari di Sentani, dan Rumah Jew pengukir Asmat.',
        highlight: 'Tas anyaman tradisional Noken dari kulit kayu dibawa dengan disangkutkan di kepala.',
        illustration: 'house',
        alt: 'Arsitektur Rumah Adat Papua',
      },
      {
        file: 'papua-tifa.svg',
        pageTitle: 'Papeda, Bakar Batu, & Tifa',
        body: 'Suara tabuhan Tifa dan tiupan Pikon menemani Tari Yospan yang ceria. Warga sering berkumpul dalam tradisi Bakar Batu dan menikmati Papeda hangat dengan ikan kuah kuning.',
        highlight: 'Raja Ampat di Papua Barat Daya menyimpan lebih dari separuh jenis terumbu karang di dunia!',
        illustration: 'music',
        alt: 'Tifa dan Kearifan Papua',
      },
    ],
  },
  {
    id: 'pelestarian-budaya',
    folder: '10-pelestarian-budaya',
    title: 'Pelestarian Budaya Nusantara',
    accent: '#7A9A7E',
    pages: [
      {
        file: 'cara-melestarikan.svg',
        pageTitle: 'Peran Siswa Melestarikan Budaya',
        body: 'Bagaimana cara anak Kelas IV SD ikut menjaga budaya daerah? Kita bisa mempelajari bahasa daerah, mencoba tarian tradisional di sekolah, memakai batik dengan bangga, dan menghargai teman dari suku lain.',
        highlight: 'Mengenal budaya sendiri dan budaya daerah lain membuat rasa persaudaraan kita makin kuat.',
        illustration: 'default',
        alt: 'Pelestarian Budaya oleh Siswa',
      },
      {
        file: 'warisan-dunia.svg',
        pageTitle: 'Budaya Indonesia di Dunia',
        body: 'Banyak warisan Indonesia telah diakui UNESCO, antara lain Wayang Kulit, Batik, Angklung, Tari Saman, Tas Noken, Kapal Pinisi, Gamelan, serta sistem pengairan Subak di Bali.',
        highlight: 'Mari jaga warisan ini agar tetap lestari hingga generasi masa depan!',
        illustration: 'cover',
        alt: 'Warisan Budaya Indonesia yang Diakui Dunia',
      },
    ],
  },
  {
    id: 'aktivitas',
    folder: '11-aktivitas',
    title: 'Panduan Aktivitas Belajar',
    accent: '#C86446',
    pages: [
      {
        file: 'panduan-tantangan.svg',
        pageTitle: 'Empat Tantangan Seru Semar',
        body: 'Setelah membaca materi 38 provinsi, buka menu Aktivitas! Ada tantangan Ayo Mengamati detail rumah adat, Ayo Bandingkan dua budaya berdampingan, dan Kuis Drag-and-Drop Nusantara.',
        highlight: 'Jangan lupa selesaikan Proyek Mini: Kenali Budaya Daerahku lalu cetak lembar kerjanya untuk gurumu!',
        illustration: 'default',
        alt: 'Panduan Aktivitas Pembelajaran',
      },
      {
        file: 'tips-mengamati.svg',
        pageTitle: 'Tips Menjadi Peneliti Cilik',
        body: 'Saat mengamati miniatur 3D, perhatikan tiga hal: bahan pembuatnya (kayu, bambu, jerami, batu), bentuk atapnya, dan fungsinya bagi masyarakat setempat.',
        highlight: 'Jika perangkatmu melambat, aktifkan Mode Ringan 2.5D kapan saja di bar atas.',
        illustration: 'map',
        alt: 'Tips Menjadi Peneliti Budaya Cilik',
      },
    ],
  },
  {
    id: 'penutup-glosarium',
    folder: '12-penutup-glosarium',
    title: 'Glosarium & Daftar Pustaka',
    accent: '#4A3525',
    pages: [
      {
        file: 'glosarium.svg',
        pageTitle: 'Glosarium Istilah Budaya',
        body: 'Blencong: lampu minyak penerang layar wayang. Kelir: layar kain putih pertunjukan wayang. Soko Guru: empat tiang utama Joglo. Pasak: paku dari kayu. Subak: sistem irigasi tradisional Bali. Noken: tas anyaman khas Papua.',
        highlight: 'Catat istilah baru yang kamu temui di buku catatan IPAS agar kosakatamu makin kaya!',
        illustration: 'default',
        alt: 'Glosarium Istilah Budaya Nusantara',
      },
      {
        file: 'daftar-pustaka.svg',
        pageTitle: 'Daftar Pustaka & Penutup',
        body: 'Disusun mengacu pada Buku Panduan IPAS Kelas IV SD Kurikulum Merdeka (Kemendikbudristek), Peta Budaya 38 Provinsi Indonesia, serta dokumentasi arsitektur vernakular Nusantara.',
        highlight: 'Terima kasih sudah menjelajahi Simfoni Nusantara bersama Semar. Sampai jumpa di petualangan berikutnya!',
        illustration: 'cover',
        alt: 'Daftar Pustaka dan Penutup',
      },
    ],
  },
];

fs.mkdirSync(outDir, { recursive: true });

let pageCounter = 1;
const manifestSections = [];

for (const sec of sectionsSpec) {
  const secDir = path.join(outDir, sec.folder);
  fs.mkdirSync(secDir, { recursive: true });
  const pages = [];

  for (const p of sec.pages) {
    const svgContent = buildPageSvg({
      pageNumber: pageCounter,
      chapterTitle: sec.title,
      pageTitle: p.pageTitle,
      body: p.body,
      highlight: p.highlight,
      illustration: p.illustration,
      accent: sec.accent,
    });
    fs.writeFileSync(path.join(secDir, p.file), svgContent, 'utf8');
    pages.push({
      pageNumber: pageCounter,
      src: `/assets/ensiklopedia/${sec.folder}/${p.file}`,
      alt: p.alt,
    });
    pageCounter += 1;
  }

  manifestSections.push({
    id: sec.id,
    title: sec.title,
    pages,
  });
}

const manifest = {
  version: '1.0.0',
  aspectRatio: '3/4',
  sections: manifestSections,
};

fs.writeFileSync(
  path.join(outDir, 'manifest.json'),
  JSON.stringify(manifest, null, 2),
  'utf8'
);

console.log(
  `Generated ${pageCounter - 1} encyclopedia pages across ${manifestSections.length} sections at ${outDir}`
);
