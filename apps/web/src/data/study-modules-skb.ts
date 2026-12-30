import {
  adaptSkb2026Dataset,
  CANONICAL_LABELS,
  getExpandedSkbQuestionsForPosition,
  type CanonicalLabel,
  type SkbAgencyId,
  type SkbModule,
  type SkbPositionTrack,
  type SkbQuizQuestion,
  type SkbResolvedSource,
  type SkbSourceVerificationMeta,
  type SkbSupportingMaterial,
  type SkbTrackSupplementaryMeta,
} from '@skd/shared';
import rawSkb2026Dataset from './materi_skb_cpns_2026.json';

export type {
  SkbAgencyId,
  SkbModule,
  SkbPositionTrack,
  SkbQuizQuestion,
  SkbResolvedSource,
  SkbSupportingMaterial,
};

interface LegacySkbQuizQuestionRaw {
  id: string;
  topicTitle: string;
  stem: string;
  options: Array<{ label: CanonicalLabel; text: string }>;
  correctLabel: CanonicalLabel;
  explanation: string;
}

interface LegacySkbAgencyRaw {
  id: SkbAgencyId;
  shortName: string;
  fullName: string;
  subtitle: string;
  disclaimer: string;
  commonRoles: string[];
  nonCatNote: string;
  modules: SkbModule[];
  miniQuiz: LegacySkbQuizQuestionRaw[];
}

export interface SkbAgencyGroup {
  id: SkbAgencyId;
  shortName: string;
  fullName: string;
  subtitle: string;
  /** Extensible list of target positions under this agency (when >1, UI renders position selector automatically). */
  positions: SkbPositionTrack[];
  /** Optional legacy institutional knowledge kept intact with separate progress & optional quiz. */
  supportingMaterial: SkbSupportingMaterial;
}

const LEGACY_QUESTION_MODULE_MAP: Record<string, string> = {
  'kemenkum-q1': 'kemenkum-ketatanegaraan-aupb',
  'kemenkum-q2': 'kemenkum-perundang-undangan',
  'kemenkum-q3': 'kemenkum-perundang-undangan',
  'kemenkum-q4': 'kemenkum-ahu-ki-bphn',
  'kemenkum-q5': 'kemenkum-ahu-ki-bphn',
  'kemenkum-q6': 'kemenkum-ahu-ki-bphn',
  'kemenkum-q7': 'kemenkum-hukum-dasar-noncat',
  'kemenkum-q8': 'kemenkum-hukum-dasar-noncat',
  'koperasi-q1': 'koperasi-regulasi-kelembagaan',
  'koperasi-q2': 'koperasi-regulasi-kelembagaan',
  'koperasi-q3': 'koperasi-open-close-loop',
  'koperasi-q4': 'koperasi-regulasi-kelembagaan',
  'koperasi-q5': 'koperasi-rbs-kesehatan',
  'koperasi-q6': 'koperasi-rbs-kesehatan',
  'koperasi-q7': 'koperasi-akuntansi-shu-jf',
  'koperasi-q8': 'koperasi-akuntansi-shu-jf',
};

