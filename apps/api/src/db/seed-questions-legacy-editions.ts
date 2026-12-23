import type { SeedQuestion } from './seed-data';

/**
 * Original SKD questions tailored specifically to CPNS 2019 (PermenPANRB 24/2019)
 * and CPNS 2024 (KepmenPANRB 321/2024) official blueprints:
 * - TIU Verbal Analogi Kata (present in 2019 & 2024; excluded from 2026)
 * - TIU Figural Ketidaksamaan Gambar (present in 2019 & 2024; excluded from 2026)
 * - TWK Klasik Ketatanegaraan, Sejarah Kebangsaan & Konstitusi
 * - TIU Numerik & TKP Klasik (without Anti-Radikalisme for 2019)
 */
export const LEGACY_EDITION_SEED_QUESTIONS: SeedQuestion[] = [
  // --- TIU VERBAL: ANALOGI KATA (2019 & 2024 ONLY) ---
  {
    seedKey: 'TIU-VRB-01',
    category: 'TIU',
    subTopicCode: 'TIU_VERBAL',
    applicableEditions: ['2019', '2024'],
    stem: 'HAKIM : PUTUSAN = ARSITEK : ...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Hubungan analogi kata adalah Profesi : Produk/Karya Utama yang Dihasilkan. Hakim menghasilkan putusan, sedangkan arsitek menghasilkan rancangan (desain bangunan).',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'RANCANGAN',
        scoreWeight: 5,
        rationale: 'Tepat — rancangan/desain adalah produk intelektual utama yang dihasilkan arsitek.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'SEMEN',
        scoreWeight: 0,
        rationale: 'Keliru — semen adalah bahan material konstruksi, bukan karya akhir arsitek.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'PENGADILAN',
        scoreWeight: 0,
        rationale: 'Keliru — pengadilan adalah tempat kerja hakim, tidak sejajar dengan profesi arsitek.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'MANDOR',
        scoreWeight: 0,
        rationale: 'Keliru — mandor adalah profesi lain di lapangan konstruksi, bukan produk arsitek.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'PENGGARIS',
        scoreWeight: 0,
        rationale: 'Keliru — penggaris adalah alat bantu gambar, bukan hasil karyanya.',
      },
    ],
  },
  {
    seedKey: 'TIU-VRB-04',
    category: 'TIU',
    subTopicCode: 'TIU_VERBAL',
    applicableEditions: ['2019', '2024'],
    stem: 'KERING : GERSANG = ... : ...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Hubungan kata menunjukkan gradasi intensitas (tingkat biasa → tingkat sangat ekstrem). Kering pada tingkat sangat ekstrem disebut gersang, sebagaimana basah pada tingkat sangat ekstrem disebut kuyup.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'BASAH : KUYUP',
        scoreWeight: 5,
        rationale: 'Tepat — menunjukkan hubungan tingkatan intensitas biasa ke ekstrem yang identik.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'HUJAN : PAYUNG',
        scoreWeight: 0,
        rationale: 'Keliru — hubungan kondisi cuaca dengan alat pelindung, bukan gradasi intensitas.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'PANAS : DINGIN',
        scoreWeight: 0,
        rationale: 'Keliru — merupakan pasangan antonim (lawan kata), bukan intensifikasi makna.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'AIR : SUNGAI',
        scoreWeight: 0,
        rationale: 'Keliru — merupakan hubungan isi dan wadah/aliran.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'TANAH : SUBUR',
        scoreWeight: 0,
        rationale: 'Keliru — hubungan benda dan sifat, bukan dua sifat bergradasi intensitas.',
      },
    ],
  },
  {
    seedKey: 'TIU-VRB-ANA-2019-01',
    category: 'TIU',
    subTopicCode: 'TIU_VERBAL',
    applicableEditions: ['2019', '2024'],
    stem: '[Analogi Kata] STETOSKOP : DOKTER = KOMPAS : ...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Hubungan analogi adalah Alat Kerja Utama : Profesi Penggunanya. Stetoskop digunakan oleh dokter untuk memeriksa pasien, sedangkan kompas digunakan oleh nahkoda untuk menentukan arah pelayaran.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'NAHKODA',
        scoreWeight: 5,
        rationale: 'Tepat — nahkoda menggunakan kompas sebagai instrumen navigasi pelayaran.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'DERMAGA',
        scoreWeight: 0,
        rationale: 'Keliru — dermaga adalah tempat bersandar kapal, bukan profesi.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'UTARA',
        scoreWeight: 0,
        rationale: 'Keliru — utara adalah arah mata angin yang ditunjuk kompas, bukan profesi penggunanya.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'LAUTAN',
        scoreWeight: 0,
        rationale: 'Keliru — lautan adalah medan pelayaran, bukan profesi.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'JANGKAR',
        scoreWeight: 0,
        rationale: 'Keliru — jangkar adalah perlengkapan kapal lain, bukan profesi.',
      },
    ],
  },
  {
    seedKey: 'TIU-VRB-ANA-2019-02',
    category: 'TIU',
    subTopicCode: 'TIU_VERBAL',
    applicableEditions: ['2019', '2024'],
    stem: '[Analogi Kata] KEMARAU PANJANG : KEKERINGAN = ... : ...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Hubungan analogi adalah Sebab : Akibat Langsung. Kemarau panjang menyebabkan kekeringan; secara sejajar, gempa bawah laut (megathrust) dapat menyebabkan tsunami.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'GEMPA BAWAH LAUT : TSUNAMI',
        scoreWeight: 5,
        rationale: 'Tepat — memiliki pola hubungan sebab akibat langsung pada fenomena alam.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'BANJIR : TANGGUL',
        scoreWeight: 0,
        rationale: 'Keliru — hubungan bencana dan sarana pencegahan/penanggulangan.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'GUNUNG : LEMBAH',
        scoreWeight: 0,
        rationale: 'Keliru — pasangan kontras bentang alam, bukan sebab akibat.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'BADAI : AWAN',
        scoreWeight: 0,
        rationale: 'Keliru — urutannya terbalik; awan mendahului badai, bukan badai menyebabkan awan.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'PANEN : PADI',
        scoreWeight: 0,
        rationale: 'Keliru — hubungan aktivitas dan komoditas, bukan sebab akibat.',
      },
    ],
  },

  // --- TIU FIGURAL: KETIDAKSAMAAN GAMBAR (2019 & 2024 ONLY) ---
  {
    seedKey: 'TIU-FIG-03',
    category: 'TIU',
    subTopicCode: 'TIU_FIGURAL',
    applicableEditions: ['2019', '2024'],
    stem: 'Perhatikan lima gambar berlabel A, B, C, D, dan E di bawah ini. Pilihlah satu gambar yang memiliki pola berbeda dari keempat gambar lainnya!',
    imageUrl: '/media/assets/figural/figural-ketidaksamaan-03.svg',
    imageAlt: 'Lima kotak berlabel A hingga E berisi poligon dan titik biru di dalamnya',
    shuffleOptions: false,
    difficulty: 'hard',
    explanation:
      'Aturan yang berlaku pada empat gambar (A, B, C, E) adalah jumlah titik biru di dalam bangun selalu sama dengan jumlah sisi poligon: A (segitiga = 3 sisi, 3 titik), B (persegi = 4 sisi, 4 titik), C (segilima = 5 sisi, 5 titik), E (segienam = 6 sisi, 6 titik). Hanya Gambar D yang berupa segienam (6 sisi) namun hanya memiliki 4 titik.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Gambar A (Segitiga dengan 3 titik)',
        scoreWeight: 0,
        rationale: 'Keliru — konsisten dengan pola umum (3 sisi = 3 titik).',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Gambar B (Persegi dengan 4 titik)',
        scoreWeight: 0,
        rationale: 'Keliru — konsisten dengan pola umum (4 sisi = 4 titik).',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Gambar C (Segilima dengan 5 titik)',
        scoreWeight: 0,
        rationale: 'Keliru — konsisten dengan pola umum (5 sisi = 5 titik).',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Gambar D (Segienam dengan 4 titik)',
        scoreWeight: 5,
        rationale: 'Tepat — satu-satunya gambar yang jumlah titiknya (4) tidak sama dengan jumlah sisi poligonnya (6).',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Gambar E (Segienam dengan 6 titik)',
        scoreWeight: 0,
        rationale: 'Keliru — konsisten dengan pola umum (6 sisi = 6 titik).',
      },
    ],
  },
  {
    seedKey: 'TIU-FIG-KET-04',
    category: 'TIU',
    subTopicCode: 'TIU_FIGURAL',
    applicableEditions: ['2019', '2024'],
    stem: '[Ketidaksamaan Figural] Empat dari lima bangun berlabel A, B, C, D, dan E di bawah ini merupakan hasil rotasi 2D dari bangun yang sama. Pilihlah satu gambar yang berbeda (hasil pencerminan)!',
    imageUrl: '/media/assets/figural/figural-ketidaksamaan-04.svg',
    imageAlt: 'Lima gambar bangun asimetris berbentuk F berlabel A hingga E: empat hasil rotasi 0/90/180/270 derajat dan satu hasil pencerminan',
    shuffleOptions: false,
    difficulty: 'medium',
    explanation:
      'Amati orientasi lengan dan titik hitam terhadap batang vertikal bangun: pada Gambar A (0°), B (90° searah jarum jam), C (180°), dan E (270° searah jarum jam), kedua lengan selalu menjulur ke sisi KANAN relatif dari arah batang menuju puncak bertitik hitam. Hanya Gambar D yang lengannya menjulur ke sisi KIRI (hasil pencerminan horizontal), sehingga tidak mungkin diperoleh lewat rotasi 2D.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Gambar A',
        scoreWeight: 0,
        rationale: 'Keliru — Gambar A adalah orientasi acuan 0° yang identik secara rotasi dengan B, C, dan E.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Gambar B',
        scoreWeight: 0,
        rationale: 'Keliru — Gambar B merupakan hasil rotasi 90° searah jarum jam dari Gambar A.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Gambar C',
        scoreWeight: 0,
        rationale: 'Keliru — Gambar C merupakan hasil rotasi 180° dari Gambar A.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Gambar D',
        scoreWeight: 5,
        rationale: 'Tepat — Gambar D merupakan hasil pencerminan (mirror) horizontal sehingga tidak kongruen melalui rotasi 2D.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Gambar E',
        scoreWeight: 0,
        rationale: 'Keliru — Gambar E merupakan hasil rotasi 270° searah jarum jam (90° berlawanan arah) dari Gambar A.',
      },
    ],
  },

  // --- TWK KLASIK KETATANEGARAAN, SEJARAH & KONSTITUSI (2019 & 2024) ---
  {
    seedKey: 'TWK-2019-PIL-01',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024'],
    stem: 'Berdasarkan Pasal 7 ayat (1) UU Nomor 12 Tahun 2011 tentang Pembentukan Peraturan Perundang-undangan, manakah urutan hierarki peraturan perundang-undangan dari yang tertinggi ke terendah yang benar?',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pasal 7 ayat (1) UU No. 12 Tahun 2011 menetapkan hierarki: (1) UUD NRI Tahun 1945, (2) Ketetapan MPR, (3) UU/Perppu, (4) Peraturan Pemerintah (PP), (5) Peraturan Presiden (Perpres), (6) Perda Provinsi, dan (7) Perda Kabupaten/Kota.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'UUD NRI 1945 → TAP MPR → UU/Perppu → PP → Perpres → Perda Provinsi → Perda Kab/Kota',
        scoreWeight: 5,
        rationale: 'Tepat — sesuai persis dengan Pasal 7 ayat (1) UU No. 12 Tahun 2011.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'UUD NRI 1945 → UU/Perppu → TAP MPR → PP → Perpres → Perda Provinsi → Perda Kab/Kota',
        scoreWeight: 0,
        rationale: 'Keliru — Ketetapan MPR berkedudukan di atas UU/Perppu, bukan di bawahnya.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'UUD NRI 1945 → TAP MPR → PP → UU/Perppu → Perpres → Perda Provinsi → Perda Kab/Kota',
        scoreWeight: 0,
        rationale: 'Keliru — UU/Perppu berada di atas Peraturan Pemerintah (PP).',
      },
      {
        canonicalLabel: 'D',
        optionText: 'UUD NRI 1945 → TAP MPR → UU/Perppu → Perpres → PP → Perda Provinsi → Perda Kab/Kota',
        scoreWeight: 0,
        rationale: 'Keliru — Peraturan Pemerintah (PP) lebih tinggi daripada Peraturan Presiden (Perpres).',
      },
      {
        canonicalLabel: 'E',
        optionText: 'TAP MPR → UUD NRI 1945 → UU/Perppu → PP → Perpres → Perda Provinsi → Perda Kab/Kota',
        scoreWeight: 0,
        rationale: 'Keliru — UUD NRI 1945 adalah hukum dasar tertulis tertinggi di atas TAP MPR.',
      },
    ],
  },
  {
    seedKey: 'TWK-2019-NAS-01',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024'],
    stem: 'Berdirinya organisasi Boedi Oetomo pada 20 Mei 1908 diperingati sebagai Hari Kebangkitan Nasional karena menandai perubahan penting dalam perjuangan bangsa Indonesia, yaitu...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Boedi Oetomo mempelopori perjuangan modern yang terorganisasi melalui pendidikan, kesadaran kebangsaan, dan diplomasi intelektual, menggantikan pola perlawanan fisik lokal yang terpecah-pecah dan bergantung pada satu figur pemimpin.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Peralihan dari perlawanan fisik kedaerahan menuju perjuangan modern berbasis organisasi dan pendidikan',
        scoreWeight: 5,
        rationale: 'Tepat — itulah makna historis utama lahirnya Boedi Oetomo sebagai tonggak pergerakan nasional.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Pembentukan angkatan bersenjata nasional pertama yang menyatukan seluruh kerajaan Nusantara',
        scoreWeight: 0,
        rationale: 'Keliru — Boedi Oetomo adalah organisasi sosial-pendidikan, bukan organisasi militer.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Pengesahan bahasa Indonesia sebagai bahasa resmi pemerintahan kolonial Hindia Belanda',
        scoreWeight: 0,
        rationale: 'Keliru — ikrar bahasa persatuan terjadi pada Sumpah Pemuda 1928, bukan 1908.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Penandatanganan pengakuan kedaulatan Indonesia oleh pemerintah Belanda di Den Haag',
        scoreWeight: 0,
        rationale: 'Keliru — pengakuan kedaulatan terjadi pasca Konferensi Meja Bundar pada Desember 1949.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Pembentukan badan legislatif nasional yang dipimpin langsung oleh Soekarno dan Hatta',
        scoreWeight: 0,
        rationale: 'Keliru — KNIP baru dibentuk setelah Proklamasi Kemerdekaan Agustus 1945.',
      },
    ],
  },
  {
    seedKey: 'TWK-2019-PIL-02',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019'],
    stem: 'Perubahan tujuh kata pada sila pertama rumusan Piagam Jakarta menjadi "Ketuhanan Yang Maha Esa" pada sidang PPKI tanggal 18 Agustus 1945 mencerminkan sikap kenegarawanan para pendiri bangsa berupa...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Para pendiri bangsa mengutamakan keutuhan dan persatuan seluruh wilayah Indonesia yang majemuk (termasuk aspirasi rakyat Indonesia bagian timur) di atas kepentingan golongan tertentu, sehingga Pancasila dapat diterima sebagai dasar negara bersama.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Kesediaan bermusyawarah dan mengutamakan persatuan seluruh bangsa di atas kepentingan golongan',
        scoreWeight: 5,
        rationale: 'Tepat — merangkum jiwa kebangsaan dan kompromi luhur para pendiri negara pada 18 Agustus 1945.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Keinginan menghapus seluruh nilai religiusitas dari kehidupan bernegara Indonesia',
        scoreWeight: 0,
        rationale: 'Keliru — frasa "Ketuhanan Yang Maha Esa" justru menegaskan Indonesia sebagai negara berketuhanan yang inklusif.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Tekanan militer dari pemerintah kolonial Belanda sebelum proklamasi dibacakan',
        scoreWeight: 0,
        rationale: 'Keliru — keputusan tersebut murni hasil musyawarah tokoh-tokoh bangsa Indonesia sendiri.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Upaya menunda penetapan UUD 1945 hingga pemilihan umum pertama selesai diselenggarakan',
        scoreWeight: 0,
        rationale: 'Keliru — UUD 1945 justru langsung disahkan pada sidang PPKI 18 Agustus 1945 tersebut.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Penghapusan peran Panitia Sembilan dalam penyusunan naskah pembukaan konstitusi',
        scoreWeight: 0,
        rationale: 'Keliru — naskah Pembukaan UUD 1945 tetap berakar pada hasil kerja Panitia Sembilan dengan penyempurnaan sila pertama.',
      },
    ],
  },
  {
    seedKey: 'TWK-2019-PIL-03',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024'],
    stem: 'Menurut Pasal 24C ayat (1) UUD NRI Tahun 1945, manakah yang termasuk kewenangan Mahkamah Konstitusi pada tingkat pertama dan terakhir yang putusannya bersifat final?',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pasal 24C ayat (1) UUD NRI 1945 menetapkan 4 kewenangan MK: (1) menguji undang-undang terhadap UUD, (2) memutus sengketa kewenangan lembaga negara yang kewenangannya diberikan UUD, (3) memutus pembubaran partai politik, dan (4) memutus perselisihan tentang hasil pemilihan umum.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Menguji undang-undang terhadap UUD NRI 1945 dan memutus perselisihan hasil pemilihan umum',
        scoreWeight: 5,
        rationale: 'Tepat — keduanya merupakan kewenangan konstitusional langsung MK dalam Pasal 24C ayat (1).',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menguji peraturan pemerintah dan peraturan daerah terhadap undang-undang',
        scoreWeight: 0,
        rationale: 'Keliru — pengujian peraturan di bawah undang-undang terhadap UU adalah kewenangan Mahkamah Agung (Pasal 24A).',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Mengadili perkara kasasi tindak pidana korupsi dan perdata umum di tingkat terakhir',
        scoreWeight: 0,
        rationale: 'Keliru — pemeriksaan kasasi perkara pidana/perdata merupakan kewenangan Mahkamah Agung.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mengusulkan pengangkatan hakim agung serta menjaga kehormatan perilaku hakim',
        scoreWeight: 0,
        rationale: 'Keliru — merupakan kewenangan Komisi Yudisial (Pasal 24B).',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Memeriksa pengelolaan dan tanggung jawab keuangan negara atas pelaksanaan APBN',
        scoreWeight: 0,
        rationale: 'Keliru — merupakan tugas dan wewenang Badan Pemeriksa Keuangan (BPK, Pasal 23E).',
      },
    ],
  },
  {
    seedKey: 'TWK-2019-BEL-01',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2019'],
    stem: 'Dalam UU Nomor 12 Tahun 2006 tentang Kewarganegaraan Republik Indonesia, asas utama yang menentukan kewarganegaraan seseorang berdasarkan keturunan/hubungan darah dari orang tuanya disebut asas...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Asas ius sanguinis (law of the blood) menentukan kewarganegaraan berdasarkan keturunan, sedangkan asas ius soli (law of the soil) berdasarkan tempat kelahiran. UU No. 12/2006 menganut asas ius sanguinis dan ius soli secara terbatas untuk mencegah keadaan tanpa kewarganegaraan (apatride).',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Ius Sanguinis',
        scoreWeight: 5,
        rationale: 'Tepat — ius sanguinis menetapkan kewarganegaraan berdasarkan garis keturunan orang tua.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Ius Soli',
        scoreWeight: 0,
        rationale: 'Keliru — ius soli menetapkan kewarganegaraan berdasarkan negara tempat kelahiran.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Apatride',
        scoreWeight: 0,
        rationale: 'Keliru — apatride adalah kondisi seseorang tidak memiliki kewarganegaraan sama sekali.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Bipatride',
        scoreWeight: 0,
        rationale: 'Keliru — bipatride adalah kondisi seseorang memiliki kewarganegaraan ganda.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Stelsel Pasif',
        scoreWeight: 0,
        rationale: 'Keliru — stelsel pasif berkaitan dengan cara perolehan kewarganegaraan otomatis tanpa tindakan hukum, bukan asas keturunan.',
      },
    ],
  },
  {
    seedKey: 'TWK-2019-BHS-01',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    applicableEditions: ['2019', '2024'],
    stem: 'Manakah kalimat berikut yang menerapkan kaidah penulisan huruf kapital dan kata serapan baku secara tepat?',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Nama jabatan diikuti nama diri atau wilayah ditulis kapital ("Gubernur Jawa Tengah"), sedangkan nama jabatan tanpa nama diri/wilayah ditulis huruf kecil ("seorang gubernur"). Kata baku serapan adalah "aktivitas" (bukan aktifitas) dan "provinsi" (bukan propinsi).',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Gubernur Jawa Tengah meninjau aktivitas pelayanan terpadu di kantor provinsi kemarin.',
        scoreWeight: 5,
        rationale: 'Tepat — kapitalisasi "Gubernur Jawa Tengah" tepat, "kantor provinsi" non-spesifik huruf kecil, serta "aktivitas" dan "provinsi" baku.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Gubernur jawa tengah meninjau aktifitas pelayanan terpadu di kantor Propinsi kemarin.',
        scoreWeight: 0,
        rationale: 'Keliru — "jawa tengah" harus kapital, "aktifitas" dan "Propinsi" tidak baku.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'gubernur Jawa Tengah meninjau aktivitas pelayanan terpadu di Kantor Provinsi kemarin.',
        scoreWeight: 0,
        rationale: 'Keliru — awal kalimat & jabatan diikuti wilayah harus kapital ("Gubernur"), dan "kantor provinsi" umum tidak perlu kapital.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Gubernur Jawa Tengah meninjau aktifitas pelayanan terpadu di kantor provinsi kemarin.',
        scoreWeight: 0,
        rationale: 'Keliru — kata baku menurut KBBI adalah "aktivitas" (menggunakan v, bukan f).',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Gubernur Jawa Tengah meninjau aktivitas pelayanan terpadu di kantor propinsi kemarin.',
        scoreWeight: 0,
        rationale: 'Keliru — kata baku menurut KBBI adalah "provinsi" (menggunakan v, bukan p).',
      },
    ],
  },

  // --- TIU NUMERIK KLASIK (2019 & 2024) ---
  {
    seedKey: 'TIU-NUM-2019-01',
    category: 'TIU',
    subTopicCode: 'TIU_NUMERIK',
    applicableEditions: ['2019', '2024'],
    legacyStems: ['[Berhitung Pecahan] Hasil dari operasi (3/4 + 1/2) × 0,8 adalah...'],
    stem: '[Berhitung Pecahan] Hasil dari operasi $\\left(\\dfrac{3}{4} + \\dfrac{1}{2}\\right) \\times 0,8$ adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Selesaikan penjumlahan dalam kurung terlebih dahulu, lalu ubah desimal $0,8 = \\frac{4}{5}$:\n$$\\left(\\frac{3}{4} + \\frac{1}{2}\\right) \\times 0,8 = \\left(\\frac{3}{4} + \\frac{2}{4}\\right) \\times \\frac{4}{5} = \\frac{5}{4} \\times \\frac{4}{5} = \\frac{20}{20} = 1,0$$',
    options: [
      { canonicalLabel: 'A', optionText: '$0,6$', scoreWeight: 0, rationale: 'Keliru — $\\frac{3}{4} \\times 0,8 = 0,6$ melupakan suku $+\\frac{1}{2}$ di dalam kurung.' },
      { canonicalLabel: 'B', optionText: '$0,8$', scoreWeight: 0, rationale: 'Keliru — tidak mengalikan $\\frac{5}{4}$ dengan benar.' },
      { canonicalLabel: 'C', optionText: '$1,0$', scoreWeight: 5, rationale: 'Tepat — $\\frac{5}{4} \\times \\frac{4}{5} = 1,0$.' },
      { canonicalLabel: 'D', optionText: '$1,25$', scoreWeight: 0, rationale: 'Keliru — $1,25 = \\frac{5}{4}$ belum dikalikan dengan $0,8$.' },
      { canonicalLabel: 'E', optionText: '$1,5$', scoreWeight: 0, rationale: 'Keliru — hasil perkalian terlalu besar.' },
    ],
  },
  {
    seedKey: 'TIU-NUM-2019-02',
    category: 'TIU',
    subTopicCode: 'TIU_NUMERIK',
    applicableEditions: ['2019', '2024'],
    stem: '[Soal Cerita Perbandingan] Perbandingan tabungan Budi dan Citra adalah 3 : 5. Jika selisih tabungan keduanya adalah Rp60.000, berapakah jumlah tabungan Budi dan Citra seluruhnya?',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Gunakan rumus perbandingan pecahan antara jumlah rasio dan selisih rasio:\n$$\\text{Total Tabungan} = \\frac{3 + 5}{5 - 3} \\times \\text{Rp}60.000 = \\frac{8}{2} \\times \\text{Rp}60.000 = 4 \\times \\text{Rp}60.000 = \\text{Rp}240.000$$',
    options: [
      { canonicalLabel: 'A', optionText: 'Rp150.000', scoreWeight: 0, rationale: 'Keliru — $\\frac{5}{2} \\times 60.000 = \\text{Rp}150.000$ hanya tabungan Citra saja.' },
      { canonicalLabel: 'B', optionText: 'Rp180.000', scoreWeight: 0, rationale: 'Keliru — hanya setara $6$ bagian, bukan $3 + 5 = 8$ bagian.' },
      { canonicalLabel: 'C', optionText: 'Rp210.000', scoreWeight: 0, rationale: 'Keliru — setara $7$ bagian, padahal totalnya $8$ bagian.' },
      { canonicalLabel: 'D', optionText: 'Rp240.000', scoreWeight: 5, rationale: 'Tepat — $\\frac{8}{2} \\times \\text{Rp}60.000 = \\text{Rp}240.000$.' },
      { canonicalLabel: 'E', optionText: 'Rp300.000', scoreWeight: 0, rationale: 'Keliru — mengalikan $10$ bagian alih-alih $8$ bagian.' },
    ],
  },

  // --- TKP KLASIK (2019 & 2024 — TANPA ANTI-RADIKALISME) ---
  {
    seedKey: 'TKP-2019-PEL-01',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024'],
    stem: 'Kotak saran di ruang pelayanan kantor Anda memuat beberapa keluhan warga yang menilai waktu verifikasi berkas terlalu lama dan alurnya membingungkan. Sebagai petugas pelayanan, tindakan Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Opsi bernilai 5 mencerminkan sikap terbuka terhadap kritik masyarakat, analisis perbaikan berkelanjutan (continuous improvement), dan inisiatif nyata menyederhanakan informasi alur bersama pimpinan/tim.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Merekap seluruh masukan warga secara objektif, mengevaluasi titik antrean terlama bersama tim, dan mengusulkan papan alur serta penyederhanaan prosedur kepada pimpinan',
        scoreWeight: 5,
        rationale: 'Terbuka pada evaluasi, kolaboratif, dan menghasilkan perbaikan layanan konkret.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menyerahkan seluruh surat saran tersebut langsung kepada atasan agar segera ditindaklanjuti',
        scoreWeight: 4,
        rationale: 'Responsif melaporkan, tetapi belum disertai inisiatif analisis awal dari petugas pelaksana.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Berusaha bekerja lebih cepat di meja sendiri tanpa membahas perubahan alur dengan rekan lain',
        scoreWeight: 3,
        rationale: 'Ada niat baik, namun tidak menyelesaikan masalah alur yang membingungkan warga.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menganggap keluhan itu wajar karena jumlah warga yang datang memang selalu ramai',
        scoreWeight: 2,
        rationale: 'Defensif dan tidak berorientasi perbaikan mutu pelayanan.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Mengabaikan surat saran yang nadanya kasar karena merasa sudah bekerja sesuai aturan',
        scoreWeight: 1,
        rationale: 'Tertutup terhadap masukan masyarakat sebagai pengguna layanan.',
      },
    ],
  },
  {
    seedKey: 'TKP-2019-JEJ-01',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2019', '2024'],
    stem: 'Seorang CPNS baru bergabung di tim Anda dan pada minggu-minggu awal tampak canggung berinteraksi serta sering ragu saat berkoordinasi dengan unit lain. Sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Membangun jejaring kerja inklusif dimulai dari membantu anggota baru beradaptasi, memperkenalkannya pada mitra lintas unit, dan membuka ruang bertanya agar ia cepat mandiri dan percaya diri.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyapa dengan hangat, memperkenalkannya kepada rekan lintas unit saat koordinasi, serta membuka kesempatan diskusi agar ia cepat nyaman dan mandiri',
        scoreWeight: 5,
        rationale: 'Ramah, membimbing secara sehat, dan memperluas jejaring kerja anggota baru.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Membantunya menjawab pertanyaan seputar pekerjaan apabila ia datang menghampiri meja Anda',
        scoreWeight: 3,
        rationale: 'Kooperatif, namun kurang proaktif mencairkan kecanggungan rekan baru.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menjelaskan struktur organisasi secara singkat lalu mengajaknya makan siang bersama tim',
        scoreWeight: 4,
        rationale: 'Baik untuk keakraban tim internal, meski belum menghubungkannya dengan koordinasi lintas unit.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mengambil alih seluruh tugas koordinasinya agar komunikasi dengan unit lain tidak terhambat',
        scoreWeight: 2,
        rationale: 'Menghambat pembelajaran dan kemandirian rekan baru.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Membiarkannya menyesuaikan diri sendiri karena dulu Anda juga mengalami hal yang sama',
        scoreWeight: 1,
        rationale: 'Tidak suportif dan menghambat sinergi tim.',
      },
    ],
  },
  {
    seedKey: 'TKP-2019-PRO-01',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024'],
    stem: 'Draf proposal kegiatan yang telah Anda susun hingga lembur mendapat koreksi cukup banyak dari atasan karena sebagian indikator belum selaras dengan rencana strategis instansi. Sikap profesional Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Profesionalisme tercermin dari kematangan menerima kritik konstruktif tanpa tersinggung, menyimak poin revisi secara objektif, dan segera menyempurnakan dokumen sesuai standar organisasi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menerima masukan dengan lapang dada, mencatat poin penyelarasan indikator strategis secara cermat, dan segera merevisi draf agar hasilnya optimal',
        scoreWeight: 5,
        rationale: 'Dewasa, berorientasi mutu, dan responsif terhadap arahan strategis organisasi.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Memperbaiki bagian yang dikoreksi sambil menanyakan contoh proposal sebelumnya agar lebih tepat',
        scoreWeight: 4,
        rationale: 'Baik dan mau belajar, nyaris seoptimal opsi 5.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Tetap merevisi sesuai arahan meskipun merasa kecewa dan kurang bersemangat',
        scoreWeight: 3,
        rationale: 'Tetap patuh, tetapi kematangan emosi dan orientasi mutu masih perlu ditingkatkan.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mempertahankan draf awal dengan alasan sudah dikerjakan hingga lembur dan waktunya mepet',
        scoreWeight: 2,
        rationale: 'Defensif dan mendahulukan ego pribadi di atas kualitas hasil kerja.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Meminta rekan lain melanjutkan revisinya karena merasa jerih payah Anda tidak dihargai',
        scoreWeight: 1,
        rationale: 'Menghindari tanggung jawab dan tidak profesional.',
      },
    ],
  },

  // ================= TIU FIGURAL KLASIK TAMBAHAN (2019 & 2024) =================
  {
    seedKey: 'TIU-2019-FIG-05',
    category: 'TIU',
    subTopicCode: 'TIU_FIGURAL',
    applicableEditions: ['2019', '2024'],
    stem: '[Ketidaksamaan Figural] Empat dari lima gambar bangun datar berikut mengikuti aturan yang sama antara jumlah sisi poligon dan jumlah titik biru di dalamnya. Pilihlah SATU gambar yang berbeda!',
    imageUrl: '/media/assets/figural/figural-ketidaksamaan-05.svg',
    imageAlt: 'Instruksi ketidaksamaan figural membandingkan jumlah sisi poligon dan jumlah titik biru di dalam kelima pilihan gambar',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Bandingkan jumlah sisi bangun luar dengan jumlah titik biru di dalam tiap pilihan:\n• Segitiga ($3$ sisi) $\\rightarrow$ $3$ titik biru (sama).\n• Persegi ($4$ sisi) $\\rightarrow$ $4$ titik biru (sama).\n• Segilima ($5$ sisi) $\\rightarrow$ $5$ titik biru (sama).\n• Belah ketupat ($4$ sisi) $\\rightarrow$ $4$ titik biru (sama).\n• **Segienam ($6$ sisi)** hanya memiliki **$4$ titik biru** (seharusnya $6$ titik), sehingga gambar inilah yang berbeda.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Segitiga dengan 3 titik biru',
        imageUrl: '/media/assets/figural/options/ket05-a.svg',
        scoreWeight: 0,
        rationale: 'Sesuai pola — bangun 3 sisi memiliki tepat 3 titik biru.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Persegi dengan 4 titik biru',
        imageUrl: '/media/assets/figural/options/ket05-b.svg',
        scoreWeight: 0,
        rationale: 'Sesuai pola — bangun 4 sisi memiliki tepat 4 titik biru.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Segilima dengan 5 titik biru',
        imageUrl: '/media/assets/figural/options/ket05-c.svg',
        scoreWeight: 0,
        rationale: 'Sesuai pola — bangun 5 sisi memiliki tepat 5 titik biru.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Segienam dengan 4 titik biru',
        imageUrl: '/media/assets/figural/options/ket05-d.svg',
        scoreWeight: 5,
        rationale: 'Tepat — satu-satunya bangun yang jumlah titiknya (4) tidak sama dengan jumlah sisinya (6).',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Belah ketupat dengan 4 titik biru',
        imageUrl: '/media/assets/figural/options/ket05-e.svg',
        scoreWeight: 0,
        rationale: 'Sesuai pola — bangun 4 sisi memiliki tepat 4 titik biru.',
      },
    ],
  },
  {
    seedKey: 'TIU-2019-FIG-08',
    category: 'TIU',
    subTopicCode: 'TIU_FIGURAL',
    applicableEditions: ['2019', '2024'],
    stem: '[Analogi Figural] Amati perubahan posisi bangun luar–dalam serta perubahan warna isian dari Gambar 1 ke Gambar 2. Terapkan pola yang sama pada Gambar 3 untuk menentukan Gambar 4 (?)!',
    imageUrl: '/media/assets/figural/figural-analogi-08.svg',
    imageAlt: 'Analogi figural persegi kosong berisi lingkaran biru menjadi lingkaran biru berisi persegi putih, diterapkan pada segitiga kosong berisi belah ketupat biru',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Aturan transformasi Gambar 1 $\\rightarrow$ Gambar 2 terdiri dari dua perubahan serempak:\n• **Tukar posisi bangun luar $\\leftrightarrow$ dalam:** persegi luar dan lingkaran dalam bertukar menjadi lingkaran luar dan persegi dalam.\n• **Tukar warna isi:** bangun luar yang semula putih bergaris biru berubah menjadi **biru penuh**, sedangkan bangun dalam berubah menjadi **putih**.\nDiterapkan pada Gambar 3 (segitiga putih luar, belah ketupat biru dalam), hasilnya adalah **belah ketupat besar biru penuh** dengan **segitiga kecil putih** di tengahnya.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Belah ketupat biru penuh berisi segitiga putih',
        imageUrl: '/media/assets/figural/options/ana08-a.svg',
        scoreWeight: 5,
        rationale: 'Tepat — bangun luar dan dalam bertukar posisi sekaligus warna isinya saling bertukar.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Belah ketupat putih bergaris biru berisi segitiga biru',
        imageUrl: '/media/assets/figural/options/ana08-b.svg',
        scoreWeight: 0,
        rationale: 'Keliru — bentuk sudah bertukar, tetapi warna isi luar dan dalam belum ikut bertukar.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Segitiga biru penuh berisi belah ketupat putih',
        imageUrl: '/media/assets/figural/options/ana08-c.svg',
        scoreWeight: 0,
        rationale: 'Keliru — warna sudah bertukar, tetapi posisi bangun luar dan dalam tidak bertukar.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Lingkaran biru penuh berisi segitiga putih',
        imageUrl: '/media/assets/figural/options/ana08-d.svg',
        scoreWeight: 0,
        rationale: 'Keliru — bangun luar seharusnya belah ketupat, bukan lingkaran.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Belah ketupat biru penuh berisi persegi putih',
        imageUrl: '/media/assets/figural/options/ana08-e.svg',
        scoreWeight: 0,
        rationale: 'Keliru — bangun dalam seharusnya segitiga, bukan persegi.',
      },
    ],
  },
];