const LEGACY_SKB_AGENCIES: LegacySkbAgencyRaw[] = [
  // =========================================================================
  // TRACK 1: KEMENTERIAN HUKUM (EKS-KEMENKUMHAM)
  // =========================================================================
  {
    id: 'kemenkum',
    shortName: 'Kemenkum',
    fullName: 'Kementerian Hukum Republik Indonesia (eks-Kemenkumham)',
    subtitle:
      'Ringkasan materi hukum dasar, perundang-undangan, administrasi hukum umum, kekayaan intelektual, dan BPHN pasca restrukturisasi 2024–2026.',
    disclaimer:
      'Catatan Restrukturisasi 2024–2026: Mulai Kabinet Merah Putih (Oktober 2024), Kemenkumham dipecah menjadi Kementerian Hukum (Kemenkum), Kementerian Hak Asasi Manusia (KemenHAM), dan Kementerian Imigrasi dan Pemasyarakatan (Kemenimipas). Materi berikut memfokuskan rumpun utama Kemenkum namun tetap memuat fondasi hukum umum yang beririsan. Selalu verifikasi kisi-kisi resmi PANRB untuk jabatan spesifik Anda.',
    commonRoles: [
      'Analis Hukum Ahli Pertama',
      'Perancang Peraturan Perundang-undangan',
      'Penyuluh Hukum Ahli Pertama',
      'Pemeriksa Merek / Paten / Desain Industri',
      'Kurator Keperdataan & Analis AHU',
    ],
    nonCatNote:
      'Selain SKB CAT BKN (umumnya berbobot minimal 50% pada instansi pusat), instansi rumpun hukum sering menyelenggarakan SKB Tambahan berupa Psikotes, Wawancara pendalaman integritas/jabatan, atau Praktik Kerja/Kesamaptaan pada formasi tertentu sesuai pengumuman resmi tahun berjalan.',
    modules: [
      {
        id: 'kemenkum-ketatanegaraan-aupb',
        title: 'Sistem Ketatanegaraan & AUPB',
        regulationRef: 'UUD NRI 1945 & UU No. 30 Tahun 2014 tentang Administrasi Pemerintahan',
        summarySections: [
          {
            heading: 'Prinsip Negara Hukum & Sumber Kewenangan Pemerintahan',
            body: `Pasal 1 ayat (3) UUD NRI 1945 menegaskan Indonesia adalah **negara hukum**, yang berarti seluruh tindakan pejabat publik wajib berdasar hukum dan dapat diuji akuntabilitasnya. Dalam **UU No. 30 Tahun 2014 tentang Administrasi Pemerintahan**, pejabat memperoleh wewenang melalui tiga sumber utama:

| Sumber Wewenang | Pengertian | Tanggung Jawab Hukum |
| --- | --- | --- |
| **Atribusi** | Pemberian wewenang baru secara langsung oleh UUD 1945 atau Undang-Undang kepada badan/pejabat | Sepenuhnya pada penerima atribusi |
| **Delegasi** | Pelimpahan wewenang dari badan/pejabat lebih tinggi kepada yang lebih rendah berdasarkan peraturan | **Beralih** kepada penerima delegasi |
| **Mandat** | Pelimpahan pelaksanaan tugas/wewenang dari atasan kepada bawahan dalam hubungan rutin internal | **Tetap berada pada pemberi mandat** |

**Diskresi (Pasal 22–24 UU 30/2014):** Keputusan/tindakan pejabat pemerintahan untuk mengatasi persoalan konkret saat peraturan tidak mengatur, tidak lengkap, tidak jelas, atau terjadi stagnasi pemerintahan. Diskresi wajib sesuai tujuan, tidak bertentangan dengan hukum dan AUPB, serta berdasarkan alasan objektif tanpa konflik kepentingan.`,
          },
          {
            heading: 'Delapan Asas Umum Pemerintahan yang Baik (AUPB)',
            body: `Sesuai **Pasal 10 ayat (1) UU No. 30 Tahun 2014**, setiap keputusan dan tindakan administrasi wajib memenuhi **8 AUPB**:

| No | Asas (AUPB) | Inti Penerapan |
| :---: | --- | --- |
| 1 | **Kepastian Hukum** | Mengutamakan landasan ketentuan peraturan perundang-undangan, kepatutan, keajegan, dan keadilan |
| 2 | **Kemanfaatan** | Menyeimbangkan manfaat bagi individu, masyarakat, dan kepentingan negara secara proporsional |
| 3 | **Ketidakberpihakan** | Mewajibkan pejabat mempertimbangkan kepentingan para pihak secara keseluruhan tanpa diskriminasi |
| 4 | **Kecermatan** | Keputusan harus didasarkan pada informasi dan dokumen yang lengkap serta verifikasi teliti sebelum ditetapkan |
| 5 | **Tidak Menyalahgunakan Kewenangan** | Dilarang menggunakan wewenang untuk kepentingan pribadi, melampaui batas (ultra vires), atau mencampuradukkan kewenangan |
| 6 | **Keterbukaan** | Melayani masyarakat memperoleh akses informasi benar, jujur, dan tidak diskriminatif dengan tetap melindungi rahasia negara/pribadi |
| 7 | **Kepentingan Umum** | Mendahulukan kesejahteraan dan kemanfaatan umum dengan cara aspiratif, akomodatif, selektif, dan tidak diskriminatif |
| 8 | **Pelayanan yang Baik** | Memberikan pelayanan tepat waktu, prosedur dan biaya jelas, sesuai standar pelayanan dan peraturan |`,
          },
        ],
        keyTakeaways: [
          'Beda tajam Delegasi vs Mandat: pada Delegasi tanggung jawab hukum beralih ke penerima, sedangkan pada Mandat tanggung jawab tetap pada pemberi mandat.',
          'Hafalkan 8 AUPB Pasal 10 UU 30/2014 karena sangat sering menjadi batu uji keabsahan Keputusan Tata Usaha Negara (KTUN).',
          'Diskresi bukan kebebasan mutlak—harus bertujuan mengisi kekosongan/stagnasi aturan dan wajib bebas konflik kepentingan.',
        ],
        checklist: [
          {
            key: 'skb:kemenkum:sumber_wewenang',
            label: 'Membedakan Atribusi, Delegasi, dan Mandat beserta peralihan tanggung jawabnya (UU 30/2014)',
          },
          {
            key: 'skb:kemenkum:delapan_aupb',
            label: 'Menguasai 8 Asas Umum Pemerintahan yang Baik (AUPB) Pasal 10 ayat (1) UU 30/2014',
          },
          {
            key: 'skb:kemenkum:syarat_diskresi',
            label: 'Memahami syarat sah, tujuan, dan batasan penggunaan Diskresi pejabat pemerintahan',
          },
          {
            key: 'skb:kemenkum:restrukturisasi_kemenkum',
            label: 'Memahami pembagian tugas Kementerian Hukum pasca pemisahan dari KemenHAM dan Kemenimipas',
          },
        ],
      },
      {
        id: 'kemenkum-perundang-undangan',
        title: 'Pembentukan Peraturan Perundang-undangan',
        regulationRef: 'UU No. 12 Tahun 2011 jo. UU No. 15/2019 & UU No. 13 Tahun 2022',
        summarySections: [
          {
            heading: 'Hierarki Pasal 7 & Asas Preferensi Hukum',
            body: `Kementerian Hukum (melalui Ditjen Peraturan Perundang-undangan) memegang peran sentral dalam harmonisasi regulasi nasional. **Hierarki Peraturan Perundang-undangan** menurut **Pasal 7 ayat (1) UU No. 12 Tahun 2011** urut dari tertinggi ke terendah:

1. **Undang-Undang Dasar Negara Republik Indonesia Tahun 1945**
2. **Ketetapan Majelis Permusyawaratan Rakyat (Tap MPR)**
3. **Undang-Undang (UU) / Peraturan Pemerintah Pengganti Undang-Undang (Perppu)**
4. **Peraturan Pemerintah (PP)**
5. **Peraturan Presiden (Perpres)**
6. **Peraturan Daerah Provinsi (Perda Provinsi)**
7. **Peraturan Daerah Kabupaten/Kota (Perda Kabupaten/Kota)**

- **Catatan Pasal 8:** Peraturan Menteri, Peraturan Lembaga (MA, MK, BPK, BI, KPU, KPK), dan Peraturan Desa diakui keberadaannya dan berkekuatan hukum mengikat sepanjang diperintahkan peraturan lebih tinggi atau dibentuk berdasarkan kewenangan.
- **Tiga Asas Konflik Norma:** **Lex superior derogat legi inferiori** (aturan lebih tinggi mengesampingkan lebih rendah), **Lex specialis derogat legi generali** (aturan khusus mengesampingkan umum pada tingkat sejajar), dan **Lex posterior derogat legi priori** (aturan terbaru mengesampingkan aturan lama pada tingkat sejajar).`,
          },
          {
            heading: 'Tahapan Pembentukan, Metode Omnibus & Partisipasi Bermakna',
            body: `**Lima Tahapan Pembentukan Peraturan Perundang-undangan:**
- **1. Perencanaan:** Penyusunan Program Legislasi Nasional (**Prolegnas**) jangka menengah dan prioritas tahunan (untuk UU), atau Propemperda (untuk Perda).
- **2. Penyusunan:** Penyiapan **Naskah Akademik** (kajian filosofis, sosiologis, yuridis), draf rancangan, serta pengharmonisasian, pembulatan, dan pemantapan konsepsi oleh Kemenkum.
- **3. Pembahasan:** Pembicaraan Tingkat I (Komisi/Baleg DPR bersama menteri wakil Presiden, daftar inventarisasi masalah/DIM) dan Tingkat II (pengambilan keputusan Rapat Paripurna DPR).
- **4. Pengesahan / Penetapan:** Penandatanganan Presiden dalam waktu 30 hari sejak disetujui bersama (jika tidak ditandatangani, tetap sah menjadi UU setelah 30 hari — Pasal 20 ayat (5) UUD 1945).
- **5. Pengundangan:** Penempatan dalam **Lembaran Negara** (UU, Perppu, PP, Perpres tertentu) atau **Berita Negara** (Peraturan Menteri/Lembaga) agar setiap orang dianggap mengetahuinya (asas fictie hukum).

**Pembaruan Penting UU No. 13 Tahun 2022:**
- Mengakomodasi **Metode Omnibus**: penyusunan satu peraturan yang sekaligus mengubah, mencabut, atau menetapkan beberapa materi muatan peraturan berbeda secara terpadu.
- Memperkuat **Partisipasi Masyarakat yang Bermakna (Meaningful Participation)** melalui 3 hak warga: (1) hak untuk **didengarkan** pendapatnya, (2) hak untuk **dipertimbangkan** pendapatnya, dan (3) hak untuk **mendapatkan penjelasan/jawaban** atas pendapat yang diberikan.`,
          },
        ],
        keyTakeaways: [
          'Urutan Pasal 7 ayat (1) UU 12/2011: UUD 1945 → Tap MPR → UU/Perppu → PP → Perpres → Perda Provinsi → Perda Kab/Kota.',
          'Asas pembentukan (Pasal 5) berjumlah 7 asas (kejelasan tujuan hingga keterbukaan), sedangkan asas materi muatan (Pasal 6) mencakup pengayoman, kemanusiaan, keadilan, hingga kepastian hukum.',
          'Tiga pilar Meaningful Participation (UU 13/2022): didengarkan, dipertimbangkan, dan mendapat penjelasan atas pendapat.',
        ],
        checklist: [
          {
            key: 'skb:kemenkum:hierarki_pasal7',
            label: 'Hafal urutan Hierarki Peraturan Perundang-undangan Pasal 7 dan kedudukan Pasal 8 UU 12/2011',
          },
          {
            key: 'skb:kemenkum:asas_konflik_norma',
            label: 'Menerapkan asas lex superior, lex specialis, dan lex posterior pada kasus benturan norma',
          },
          {
            key: 'skb:kemenkum:tahapan_prolegnas',
            label: 'Menguasai 5 tahapan pembentukan UU (Perencanaan hingga Pengundangan)',
          },
          {
            key: 'skb:kemenkum:omnibus_partisipasi',
            label: 'Memahami Metode Omnibus dan 3 hak Meaningful Participation dalam UU No. 13 Tahun 2022',
          },
        ],
      },
      {
        id: 'kemenkum-ahu-ki-bphn',
        title: 'AHU, Kekayaan Intelektual & Penyuluhan Hukum (BPHN)',
        regulationRef: 'UU PT, UU Fidusia, UU KI (Hak Cipta/Paten/Merek/Desain Industri), UU No. 16/2011',
        summarySections: [
          {
            heading: 'Layanan Administrasi Hukum Umum (Ditjen AHU)',
            body: `Direktorat Jenderal AHU mengelola layanan hukum publik strategis berbasis elektronik:

- **Badan Hukum & Badan Usaha:** Pengesahan pendirian dan perubahan anggaran dasar **Perseroan Terbatas (PT)** (termasuk **PT Perorangan** untuk kriteria UMK), **Yayasan**, dan **Perkumpulan**, serta pencatatan **CV, Firma, dan Persekutuan Perdata**.
- **Jaminan Fidusia:** Pendaftaran akta jaminan kebendaan bergerak secara daring untuk memberi kepastian hak preferen bagi kreditur.
- **Legalisasi Apostille (Perpres No. 2 Tahun 2021):** Layanan pengesahan **satu langkah** terhadap tanda tangan pejabat/cap dokumen publik Indonesia agar langsung diakui sah di negara peserta Konvensi Apostille Den Haag 1961—memangkas rantai legalisasi berlapis di kementerian dan kedutaan asing.
- **Layanan Lain:** Pengangkatan & pembinaan Notaris, kewarganegaraan/pewarganegaraan, serta pengawasan Kurator dan Balai Harta Peninggalan (BHP).`,
          },
          {
            heading: 'Kekayaan Intelektual (DJKI) & Tabel Masa Perlindungan',
            body: `Perhatikan perbedaan sistem pendaftaran (**deklaratif** = otomatis sejak diwujudkan vs **konstitutif / first to file** = hak lahir setelah didaftarkan) dan masa perlindungannya:

| Jenis KI | Dasar Hukum | Sistem Lahirnya Hak | Masa Perlindungan | Perpanjangan |
| --- | --- | --- | --- | --- |
| **Hak Cipta** | UU No. 28/2014 | **Deklaratif** (otomatis sejak diwujudkan) | Seumur hidup pencipta **+ 70 tahun** (karya utama); **50 tahun** (program komputer, fotografi, sinematografi) | Tidak diperpanjang |
| **Paten Biasa** | UU No. 13/2016 jo. UU 65/2024 | **Konstitutif** (first to file) | **20 tahun** sejak tanggal penerimaan | Tidak dapat diperpanjang |
| **Paten Sederhana** | UU No. 13/2016 jo. UU 65/2024 | **Konstitutif** (first to file) | **10 tahun** sejak tanggal penerimaan | Tidak dapat diperpanjang |
| **Merek** | UU No. 20/2016 | **Konstitutif** (first to file) | **10 tahun** sejak tanggal penerimaan | **Dapat diperpanjang** berulang setiap 10 tahun |
| **Desain Industri** | UU No. 31/2000 | **Konstitutif** (first to file) | **10 tahun** sejak tanggal penerimaan | Tidak dapat diperpanjang |
| **Rahasia Dagang** | UU No. 30/2000 | Tanpa publikasi pendaftaran | Selama kerahasiaan dijaga pemiliknya | Berlaku terus selama rahasia |`,
          },
          {
            heading: 'Pembinaan Hukum Nasional (BPHN) & Bantuan Hukum Gratis',
            body: `- **BPHN (Badan Pembinaan Hukum Nasional):** Bertugas melakukan perencanaan hukum nasional, pengelolaan **JDIHN** (Jaringan Dokumentasi dan Informasi Hukum Nasional), pembinaan **Penyuluh Hukum**, pembentukan Desa/Kelurahan Sadar Hukum, serta analisis dan evaluasi peraturan.
- **Bantuan Hukum Cuma-Cuma (UU No. 16 Tahun 2011):** Negara menjamin bantuan hukum **gratis** khusus bagi **orang atau kelompok orang miskin** (tidak mampu memenuhi hak dasar secara layak dan mandiri). Pelaksananya adalah **Organisasi/Pemberi Bantuan Hukum (PBH)** yang lolos verifikasi dan akreditasi Kemenkum, mencakup layanan **litigasi** (pendampingan sidang pidana, perdata, TUN) dan **non-litigasi** (penyuluhan, konsultasi, mediasi, draf dokumen hukum).`,
          },
        ],
        keyTakeaways: [
          'Hanya **Hak Cipta** yang menganut sistem deklaratif (otomatis); Paten, Merek, dan Desain Industri menganut sistem konstitutif (first to file).',
          'Di antara KI terdaftar berbatas waktu, hanya **Merek** yang dapat diperpanjang terus-menerus setiap 10 tahun.',
          'Layanan Apostille Ditjen AHU memangkas rantai legalisasi dokumen publik lintas negara peserta Konvensi Den Haag 1961 menjadi satu langkah.',
          'Penerima Bantuan Hukum gratis UU 16/2011 adalah warga/kelompok miskin yang dilayani oleh PBH terakreditasi Kemenkum.',
        ],
        checklist: [
          {
            key: 'skb:kemenkum:layanan_ahu',
            label: 'Memahami lingkup layanan Ditjen AHU (PT/Yayasan/Fidusia/Apostille/Notaris)',
          },
          {
            key: 'skb:kemenkum:masa_perlindungan_ki',
            label: 'Hafal tabel sistem pendaftaran dan masa perlindungan Hak Cipta, Paten, Merek, dan Desain Industri',
          },
          {
            key: 'skb:kemenkum:bphn_bantuan_hukum',
            label: 'Menguasai peran BPHN, JDIHN, dan mekanisme Bantuan Hukum gratis (UU No. 16/2011)',
          },
          {
            key: 'skb:kemenkum:apostille_fidusia',
            label: 'Memahami manfaat layanan Legalisasi Apostille (Perpres 2/2021) dan pendaftaran Fidusia elektronik',
          },
        ],
      },
      {
        id: 'kemenkum-hukum-dasar-noncat',
        title: 'Hukum Dasar (KUHP Baru, Perdata, PTUN) & Tes Tambahan SKB',
        regulationRef: 'UU No. 1/2023 (KUHP Baru), KUHPerdata, UU PTUN (UU 5/1986 jo. UU 51/2009)',
        summarySections: [
          {
            heading: 'Hukum Pidana & Pembaruan KUHP Baru (UU No. 1 Tahun 2023)',
            body: `**UU No. 1 Tahun 2023 (KUHP Nasional)** yang mulai berlaku efektif 2 Januari 2026 membawa pembaruan mendasar menggantikan KUHP kolonial:

- **Asas Legalitas & Living Law:** Pasal 1 ayat (1) meneguhkan asas legalitas (tiada perbuatan dipidana tanpa aturan undang-undang sebelumnya), sementara Pasal 2 mengakui hukum yang hidup dalam masyarakat (living law) sepanjang sesuai Pancasila, UUD 1945, HAM, dan asas hukum umum.
- **Tujuan Pemidanaan Modern:** Bergeser dari pembalasan semata (retributif) menuju **korektif, rehabilitatif, dan keadilan restoratif** (memulihkan korban dan keseimbangan sosial).
- **Lima Pidana Pokok (Pasal 65 KUHP Baru):** (1) Pidana penjara, (2) Pidana tutupan, (3) Pidana pengawasan, (4) Pidana denda, dan (5) **Pidana kerja sosial** (inovasi alternatif pengganti penjara jangka pendek). Adapun **pidana mati** ditempatkan sebagai pidana bersifat khusus yang selalu diancamkan secara alternatif dengan masa percobaan 10 tahun.`,
          },
          {
            heading: 'Hukum Perdata Dasar (Pasal 1320) & Hukum Acara PTUN',
            body: `**Empat Syarat Sah Perjanjian (Pasal 1320 KUHPerdata):**

| Kelompok Syarat | Unsur Pasal 1320 KUHPerdata | Akibat Hukum Jika Tidak Terpenuhi |
| --- | --- | --- |
| **Syarat Subjektif** | (1) Sepakat para pihak yang mengikatkan diri; (2) Kecakapan membuat perikatan | **Dapat dibatalkan** (sah sampai salah satu pihak memintakan pembatalan ke pengadilan) |
| **Syarat Objektif** | (3) Suatu pokok persoalan tertentu; (4) Suatu sebab (kausa) yang halal | **Batal demi hukum** (dianggap tidak pernah ada sejak semula) |

- **Asas Pacta Sunt Servanda (Pasal 1338 KUHPerdata):** Perjanjian yang dibuat secara sah berlaku sebagai undang-undang bagi para pembuatnya.
- **Objek & Tenggang Waktu Sengketa PTUN:** Objek gugatan adalah **Keputusan Tata Usaha Negara (KTUN)** yang bersifat **konkret** (tidak abstrak), **individual** (ditujukan pada pihak tertentu), dan **final** (definitif dan menimbulkan akibat hukum), diperluas oleh Pasal 87 UU 30/2014 termasuk tindakan faktual pejabat. Tenggang waktu mengajukan gugatan adalah **90 hari** sejak KTUN diterima atau diumumkan (Pasal 55 UU PTUN), setelah menempuh **upaya administratif** (keberatan/banding administratif).`,
          },
          {
            heading: 'Persiapan SKB Non-CAT Kemenkum',
            body: `Selain SKB CAT BKN, beberapa formasi instansi pusat rumpun hukum menerapkan tes tambahan yang perlu disiapkan sejak awal:

- **Psikotes:** Menilai kestabilan emosi, ketelitian kerja, logika adaptif, dan kesesuaian karakter dengan jabatan hukum.
- **Wawancara:** Menggali integritas, komitmen kebangsaan, pengetahuan instansi (struktur Kemenkum pasca 2024), serta pemahaman tugas jabatan fungsional yang dilamar.
- **Praktik Kerja / Kesamaptaan:** Berlaku pada jabatan teknis tertentu (misal uji penyusunan telaah hukum/draf regulasi, uji komputer, atau tes kebugaran bagi formasi lapangan).`,
          },
        ],
        keyTakeaways: [
          'Pasal 65 KUHP Baru (UU 1/2023) menambahkan **pidana pengawasan** dan **pidana kerja sosial** ke dalam pidana pokok; pidana mati menjadi pidana khusus dengan percobaan 10 tahun.',
          'Pasal 1320 KUHPerdata: cacat Syarat Subjektif → **dapat dibatalkan**; cacat Syarat Objektif → **batal demi hukum**.',
          'Ciri klasik KTUN (PTUN): tertulis, **konkret, individual, final**, tenggang waktu gugatan **90 hari** setelah upaya administratif.',
        ],
        checklist: [
          {
            key: 'skb:kemenkum:kuhp_baru_2023',
            label: 'Memahami asas legalitas, keadilan restoratif, dan 5 pidana pokok KUHP Baru (UU 1/2023)',
          },
          {
            key: 'skb:kemenkum:pasal_1320_perdata',
            label: 'Membedakan syarat subjektif (dapat dibatalkan) dan objektif (batal demi hukum) Pasal 1320 KUHPerdata',
          },
          {
            key: 'skb:kemenkum:ktun_ptun',
            label: 'Menguasai unsur KTUN (konkret, individual, final), upaya administratif, dan batas 90 hari PTUN',
          },
          {
            key: 'skb:kemenkum:persiapan_noncat',
            label: 'Memahami komponen SKB non-CAT (Psikotes, Wawancara, Praktik Kerja) sesuai formasi hukum',
          },
        ],
      },
    ],
    miniQuiz: [
      {
        id: 'kemenkum-q1',
        topicTitle: 'Administrasi Pemerintahan (UU 30/2014)',
        stem: 'Seorang Direktur Jenderal melimpahkan penandatanganan surat rutin operasional kepada Direktur di bawahnya dalam rangka kelancaran tugas harian, namun tanggung jawab hukum atas surat tersebut tetap berada di tangan Direktur Jenderal. Bentuk pelimpahan wewenang tersebut menurut UU No. 30 Tahun 2014 disebut...',
        options: [
          { label: 'A', text: 'Atribusi' },
          { label: 'B', text: 'Mandat' },
          { label: 'C', text: 'Delegasi' },
          { label: 'D', text: 'Diskresi' },
          { label: 'E', text: 'Subordinasi' },
        ],
        correctLabel: 'B',
        explanation:
          'Berdasarkan UU No. 30 Tahun 2014, **Mandat** adalah pelimpahan wewenang dari badan/pejabat lebih tinggi kepada bawahan dengan **tanggung jawab dan tanggung gugat tetap pada pemberi mandat**. Berbeda dengan **Delegasi**, yang mengalihkan tanggung jawab hukum kepada penerima delegasi.',
      },
      {
        id: 'kemenkum-q2',
        topicTitle: 'Hierarki Peraturan (UU 12/2011)',
        stem: 'Berdasarkan Pasal 7 ayat (1) UU No. 12 Tahun 2011 tentang Pembentukan Peraturan Perundang-undangan, urutan hierarki yang tepat tepat di bawah Ketetapan MPR dan di atas Peraturan Presiden adalah...',
        options: [
          { label: 'A', text: 'Peraturan Pemerintah, kemudian Undang-Undang/Perppu' },
          { label: 'B', text: 'Undang-Undang, kemudian Peraturan Menteri' },
          { label: 'C', text: 'Undang-Undang/Perppu, kemudian Peraturan Pemerintah' },
          { label: 'D', text: 'Perppu, kemudian Peraturan Daerah Provinsi' },
          { label: 'E', text: 'Peraturan Pemerintah, kemudian Peraturan Menteri' },
        ],
        correctLabel: 'C',
        explanation:
          'Urutan hierarki Pasal 7 ayat (1) UU No. 12 Tahun 2011 dari atas ke bawah adalah: (1) UUD NRI 1945, (2) Tap MPR, (3) **UU/Perppu**, (4) **Peraturan Pemerintah**, (5) Peraturan Presiden, (6) Perda Provinsi, dan (7) Perda Kabupaten/Kota.',
      },
      {
        id: 'kemenkum-q3',
        topicTitle: 'Partisipasi Bermakna (UU 13/2022)',
        stem: 'UU No. 13 Tahun 2022 mempertegas standar partisipasi masyarakat yang bermakna (meaningful participation) dalam pembentukan peraturan perundang-undangan. Manakah yang merupakan tiga hak warga dalam prinsip tersebut?',
        options: [
          {
            label: 'A',
            text: 'Hak untuk didengarkan pendapatnya, dipertimbangkan pendapatnya, dan mendapatkan penjelasan atas pendapat yang diberikan.',
          },
          {
            label: 'B',
            text: 'Hak untuk menulis seluruh pasal, memveto keputusan DPR, dan membatalkan pengundangan Presiden.',
          },
          {
            label: 'C',
            text: 'Hak untuk menghadiri sidang tertutup, menentukan anggaran Prolegnas, dan menunjuk menteri terkait.',
          },
          {
            label: 'D',
            text: 'Hak untuk mengajukan uji materiil sebelum RUU dibahas, menolak sosialisasi, dan membekukan naskah akademik.',
          },
          {
            label: 'E',
            text: 'Hak untuk memilih metode omnibus, menandatangani Lembaran Negara, dan mengesahkan Perppu.',
          },
        ],
        correctLabel: 'A',
        explanation:
          'Penjelasan Pasal 96 UU No. 13 Tahun 2022 (mengadopsi Putusan MK No. 91/PUU-XVIII/2020) merumuskan tiga prasyarat **meaningful participation**: hak untuk didengarkan (right to be heard), hak untuk dipertimbangkan (right to be considered), dan hak untuk mendapatkan penjelasan/jawaban (right to be explained).',
      },
      {
        id: 'kemenkum-q4',
        topicTitle: 'Kekayaan Intelektual (DJKI)',
        stem: 'Seorang pelaku usaha mendaftarkan merek dagang produk kopinya ke DJKI Kementerian Hukum. Berapa lama masa perlindungan hukum atas merek terdaftar di Indonesia dan bagaimana ketentuan perpanjangannya menurut UU No. 20 Tahun 2016?',
        options: [
          { label: 'A', text: '20 tahun sejak tanggal penerimaan dan tidak dapat diperpanjang.' },
          { label: 'B', text: 'Seumur hidup pemilik ditambah 70 tahun setelah meninggal dunia.' },
          { label: 'C', text: '10 tahun sejak tanggal penerimaan dan tidak dapat diperpanjang.' },
          { label: 'D', text: '10 tahun sejak tanggal penerimaan dan dapat diperpanjang untuk jangka waktu yang sama.' },
          { label: 'E', text: '50 tahun sejak pertama kali produk dipasarkan secara otomatis tanpa pendaftaran.' },
        ],
        correctLabel: 'D',
        explanation:
          'Menurut UU No. 20 Tahun 2016 tentang Merek dan Indikasi Geografis, merek terdaftar mendapat perlindungan selama **10 tahun** sejak tanggal penerimaan dan **dapat diperpanjang** berulang kali untuk jangka waktu 10 tahun yang sama. Sebagai pembanding, Paten Biasa 20 tahun dan Paten Sederhana/Desain Industri 10 tahun namun tidak dapat diperpanjang.',
      },
      {
        id: 'kemenkum-q5',
        topicTitle: 'Layanan Ditjen AHU',
        stem: 'Seorang warga negara Indonesia hendak menggunakan ijazah dan akta lahir Indonesia untuk mendaftar studi di negara anggota Konvensi Den Haag 1961 tanpa harus melalui rantai legalisasi berjenjang di kedutaan asing. Layanan Ditjen AHU Kementerian Hukum yang tepat digunakan adalah...',
        options: [
          { label: 'A', text: 'Pendaftaran Jaminan Fidusia Elektronik' },
          { label: 'B', text: 'Pengesahan Perseroan Perorangan' },
          { label: 'C', text: 'Pengangkatan Kurator Balai Harta Peninggalan' },
          { label: 'D', text: 'Pencatatan Lisensi Paten Sederhana' },
          { label: 'E', text: 'Layanan Legalisasi Apostille' },
        ],
        correctLabel: 'E',
        explanation:
          'Berdasarkan Perpres No. 2 Tahun 2021, **Layanan Apostille** yang diselenggarakan Ditjen AHU menyederhanakan legalisasi dokumen publik Indonesia menjadi satu sertifikat tunggal yang langsung diakui di seluruh negara peserta Konvensi Apostille Den Haag 1961.',
      },
      {
        id: 'kemenkum-q6',
        topicTitle: 'Bantuan Hukum & BPHN (UU 16/2011)',
        stem: 'Berdasarkan UU No. 16 Tahun 2011 tentang Bantuan Hukum, siapa subjek utama yang berhak menerima layanan bantuan hukum secara cuma-cuma dari negara melalui Pemberi Bantuan Hukum (PBH) terakreditasi Kemenkum?',
        options: [
          { label: 'A', text: 'Seluruh korporasi swasta yang sedang menghadapi gugatan perdata.' },
          { label: 'B', text: 'Orang atau kelompok orang miskin yang tidak dapat memenuhi hak dasar secara layak dan mandiri.' },
          { label: 'C', text: 'Pejabat negara yang terlibat perkara tindak pidana korupsi.' },
          { label: 'D', text: 'Warga negara asing yang berinvestasi di kawasan ekonomi khusus.' },
          { label: 'E', text: 'Setiap pihak yang menolak menggunakan jasa advokat berbayar meski mampu secara ekonomi.' },
        ],
        correctLabel: 'B',
        explanation:
          'Pasal 1 angka 2 dan Pasal 5 UU No. 16 Tahun 2011 menetapkan penerima Bantuan Hukum gratis adalah **orang atau kelompok orang miskin** yang dibuktikan dengan surat keterangan tidak mampu atau dokumen jaminan sosial terkait, dilayani oleh PBH terakreditasi Kemenkum.',
      },
      {
        id: 'kemenkum-q7',
        topicTitle: 'Hukum Perdata (Pasal 1320 KUHPerdata)',
        stem: 'Dua orang dewasa cakap hukum menyepakati kontrak jual beli barang ilegal yang dilarang undang-undang secara sadar dan tanpa paksaan. Ditinjau dari Pasal 1320 KUHPerdata, status hukum perjanjian tersebut adalah...',
        options: [
          { label: 'A', text: 'Tetap sah sebagai undang-undang bagi kedua pihak karena memenuhi asas kesepakatan.' },
          { label: 'B', text: 'Dapat dibatalkan apabila salah satu pihak mengajukan keberatan dalam 90 hari.' },
          { label: 'C', text: 'Sah sementara sampai barang selesai diserahkan kepada pembeli.' },
          { label: 'D', text: 'Batal demi hukum sejak semula karena melanggar syarat objektif berupa sebab yang halal.' },
          { label: 'E', text: 'Hanya batal sebagian pada klausul harga tanpa memengaruhi perikatan utama.' },
        ],
        correctLabel: 'D',
        explanation:
          'Barang terlarang melanggar syarat ke-4 Pasal 1320 KUHPerdata (**suatu sebab yang halal**), yang termasuk **syarat objektif**. Konsekuensi tidak terpenuhinya syarat objektif adalah perjanjian **batal demi hukum** (nietig), yakni dianggap tidak pernah ada sejak awal.',
      },
      {
        id: 'kemenkum-q8',
        topicTitle: 'KUHP Baru (UU 1/2023) & PTUN',
        stem: 'Dalam UU No. 1 Tahun 2023 tentang KUHP Nasional, jenis pidana manakah yang dimasukkan sebagai bagian dari **pidana pokok** (Pasal 65) sekaligus mencerminkan inovasi pemidanaan alternatif jangka pendek?',
        options: [
          { label: 'A', text: 'Pidana mati tanpa masa percobaan' },
          { label: 'B', text: 'Pidana pencabutan hak politik tertentu' },
          { label: 'C', text: 'Pidana kerja sosial' },
          { label: 'D', text: 'Pidana perampasan barang tertentu dan tagihan' },
          { label: 'E', text: 'Pidana pengumuman putusan hakim' },
        ],
        correctLabel: 'C',
        explanation:
          'Pasal 65 ayat (1) UU No. 1 Tahun 2023 menetapkan 5 **pidana pokok**: pidana penjara, pidana tutupan, pidana pengawasan, pidana denda, dan **pidana kerja sosial**. Opsi B, D, dan E termasuk **pidana tambahan** (Pasal 66), sedangkan pidana mati ditempatkan sebagai pidana bersifat khusus yang selalu diancamkan secara alternatif dengan percobaan 10 tahun.',
      },
    ],
  },

  // =========================================================================
  // TRACK 2: KEMENTERIAN KOPERASI
  // =========================================================================
  {
    id: 'koperasi',
    shortName: 'Kemenkop',
    fullName: 'Kementerian Koperasi Republik Indonesia',
    subtitle:
      'Regulasi perkoperasian, Koperasi Open Loop vs Close Loop (UU P2SK), pengawasan berbasis risiko, penilaian kesehatan, dan akuntansi SHU.',
    disclaimer:
      'Catatan Restrukturisasi 2024–2026: Mulai Oktober 2024, Kementerian Koperasi dan UKM dipisah menjadi Kementerian Koperasi dan Kementerian UMKM. Modul ini disusun khusus untuk kompetensi inti perkoperasian (Pengawas Koperasi, Penyuluh/Analis Koperasi, dan jabatan teknis terkait). Pastikan selalu mencocokkan dengan kisi-kisi resmi PANRB sesuai jabatan Anda.',
    commonRoles: [
      'Pengawas Koperasi Ahli Pertama',
      'Pengembang Kewirausahaan / Penyuluh Koperasi',
      'Analis Kebijakan Perkoperasian',
      'Analis Keuangan & Akuntansi Koperasi',
    ],
    nonCatNote:
      'Pengisian jabatan fungsional Kementerian Koperasi berpusat pada SKB CAT BKN (materi perkoperasian, keuangan/akuntansi, dan pengawasan). Apabila instansi menambahkan SKB tambahan seperti Wawancara atau Psikotes, persiapkan pemahaman studi kasus revitalisasi KSP bermasalah dan transformasi digital koperasi.',
    modules: [
      {
        id: 'koperasi-regulasi-kelembagaan',
        title: 'Regulasi & Kelembagaan Perkoperasian',
        regulationRef: 'Pasal 33 ayat (1) UUD 1945, UU No. 25/1992 jo. UU Cipta Kerja & UU No. 4/2023 (P2SK)',
        summarySections: [
          {
            heading: 'Asas Kekeluargaan, 7 Prinsip Koperasi & Pendirian',
            body: `Koperasi berlandaskan Pancasila dan UUD 1945 (khususnya Pasal 33 ayat (1)) serta berdasarkan **asas kekeluargaan** (Pasal 2 UU No. 25 Tahun 1992). Sejak berlakunya UU Cipta Kerja, **Koperasi Primer** dapat didirikan paling sedikit oleh **9 orang** (sebelumnya 20 orang), sedangkan **Koperasi Sekunder** didirikan paling sedikit oleh **3 koperasi**.

**Tujuh Prinsip Koperasi (Pasal 5 UU No. 25 Tahun 1992):**
- **1. Keanggotaan bersifat sukarela dan terbuka:** Tidak ada paksaan masuk/keluar dan terbuka bagi siapa pun yang memenuhi syarat AD/ART.
- **2. Pengelolaan dilakukan secara demokratis:** Prinsip **satu anggota satu suara** (one member, one vote), bukan berdasarkan besarnya simpanan modal.
- **3. Pembagian SHU dilakukan secara adil:** Sebanding dengan besarnya **jasa usaha** masing-masing anggota kepada koperasi.
- **4. Pemberian balas jasa yang terbatas terhadap modal:** Modal tidak diperlakukan untuk mengeruk dividen tak terbatas seperti perseroan kapitalistik.
- **5. Kemandirian:** Mampu berdiri sendiri mengambil keputusan usaha dan organisasi.
- **6. Pendidikan perkoperasian:** Meningkatkan pemahaman anggota, pengurus, dan pengawas.
- **7. Kerja sama antarkoperasi:** Memperkuat jaringan usaha di tingkat lokal, nasional, hingga internasional.`,
          },
          {
            heading: 'Perangkat Organisasi & Struktur Permodalan Koperasi',
            body: `**Tiga Perangkat Organisasi Koperasi (Pasal 21 UU No. 25 Tahun 1992):**

| Perangkat | Kedudukan & Tugas Pokok | Batas / Catatan Penting |
| --- | --- | --- |
| **Rapat Anggota (RAT)** | Pemegang **kekuasaan tertinggi** dalam koperasi | Menetapkan AD, kebijakan umum, mengangkat/memberhentikan Pengurus & Pengawas, mengesahkan LPJ, dan menetapkan pembagian SHU |
| **Pengurus** | Pemegang kuasa Rapat Anggota untuk mengelola koperasi dan usahanya | Mewakili koperasi di dalam dan luar pengadilan; bertanggung jawab kepada Rapat Anggota |
| **Pengawas** | Mengawasi pelaksanaan kebijaksanaan dan pengelolaan koperasi oleh Pengurus | Membuat laporan tertulis hasil pengawasan kepada RAT dan **wajib merahasiakan** hasil pengawasan kepada pihak ketiga |

**Modal Sendiri vs Modal Pinjaman (Pasal 41 UU 25/1992):**
- **Modal Sendiri (Ekuitas):** (1) **Simpanan Pokok** (dibayar sekali saat masuk, tidak dapat diambil selama menjadi anggota); (2) **Simpanan Wajib** (dibayar periodik, tidak dapat diambil selama menjadi anggota); (3) **Dana Cadangan** (disisihkan dari SHU untuk pemupukan modal & menutup kerugian); (4) **Hibah**.
- **Modal Pinjaman (Liabilitas):** Berasal dari anggota (termasuk **Simpanan Sukarela** yang dapat diambil sewaktu-waktu), koperasi lain, bank/lembaga keuangan, penerbitan obligasi/surat utang, dan sumber sah lain.`,
          },
        ],
        keyTakeaways: [
          'Koperasi Primer minimal **9 orang** (pasca UU Cipta Kerja) dan Koperasi Sekunder minimal **3 koperasi**.',
          'Pengambilan keputusan dalam Rapat Anggota menganut prinsip **one member, one vote**, bukan proporsi besarnya modal.',
          'Jebakan klasik: **Simpanan Sukarela** adalah kewajiban/utang koperasi (bukan Modal Sendiri), sehingga dapat ditarik sewaktu-waktu dan tidak menjadi dasar Jasa Modal SHU.',
        ],
        checklist: [
          {
            key: 'skb:koperasi:tujuh_prinsip',
            label: 'Hafal 7 Prinsip Koperasi Pasal 5 UU No. 25/1992 dan syarat pendirian (9 orang / 3 koperasi)',
          },
          {
            key: 'skb:koperasi:perangkat_organisasi',
            label: 'Membedakan kewenangan Rapat Anggota (RAT), Pengurus, dan Pengawas koperasi',
          },
          {
            key: 'skb:koperasi:modal_sendiri_pinjaman',
            label: 'Membedakan Modal Sendiri (Pokok, Wajib, Cadangan, Hibah) vs Modal Pinjaman & Simpanan Sukarela',
          },
          {
            key: 'skb:koperasi:asas_kekeluargaan_rat',
            label: 'Memahami asas kekeluargaan (Pasal 33 UUD 1945) dan mekanisme demokrasi satu anggota satu suara',
          },
        ],
      },
      {
        id: 'koperasi-open-close-loop',
        title: 'Koperasi Open Loop vs Close Loop & KSP/USP',
        regulationRef: 'UU No. 4 Tahun 2023 (P2SK) Pasal 202 & 321, Permenkop UKM No. 8 Tahun 2023',
        summarySections: [
          {
            heading: 'Batas Tegas Koperasi Close Loop vs Open Loop (UU P2SK)',
            body: `**UU No. 4 Tahun 2023 tentang Pengembangan dan Penguatan Sektor Keuangan (UU P2SK)** mereformasi tata kelola Koperasi Simpan Pinjam (KSP/USP) untuk mencegah praktik shadow banking berkedok koperasi. Pembedaan kuncinya adalah sifat pelayanan **Close Loop** vs **Open Loop**:

| Dimensi Pembeda | Koperasi Close Loop (Tertutup) | Koperasi Open Loop (Terbuka / Sektor Jasa Keuangan) |
| --- | --- | --- |
| **Sasaran Layanan** | **Hanya melayani anggota sendiri** (dari, oleh, dan untuk anggota) | Melayani **masyarakat luas / selain anggota** atau menjalankan jasa keuangan di luar simpan pinjam biasa |
| **Otoritas Pengawas & Izin** | **Kementerian Koperasi** (dan Dinas Koperasi Pemda sesuai skala wilayah) | **Otoritas Jasa Keuangan (OJK)** — wajib mengajukan izin usaha jasa keuangan ke OJK |
| **Sumber Dana & Penyaluran** | Menghimpun simpanan dari anggota dan menyalurkan pinjaman khusus kepada anggota | Menghimpun dana pihak non-anggota, menyalurkan pinjaman ke non-anggota, menerima pendanaan bank/LJK melewati batas maksimum, atau beroperasi layaknya bank/asuransi/pembiayaan |
| **Filosofi Pengawasan** | Penguatan kelembagaan, jati diri koperasi, dan kepatuhan usaha simpan pinjam | Pengawasan ketat setara lembaga jasa keuangan demi stabilitas sistem keuangan nasional |`,
          },
          {
            heading: 'Prinsip Usaha Simpan Pinjam (KSP/USP & KSPPS/USPPS)',
            body: `Berdasarkan **Permenkop UKM No. 8 Tahun 2023** tentang Usaha Simpan Pinjam oleh Koperasi:

- **Pemisahan Pembukuan:** Koperasi serba usaha yang memiliki Unit Simpan Pinjam (USP) **wajib memisahkan pengelolaan keuangan dan pembukuan USP** dari unit usaha sektor riil lainnya agar likuiditas simpanan anggota terlindungi.
- **Prinsip Kehati-hatian (Prudential Principle):** Penyaluran pinjaman wajib melalui analisis kelayakan (**5C**: Character, Capacity, Capital, Collateral, Condition), menjaga kecukupan likuiditas, serta mematuhi batas maksimum pemberian pinjaman (BMPP).
- **KSPPS/USPPS (Syariah):** Menjalankan prinsip syariah bebas riba/gharar/maisir dengan akad syariah (mudharabah, musyarakah, murabahah, qardh) serta wajib memiliki **Dewan Pengawas Syariah (DPS)** bersertifikat DSN-MUI.`,
          },
        ],
        keyTakeaways: [
          'Kunci UU P2SK: **Close Loop** (hanya anggota) diawasi **Kementerian Koperasi/Dinas**, sedangkan **Open Loop** (melayani non-anggota / jasa keuangan terbuka) wajib berizin dan diawasi **OJK**.',
          'Koperasi yang memiliki USP wajib memisahkan pembukuan USP dari unit usaha dagang/jasa lainnya.',
          'KSPPS/USPPS wajib memiliki Dewan Pengawas Syariah (DPS) selain Pengawas Koperasi.',
        ],
        checklist: [
          {
            key: 'skb:koperasi:open_vs_close_loop',
            label: 'Membedakan definisi, kriteria, dan otoritas pengawas Koperasi Close Loop (Kemenkop) vs Open Loop (OJK)',
          },
          {
            key: 'skb:koperasi:kriteria_p2sk',
            label: 'Menguasai kriteria koperasi berkegiatan di sektor jasa keuangan menurut UU No. 4/2023 (P2SK)',
          },
          {
            key: 'skb:koperasi:prinsip_ksp_usp',
            label: 'Memahami prinsip kehati-hatian (5C), pemisahan pembukuan USP, dan peran DPS di KSPPS',
          },
          {
            key: 'skb:koperasi:pencegahan_shadow_banking',
            label: 'Mengidentifikasi larangan praktik penghimpunan dana non-anggota pada KSP/USP Close Loop',
          },
        ],
      },
      {
        id: 'koperasi-rbs-kesehatan',
        title: 'Pengawasan Berbasis Risiko (RBS) & Penilaian Kesehatan Koperasi',
        regulationRef: 'Permenkop UKM No. 9 Tahun 2020 & Juknis Deputi Perkoperasian No. 15 Tahun 2021',
        summarySections: [
          {
            heading: 'Pengawasan Berbasis Risiko (Risk-Based Supervision / RBS)',
            body: `**Pengawasan Berbasis Risiko (RBS)** adalah pendekatan pengawasan yang memfokuskan intensitas pemeriksaan pada koperasi yang memiliki **dampak sistemik dan profil risiko tinggi** (aset besar, simpanan anggota besar, pertumbuhan tidak wajar, atau indikasi pelanggaran tata kelola). Tujuannya adalah **deteksi dini (early warning)** sebelum terjadi gagal bayar yang merugikan anggota.

Pemeriksaan kesehatan koperasi menggunakan **Kertas Kerja Pemeriksaan Kesehatan Koperasi (KKPKK)** yang menilai **4 aspek terintegrasi**:

| No | Aspek Penilaian | Fokus Pemeriksaan Utama |
| :---: | --- | --- |
| 1 | **Tata Kelola (Governance)** | Kepatuhan prinsip koperasi, kelengkapan kelembagaan (RAT tepat waktu, fungsi pengurus/pengawas), manajemen operasional, dan prinsip syariah (khusus KSPPS) |
| 2 | **Profil Risiko (Risk Profile)** | Risiko inheren (operasional, kepatuhan, likuiditas, kredit/pembiayaan) dan Kualitas Penerapan Manajemen Risiko (KPMR) |
| 3 | **Kinerja Keuangan (Earnings & Liquidity)** | Evaluasi rentabilitas/kemandirian, efisiensi biaya operasional, rasio likuiditas, kualitas aset, dan pertumbuhan usaha |
| 4 | **Permodalan (Capital)** | Rasio kecukupan modal (ekuitas terhadap total aset) dan kecukupan pengelolaan modal menanggung risiko pinjaman bermasalah |`,
          },
          {
            heading: 'Empat Predikat Kesehatan Koperasi & Sanksi Administratif',
            body: `Hasil skor gabungan keempat aspek KKPKK menghasilkan **4 kategori tingkat kesehatan**:

| Rentang Skor | Predikat Kesehatan | Tindak Lanjut Pengawasan |
| :---: | --- | --- |
| $80{,}00 \\le \\text{Skor} \\le 100$ | **Sehat** | Pengawasan rutin dan pembinaan pengembangan usaha |
| $66{,}00 \\le \\text{Skor} < 80{,}00$ | **Cukup Sehat** | Pemantauan berkala dan rekomendasi perbaikan aspek lemah |
| $51{,}00 \\le \\text{Skor} < 66{,}00$ | **Dalam Pengawasan** | Pengawasan intensif, penyusunan rencana aksi penyehatan |
| $\\text{Skor} < 51{,}00$ | **Dalam Pengawasan Khusus** | Tindakan pengawasan khusus, pembatasan usaha hingga penyehatan darurat |

**Sanksi Administratif Berjenjang (Permenkop UKM No. 9/2020):** Teguran tertulis → Pembatasan kegiatan usaha → Pembekuan sementara izin usaha simpan pinjam → Pencabutan izin usaha simpan pinjam → Rekomendasi pembubaran koperasi.`,
          },
        ],
        keyTakeaways: [
          'Empat aspek KKPKK (Juknis 15/2021): **Tata Kelola, Profil Risiko, Kinerja Keuangan, dan Permodalan**.',
          'Ambang skor 4 predikat kesehatan: **Sehat ($\\ge 80$)**, **Cukup Sehat ($66 - <80$)**, **Dalam Pengawasan ($51 - <66$)**, dan **Dalam Pengawasan Khusus ($< 51$)**.',
          'Sanksi administratif diterapkan secara berjenjang mulai dari teguran tertulis hingga pencabutan izin dan rekomendasi pembubaran.',
        ],
        checklist: [
          {
            key: 'skb:koperasi:paradigma_rbs',
            label: 'Memahami tujuan dan prioritas Pengawasan Berbasis Risiko (Risk-Based Supervision)',
          },
          {
            key: 'skb:koperasi:empat_aspek_kkpkk',
            label: 'Hafal 4 aspek Penilaian Kesehatan Koperasi (Tata Kelola, Profil Risiko, Kinerja Keuangan, Permodalan)',
          },
          {
            key: 'skb:koperasi:predikat_kesehatan',
            label: 'Menguasai rentang skor 4 kategori kesehatan koperasi dan tahapan sanksi administratif',
          },
          {
            key: 'skb:koperasi:deteksi_dini_risiko',
            label: 'Menerapkan deteksi dini risiko likuiditas, kredit, dan tata kelola pada pemeriksaan KSP/USP',
          },
        ],
      },
      {
        id: 'koperasi-akuntansi-shu-jf',
        title: 'Akuntansi Koperasi, Rumus SHU & Peran Pengawas/Penyuluh',
        regulationRef: 'SAK-EP (efektif 2025), UU No. 25/1992, PermenPANRB No. 43/2018 (JF Pengawas Koperasi)',
        summarySections: [
          {
            heading: 'Laporan Keuangan Koperasi & Transisi ke SAK-EP',
            body: `Mulai **1 Januari 2025**, Standar Akuntansi Keuangan Entitas Privat (**SAK-EP**) resmi menggantikan SAK-ETAP sebagai acuan utama penyusunan laporan keuangan entitas tanpa akuntabilitas publik termasuk koperasi.

**Lima Komponen Laporan Keuangan Koperasi:**
- **1. Laporan Posisi Keuangan (Neraca):** Memuat Aset, Liabilitas (termasuk Simpanan Sukarela/tabungan), dan Ekuitas (Simpanan Pokok, Simpanan Wajib, Dana Cadangan, Hibah, SHU tahun berjalan).
- **2. Laporan Perhitungan Hasil Usaha (PHU / Penghasilan Komprehensif):** Merinci partisipasi bruto anggota, beban pokok, pendapatan dari non-anggota, dan beban usaha untuk menghitung **Sisa Hasil Usaha (SHU)**.
- **3. Laporan Perubahan Ekuitas:** Menjelaskan mutasi modal sendiri selama periode buku.
- **4. Laporan Arus Kas:** Mengelompokkan arus kas operasi, investasi, dan pendanaan.
- **5. Catatan atas Laporan Keuangan (CaLK):** Rincian kebijakan akuntansi dan penjelasan pos-pos penting.`,
          },
          {
            heading: 'Rumus Pembagian SHU Anggota & Contoh Hitung Langkah demi Langkah',
            body: `Setiap anggota menerima SHU dari dua komponen kontribusi: **Jasa Modal** (partisipasi simpanan modal) dan **Jasa Usaha** (partisipasi transaksi belanja/pinjaman).

$$\\text{SHU}_{\\text{Anggota}} = \\text{Jasa Modal (JM)} + \\text{Jasa Usaha (JU)}$$

$$\\text{JM} = \\frac{\\text{Simpanan Pokok + Wajib Anggota}}{\\text{Total Simpanan Pokok + Wajib Koperasi}} \\times \\text{Alokasi SHU Jasa Modal}$$

$$\\text{JU} = \\frac{\\text{Transaksi Anggota}}{\\text{Total Transaksi Anggota Koperasi}} \\times \\text{Alokasi SHU Jasa Usaha}$$

**Perhatian Kritis:** **Simpanan Sukarela TIDAK dihitung** dalam pembilang maupun penyebut Jasa Modal karena bersifat kewajiban/tabungan, bukan ekuitas modal sendiri.

**Contoh Hitung Terverifikasi:**
Koperasi Sejahtera mencatat total SHU sebesar **Rp80.000.000** dengan alokasi AD/ART: Jasa Modal $25\\%$ dan Jasa Usaha $30\\%$. Total Simpanan Pokok + Wajib seluruh anggota **Rp200.000.000** dan total pembelian anggota **Rp400.000.000**. Ibu Rina memiliki Simpanan Pokok Rp500.000, Simpanan Wajib Rp3.500.000, Simpanan Sukarela Rp2.000.000, dan total belanja Rp8.000.000.
- Alokasi SHU Jasa Modal $= 25\\% \\times \\text{Rp}80.000.000 = \\text{Rp}20.000.000$.
- Alokasi SHU Jasa Usaha $= 30\\% \\times \\text{Rp}80.000.000 = \\text{Rp}24.000.000$.
- Simpanan modal Ibu Rina $= \\text{Rp}500.000 + \\text{Rp}3.500.000 = \\text{Rp}4.000.000$ (Simpanan Sukarela Rp2.000.000 diabaikan).
- $\\text{JM} = \\frac{4.000.000}{200.000.000} \\times \\text{Rp}20.000.000 = \\frac{1}{50} \\times \\text{Rp}20.000.000 = \\text{Rp}400.000$.
- $\\text{JU} = \\frac{8.000.000}{400.000.000} \\times \\text{Rp}24.000.000 = \\frac{1}{50} \\times \\text{Rp}24.000.000 = \\text{Rp}480.000$.
- **Total SHU Ibu Rina** $= \\text{Rp}400.000 + \\text{Rp}480.000 = \\mathbf{\\text{Rp}880.000}$.`,
          },
          {
            heading: 'Tupoksi Pengawas Koperasi vs Penyuluh/Pendamping Koperasi',
            body: `- **Jabatan Fungsional Pengawas Koperasi (PermenPANRB No. 43/2018):** Melaksanakan pengawasan kepatuhan regulasi, pemeriksaan kelembagaan dan usaha simpan pinjam, penilaian kesehatan menggunakan KKPKK, pemantauan tindak lanjut rekomendasi perbaikan, hingga pengusulan sanksi administratif.
- **Penyuluh / Pendamping Koperasi:** Menjalankan fungsi promotif dan edukatif—membimbing pendirian badan hukum, meningkatkan literasi akuntansi digital pengurus, memfasilitasi akses pembiayaan (seperti LPDB-KUMKM), serta mengembangkan kemitraan pasar dan modernisasi usaha koperasi.`,
          },
        ],
        keyTakeaways: [
          'Mulai 2025, standar pelaporan keuangan koperasi mengacu pada **SAK-EP** (menggantikan SAK-ETAP).',
          'Rumus SHU Anggota: $\\text{JM} + \\text{JU}$, dan selalu keluarkan **Simpanan Sukarela** dari perhitungan Jasa Modal.',
          'Pengawas Koperasi fokus pada pemeriksaan kepatuhan, KKPKK, dan penindakan administratif; Penyuluh fokus pada edukasi, pendampingan, dan pengembangan kapasitas usaha.',
        ],
        checklist: [
          {
            key: 'skb:koperasi:sak_ep_laporan',
            label: 'Menguasai 5 komponen laporan keuangan koperasi dan peralihan SAK-ETAP ke SAK-EP (2025)',
          },
          {
            key: 'skb:koperasi:rumus_shu_hitung',
            label: 'Terampil menghitung pembagian SHU Anggota (Jasa Modal + Jasa Usaha) dan menghindari jebakan Simpanan Sukarela',
          },
          {
            key: 'skb:koperasi:tupoksi_pengawas_penyuluh',
            label: 'Membedakan tupoksi Jabatan Fungsional Pengawas Koperasi dengan peran Penyuluh/Pendamping Koperasi',
          },
          {
            key: 'skb:koperasi:pos_phu_ekuitas',
            label: 'Mengenali perbedaan pos partisipasi anggota, beban usaha, dan ekuitas pada PHU & Neraca koperasi',
          },
        ],
      },
    ],
    miniQuiz: [
      {
        id: 'koperasi-q1',
        topicTitle: 'Kelembagaan Koperasi (UU 25/1992)',
        stem: 'Manakah pernyataan yang paling tepat mengenai perangkat organisasi koperasi berdasarkan UU No. 25 Tahun 1992 tentang Perkoperasian?',
        options: [
          {
            label: 'A',
            text: 'Rapat Anggota merupakan pemegang kekuasaan tertinggi, sedangkan Pengawas wajib merahasiakan hasil pengawasannya terhadap pihak ketiga.',
          },
          {
            label: 'B',
            text: 'Pengurus berwenang membubarkan koperasi secara sepihak tanpa persetujuan Rapat Anggota apabila mengalami kerugian.',
          },
          {
            label: 'C',
            text: 'Hak suara dalam Rapat Anggota dihitung proporsional berdasarkan besarnya Simpanan Wajib dan Simpanan Sukarela anggota.',
          },
          {
            label: 'D',
            text: 'Pengawas koperasi boleh merangkap sebagai Ketua Pengurus agar proses pemeriksaan keuangan berjalan lebih cepat.',
          },
          {
            label: 'E',
            text: 'Laporan pertanggungjawaban Pengurus cukup disahkan oleh Pengawas tanpa perlu disampaikan pada Rapat Anggota Tahunan.',
          },
        ],
        correctLabel: 'A',
        explanation:
          'Sesuai Pasal 21–39 UU No. 25 Tahun 1992, **Rapat Anggota** adalah pemegang kekuasaan tertinggi dengan asas satu anggota satu suara, Pengawas dilarang merangkap jabatan Pengurus, dan Pasal 39 ayat (3) mewajibkan Pengawas **merahasiakan hasil pengawasannya terhadap pihak ketiga**.',
      },
      {
        id: 'koperasi-q2',
        topicTitle: 'Permodalan Koperasi',
        stem: 'Dalam neraca koperasi, komponen manakah yang **TIDAK termasuk Modal Sendiri (Ekuitas)** menurut Pasal 41 UU No. 25 Tahun 1992?',
        options: [
          { label: 'A', text: 'Simpanan Pokok' },
          { label: 'B', text: 'Simpanan Sukarela' },
          { label: 'C', text: 'Simpanan Wajib' },
          { label: 'D', text: 'Dana Cadangan' },
          { label: 'E', text: 'Hibah' },
        ],
        correctLabel: 'B',
        explanation:
          'Pasal 41 ayat (2) UU No. 25 Tahun 1992 merinci **Modal Sendiri** terdiri atas Simpanan Pokok, Simpanan Wajib, Dana Cadangan, dan Hibah. **Simpanan Sukarela** dicatat sebagai **liabilitas/kewajiban (modal pinjaman dari anggota)** karena dapat ditarik sewaktu-waktu sesuai ketentuan.',
      },
      {
        id: 'koperasi-q3',
        topicTitle: 'Open Loop vs Close Loop (UU P2SK)',
        stem: 'Sebuah Koperasi Simpan Pinjam diketahui menghimpun dana deposito dari masyarakat non-anggota serta menyalurkan pembiayaan kepada pihak di luar keanggotaannya. Berdasarkan UU No. 4 Tahun 2023 (UU P2SK), bagaimana status dan kewenangan pengawasan koperasi tersebut?',
        options: [
          {
            label: 'A',
            text: 'Tetap berstatus Close Loop sehingga cukup diawasi oleh Dinas Koperasi Kabupaten/Kota setempat.',
          },
          {
            label: 'B',
            text: 'Berstatus koperasi non-aktif yang tidak tunduk pada pengawasan kementerian maupun otoritas keuangan.',
          },
          {
            label: 'C',
            text: 'Masuk kategori Open Loop (berkegiatan di sektor jasa keuangan) sehingga wajib berizin dan diawasi oleh Otoritas Jasa Keuangan (OJK).',
          },
          {
            label: 'D',
            text: 'Diperbolehkan terus beroperasi di bawah Kementerian Koperasi asalkan bunga pinjaman di bawah rata-rata bank.',
          },
          {
            label: 'E',
            text: 'Otomatis berubah menjadi Bank Perkreditan Rakyat tanpa proses perizinan dan verifikasi.',
          },
        ],
        correctLabel: 'C',
        explanation:
          'UU P2SK (UU No. 4 Tahun 2023) menarik batas tegas: koperasi yang melayani pihak non-anggota atau berkegiatan di sektor jasa keuangan (**Open Loop**) wajib memperoleh izin usaha dan berada di bawah pengawasan **OJK**, sedangkan Kementerian Koperasi/Dinas hanya mengawasi koperasi **Close Loop** (khusus anggota).',
      },
      {
        id: 'koperasi-q4',
        topicTitle: 'Pendirian & Prinsip Koperasi',
        stem: 'Setelah berlakunya perubahan ketentuan perkoperasian dalam UU Cipta Kerja, berapakah jumlah minimal pendiri untuk membentuk satu **Koperasi Primer** dan satu **Koperasi Sekunder**?',
        options: [
          { label: 'A', text: '20 orang untuk Koperasi Primer dan 5 koperasi untuk Koperasi Sekunder' },
          { label: 'B', text: '15 orang untuk Koperasi Primer dan 3 koperasi untuk Koperasi Sekunder' },
          { label: 'C', text: '10 orang untuk Koperasi Primer dan 2 koperasi untuk Koperasi Sekunder' },
          { label: 'D', text: '9 orang untuk Koperasi Primer dan 3 koperasi untuk Koperasi Sekunder' },
          { label: 'E', text: '5 orang untuk Koperasi Primer dan 2 koperasi untuk Koperasi Sekunder' },
        ],
        correctLabel: 'D',
        explanation:
          'UU Cipta Kerja mengubah Pasal 6 UU No. 25 Tahun 1992 sehingga pendirian **Koperasi Primer** cukup dilakukan minimal oleh **9 orang** (dari sebelumnya 20 orang), sedangkan **Koperasi Sekunder** dibentuk paling sedikit oleh **3 koperasi**.',
      },
      {
        id: 'koperasi-q5',
        topicTitle: 'Penilaian Kesehatan Koperasi (KKPKK)',
        stem: 'Berdasarkan Juknis Deputi Bidang Perkoperasian No. 15 Tahun 2021 tentang Kertas Kerja Pemeriksaan Kesehatan Koperasi, manakah kombinasi **empat aspek utama** penilaian kesehatan koperasi?',
        options: [
          {
            label: 'A',
            text: 'Tata Kelola, Profil Risiko, Kinerja Keuangan, dan Permodalan',
          },
          {
            label: 'B',
            text: 'Jumlah Cabang, Luas Aset Tetap, Promosi Digital, dan Dividen Tahunan',
          },
          {
            label: 'C',
            text: 'Kepatuhan Pajak, Sertifikasi Halal, Jumlah Anggota Non-Aktif, dan Likuiditas Kas',
          },
          {
            label: 'D',
            text: 'Modal Pinjaman, Harga Jual Produk, Kinerja Pengurus, dan Besaran Hibah',
          },
          {
            label: 'E',
            text: 'Struktur Pengawas, Suku Bunga Acuan, Kredit Macet, dan Nilai Ekspor',
          },
        ],
        correctLabel: 'A',
        explanation:
          'Kertas Kerja Pemeriksaan Kesehatan Koperasi (KKPKK) sesuai Juknis No. 15 Tahun 2021 menilai 4 aspek terintegrasi: **Tata Kelola (Governance)**, **Profil Risiko (Risk Profile)**, **Kinerja Keuangan (Earnings & Liquidity)**, dan **Permodalan (Capital)**.',
      },
      {
        id: 'koperasi-q6',
        topicTitle: 'Predikat Kesehatan Koperasi',
        stem: 'Hasil pemeriksaan kesehatan sebuah Koperasi Simpan Pinjam oleh Pengawas Koperasi memperoleh skor akhir sebesar $72{,}50$. Predikat tingkat kesehatan koperasi tersebut adalah...',
        options: [
          { label: 'A', text: 'Sehat' },
          { label: 'B', text: 'Cukup Sehat' },
          { label: 'C', text: 'Dalam Pengawasan' },
          { label: 'D', text: 'Dalam Pengawasan Khusus' },
          { label: 'E', text: 'Tidak Layak Operasi' },
        ],
        correctLabel: 'B',
        explanation:
          'Rentang predikat kesehatan koperasi adalah: **Sehat** ($80{,}00 \\le x \\le 100$), **Cukup Sehat** ($66{,}00 \\le x < 80{,}00$), **Dalam Pengawasan** ($51{,}00 \\le x < 66{,}00$), dan **Dalam Pengawasan Khusus** ($< 51{,}00$). Karena skor $72{,}50$ berada di rentang $66{,}00 - <80{,}00$, predikatnya adalah **Cukup Sehat**.',
      },
      {
        id: 'koperasi-q7',
        topicTitle: 'Perhitungan SHU Anggota',
        stem: 'Koperasi Maju Bersama memperoleh SHU tahun buku sebesar Rp60.000.000 dengan alokasi Jasa Modal $20\\%$ dan Jasa Usaha $30\\%$. Total Simpanan Pokok dan Wajib seluruh anggota Rp150.000.000 serta total penjualan kepada anggota Rp300.000.000. Pak Budi memiliki Simpanan Pokok Rp1.000.000, Simpanan Wajib Rp5.000.000, Simpanan Sukarela Rp3.000.000, dan total belanja Rp10.000.000. Berapa total SHU yang diterima Pak Budi?',
        options: [
          { label: 'A', text: 'Rp840.000' },
          { label: 'B', text: 'Rp960.000' },
          { label: 'C', text: 'Rp1.000.000' },
          { label: 'D', text: 'Rp1.080.000' },
          { label: 'E', text: 'Rp1.320.000' },
        ],
        correctLabel: 'D',
        explanation:
          'Alokasi Jasa Modal $= 20\\% \\times \\text{Rp}60.000.000 = \\text{Rp}12.000.000$ dan alokasi Jasa Usaha $= 30\\% \\times \\text{Rp}60.000.000 = \\text{Rp}18.000.000$. Simpanan modal Pak Budi hanya menghitung Pokok + Wajib $= \\text{Rp}1.000.000 + \\text{Rp}5.000.000 = \\text{Rp}6.000.000$ (Simpanan Sukarela Rp3.000.000 tidak dihitung). Maka $\\text{JM} = \\frac{6.000.000}{150.000.000} \\times \\text{Rp}12.000.000 = \\text{Rp}480.000$, dan $\\text{JU} = \\frac{10.000.000}{300.000.000} \\times \\text{Rp}18.000.000 = \\text{Rp}600.000$. Total SHU Pak Budi $= \\text{Rp}480.000 + \\text{Rp}600.000 = \\mathbf{\\text{Rp}1.080.000}$ (opsi E adalah jebakan jika Simpanan Sukarela ikut dimasukkan).',
      },
      {
        id: 'koperasi-q8',
        topicTitle: 'Standar Akuntansi & Pengawasan Berbasis Risiko',
        stem: 'Mulai tahun buku 2025, standar akuntansi keuangan yang resmi menggantikan SAK-ETAP sebagai acuan pelaporan keuangan entitas tanpa akuntabilitas publik termasuk koperasi di Indonesia adalah...',
        options: [
          { label: 'A', text: 'SAP (Standar Akuntansi Pemerintahan)' },
          { label: 'B', text: 'SAK-Internasional Penuh (Full IFRS)' },
          { label: 'C', text: 'SAK-Pasar Modal Khusus' },
          { label: 'D', text: 'SAK-Perbankan Terbuka' },
          { label: 'E', text: 'SAK-EP (Standar Akuntansi Keuangan Entitas Privat)' },
        ],
        correctLabel: 'E',
        explanation:
          'Dewan Standar Akuntansi Keuangan IAI memberlakukan **SAK Entitas Privat (SAK-EP)** efektif mulai **1 Januari 2025** untuk menggantikan SAK-ETAP sebagai pedoman penyusunan laporan keuangan entitas tanpa akuntabilitas publik, termasuk koperasi.',
      },
    ],
  },
];

// =========================================================================
// VERIFIED SOURCE METADATA & TA 2026 POSITION TRACKS ADAPTER
// =========================================================================

const SKB_2026_SOURCE_VERIFICATION: Record<string, SkbSourceVerificationMeta> = {
  kisi_2024: {
    verificationStatus: 'historical',
    verifiedAt: '2026-12-30',
    verificationNote:
      'Dokumen PDF resmi BKN dapat diakses (HTTP 200 per 30 Des 2026). Merupakan rujukan historis SKB CAT TA 2024 (No. 404 Pranata Komputer, No. 25 APK APBN) — belum dikonfirmasi sebagai kisi-kisi 2026.',
  },
  kemenkum_2026: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote:
      'Portal resmi CASN Kemenkum aktif (HTTP 200 per 30 Des 2026). Selalu periksa PDF pengumuman TA 2026 terbaru di portal ini untuk ketentuan SKB CAT maupun tes tambahan.',
  },
  kemenkop_2026: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote:
      'PDF Pengumuman Seleksi CPNS Kemenkop TA 2026 (No. 12/Pum/SM.KOP/2026) dapat diakses (HTTP 200 per 30 Des 2026). Menyebut SKB dengan CAT BKN dan formasi APK APBN Ahli Pertama di Biro Umum dan Keuangan.',
  },
  pranata: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote:
      'Naskah PDF PermenPANRB 32/2020 di JDIH PANRB dapat diakses (HTTP 200 per 30 Des 2026). Periksa pembaruan ketentuan jabatan fungsional terbaru sebelum ujian.',
  },
  apk: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote:
      'Halaman JDIH PANRB KepmenPANRB SKJ.18/2023 dapat diakses (HTTP 200 per 30 Des 2026) sebagai acuan standar kompetensi jabatan APK APBN.',
  },
  uu: {
    verificationStatus: 'needs_verification',
    verifiedAt: '2026-12-30',
    verificationNote:
      'Portal induk JDIH Kemenkeu aktif (HTTP 200 per 30 Des 2026). Status mutakhir masing-masing peraturan (UU 17/2003, UU 1/2004, UU 15/2004, PP 71/2010) perlu diperiksa secara terpisah.',
  },
  pmk: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote:
      'Halaman JDIH Kemenkeu PMK 41/2026 (perubahan kedua atas PMK 62/2023 setelah PMK 107/2024) dapat diakses (HTTP 200 per 30 Des 2026). Gunakan versi konsolidasi terbaru.',
  },
  pbj: {
    verificationStatus: 'verified',
    verifiedAt: '2026-12-30',
    verificationNote:
      'Halaman JDIH LKPP Perpres 46/2025 (perubahan kedua Perpres 16/2018) dapat diakses (HTTP 200 per 30 Des 2026). Cek aturan pelaksana terbaru untuk batas nilai/nominal.',
  },
};

const SKB_2026_TRACK_SUPPLEMENTARY: Record<string, SkbTrackSupplementaryMeta> = {
  'kemenkum-pranata-komputer-ahli-pertama': {
    selectionRulesNote:
      'Ketentuan Seleksi Kemenkum TA 2026 (terpisah dari materi teknis): Pantau portal resmi casn.kemenkum.go.id untuk kepastian format SKB CAT BKN dan ada/tidaknya SKB tambahan (seperti praktik kerja teknis TI atau wawancara) sesuai pengumuman terbaru. Materi pendukung instansi (hukum umum) bersifat pengayaan opsional dan tidak otomatis masuk ke bank soal teknis jabatan.',
    technicalRegulationNote:
      'Seluruh 6 modul merupakan pembagian belajar lintas domain TI dalam satu kompetensi jabatan Pranata Komputer Ahli Pertama (bukan ujian terpisah), merujuk materi pokok SKB CAT 2024 (No. 404) dan PermenPANRB 32/2020 tanpa mengklaim proporsi bobot resmi TA 2026.',
  },
  'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama': {
    selectionRulesNote:
      'Ketentuan Seleksi Kemenkop TA 2026 (terpisah dari materi teknis & berbeda dari Kemenkum): Pengumuman resmi Kemenkop TA 2026 (berkas.kop.go.id) menyebut pelaksanaan SKB menggunakan CAT BKN dengan penempatan APK APBN Ahli Pertama di Biro Umum dan Keuangan. Selalu cek jadwal dan pembaruan terbaru di portal resmi kop.go.id / SSCASN.',
    technicalRegulationNote:
      'Kelompok Kemampuan Umum (3 modul) dan Kemampuan Khusus (6 modul) merupakan satu kompetensi jabatan Analis Pengelolaan Keuangan APBN Ahli Pertama — bukan dua ujian SKB terpisah. Rujukan regulasi memakai kerangka terbaru: PMK 62/2023 jo. PMK 107/2024 jo. PMK 41/2026, Perpres 16/2018 jo. Perpres 46/2025, PP 71/2010 (SAP), UU 17/2003, UU 1/2004, UU 15/2004, serta KepmenPANRB SKJ.18/2023. Materi pendukung perkoperasian bersifat pengayaan instansi opsional.',
  },
};

const adapted2026 = adaptSkb2026Dataset(rawSkb2026Dataset, {
  sourceVerification: SKB_2026_SOURCE_VERIFICATION,
  trackSupplementary: SKB_2026_TRACK_SUPPLEMENTARY,
});

export const SKB_2026_DATASET = adapted2026.dataset;
export const SKB_2026_SOURCES_BY_ID: Record<string, SkbResolvedSource> = adapted2026.sourcesById;

function buildSupportingMaterial(raw: LegacySkbAgencyRaw): SkbSupportingMaterial {
  const moduleTitleById = new Map(raw.modules.map((m) => [m.id, m.title]));
  const fallbackModuleId = raw.modules[0]?.id ?? `${raw.id}-legacy`;

  const optionalQuiz: SkbQuizQuestion[] = raw.miniQuiz.map((q) => {
    const moduleId = LEGACY_QUESTION_MODULE_MAP[q.id] ?? fallbackModuleId;
    const correctOriginalIndex = Math.max(0, CANONICAL_LABELS.indexOf(q.correctLabel));
    return {
      id: q.id,
      moduleId,
      moduleTitle: moduleTitleById.get(moduleId) ?? q.topicTitle,
      topicTitle: q.topicTitle,
      stem: q.stem,
      options: q.options.map((opt, idx) => ({
        originalIndex: idx,
        label: opt.label,
        text: opt.text,
      })),
      correctOriginalIndex,
      correctLabel: q.correctLabel,
      explanation: q.explanation,
      origin: 'legacy_curated',
    };
  });

  const isKemenkum = raw.id === 'kemenkum';

  return {
    id: `${raw.id}-rumpun-umum`,
    agencyId: raw.id,
    title: isKemenkum
      ? 'Materi Pendukung Instansi — Pengetahuan Hukum & Kemenkum (Opsional)'
      : 'Materi Pendukung Instansi — Perkoperasian & Kemenkop (Opsional)',
    subtitle: isKemenkum
      ? 'Wawasan umum ketatanegaraan, perundang-undangan, AHU, KI, dan BPHN sebagai konteks instansi. Bersifat opsional dan tidak otomatis masuk ke latihan soal teknis Pranata Komputer.'
      : 'Wawasan umum regulasi perkoperasian, KSP/USP (UU P2SK), pengawasan koperasi, dan akuntansi SHU sebagai konteks instansi. Bersifat opsional dan tidak otomatis masuk ke latihan soal teknis APK APBN.',
    disclaimer: raw.disclaimer,
    nonCatNote: raw.nonCatNote,
    commonRoles: raw.commonRoles,
    modules: raw.modules.map((m) => ({
      ...m,
      syllabusGroup: m.syllabusGroup ?? m.regulationRef,
    })),
    optionalQuiz,
  };
}

export const SKB_AGENCIES: SkbAgencyGroup[] = LEGACY_SKB_AGENCIES.map((legacyAgency) => {
  const supportingMaterial = buildSupportingMaterial(legacyAgency);
  const positions = adapted2026.tracks
    .filter((t) => t.agencyId === legacyAgency.id)
    .map((t, idx) => {
      const moduleLookup = new Map(
        t.modules.map((m) => [m.id, { title: m.title, syllabusGroup: m.syllabusGroup ?? m.title }]),
      );
      const expanded = getExpandedSkbQuestionsForPosition(t.id, moduleLookup);
      const combinedQuiz = [...t.miniQuiz, ...expanded];
      return {
        ...t,
        miniQuiz: combinedQuiz,
        isDefaultForAgency: idx === 0,
      };
    });

  const primaryPosition = positions[0];

  return {
    id: legacyAgency.id,
    shortName: legacyAgency.shortName,
    fullName: legacyAgency.fullName,
    subtitle: primaryPosition
      ? `Formasi target: ${primaryPosition.positionLabel}`
      : legacyAgency.subtitle,
    positions,
    supportingMaterial,
  };
});

export const SKB_VALID_POSITION_IDS_BY_AGENCY: Record<SkbAgencyId, string[]> = {
  kemenkum: SKB_AGENCIES.find((a) => a.id === 'kemenkum')?.positions.map((p) => p.id) ?? [],
  koperasi: SKB_AGENCIES.find((a) => a.id === 'koperasi')?.positions.map((p) => p.id) ?? [],
};

export const SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY: Record<SkbAgencyId, string[]> = {
  kemenkum: ['kemenkum-rumpun-umum'],
  koperasi: ['koperasi-rumpun-umum'],
};

export function getSkbAgencyById(agencyId: SkbAgencyId): SkbAgencyGroup {
  return SKB_AGENCIES.find((a) => a.id === agencyId) ?? SKB_AGENCIES[0]!;
}

export function getSkbPositionForAgency(
  agencyId: SkbAgencyId,
  positionId: string | null,
): SkbPositionTrack {
  const agency = getSkbAgencyById(agencyId);
  if (positionId) {
    const matched = agency.positions.find((p) => p.id === positionId);
    if (matched) return matched;
  }
  return agency.positions.find((p) => p.isDefaultForAgency) ?? agency.positions[0]!;
}
