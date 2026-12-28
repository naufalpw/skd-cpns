import type { Category } from '@skd/shared';

export interface StudyChecklistItem {
  key: string;
  label: string;
}

export interface StudyExampleItem {
  question: string;
  options: Array<{ label: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }>;
  bestLabel: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
}

export interface SkdStudyModule {
  id: string;
  category: Category;
  subTopicCode: string;
  title: string;
  tagline: string;
  examQuota2026: string;
  editionNote?: string;
  summarySections: Array<{
    heading: string;
    body: string;
  }>;
  quickTips: string[];
  checklist: StudyChecklistItem[];
  guidedExample: StudyExampleItem;
}

export interface CatStrategyTip {
  id: string;
  title: string;
  allocation: string;
  body: string;
}

export interface BerakhlakItem {
  acronym: string;
  value: string;
  coreBehavior: string;
  tkpAspect: string;
}

export const BERAKHLAK_OVERVIEW: {
  title: string;
  subtitle: string;
  tableMarkdown: string;
  items: BerakhlakItem[];
} = {
  title: 'Core Values ASN BerAKHLAK',
  subtitle:
    'Kompas penilaian seluruh soal TKP (SE MenPANRB No. 20 Tahun 2021). Setiap jawaban skor 5 selalu mencerminkan minimal satu panduan perilaku berikut secara konkret, aktif, dan taat aturan.',
  tableMarkdown: `| Akronim | Nilai Dasar | Panduan Perilaku Kunci | Kaitan Aspek TKP |
| :---: | --- | --- | --- |
| **Ber** | **Berorientasi Pelayanan** | Ramah, cekatan, solutif, dapat diandalkan, dan melakukan perbaikan tiada henti | Pelayanan Publik |
| **A** | **Akuntabel** | Jujur, bertanggung jawab, cermat, disiplin, dan berintegritas tanpa menyalahgunakan kewenangan | Profesionalisme |
| **K** | **Kompeten** | Terus belajar meningkatkan kapabilitas diri dan membantu rekan/orang lain berkembang | Profesionalisme & TIK |
| **H** | **Harmonis** | Menghargai keberagaman latar belakang, suka menolong, dan membangun lingkungan kondusif | Sosial Budaya & Anti-Radikalisme |
| **L** | **Loyal** | Memegang teguh Pancasila, UUD 1945, NKRI, serta menjaga nama baik dan rahasia jabatan | Anti-Radikalisme & Profesionalisme |
| **A** | **Adaptif** | Cepat menyesuaikan diri dengan perubahan, inovatif, dan bertindak proaktif | TIK & Sosial Budaya |
| **K** | **Kolaboratif** | Terbuka bekerja sama lintas pihak dan menggerakkan sumber daya untuk tujuan bersama | Jejaring Kerja |`,
  items: [
    {
      acronym: 'Ber',
      value: 'Berorientasi Pelayanan',
      coreBehavior: 'Ramah, cekatan, solutif, dapat diandalkan, dan perbaikan tiada henti.',
      tkpAspect: 'Pelayanan Publik',
    },
    {
      acronym: 'A',
      value: 'Akuntabel',
      coreBehavior: 'Jujur, bertanggung jawab, cermat, disiplin, dan bebas penyalahgunaan wewenang.',
      tkpAspect: 'Profesionalisme',
    },
    {
      acronym: 'K',
      value: 'Kompeten',
      coreBehavior: 'Meningkatkan kapabilitas diri, membantu orang lain belajar, dan hasil terbaik.',
      tkpAspect: 'Profesionalisme & TIK',
    },
    {
      acronym: 'H',
      value: 'Harmonis',
      coreBehavior: 'Menghargai setiap latar belakang, saling menolong, dan menjaga suasana kondusif.',
      tkpAspect: 'Sosial Budaya & Anti-Radikalisme',
    },
    {
      acronym: 'L',
      value: 'Loyal',
      coreBehavior: 'Setia pada Pancasila, UUD 1945, NKRI, serta menjaga rahasia jabatan dan negara.',
      tkpAspect: 'Anti-Radikalisme & Profesionalisme',
    },
    {
      acronym: 'A',
      value: 'Adaptif',
      coreBehavior: 'Cepat beradaptasi terhadap perubahan teknologi maupun kebijakan dan proaktif berinovasi.',
      tkpAspect: 'TIK & Sosial Budaya',
    },
    {
      acronym: 'K',
      value: 'Kolaboratif',
      coreBehavior: 'Terbuka bekerja sama lintas unit/instansi untuk menghasilkan nilai tambah bersama.',
      tkpAspect: 'Jejaring Kerja',
    },
  ],
};

export const CAT_STRATEGY_TIPS: CatStrategyTip[] = [
  {
    id: 'cat-time-budget',
    title: 'Alokasi Waktu 100 Menit (110 Soal)',
    allocation: 'TWK ~22 mnt • TIU ~38 mnt • TKP ~35 mnt • Review ~5 mnt',
    body: `Rata-rata waktu per soal hanya sekitar **54 detik**. Jangan membagi waktu sama rata karena beban bacaan dan hitungan tiap sub-tes berbeda:

- **TWK (30 soal → ±22 menit):** Sekitar 40–45 detik/soal. Fokus pada kata kunci kasus dan konteks konstitusi; jangan terlalu lama ragu pada soal hafalan.
- **TIU (35 soal → ±38 menit):** Sekitar 60–65 detik/soal. Berhitung cepat, deret, dan figural relatif cepat jika pola langsung terlihat; sisakan ruang untuk analitis dan analisis tabel.
- **TKP (45 soal → ±35 menit):** Sekitar 45 detik/soal. Baca cepat posisi peran Anda dan inti masalah, lalu langsung cari opsi paling solutif, prosedural, dan berdampak nyata.
- **Buffer Review (±5 menit):** Khusus menuntaskan soal bertanda **Ragu-Ragu** dan memastikan nol soal kosong.`,
  },
  {
    id: 'cat-order-flow',
    title: 'Urutan Pengerjaan Dua Gelombang',
    allocation: 'Gelombang 1: Cepat & Pasti • Gelombang 2: Hitungan Berat',
    body: `Pada CAT BKN, Anda bebas melompat ke nomor mana pun melalui panel navigasi. Pilih urutan yang menjaga kejernihan pikiran hingga menit terakhir:

- **Opsi A (TKP → TWK → TIU):** Cocok bila Anda ingin mengamankan nilai ambang batas TKP (166) saat konsentrasi bacaan masih segar, lalu masuk ke TIU di sisa waktu yang terukur.
- **Opsi B (TWK → TIU → TKP):** Cocok bagi peserta yang kuat di logika dan matematika; kerjakan TIU saat energi analitis puncak, lalu tutup dengan TKP yang tidak memakai hitungan.
- **Prinsip Dua Gelombang:** Pada putaran pertama, kerjakan soal yang bisa diputuskan di bawah 60 detik. Soal cerita panjang atau analitis berlapis cukup ditandai **Ragu-Ragu** untuk diselesaikan di putaran kedua.`,
  },
  {
    id: 'cat-tkp-no-blank',
    title: 'Wajib Jawab Semua Soal & Kunci Skor TKP',
    allocation: 'TKP: 1–5 (Kosong = 0) • TWK/TIU: +5 / 0',
    body: `Sistem penilaian SKD CPNS **tidak menerapkan pengurangan nilai (minus)** untuk jawaban salah:

- **Aturan Emas TKP:** Setiap pilihan A–E di TKP pasti memberi poin antara **1 sampai 5**, sedangkan tidak menjawab bernilai **0**. Satu nomor TKP kosong berarti kehilangan peluang hingga 5 poin secara cuma-cuma.
- **Aturan TWK & TIU:** Jawaban benar bernilai **+5**, sedangkan jawaban salah atau kosong sama-sama bernilai **0**. Jika waktu hampir habis, tetap pilih opsi paling masuk akal setelah mengeliminasi pengecoh ekstrem.
- **Target Aman di Atas Ambang Batas:** Passing grade 2026 adalah **TWK 65** (minimal 13 benar), **TIU 80** (minimal 16 benar), dan **TKP 166** (rata-rata minimal 3,69/soal). Kejar skor total tinggi karena pemeringkatan menuju SKB diambil maksimal **3 kali jumlah formasi**.`,
  },
  {
    id: 'cat-elimination-calm',
    title: 'Teknik Eliminasi 60 Detik & Anti-Panik',
    allocation: 'Cek Batas 60 Detik • Kunci Dugaan • Lanjut',
    body: `Sebagian besar kegagalan bukan karena tidak mampu, melainkan karena terjebak terlalu lama pada 2–3 soal sulit:

- **Aturan 60 Detik:** Jika setelah 1 menit jalan buntu, segera coret 2–3 opsi yang jelas keliru (kontradiktif, pasif, melanggar SOP, atau terlalu ekstrem), pilih jawaban terbaik sementara, tandai **Ragu-Ragu**, dan pindah ke nomor berikutnya.
- **Baca Pertanyaan Terakhir Dulu:** Pada soal wacana panjang (TWK/TIU Induktif/TKP), baca kalimat tanya di bagian paling akhir terlebih dahulu agar otak tahu persis informasi apa yang dicari.
- **Kendali Napas:** Jika timer mulai membuat tegang, tarik napas 3 detik dan hembuskan pelan. Satu soal sulit bobotnya sama dengan soal mudah di nomor berikutnya.`,
  },
];

export const SKD_STUDY_MODULES: SkdStudyModule[] = [
  // =========================================================================
  // TWK (5 MODUL)
  // =========================================================================
  {
    id: 'TWK_NASIONALISME',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    title: 'Nasionalisme',
    tagline: 'Kesadaran berbangsa, identitas nasional, perjalanan sejarah persatuan, dan pengutamaan kepentingan negara.',
    examQuota2026: '6 soal • Passing Grade TWK 65',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Hakikat Nasionalisme & Tiga Unsur Identitas Nasional',
        body: `**Nasionalisme** adalah kesadaran kolektif sebagai satu bangsa yang menempatkan kepentingan dan persatuan nasional di atas kepentingan pribadi, suku, maupun golongan, tanpa merendahkan martabat bangsa lain. Di ruang ujian SKD, nasionalisme diuji lewat studi kasus nyata: bagaimana seorang warga negara atau ASN menjaga kohesi sosial, mendukung kemandirian bangsa, dan memelihara jati diri di tengah arus globalisasi.

Jati diri bangsa terwujud dalam **tiga unsur Identitas Nasional**:
- **Identitas Fundamental:** Pancasila sebagai dasar falsafah, pandangan hidup, dan sumber dari segala sumber hukum negara.
- **Identitas Instrumental:** Alat pemersatu yang dirumuskan dalam UUD NRI 1945 (Pasal 35–36C) dan UU No. 24 Tahun 2009, meliputi **UUD 1945**, **Bahasa Indonesia**, **Bendera Merah Putih**, **Lagu Kebangsaan Indonesia Raya**, dan **Lambang Negara Garuda Pancasila**.
- **Identitas Alamiah:** Karakteristik geografis Indonesia sebagai negara kepulauan berciri Nusantara serta kemajemukan suku, bahasa daerah, agama, dan budaya.`,
      },
      {
        heading: 'Lima Fase Perkembangan Kesadaran Kebangsaan',
        body: `Memahami urutan sejarah membantu Anda membedakan karakter perjuangan di tiap era:

- **1. Era Kerajaan Nusantara:** Kejayaan Sriwijaya (maritim) dan Majapahit (Sumpah Palapa Gajah Mada) menjadi cikal bakal gagasan persatuan wilayah Nusantara.
- **2. Kebangkitan Nasional (20 Mei 1908):** Berdirinya **Budi Utomo** menandai pergeseran taktik perjuangan dari perlawanan bersenjata bersifat kedaerahan menuju organisasi modern berwawasan nasional.
- **3. Sumpah Pemuda (28 Oktober 1928):** Kongres Pemuda II mengikrarkan satu tanah air, satu bangsa, dan menjunjung bahasa persatuan Bahasa Indonesia—tonggak pengikat identitas lintas etnis.
- **4. Proklamasi Kemerdekaan (17 Agustus 1945):** Puncak perjuangan politik yang melahirkan Negara Kesatuan Republik Indonesia yang merdeka dan berdaulat penuh.
- **5. Pengisian Kemerdekaan hingga Era Digital:** Mengawal kedaulatan ekonomi, penguasaan teknologi, pemerataan pembangunan, serta menjaga persatuan dari polarisasi ruang siber.`,
      },
      {
        heading: 'Pembedaan Konsep: Nasionalisme vs Paham Serupa dan Penyimpangannya',
        body: `Soal TWK penalaran sering mempertentangkan sikap kebangsaan yang sehat dengan paham eksklusif. Perhatikan batas pembedanya:

| Konsep | Makna Inti | Ciri Pembeda di Kasus Soal |
| --- | --- | --- |
| **Nasionalisme** | Cinta bangsa secara inklusif dan sadar persatuan | Mengutamakan kepentingan umum bangsa, bangga produk lokal tanpa membenci bangsa asing |
| **Patriotisme** | Sikap rela berkorban secara nyata bagi tanah air | Kesediaan menanggung risiko tenaga, waktu, harta, atau jiwa demi kedaulatan dan kemajuan negara |
| **Chauvinisme** | Nasionalisme sempit dan fanatik berlebihan | Mengagungkan bangsa sendiri sambil meremehkan, membenci, atau menolak kerja sama setara dengan bangsa lain |
| **Etnosentrisme** | Mengukur budaya lain dengan kacamata budayanya sendiri | Menganggap adat atau kebiasaan sukunya paling unggul dan menilai adat kelompok lain lebih rendah |
| **Primordialisme** | Ikatan sempit pada identitas bawaan lahir | Mengutamakan kerabat, daerah asal, atau golongan dalam kebijakan publik sehingga mengganggu integrasi |
| **Sukuisme / Separatisme** | Fanatisme kesukuan hingga upaya memisahkan diri | Menolak persatuan nasional atau menggerakkan pelepasan wilayah dari NKRI |`,
      },
    ],
    quickTips: [
      'Bedakan Nasionalisme (kesadaran identitas & persatuan) dengan Patriotisme (aksi nyata rela berkorban) saat membaca fokus tindakan tokoh di soal.',
      'Jika tokoh menolak budaya/produk asing dengan nada merendahkan bangsa lain, itu jebakan Chauvinisme, bukan Nasionalisme.',
      'Nasionalisme ASN modern tampak pada penggunaan produk dalam negeri (TKDN), pelayanan merata tanpa bias daerah asal, dan merawat Bahasa Indonesia di ruang resmi.',
      'Ingat tanggal tonggak: 20 Mei 1908 (organisasi modern), 28 Oktober 1928 (persatuan lintas etnis), 17 Agustus 1945 (kedaulatan negara).',
    ],
    checklist: [
      {
        key: 'skd:twk_nasionalisme:identitas_nasional',
        label: 'Memahami 3 unsur Identitas Nasional (Fundamental, Instrumental, Alamiah)',
      },
      {
        key: 'skd:twk_nasionalisme:fase_kebangsaan',
        label: 'Menguasai 5 fase perkembangan kesadaran kebangsaan Indonesia',
      },
      {
        key: 'skd:twk_nasionalisme:beda_paham',
        label: 'Mampu membedakan Nasionalisme, Patriotisme, Chauvinisme, Etnosentrisme, dan Primordialisme',
      },
      {
        key: 'skd:twk_nasionalisme:aplikasi_asn',
        label: 'Menerapkan semangat nasionalisme inklusif pada studi kasus kebijakan publik dan ASN',
      },
    ],
    guidedExample: {
      question:
        'Sebuah dinas daerah akan mengadakan seragam dinas dan perangkat rapat untuk seluruh pegawainya. Dalam rapat pengadaan, seorang pejabat mengusulkan agar seluruh barang bermerek luar negeri langsung dilarang beredar di wilayahnya karena dianggap merusak jati diri bangsa, sedangkan pejabat lain mengusulkan memprioritaskan produk UMKM lokal yang memenuhi standar mutu dan ketentuan TKDN sambil tetap menghormati aturan perdagangan yang berlaku. Sikap pejabat kedua tersebut mencerminkan...',
      options: [
        {
          label: 'A',
          text: 'Chauvinisme ekonomi karena membatasi ruang masuknya produk dari negara lain secara total.',
        },
        {
          label: 'B',
          text: 'Nasionalisme inklusif yang mengutamakan kemandirian ekonomi bangsa secara proporsional tanpa sikap anti-asing yang sempit.',
        },
        {
          label: 'C',
          text: 'Primordialisme daerah karena semata-mata menguntungkan kelompok usaha di lingkungan terdekatnya.',
        },
        {
          label: 'D',
          text: 'Etnosentrisme kelembagaan karena menilai kualitas barang luar negeri selalu lebih rendah dibanding budaya lokal.',
        },
        {
          label: 'E',
          text: 'Patriotisme ekstrem karena mengorbankan kualitas pelayanan demi menekan biaya pengadaan.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Jawaban tepat adalah **B**. Pejabat pertama cenderung mengarah pada **chauvinisme** karena melarang total produk luar negeri secara ekstrem. Sebaliknya, pejabat kedua menunjukkan **nasionalisme sehat (inklusif)**: memprioritaskan produk UMKM dalam negeri berdasarkan standar mutu dan regulasi TKDN demi kemandirian ekonomi nasional, tanpa bersikap merendahkan bangsa lain maupun melanggar hukum perdagangan.',
    },
  },

  {
    id: 'TWK_INTEGRITAS',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    title: 'Integritas',
    tagline: 'Keselarasan niat, ucapan, dan perbuatan berlandaskan 9 Nilai Integritas KPK serta pencegahan korupsi.',
    examQuota2026: '6 soal • Passing Grade TWK 65',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Sembilan Nilai Integritas KPK dan Kata Kunci Pembedanya',
        body: `**Integritas** berarti bertindak konsisten antara nilai moral, ucapan, dan perilaku nyata, termasuk ketika tidak ada yang mengawasi. KPK merumuskan **9 Nilai Integritas** yang terbagi ke dalam 3 kelompok (akronim: **JuPe MaNdi TaNgKeP SeBaDa**):

| Nilai Integritas | Kelompok | Makna Inti | Kata Kunci Pembeda di Soal |
| --- | --- | --- | --- |
| **Jujur** | Inti | Lurus hati, tidak berbohong, tidak memanipulasi data atau laporan | Mengakui kesalahan, melapor sesuai fakta, menolak mark-up kuitansi |
| **Disiplin** | Inti | Taat terhadap peraturan, jadwal, dan prosedur kerja yang berlaku | Tepat waktu, patuh SOP, konsisten memenuhi ketentuan administratif |
| **Tanggung Jawab** | Inti | Siap menanggung akibat dari tugas dan keputusan yang diambil | Menyelesaikan pekerjaan tuntas, berani menanggung risiko kelalaian sendiri |
| **Mandiri** | Etos Kerja | Tidak bergantung secara tidak semestinya pada orang lain dalam menuntaskan tugas | Mengerjakan kewajiban sendiri tanpa menitip absen atau melempar beban |
| **Kerja Keras** | Etos Kerja | Bersungguh-sungguh dan pantang menyerah mencapai target optimal | Gigih mengatasi hambatan, lembur terukur demi kualitas output |
| **Sederhana** | Etos Kerja | Hidup bersahaja, tidak berlebihan, dan tidak pamer kemewahan | Menolak gaya hidup hedonis/flexing, bijak mengelola fasilitas dinas |
| **Berani** | Sikap | Teguh membela kebenaran meski menghadapi tekanan atau ancaman | Menolak perintah atasan yang melanggar hukum, melapor pelanggaran (whistleblowing) |
| **Peduli** | Sikap | Peka dan mengindahkan kondisi lingkungan serta kebutuhan sesama | Menolong rekan/warga rentan, menjaga kelestarian fasilitas bersama |
| **Adil** | Sikap | Proporsional, tidak memihak, dan bebas diskriminasi | Menilai berdasarkan merit/aturan objektif meski melibatkan keluarga atau sahabat |`,
      },
      {
        heading: 'Membedakan Suap, Gratifikasi, dan Pemerasan (UU Tipikor)',
        body: `Berdasarkan UU No. 31 Tahun 1999 jo. UU No. 20 Tahun 2001 tentang Pemberantasan Tindak Pidana Korupsi, soal SKD sering menguji ketepatan klasifikasi tiga delik berikut:

| Aspek Pembeda | Suap (Pasal 5, 6, 11, 12) | Gratifikasi (Pasal 12B & 12C) | Pemerasan (Pasal 12 huruf e) |
| --- | --- | --- | --- |
| **Inisiatif / Arah** | Kesepakatan dua pihak (transaksional) | Pemberian sepihak ("tanam budi") terkait jabatan | Paksaan aktif dari pejabat penyalahguna wewenang |
| **Ada Kesepakatan Awal?** | **Ya** (ada imbal balik memengaruhi keputusan) | **Tidak** ada kesepakatan transaksional eksplisit | **Tidak** ada kesepakatan sukarela (korban terpaksa) |
| **Pihak Dipidana** | Pemberi **dan** penerima | Penerima (dianggap suap jika tidak melapor) | Pejabat yang memaksa (pemberi adalah korban) |
| **Kewajiban Lapor KPK** | Tidak menghapus pidana | Hapus pidana jika dilaporkan ke KPK paling lambat **30 hari kerja** sejak diterima | Tidak berlaku pelaporan gratifikasi |`,
      },
      {
        heading: 'Pencegahan Konflik Kepentingan (Conflict of Interest)',
        body: `**Konflik kepentingan** terjadi ketika seorang penyelenggara negara memiliki kepentingan pribadi, keluarga, bisnis, atau afiliasi kelompok yang berpotensi memengaruhi objektivitas keputusan jabatannya.

- **Bentuk Umum:** Menjadi panitia lelang saat perusahaan saudara ikut tender, menerima honorarium ganda dari pihak yang diawasi, atau membocorkan informasi pengadaan sebelum pengumuman resmi.
- **Langkah Pencegahan Profesional:** (1) Membuat **deklarasi konflik kepentingan** secara tertulis kepada atasan/unit kepatuhan; (2) Mengajukan **penarikan diri (recusal)** dari proses seleksi, pengadaan, atau pengawasan terkait; (3) Menerapkan keterbukaan data dan sistem pengawasan internal (SPIP).`,
      },
    ],
    quickTips: [
      'Cek arah niat dan ada-tidaknya paksaan: kesepakatan dua arah = Suap; hadiah terkait jabatan tanpa kesepakatan = Gratifikasi; pejabat memaksa = Pemerasan.',
      'Batas waktu pelaporan gratifikasi ke KPK adalah 30 hari kerja (bukan 30 hari kalender) sejak tanggal diterima.',
      'Pada 9 Nilai Integritas, bedakan "Berani" (menolak tekanan/melapor kecurangan meski berisiko) dengan "Jujur" (menyampaikan data/fakta apa adanya).',
      'Saat keluarga terlibat dalam tender atau seleksi yang Anda tangani, langkah paling berintegritas bukan sekadar "berjanji objektif", melainkan melaporkan konflik kepentingan dan mengundurkan diri dari tim penilai.',
    ],
    checklist: [
      {
        key: 'skd:twk_integritas:sembilan_nilai_kpk',
        label: 'Hafal 9 Nilai Integritas KPK beserta 3 kelompok dan kata kunci pembedanya',
      },
      {
        key: 'skd:twk_integritas:suap_gratifikasi_pemerasan',
        label: 'Mampu membedakan unsur Suap, Gratifikasi (lapor 30 hari kerja), dan Pemerasan',
      },
      {
        key: 'skd:twk_integritas:konflik_kepentingan',
        label: 'Memahami pencegahan konflik kepentingan melalui deklarasi dan recusal',
      },
      {
        key: 'skd:twk_integritas:studi_kasus_etik',
        label: 'Mampu menentukan sikap ASN berintegritas saat menghadapi tekanan atasan atau rekan',
      },
    ],
    guidedExample: {
      question:
        'Seorang pejabat pembuat komitmen (PPK) selesai menandatangani berita acara serah terima proyek renovasi gedung yang seluruh prosesnya sudah sesuai kontrak. Dua pekan kemudian, direktur kontraktor mengirimkan paket parsel mewah dan voucer menginap di resor ke rumah pribadi PPK tanpa permintaan apa pun sebagai "ucapan terima kasih atas kerja sama yang lancar". Karena penerima tidak sempat menolak di lokasi, tindakan hukum yang tepat dan klasifikasi peristiwa tersebut adalah...',
      options: [
        {
          label: 'A',
          text: 'Termasuk pemerasan dalam jabatan; PPK wajib mengembalikan barang diam-diam tanpa melapor.',
        },
        {
          label: 'B',
          text: 'Termasuk hadiah sosial biasa sehingga boleh disimpan selama proyek sudah selesai 100%.',
        },
        {
          label: 'C',
          text: 'Termasuk suap aktif sehingga baik kontraktor maupun PPK otomatis tidak dapat menghapus unsur pidananya.',
        },
        {
          label: 'D',
          text: 'Termasuk gratifikasi yang berhubungan dengan jabatan; PPK wajib melaporkannya kepada KPK paling lambat 30 hari kerja sejak diterima.',
        },
        {
          label: 'E',
          text: 'Termasuk konflik kepentingan administratif yang cukup diselesaikan dengan membagi parsel kepada staf.',
        },
      ],
      bestLabel: 'D',
      explanation:
        'Jawaban tepat adalah **D**. Pemberian dilakukan tanpa kesepakatan transaksional awal maupun paksaan, tetapi jelas berhubungan dengan jabatan PPK. Sesuai **Pasal 12B dan 12C UU No. 20 Tahun 2001**, penerimaan semacam ini merupakan **gratifikasi** yang dianggap suap apabila tidak dilaporkan. Agar terbebas dari ancaman pidana, PPK wajib melapor ke KPK (atau melalui Unit Pengendalian Gratifikasi/UPG instansi) paling lambat **30 hari kerja** sejak tanggal penerimaan.',
    },
  },

  {
    id: 'TWK_BELA_NEGARA',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    title: 'Bela Negara',
    tagline: 'Lima nilai dasar bela negara, sistem pertahanan semesta (Sishankamrata), ancaman siber, dan bela profesi ASN.',
    examQuota2026: '6 soal • Passing Grade TWK 65',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Landasan Konstitusi & Lima Nilai Dasar Bela Negara',
        body: `Bela negara adalah tekad, sikap, dan perilaku warga negara secara teratur, menyeluruh, dan terpadu yang dijiwai kecintaan kepada NKRI berdasarkan Pancasila dan UUD 1945 demi menjamin kelangsungan hidup bangsa. Landasan utamanya adalah **Pasal 27 ayat (3)** (hak dan kewajiban warga negara dalam pembelaan negara), **Pasal 30 ayat (1)–(2)** UUD NRI 1945, **UU No. 3 Tahun 2002** tentang Pertahanan Negara, serta **UU No. 23 Tahun 2019** tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara (PSDN).

**Lima Nilai Dasar Bela Negara:**
- **1. Cinta Tanah Air:** Mengenal dan menjaga wilayah, melestarikan lingkungan, menghargai warisan budaya, serta bangga menggunakan karya anak bangsa.
- **2. Sadar Berbangsa dan Bernegara:** Berpartisipasi aktif dalam organisasi sosial/kemasyarakatan, menaati hukum, membayar pajak, dan menjalankan hak pilih secara bertanggung jawab.
- **3. Setia pada Pancasila sebagai Ideologi Negara:** Menjadikan nilai Pancasila sebagai pedoman perilaku, menolak ideologi yang bertentangan dengan dasar negara, dan mengembangkan toleransi.
- **4. Rela Berkorban untuk Bangsa dan Negara:** Mendahulukan kepentingan publik di atas kepentingan pribadi, siap membantu penanganan bencana, dan mengabdi di wilayah 3T.
- **5. Memiliki Kemampuan Awal Bela Negara:** Kesiapan psikis (disiplin, ulet, tangguh, literasi digital) dan fisik (menjaga kebugaran jasmani dan kesiapsiagaan dasar).`,
      },
      {
        heading: 'Sishankamrata (Pasal 30 UUD 1945) & Pembagian Komponen',
        body: `Sistem Pertahanan dan Keamanan Rakyat Semesta (**Sishankamrata**) melibatkan seluruh warga negara, wilayah, dan sumber daya nasional secara total, terpadu, terarah, dan berlanjut:

| Komponen | Unsur Utama | Peran Kunci |
| --- | --- | --- |
| **Komponen Utama** | **TNI** (pertahanan) dan **Polri** (keamanan & ketertiban masyarakat) | Siap dikerahkan pertama kali menjaga kedaulatan wilayah (TNI) serta kamtibmas dan penegakan hukum (Polri) |
| **Komponen Cadangan (Komcad)** | Warga negara sukarela terlatih dan sumber daya nasional terdaftar (UU 23/2019) | Disiapkan untuk memperbesar dan memperkuat kekuatan Komponen Utama saat mobilisasi |
| **Komponen Pendukung** | Warga negara non-Komcad, profesi strategis, sumber daya alam/buatan, sarpras | Meningkatkan daya dukung langsung maupun tidak langsung bagi Komponen Utama dan Cadangan |`,
      },
      {
        heading: 'Ancaman Militer vs Non-Militer & Bela Profesi ASN',
        body: `Di era modern, ancaman terhadap kedaulatan tidak lagi terbatas pada invasi bersenjata:

- **Ancaman Militer:** Agresi bersenjata, pelanggaran batas wilayah darat/laut/udara, spionase militer, sabotase objek vital nasional, dan aksi teror bersenjata.
- **Ancaman Non-Militer (Nirmiliter):** Penyebaran **disinformasi/hoaks** yang memecah persatuan, **serangan siber** dan pencurian data kependudukan/negara, radikalisme ideologi, narkotika, kejahatan ekonomi/pencucian uang, krisis pangan-energi, serta wabah penyakit.
- **Pengabdian Sesuai Profesi (Pasal 9 ayat (2) UU 3/2002):** Bela negara bagi ASN diwujudkan melalui **bela profesi**—bekerja akuntabel, menjaga netralitas politik, melindungi kerahasiaan data negara, memerangi hoaks kebijakan dengan edukasi faktual, dan melayani warga secara adil.`,
      },
    ],
    quickTips: [
      'Pasal 27 ayat (3) membahas hak & kewajiban "pembelaan negara", sedangkan Pasal 30 ayat (1)–(2) membahas "pertahanan dan keamanan negara" beserta Sishankamrata.',
      'Ingat 4 bentuk keikutsertaan Bela Negara dalam Pasal 9 ayat (2) UU 3/2002: Pendidikan Kewarganegaraan, Pelatihan Dasar Kemiliteran, Pengabdian sebagai Prajurit TNI, dan Pengabdian sesuai Profesi.',
      'Menjaga keamanan data instansi dari phishing atau mengklarifikasi hoaks kebijakan publik adalah wujud konkret Bela Profesi menghadapi ancaman non-militer.',
      'Kemampuan Awal Bela Negara tidak melulu soal baris-berbaris fisik, melainkan juga ketangguhan mental, kedisiplinan, dan kecakapan literasi digital.',
    ],
    checklist: [
      {
        key: 'skd:twk_bela_negara:lima_nilai_dasar',
        label: 'Menguasai 5 Nilai Dasar Bela Negara beserta contoh perilaku sehari-hari',
      },
      {
        key: 'skd:twk_bela_negara:sishankamrata',
        label: 'Memahami Pasal 27(3), Pasal 30 UUD 1945, dan peran Komponen Utama, Cadangan, Pendukung',
      },
      {
        key: 'skd:twk_bela_negara:ancaman_siber',
        label: 'Mampu membedakan ancaman militer dan ancaman non-militer (siber, disinformasi, ideologi)',
      },
      {
        key: 'skd:twk_bela_negara:bela_profesi_asn',
        label: 'Mengidentifikasi bentuk pengabdian sesuai profesi bagi ASN di bidang layanan dan keamanan data',
      },
    ],
    guidedExample: {
      question:
        'Menjelang peluncuran layanan bantuan sosial berbasis aplikasi, beredar pesan berantai palsu berisi tautan pencurian data pribadi yang mencatut logo kementerian. Seorang pranata humas ASN segera berkoordinasi dengan tim keamanan siber untuk melacak sumber tautan, lalu memublikasikan infografis klarifikasi resmi melalui kanal instansi agar masyarakat tidak menjadi korban. Tindakan ASN tersebut paling tepat dikategorikan sebagai...',
      options: [
        {
          label: 'A',
          text: 'Wujud pengabdian sesuai profesi dalam Bela Negara untuk menanggulangi ancaman non-militer di ruang siber.',
        },
        {
          label: 'B',
          text: 'Pelaksanaan tugas Komponen Cadangan dalam operasi pertahanan militer jarak jauh.',
        },
        {
          label: 'C',
          text: 'Tindakan penegakan hukum pidana yang seharusnya hanya menjadi kewenangan aparat militer.',
        },
        {
          label: 'D',
          text: 'Bentuk chauvinisme digital karena membatasi kebebasan informasi yang beredar di masyarakat.',
        },
        {
          label: 'E',
          text: 'Aktivitas sosial pribadi di luar tanggung jawab pembelaan negara karena tidak melibatkan senjata.',
        },
      ],
      bestLabel: 'A',
      explanation:
        'Jawaban tepat adalah **A**. Penyebaran tautan palsu (phishing) dan disinformasi yang mengincar data warga negara termasuk **ancaman non-militer (ancaman siber/informasi)**. Langkah proaktif pranata humas tersebut merupakan wujud **pengabdian sesuai profesi** (Pasal 9 ayat (2) huruf d UU No. 3 Tahun 2002) sekaligus implementasi nilai **Kemampuan Awal Bela Negara** dan **Rela Berkorban/Sadar Bernegara**.',
    },
  },

  {
    id: 'TWK_PILAR_NEGARA',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    title: 'Empat Konsensus Kebangsaan',
    tagline: 'Pancasila, UUD NRI Tahun 1945, NKRI & Otonomi Daerah, serta Bhinneka Tunggal Ika.',
    examQuota2026: '6 soal • Passing Grade TWK 65',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Pancasila: Tingkatan Nilai, Empat Kausa, dan Dimensi Ideologi Terbuka',
        body: `Empat Konsensus Kebangsaan terdiri atas **Pancasila**, **UUD NRI Tahun 1945**, **NKRI**, dan **Bhinneka Tunggal Ika**. Untuk memahami Pancasila secara analitis, kuasai tiga kerangka utama:

- **Tiga Tingkatan Nilai:** (1) **Nilai Dasar** — prinsip universal lima sila yang tetap dan tidak berubah; (2) **Nilai Instrumental** — penjabaran ke dalam norma hukum (Pasal UUD 1945, UU, PP, kebijakan publik) yang dinamis mengikuti zaman; (3) **Nilai Praksis** — perwujudan nyata dalam perilaku keseharian warga dan penyelenggara negara.
- **Empat Asal Mula (Kausa Aristoteles/Notonagoro):** **Kausa Materialis** (bahan dari adat, budaya, dan nilai religius Nusantara); **Kausa Formalis** (bentuk rumusan dalam Pembukaan UUD 1945 oleh BPUPKI/PPKI); **Kausa Efisien** (penetapan sah oleh PPKI pada 18 Agustus 1945); **Kausa Finalis** (tujuan sebagai dasar filsafat negara merdeka).
- **Tiga Dimensi Ideologi Terbuka (Alfian):** **Dimensi Realitas** (berakar pada nilai hidup masyarakat), **Dimensi Idealitas** (memuat cita-cita luhur masa depan), dan **Dimensi Fleksibilitas/Normatif** (mampu menjawab tantangan zaman tanpa mengubah nilai dasarnya).`,
      },
      {
        heading: 'Pasal Kunci UUD NRI 1945 (Per Sila & Kelembagaan Negara)',
        body: `Soal SKD jarang menanyakan hafalan pasal mentah, tetapi menghubungkan kasus kebijakan dengan pasal landasannya:

| Fokus / Sila | Pasal Kunci UUD NRI 1945 | Substansi Pokok |
| --- | --- | --- |
| **Sila 1 (Ketuhanan)** | Pasal 28E (1)–(2), Pasal 29 (1)–(2) | Negara berdasar Ketuhanan YME; jaminan kebebasan memeluk agama dan beribadat |
| **Sila 2 (Kemanusiaan)** | Pasal 27 (1)–(2), Pasal 28A–28J, Pasal 31 | Persamaan di depan hukum, jaminan HAM, hak atas pendidikan |
| **Sila 3 (Persatuan)** | Pasal 1 (1), Pasal 25A, Pasal 30, Pasal 35–36C | Negara kesatuan berbentuk republik, negara kepulauan, Sishankamrata, simbol negara |
| **Sila 4 (Kerakyatan)** | Pasal 1 (2)–(3), Pasal 2–22E | Kedaulatan rakyat, negara hukum, MPR, Presiden, DPR, DPD, dan Pemilu LUBER JURDIL |
| **Sila 5 (Keadilan Sosial)** | Pasal 23, Pasal 33, Pasal 34 | APBN untuk kemakmuran rakyat, penguasaan cabang produksi vital, fakir miskin & jaminan sosial |
| **Yudikatif & Audit** | Pasal 23E (BPK), 24A (MA), 24B (KY), 24C (MK) | BPK audit keuangan negara; MA kasasi & uji peraturan di bawah UU; MK uji UU terhadap UUD & sengketa hasil pemilu |
| **Amandemen UUD** | Pasal 37 ayat (1)–(5) | Usul minimal 1/3 MPR, sidang dihadiri 2/3 MPR, putusan 50%+1 seluruh anggota MPR; **bentuk NKRI tidak dapat diubah** |`,
      },
      {
        heading: 'NKRI, Otonomi Daerah, dan Bhinneka Tunggal Ika',
        body: `- **NKRI & Otonomi Daerah (Pasal 18–18B UUD 1945, UU No. 23 Tahun 2014):** Otonomi daerah dijalankan dengan asas **Desentralisasi** (penyerahan urusan ke daerah otonom), **Dekonsentrasi** (pelimpahan wewenang pusat ke gubernur/instansi vertikal), dan **Tugas Pembantuan**. Terdapat **6 Urusan Pemerintahan Absolut** yang mutlak menjadi kewenangan Pemerintah Pusat: **Politik Luar Negeri, Pertahanan, Keamanan, Yustisi, Moneter & Fiskal Nasional, serta Agama**.
- **Bhinneka Tunggal Ika:** Berasal dari Kitab Sutasoma karya Mpu Tantular. Prinsip intinya adalah **common denominator** (mencari titik temu persatuan dalam kemajemukan), bukan penyeragaman paksa (asimilasi total) dan bukan pula eksklusivisme sektarian.`,
      },
    ],
    quickTips: [
      'Bedakan kewenangan uji materiil: MK menguji UU terhadap UUD 1945 (Pasal 24C), sedangkan MA menguji peraturan perundang-undangan di bawah UU terhadap UU (Pasal 24A).',
      'Hafalkan 6 Urusan Absolut Pusat dengan akronim Po-Pe-Ke-Yu-Mo-A (Politik Luar Negeri, Pertahanan, Keamanan, Yustisi, Moneter-Fiskal, Agama). Daerah dilarang membuat Perda yang melampaui 6 urusan ini.',
      'Perhatikan beda Nilai Instrumental (aturan/UU/kebijakan tertulis) vs Nilai Praksis (perbuatan nyata sehari-hari).',
      'Kausa Materialis = bahan dari budaya bangsa; Kausa Efisien = proses penetapan oleh PPKI 18 Agustus 1945.',
    ],
    checklist: [
      {
        key: 'skd:twk_pilar_negara:nilai_kausa_pancasila',
        label: 'Menguasai 3 tingkatan nilai, 4 kausa asal mula, dan 3 dimensi ideologi terbuka Pancasila',
      },
      {
        key: 'skd:twk_pilar_negara:pasal_kunci_uud',
        label: 'Menghubungkan kasus konstitusi dengan pasal kunci UUD NRI 1945 per sila',
      },
      {
        key: 'skd:twk_pilar_negara:kelembagaan_amandemen',
        label: 'Membedakan kewenangan MPR, DPR, DPD, Presiden, BPK, MA, MK, KY, serta syarat Pasal 37',
      },
      {
        key: 'skd:twk_pilar_negara:nkri_otda_bhinneka',
        label: 'Hafal 6 Urusan Absolut Pemerintah Pusat dan prinsip Bhinneka Tunggal Ika',
      },
    ],
    guidedExample: {
      question:
        'Sebuah pemerintah kabupaten berencana menerbitkan Peraturan Daerah yang mengatur pencetakan mata uang lokal khusus transaksi wisata serta mewajibkan aturan peradilan pidana tersendiri bagi pelanggar ketertiban daerah. Berdasarkan prinsip NKRI dan pembagian urusan pemerintahan dalam UU No. 23 Tahun 2014 serta UUD NRI 1945, kebijakan tersebut keliru karena...',
      options: [
        {
          label: 'A',
          text: 'Pemerintah kabupaten hanya boleh menerbitkan peraturan yang berkaitan dengan sektor pendidikan dasar.',
        },
        {
          label: 'B',
          text: 'Urusan moneter-fiskal nasional dan yustisi termasuk dalam enam urusan pemerintahan absolut yang menjadi kewenangan mutlak Pemerintah Pusat.',
        },
        {
          label: 'C',
          text: 'Perda baru sah berlaku apabila telah diuji dan disetujui terlebih dahulu oleh Mahkamah Konstitusi.',
        },
        {
          label: 'D',
          text: 'Otonomi daerah di Indonesia menganut sistem negara federal sehingga setiap daerah harus mengajukan amandemen Pasal 37 terlebih dahulu.',
        },
        {
          label: 'E',
          text: 'Kebijakan tersebut bertentangan dengan asas dekonsentrasi yang melarang daerah memungut retribusi wisata.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Jawaban tepat adalah **B**. Dalam negara kesatuan dengan otonomi luas (Pasal 18 UUD 1945 dan UU No. 23 Tahun 2014), terdapat **6 urusan pemerintahan absolut** yang sepenuhnya menjadi kewenangan Pemerintah Pusat, yaitu politik luar negeri, pertahanan, keamanan, **yustisi**, **moneter dan fiskal nasional**, serta agama. Pencetakan mata uang masuk ranah moneter nasional, sedangkan sistem peradilan pidana masuk ranah yustisi. Opsi C juga keliru karena pengujian Perda terhadap UU merupakan kewenangan Mahkamah Agung, bukan MK.',
    },
  },

  {
    id: 'TWK_BAHASA_INDONESIA',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    title: 'Bahasa Indonesia',
    tagline: 'Penerapan EYD Edisi V, kata baku, syarat kalimat efektif, dan penalaran gagasan utama paragraf.',
    examQuota2026: '6 soal • Passing Grade TWK 65',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Aturan Kritis EYD Edisi V (Kapital, Miring, Tanda Baca, Preposisi)',
        body: `Soal Bahasa Indonesia pada TWK mengacu pada **EYD Edisi V** (2022) dan KBBI mutakhir:

- **Huruf Kapital:** Dipakai pada awal kalimat, nama diri, gelar yang diikuti nama orang (**Gubernur Jawa Barat**, tetapi ditulis kecil bila berdiri sendiri: "ia dilantik menjadi gubernur"), nama geografi spesifik (**Sungai Kapuas**, **Selat Bali**, tetapi kecil untuk jenis barang/makanan: **gula jawa**, **jeruk bali**, **batik pekalongan**), serta kata sapaan kekerabatan (**Surat Saudara telah kami terima**).
- **Huruf Miring:** Dipakai untuk judul buku, surat kabar, atau jurnal dalam teks, penegasan huruf/kata tertentu, serta kata/ungkapan bahasa asing atau daerah yang belum diserap ke bahasa Indonesia baku.
- **Tanda Koma (,):** Wajib dipakai (1) **sebelum** konjungsi intrakalimat pertentangan/penjelas seperti **melainkan**, **sedangkan**, **tetapi**, **yaitu**; (2) **setelah** konjungsi antarkalimat di awal kalimat (**Oleh karena itu,**, **Namun,**, **Akan tetapi,**); (3) memisahkan **anak kalimat yang mendahului induk kalimat** ("Karena hujan deras, upacara ditunda", tetapi tanpa koma jika induk kalimat di depan).
- **Penulisan di- dan ke-:** Sebagai **awalan** (pembentuk kata kerja pasif) ditulis serangkai (**dikelola**, **disahkan**, **diubah**); sebagai **kata depan** penunjuk tempat/arah ditulis terpisah (**di kantor**, **ke daerah**, **di antara**).`,
      },
      {
        heading: 'Daftar Kata Baku yang Sering Menjebak di SKD',
        body: `| Bentuk Baku (Benar) | Bentuk Tidak Baku (Salah) | Bentuk Baku (Benar) | Bentuk Tidak Baku (Salah) |
| --- | --- | --- | --- |
| **aktivitas** | aktifitas | **analisis** | analisa |
| **apotek** | apotik | **asas** | azas |
| **atlet** | atlit | **cenderamata** | cinderamata |
| **detail** | detil | **ekstrem** | ekstrim |
| **hakikat** | hakekat | **hierarki** | hirarki |
| **imbau** | himbau | **izin** | ijin |
| **karier** | karir | **kuitansi** | kwitansi |
| **nasihat** | nasehat | **objek** | obyek |
| **praktik** | praktek | **risiko** | resiko |
| **sekretaris** | sekertaris | **sistem** | sistim |
| **standardisasi** | standarisasi | **ubah / mengubah** | rubah / merubah |`,
      },
      {
        heading: 'Kalimat Efektif & Gagasan Utama Paragraf',
        body: `**Enam Syarat Kalimat Efektif:**
- **Kesepadanan Struktur:** Memiliki Subjek dan Predikat jelas; hindari meletakkan kata depan di depan subjek (Salah: "Bagi seluruh peserta diwajibkan hadir"; Benar: "Seluruh peserta diwajibkan hadir").
- **Kehematan Kata:** Hindari pleonasme atau pengulangan makna ("para hadirin sekalian", "agar supaya", "sangat besar sekali", "naik ke atas", "hanya ... saja").
- **Keparalelan Bentuk:** Rincian setara memakai imbuhan sejenis ("merencanakan, melaksanakan, dan mengevaluasi", bukan "perencanaan, melaksanakan, dan dievaluasi").
- **Kelogisan Makna:** Masuk akal secara nalar (Salah: "Waktu dan tempat kami persilakan"; Benar: "Ibu Kepala Dinas kami persilakan menyampaikan sambutan").

**Pola Gagasan Utama Paragraf:**
- **Deduktif (Awal):** Kalimat pertama bersifat umum, kalimat berikutnya berupa contoh, rincian, atau kata rujukan ("hal tersebut", "ini").
- **Induktif (Akhir):** Kalimat awal berisi fakta/rincian khusus, ditutup simpulan dengan penanda ("oleh karena itu", "dengan demikian", "jadi").
- **Campuran (Awal & Akhir):** Gagasan utama dinyatakan di awal lalu ditegaskan kembali dengan kalimat berbeda di akhir.`,
      },
    ],
    quickTips: [
      'Cek dulu dua jebakan klasik kalimat tidak efektif: adanya preposisi ("bagi/untuk/dalam/kepada") sebelum Subjek dan kata mubazir ("agar supaya", "para ... sekalian").',
      'Ingat rumus bentuk serapan -isasi: "standardisasi" (pakai d, dari standard + -isasi), bukan "standarisasi".',
      'Saat mencari gagasan utama, eliminasi opsi yang hanya memuat rincian/contoh sempit atau terlalu luas melampaui isi teks.',
      'Konjungsi "namun" dan "oleh karena itu" hanya dipakai di awal kalimat (antarkalimat) dan wajib diikuti tanda koma, bukan dipakai di tengah kalimat seperti "tetapi".',
    ],
    checklist: [
      {
        key: 'skd:twk_bahasa_indonesia:eyd_kapital_koma',
        label: 'Menguasai aturan huruf kapital, huruf miring, koma konjungsi, dan beda awalan vs preposisi di-/ke-',
      },
      {
        key: 'skd:twk_bahasa_indonesia:kata_baku',
        label: 'Hafal pasangan kata baku dan tidak baku yang paling sering keluar di soal CPNS',
      },
      {
        key: 'skd:twk_bahasa_indonesia:kalimat_efektif',
        label: 'Mampu memperbaiki kalimat tidak efektif (kesepadanan, kehematan, paralelisme, kelogisan)',
      },
      {
        key: 'skd:twk_bahasa_indonesia:gagasan_utama',
        label: 'Mampu menemukan kalimat utama dan ide pokok pada paragraf deduktif, induktif, dan campuran',
      },
    ],
    guidedExample: {
      question:
        'Manakah di antara kalimat berikut yang memenuhi kaidah kalimat efektif sekaligus ejaan baku sesuai EYD Edisi V?',
      options: [
        {
          label: 'A',
          text: 'Bagi seluruh peserta seleksi CPNS diwajibkan membawa kartu ujian dan KTP asli saat memasuki ruang tes.',
        },
        {
          label: 'B',
          text: 'Kegiatan tersebut bertujuan untuk standardisasi layanan, peningkatan mutu, dan mengevaluasi kinerja pegawai.',
        },
        {
          label: 'C',
          text: 'Analisis risiko keamanan data perlu dilakukan secara berkala agar aktivitas layanan publik berjalan sesuai sistem yang andal.',
        },
        {
          label: 'D',
          text: 'Para hadirin sekalian diimbau mematuhi aturan di ruang sidang, namun sebagian peserta masih kurang disiplin.',
        },
        {
          label: 'E',
          text: 'Pemerintah sudah merubah mekanisme ijin usaha di daerah agar supaya prosesnya jauh lebih sangat cepat.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Jawaban tepat adalah **C**. Seluruh kata sudah baku (**analisis**, **risiko**, **aktivitas**, **sistem**, **andal**), struktur S–P lengkap, hemat, dan logis. Opsi A tidak bersubjek karena diawali preposisi "Bagi"; opsi B tidak paralel ("standardisasi", "peningkatan", tetapi tiba-tiba "mengevaluasi"); opsi D mengandung pleonasme ("Para hadirin sekalian") dan salah pakai "namun" di tengah kalimat (seharusnya "tetapi"); opsi E memakai kata tidak baku ("merubah" seharusnya "mengubah", "ijin" seharusnya "izin") serta pleonasme ("agar supaya", "jauh lebih sangat").',
    },
  },

  // =========================================================================
  // TIU (3 MODUL)
  // =========================================================================
  {
    id: 'TIU_VERBAL',
    category: 'TIU',
    subTopicCode: 'TIU_VERBAL',
    title: 'Kemampuan Verbal',
    tagline: 'Silogisme formal, penalaran analitis urutan/posisi, dan Penalaran Induktif edisi CPNS 2026.',
    examQuota2026: '12 soal • Passing Grade TIU 80',
    editionNote: 'KepmenPANRB 674/2026 • Penalaran Induktif Baru',
    summarySections: [
      {
        heading: 'Rumus Inti Silogisme & Logika Proposisi',
        body: `Silogisme menuntut ketepatan deduktif mutlak—jangan pernah mencampuradukkan fakta di luar premis. Kuasai aturan baku berikut:

| Pola Logika | Premis | Kesimpulan Sah | Catatan Jebakan |
| --- | --- | --- | --- |
| **Modus Ponens** | $p \\Rightarrow q$ dan $p$ | $\\therefore q$ | Jika diketahui $q$, **tidak** otomatis menyimpulkan $p$ |
| **Modus Tollens** | $p \\Rightarrow q$ dan $\\sim q$ | $\\therefore \\sim p$ | Jika diketahui $\\sim p$, **tidak** otomatis menyimpulkan $\\sim q$ |
| **Silogisme Hipotetis** | $p \\Rightarrow q$ dan $q \\Rightarrow r$ | $\\therefore p \\Rightarrow r$ | Kontraposisinya juga sah: $\\sim r \\Rightarrow \\sim p$ |
| **Kontraposisi** | $p \\Rightarrow q$ | $\\equiv \\sim q \\Rightarrow \\sim p$ | Sering muncul sebagai bentuk setara di opsi jawaban |
| **Negasi Implikasi** | $\\sim(p \\Rightarrow q)$ | $\\equiv p \\land \\sim q$ | Ingkaran "Jika $p$ maka $q$" adalah "$p$ dan tidak $q$" |
| **Negasi Kuantor** | $\\sim(\\text{Semua } A \\text{ adalah } B)$ | $\\equiv \\text{Sebagian } A \\text{ bukan } B$ | Ingkaran "Semua" adalah "Sebagian/Ada ... tidak" |

**Aturan Emas Kuantor (Semua vs Sebagian):**
- Premis universal ("semua") + premis partikular ("sebagian/ada") $\\Rightarrow$ kesimpulan wajib **partikular**.
- Dua premis partikular **atau** dua premis negatif $\\Rightarrow$ **tidak dapat ditarik kesimpulan pasti**.
- Satu premis negatif $\\Rightarrow$ kesimpulan wajib **negatif**.
- Dalam logika formal, "Sebagian $A$ adalah $B$" berarti minimal satu $A$ adalah $B$—**tidak otomatis** berarti "Sebagian $A$ bukan $B$".`,
      },
      {
        heading: 'Langkah Sistematis Penalaran Analitis (Urutan, Jadwal, Meja Bundar)',
        body: `Penalaran analitis menguji kemampuan menyusun susunan objek berdasarkan beberapa syarat sekaligus:

- **1. Ubah Kalimat Menjadi Notasi Ringkas:** Gunakan lambang sederhana seperti $A > B$ ($A$ sebelum/lebih tinggi dari $B$), $[C-D]$ ($C$ dan $D$ bersebelahan), $E \\neq 1$ ($E$ bukan di posisi 1).
- **2. Mulai dari Syarat Paling Ketat (Anchor):** Tempatkan lebih dulu informasi yang posisinya pasti (misalnya "$B$ di kursi nomor 3" atau "$A$ berhadapan dengan $D$").
- **3. Gunakan Sketsa Slot atau Lingkaran:** Untuk antrean/ranking buat garis slot $1 - 2 - 3 - 4 - 5$; untuk meja bundar gambar lingkaran dan tandai arah kiri/kanan **menghadap ke pusat meja**.
- **4. Uji Balik ke Opsi Jawaban:** Sering kali 3–4 opsi dapat langsung gugur cukup dengan mengecek satu syarat larangan tanpa harus merangkai semua kemungkinan.`,
      },
      {
        heading: 'Strategi Penalaran Induktif CPNS 2026 & Catatan Edisi 2019/2024',
        body: `Pembaruan **KepmenPANRB 674/2026** menekankan **Penalaran Induktif**—kemampuan menarik kesimpulan logis yang paling didukung pola fakta/data terbatas, mengevaluasi argumen, dan menghindari sesat pikir (fallacy):

- **Hindari Overgeneralisasi:** Jika data hanya mencatat 3 kota mengalami penurunan antrean setelah digitalisasi, kesimpulan yang tepat adalah pola kecenderungan atau kemungkinan kuat, bukan klaim absolut ("semua kota pasti berhasil").
- **Bedakan Korelasi dan Kausalitas:** Dua kejadian yang muncul bersamaan belum tentu saling menyebabkan; cari bukti mekanisme atau faktor pengganggu lain bila diminta **melemahkan argumen**.
- **Pola Soal Memperkuat / Melemahkan Argumen:** Identifikasi dulu premis dan klaim utama penulis. Opsi yang memperkuat memberi bukti pembanding/mekanisme pendukung; opsi yang melemahkan menghadirkan contoh penyangkal atau penyebab alternatif.
- **Catatan Edisi 2019/2024 (Analogi Kata):** Pada kisi-kisi CPNS 2019 dan 2024, sub-tes Verbal juga memuat **Analogi Kata** (padanan hubungan seperti fungsi, sebab-akibat, bagian-keseluruhan). Kuncinya membuat **kalimat jembatan spesifik** dengan arah kiri $\\rightarrow$ kanan yang konsisten. Pada edisi 2026, porsi ini beralih ke Penalaran Induktif.`,
      },
    ],
    quickTips: [
      'Waspadai sesat pikir klasik silogisme: dari $p \\Rightarrow q$ dan $\\sim p$, Anda TIDAK boleh menyimpulkan $\\sim q$ (kesimpulan yang sah hanya dari $p$ atau $\\sim q$).',
      'Jika soal silogisme tidak menyediakan opsi $p \\Rightarrow r$, segera cek bentuk ekuivalen kontraposisinya: $\\sim r \\Rightarrow \\sim p$.',
      'Pada Penalaran Induktif 2026, curigai opsi yang memakai kata absolut ("selalu", "pasti semua", "satu-satunya") apabila teks hanya menyajikan data sampel.',
      'Pada Analitis meja bundar beranggotakan $n$ genap, dua orang berhadapan selalu dipisahkan oleh tepat $\\frac{n}{2} - 1$ kursi di kiri dan kanannya.',
    ],
    checklist: [
      {
        key: 'skd:tiu_verbal:silogisme_rumus',
        label: 'Menguasai Modus Ponens, Modus Tollens, Silogisme Hipotetis, Kontraposisi, dan Negasi',
      },
      {
        key: 'skd:tiu_verbal:kuantor_aturan',
        label: 'Menerapkan aturan premis universal, partikular, dan negatif tanpa jebakan asumsi',
      },
      {
        key: 'skd:tiu_verbal:analitis_posisi',
        label: 'Terampil memodelkan soal Penalaran Analitis (urutan, jadwal, dan meja bundar)',
      },
      {
        key: 'skd:tiu_verbal:induktif_2026',
        label: 'Menguasai strategi Penalaran Induktif 2026 (generalisasi wajar, memperkuat/melemahkan argumen)',
      },
      {
        key: 'skd:tiu_verbal:analogi_legacy',
        label: 'Memahami pola kalimat jembatan Analogi Kata untuk latihan edisi 2019/2024',
      },
    ],
    guidedExample: {
      question:
        'Dalam evaluasi layanan enam bulan terakhir pada empat puskesmas percontohan, penerapan sistem pendaftaran daring diikuti oleh penurunan rata-rata waktu tunggu pasien dari 48 menit menjadi 21 menit. Namun, survei juga mencatat bahwa pada periode yang sama keempat puskesmas tersebut menambah dua loket pemeriksaan baru. Manakah pernyataan induktif yang paling tepat berdasarkan fakta tersebut?',
      options: [
        {
          label: 'A',
          text: 'Pendaftaran daring terbukti menjadi satu-satunya penyebab berkurangnya waktu tunggu pasien di seluruh puskesmas Indonesia.',
        },
        {
          label: 'B',
          text: 'Penambahan loket pemeriksaan tidak memiliki pengaruh apa pun terhadap kecepatan layanan pasien.',
        },
        {
          label: 'C',
          text: 'Keberhasilan penurunan waktu tunggu belum dapat disimpulkan semata-mata disebabkan pendaftaran daring karena terdapat faktor lain berupa penambahan loket baru.',
        },
        {
          label: 'D',
          text: 'Sistem pendaftaran daring gagal memperbaiki kualitas layanan karena waktu tunggu masih di atas 15 menit.',
        },
        {
          label: 'E',
          text: 'Setiap puskesmas yang membuka dua loket baru pasti akan menurunkan waktu tunggu tepat sebesar 27 menit.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Jawaban tepat adalah **C**. Ini adalah pola khas **Penalaran Induktif CPNS 2026** tentang kontrol variabel (korelasi vs kausalitas). Karena pendaftaran daring dan penambahan dua loket terjadi bersamaan, kita tidak bisa mengklaim salah satunya sebagai penyebab tunggal. Opsi A dan E melakukan overgeneralisasi absolut ("satu-satunya", "pasti ... tepat"), opsi B mengabaikan fakta teks, dan opsi D menambahkan standar 15 menit yang tidak ada di bacaan.',
    },
  },

  {
    id: 'TIU_NUMERIK',
    category: 'TIU',
    subTopicCode: 'TIU_NUMERIK',
    title: 'Kemampuan Numerik',
    tagline: 'Berhitung cepat, pola deret angka, perbandingan senilai/berbalik nilai, kuantitatif X vs Y, dan analisis data tabel.',
    examQuota2026: '13 soal • Passing Grade TIU 80',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Trik Berhitung Cepat (Pecahan Istimewa, Persen, Aljabar, Eksponen)',
        body: `Kecepatan numerik bukan berasal dari menghitung panjang, melainkan mengenali bentuk istimewa sebelum mengoperasikan angka:

| Pecahan | Desimal / Persen | Pecahan | Desimal / Persen |
| :---: | :---: | :---: | :---: |
| $\\frac{1}{8}$ | $0{,}125 = 12{,}5\\%$ | $\\frac{3}{8}$ | $0{,}375 = 37{,}5\\%$ |
| $\\frac{1}{6}$ | $0{,}1667 \\approx 16{,}67\\%$ | $\\frac{5}{8}$ | $0{,}625 = 62{,}5\\%$ |
| $\\frac{1}{3}$ | $0{,}3333 \\approx 33{,}33\\%$ | $\\frac{2}{3}$ | $0{,}6667 \\approx 66{,}67\\%$ |
| $\\frac{1}{4}$ | $0{,}25 = 25\\%$ | $\\frac{7}{8}$ | $0{,}875 = 87{,}5\\%$ |

- **Sifat Komutatif Persen:** $a\\% \\text{ dari } b = b\\% \\text{ dari } a$. Contoh: $16\\% \\times 25 = 25\\% \\times 16 = \\frac{1}{4} \\times 16 = 4$.
- **Identitas Aljabar Kunci:** $a^2 - b^2 = (a - b)(a + b)$ sangat sering muncul untuk angka besar, misalnya $53^2 - 47^2 = (53 - 47)(53 + 47) = 6 \\times 100 = 600$. Ingat pula $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$.
- **Hukum Eksponen:** $a^m \\cdot a^n = a^{m+n}$, $\\frac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, dan $a^{-n} = \\frac{1}{a^n}$.`,
      },
      {
        heading: 'Klasifikasi Pola Deret Angka',
        body: `Biasakan memindai pola deret dalam 15 detik pertama dari pola paling sederhana ke berlapis:

- **Satu Larik (Monoton):** Selisih tetap ($+d$), rasio tetap ($\\times r$), deret bertingkat (selisih tingkat kedua konstan, misal $+2, +4, +6, +8$), pola kuadrat/kubik ($n^2 \\pm k$), atau Fibonacci ($U_n = U_{n-1} + U_{n-2}$).
- **Dua atau Tiga Larik (Lompat):** Ciri khasnya angka naik-turun tidak beraturan atau terdapat dua angka sama berdekatan. Pisahkan suku ganjil ($U_1, U_3, U_5, \\dots$) dan suku genap ($U_2, U_4, U_6, \\dots$), atau lompat tiga ($U_1, U_4, U_7$).
- **Operasi Kombinasi:** Operasi bergantian seperti $\\times 2, +1, \\times 2, +1$ atau $+3, \\times 2, -1$.`,
      },
      {
        heading: 'Perbandingan Senilai, Berbalik Nilai, dan Kuantitatif (X vs Y)',
        body: `| Jenis Perbandingan | Ciri Hubungan | Rumus Utama | Contoh Kasus |
| --- | --- | --- | --- |
| **Senilai (Searah)** | Jika $P$ naik, $Q$ ikut naik | $\\frac{P_1}{P_2} = \\frac{Q_1}{Q_2} \\iff P_1 Q_2 = P_2 Q_1$ | Jumlah barang vs total harga; jarak vs waktu (kecepatan tetap) |
| **Berbalik Nilai** | Jika $P$ naik, $Q$ justru turun | $\\frac{P_1}{P_2} = \\frac{Q_2}{Q_1} \\iff P_1 Q_1 = P_2 Q_2$ | Jumlah pekerja vs lama hari; kecepatan vs waktu; jumlah ternak vs lama habis pakan |
| **Kerja Gabungan** | 2 pihak bekerja bersama | $t_{\\text{gab}} = \\frac{t_1 \\cdot t_2}{t_1 + t_2}$ | Pipa A dan pipa B mengisi tangki bersama |

- **Kasus Proyek Terhenti di Tengah Jalan:** Sisa beban kerja tetap sama, sehingga berlaku:
$$P_{\\text{awal}} \\times \\text{Sisa Hari Normal} = P_{\\text{baru}} \\times \\text{Sisa Hari Efektif}$$
- **Strategi Perbandingan Kuantitatif ($X$ vs $Y$):** Sederhanakan kedua ruas tanpa terburu-buru menghitung tuntas. Jika melibatkan variabel tanpa batas ($x$ bilangan real), wajib uji **bilangan negatif**, **nol**, dan **pecahan** ($0 < x < 1$) sebelum memilih "hubungan $X$ dan $Y$ tidak dapat ditentukan".`,
      },
      {
        heading: 'Strategi Analisis Data Tabel & Soal Cerita Inti',
        body: `- **Analisis Data Tabel:** Baca **judul, satuan** (ribuan/jutaan/persen), dan **pertanyaan akhir** dulu. Tandai hanya baris dan kolom yang relevan. Untuk membandingkan persentase kenaikan gunakan $\\frac{\\text{Akhir} - \\text{Awal}}{\\text{Awal}} \\times 100\\%$, dan manfaatkan estimasi rasio bila jarak antaropsi lebar.
- **Aritmatika Sosial:** Persentase untung/rugi selalu dihitung dari **Harga Beli (HB)**. Untuk diskon bertingkat $d_1$ lalu $d_2$, harga bayar adalah $(1 - d_1)(1 - d_2) \\times \\text{Harga Awal}$ (bukan $d_1 + d_2$).
- **Kecepatan & Jarak:** $v = \\frac{s}{t}$. Dua kendaraan berangkat serentak **berpapasan**: $t = \\frac{s}{v_1 + v_2}$; **menyusul**: $t = \\frac{\\Delta s}{v_{\\text{cepat}} - v_{\\text{lambat}}}$.
- **Statistika & Rata-Rata Gabungan:** $\\bar{x}_{\\text{gab}} = \\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$. Untuk geometri dasar, ingat rumus luas/keliling segitiga, lingkaran, trapesium, serta volume balok/tabung.`,
      },
    ],
    quickTips: [
      'Cek dulu jenis soal cerita: jika berkaitan dengan jumlah pekerja dan lama penyelesaian, hampir pasti memakai Perbandingan Berbalik Nilai ($P_1 Q_1 = P_2 Q_2$).',
      'Saat menghitung soal proyek terhenti, baca teliti apakah yang ditanyakan "total pekerja yang dibutuhkan" atau "tambahan pekerja".',
      'Di soal berhitung cepat, cek digit satuan atau ubah persen sulit (seperti $37{,}5\\%$ atau $66{,}67\\%$) menjadi pecahan biasa ($\\frac{3}{8}$, $\\frac{2}{3}$) agar bisa dicoret.',
      'Pada perbandingan kuantitatif $X$ vs $Y$, ingat bahwa untuk $0 < x < 1$ berlaku $x^2 < x$ (berkebalikan dengan bilangan $> 1$).',
    ],
    checklist: [
      {
        key: 'skd:tiu_numerik:hitung_cepat_pecahan',
        label: 'Hafal pecahan istimewa, sifat komutatif persen, identitas aljabar, dan aturan eksponen',
      },
      {
        key: 'skd:tiu_numerik:deret_angka',
        label: 'Mampu membedakan deret 1 larik, bertingkat, Fibonacci, dan 2–3 larik dengan cepat',
      },
      {
        key: 'skd:tiu_numerik:perbandingan_senilai_berbalik',
        label: 'Menguasai Perbandingan Senilai, Berbalik Nilai, proyek terhenti, dan kerja gabungan',
      },
      {
        key: 'skd:tiu_numerik:kuantitatif_xy',
        label: 'Terampil menguji nilai batas (negatif, nol, pecahan) pada Perbandingan Kuantitatif X vs Y',
      },
      {
        key: 'skd:tiu_numerik:tabel_aritmatika_statistika',
        label: 'Menguasai strategi Analisis Data Tabel, Aritmatika Sosial, Kecepatan, dan Statistika Gabungan',
      },
    ],
    guidedExample: {
      question:
        'Sebuah tim proyek beranggotakan 15 orang ditargetkan menyelesaikan digitalisasi arsip dalam 24 hari. Setelah bekerja selama 8 hari, pekerjaan terpaksa dihentikan selama 4 hari akibat pemeliharaan server. Agar target selesai tepat waktu, berapa **tambahan pekerja** yang diperlukan?',
      options: [
        { label: 'A', text: '3 orang' },
        { label: 'B', text: '4 orang' },
        { label: 'C', text: '5 orang' },
        { label: 'D', text: '6 orang' },
        { label: 'E', text: '20 orang' },
      ],
      bestLabel: 'C',
      explanation:
        'Jawaban tepat adalah **C**. Gunakan rumus proyek terhenti (Perbandingan Berbalik Nilai): sisa hari normal setelah bekerja 8 hari adalah $24 - 8 = 16$ hari (beban kerja 15 orang). Karena libur 4 hari, sisa hari efektif tinggal $16 - 4 = 12$ hari. Maka $15 \\times 16 = P_{\\text{baru}} \\times 12 \\Rightarrow 240 = 12 P_{\\text{baru}} \\Rightarrow P_{\\text{baru}} = 20$ orang. Karena yang ditanyakan adalah **tambahan pekerja**, hasilnya $20 - 15 = 5$ orang (hati-hati jebakan opsi E yang merupakan total pekerja).',
    },
  },

  {
    id: 'TIU_FIGURAL',
    category: 'TIU',
    subTopicCode: 'TIU_FIGURAL',
    title: 'Kemampuan Figural',
    tagline: 'Transformasi visual rotasi-refleksi-XOR, Strategi Matriks 3×3 CPNS 2026, serial, dan analogi gambar.',
    examQuota2026: '10 soal • Passing Grade TIU 80',
    editionNote: 'KepmenPANRB 674/2026 • Matriks 3×3 Baru',
    summarySections: [
      {
        heading: 'Lima Operasi Transformasi Visual Inti',
        body: `Hampir seluruh soal figural tersusun dari kombinasi lima perubahan visual berikut:

| Transformasi | Ciri Perubahan | Cara Cepat Mengamati |
| --- | --- | --- |
| **Rotasi (Putaran)** | Bentuk utuh berputar $45^\\circ$, $90^\\circ$, atau $180^\\circ$ searah (CW) / berlawanan jarum jam (CCW) | Lacak satu ujung penanda (misalnya kepala panah atau sudut tajam) |
| **Refleksi (Cermin)** | Gambar dibalik kiri $\\leftrightarrow$ kanan (horizontal) atau atas $\\leftrightarrow$ bawah (vertikal) | Cek sisi asimetris (seperti bendera atau huruf tidak simetris) |
| **Inversi Warna** | Warna hitam $\\leftrightarrow$ putih atau bidang penuh $\\leftrightarrow$ berongga | Bandingkan bagian dalam dan luar secara terpisah |
| **Komposisi / XOR** | Dua gambar digabung: **OR** (semua digabung), **AND** (hanya irisan), atau **XOR** (bagian sama saling menghilangkan) | Cek satu garis/titik yang muncul di gambar 1 dan 2: jika hilang di gambar 3, polanya **XOR** |
| **Kuantitas & Posisi** | Jumlah sisi/titik bertambah tetap ($+1, +2$) atau elemen bergeser antar sudut | Hitung elemen paling sedikit terlebih dahulu |`,
      },
      {
        heading: 'Strategi Penalaran Matriks 3×3 CPNS 2026',
        body: `Mulai **KepmenPANRB 674/2026**, **Matriks 3×3** menjadi bintang utama sub-tes Figural. Jangan menatap seluruh gambar secara acak—ikuti urutan pindai terstruktur:

- **Langkah 1 — Cek Pola Per Baris (Kiri → Tengah → Kanan):** Periksa apakah sel kolom 3 adalah hasil rotasi beruntun, penjumlahan jumlah elemen, atau gabungan/XOR dari sel kolom 1 dan 2.
- **Langkah 2 — Cek Pola Per Kolom (Atas → Tengah → Bawah):** Jika baris terasa buntu, baca secara vertikal dari atas ke bawah.
- **Langkah 3 — Cek Distribusi Latin Square:** Pola sangat populer di CPNS 2026—setiap baris dan setiap kolom wajib memuat tepat **satu kali** setiap variasi bentuk, arsiran, atau orientasi tanpa pengulangan.
- **Langkah 4 — Cek Diagonal & Eliminasi 1 Atribut:** Jika baris/kolom belum cukup, periksa kesamaan elemen pada diagonal. Begitu 1 atribut pasti ditemukan (misal bentuk luar pasti persegi), langsung coret semua opsi yang tidak sesuai!`,
      },
      {
        heading: 'Analogi Gambar, Serial Gambar, dan Catatan Edisi 2019/2024',
        body: `- **Analogi Gambar ($A : B :: C : ?$):** Uraikan transformasi dari $A$ ke $B$ per komponen (misal: bentuk luar dan dalam bertukar posisi + warna diinversi + diputar $90^\\circ$ CW), lalu terapkan daftar transformasi yang sama persis ke $C$.
- **Serial Gambar:** Jika satu kotak berisi 2–3 elemen (misal panah, titik hitam, dan garis), lacak **satu elemen saja** dari kotak 1 hingga kotak 4 untuk menentukan posisi kotak 5, lalu gunakan elemen kedua untuk memecah sisa 2 opsi.
- **Catatan Edisi 2019/2024 (Ketidaksamaan Gambar):** Pada edisi 2019 dan 2024 terdapat tipe mencari 1 gambar paling berbeda dari 5 pilihan. Triknya: 4 gambar umumnya identik bila **dirotasi**, sedangkan 1 gambar berbeda karena **dicerminkan (refleksi)** atau memiliki jumlah/hubungan elemen berbeda. Pada edisi 2026, tipe ini digantikan Matriks 3×3.`,
      },
    ],
    quickTips: [
      'Di Matriks 3×3, cek pola Latin Square (kelengkapan 3 jenis bentuk/warna di tiap baris & kolom) dalam 5 detik pertama karena sangat sering menjadi aturan dasarnya.',
      'Jangan melacak seluruh detail sekaligus; cukup kunci 1 elemen kecil (seperti warna titik atau arah garis) untuk langsung mengeliminasi 3 pilihan salah.',
      'Jika melihat garis-garis tumpang tindih di kolom 1 dan 2 lalu menghilang di kolom 3, itu hampir pasti aturan logika **XOR**.',
      'Bedakan rotasi dengan refleksi: rotasi tidak pernah membalik urutan arah jarum jam dari elemen-elemen pada gambar, sedangkan refleksi selalu membaliknya.',
    ],
    checklist: [
      {
        key: 'skd:tiu_figural:transformasi_dasar',
        label: 'Mengenali cepat rotasi, refleksi, inversi warna, perubahan jumlah, dan operasi XOR',
      },
      {
        key: 'skd:tiu_figural:matriks_3x3_2026',
        label: 'Menguasai langkah pindai Matriks 3×3 CPNS 2026 (baris, kolom, Latin Square, diagonal)',
      },
      {
        key: 'skd:tiu_figural:serial_analogi',
        label: 'Mampu memecah elemen terpisah pada Serial Gambar dan Analogi Gambar',
      },
      {
        key: 'skd:tiu_figural:ketidaksamaan_legacy',
        label: 'Memahami trik rotasi vs pencerminan pada Ketidaksamaan Gambar edisi 2019/2024',
      },
    ],
    guidedExample: {
      question: `Perhatikan pola matriks 3×3 berikut dan tentukan simbol yang tepat untuk mengisi kotak bertanda tanya (?):

\`\`\`figural
[ ▲○ ]  [ ■● ]  [ ◆○ ]
[ ■● ]  [ ◆○ ]  [ ▲● ]
[ ◆○ ]  [ ▲● ]  [ ?  ]
\`\`\``,
      options: [
        { label: 'A', text: '[ ■● ]' },
        { label: 'B', text: '[ ■○ ]' },
        { label: 'C', text: '[ ◆● ]' },
        { label: 'D', text: '[ ▲○ ]' },
        { label: 'E', text: '[ ◆○ ]' },
      ],
      bestLabel: 'B',
      explanation:
        'Jawaban tepat adalah **B ([ ■○ ])**. Pecah matriks menjadi **dua atribut terpisah**: (1) **Bentuk poligon** mengikuti aturan **Latin Square**—setiap baris dan setiap kolom memuat tepat satu kali simbol ▲, ■, dan ◆. Karena baris ke-3 sudah memiliki ◆ dan ▲ (dan kolom ke-3 memiliki ◆ dan ▲), maka sel tanda tanya (?) wajib berisi **■** (opsi C, D, E langsung gugur). (2) **Lingkaran kecil** mengikuti pola **selang-seling** baik per baris maupun per kolom (baris 3: ○, ●, maka berikutnya **○**; kolom 3: ○, ●, maka berikutnya **○**). Gabungan kedua atribut menghasilkan **■○**.',
    },
  },

  // =========================================================================
  // TKP (6 MODUL)
  // =========================================================================
  {
    id: 'TKP_PELAYANAN_PUBLIK',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    title: 'Pelayanan Publik',
    tagline: 'Sikap ramah, cekatan, empatik, inklusif, dan solutif sesuai SOP demi kepuasan masyarakat.',
    examQuota2026: '8 soal • Passing Grade TKP 166',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Kaitan BerAKHLAK & Ciri Khas Soal Pelayanan Publik',
        body: `Aspek **Pelayanan Publik** berakar langsung pada nilai **Berorientasi Pelayanan** dalam Core Values ASN BerAKHLAK serta asas pelayanan publik (UU No. 25 Tahun 2009): cepat, transparan, adil, akuntabel, dan ramah kelompok rentan (lansia, disabilitas, ibu hamil).

**Ciri Khas Skenario Soal:**
- Anda berperan sebagai petugas loket, front-office, admin layanan daring, atau pegawai instansi yang berhadapan langsung dengan keluhan warga, antrean panjang, miskomunikasi persyaratan, atau permintaan khusus di luar prosedur.
- Dilema utamanya selalu mempertemukan **empati/kecepatan pelayanan** dengan **kepatuhan prosedur dan keadilan antrean**.`,
      },
      {
        heading: 'Indikator Skor 5 vs Jebakan Skor 1–3',
        body: `| Aspek Penilaian | Ciri Jawaban Skor 5 (Terbaik) | Jebakan Skor 1–3 (Hindari) |
| --- | --- | --- |
| **Menghadapi Warga Marah** | Tetap tenang, mendengarkan tanpa memotong, meminta maaf atas ketidaknyamanan, dan memberi solusi konkret sesuai SOP | Membela diri dengan nada tinggi, menyalahkan balik warga, atau langsung meninggalkan loket |
| **Permintaan di Luar Aturan** | Menolak secara sopan sambil menjelaskan dasar aturan dan mengarahkan alternatif jalur resmi yang sah | Meluluskan demi "membantu" (melanggar SOP) atau menolak ketus tanpa memberi arahan lanjutan |
| **Kelompok Rentan** | Memprioritaskan secara inklusif sesuai jalur layanan prioritas/ramah disabilitas tanpa mengabaikan ketertiban | Menyuruh antre sama rata tanpa empati atau justru membiarkan antrean lain kacau tanpa penjelasan |
| **Antrean Membludak** | Proaktif mengurai hambatan, memanfaatkan kanal digital/informasi jelas, dan berkoordinasi menambah dukungan loket | Bekerja seadanya sambil mengeluh beban kerja atau menutup layanan sebelum jam operasional berakhir |`,
      },
    ],
    quickTips: [
      'Rumus emas skor 5 Pelayanan Publik: **Ramah/Tenang + Solutif Konkret + Tetap Taat SOP**.',
      'Jika ada warga yang belum membawa syarat lengkap, opsi skor 5 tidak sekadar menolak, tetapi menjelaskan kekurangan dengan rinci dan membantu opsi penyelesaian (misal unggah daring atau daftar ulang terarah).',
      'Waspadai jebakan "terlalu baik hati sampai melanggar prosedur" (seperti mendahulukan kenalan atau meloloskan berkas tidak lengkap)—itu bukan skor 5.',
      'Utamakan aksi langsung yang Anda lakukan terlebih dahulu sebelum melempar masalah sepenuhnya ke atasan, kecuali memang di luar kewenangan Anda.',
    ],
    checklist: [
      {
        key: 'skd:tkp_pelayanan_publik:berakhlak_link',
        label: 'Memahami kaitan Pelayanan Publik dengan nilai Berorientasi Pelayanan (BerAKHLAK)',
      },
      {
        key: 'skd:tkp_pelayanan_publik:keluhan_warga',
        label: 'Menguasai pola respons skor 5 saat menghadapi warga komplain atau marah',
      },
      {
        key: 'skd:tkp_pelayanan_publik:inklusif_sop',
        label: 'Mampu menyeimbangkan empati bagi kelompok rentan dengan kepatuhan SOP dan keadilan',
      },
      {
        key: 'skd:tkp_pelayanan_publik:solusi_proaktif',
        label: 'Terbiasa memilih tindakan solutif langsung dibanding respons pasif atau defensif',
      },
    ],
    guidedExample: {
      question:
        'Anda bertugas di loket perizinan kependudukan. Menjelang jam istirahat, seorang warga lanjut usia datang dengan napas terengah karena jauh dari kecamatan terpencil, tetapi berkas surat pengantarnya masih kurang satu dokumen pendukung. Warga tersebut tampak kecewa dan mulai berbicara dengan nada tinggi karena takut harus bolak-balik. Sikap paling tepat yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Memproses permohonannya langsung tanpa dokumen pendukung tersebut sebagai bentuk rasa iba kepada lansia.',
        },
        {
          label: 'B',
          text: 'Memintanya kembali besok pagi sambil mengingatkan dengan tegas agar selalu membaca syarat sebelum datang.',
        },
        {
          label: 'C',
          text: 'Menyapa dengan ramah, mempersilakannya duduk tenang, memeriksa berkas yang sudah lengkap, lalu membantu mencarikan solusi resmi seperti menghubungi layanan desa/kanal daring agar dokumen susulan dapat dikirim hari itu juga tanpa melanggar SOP.',
        },
        {
          label: 'D',
          text: 'Mendengarkan keluhannya dengan sabar lalu mengarahkannya pulang terlebih dahulu dan menjelaskan syarat yang kurang secara rinci.',
        },
        {
          label: 'E',
          text: 'Memintanya menunggu sampai jam istirahat selesai lalu menyerahkan kasus tersebut sepenuhnya kepada petugas keamanan.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Opsi **C mendapat skor 5** karena memadukan empati tulus kepada kelompok rentan, ketenangan menghadapi nada tinggi, kepatuhan penuh pada SOP (tidak meloloskan berkas tak lengkap), sekaligus **inisiatif solutif konkret** agar warga tidak terbebani bolak-balik. Opsi D hanya bernilai 4 karena ramah dan informatif tetapi belum menawarkan jembatan solusi praktis; opsi A melanggar SOP (jebakan skor rendah); opsi B dan E terkesan kaku dan minim empati.',
    },
  },

  {
    id: 'TKP_JEJARING_KERJA',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    title: 'Jejaring Kerja',
    tagline: 'Kolaborasi lintas unit, komunikasi efektif, pembangunan kepercayaan, dan sinergi mencapai target bersama.',
    examQuota2026: '7 soal • Passing Grade TKP 166',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Kaitan BerAKHLAK & Ciri Khas Soal Jejaring Kerja',
        body: `Aspek **Jejaring Kerja** selaras dengan nilai **Kolaboratif** (dan didukung **Harmonis**) pada Core Values ASN BerAKHLAK. ASN modern tidak bekerja dalam sekat ego sektoral (silo), melainkan membangun sinergi antarpegawai, antarunit kerja, hingga lintas instansi dan mitra masyarakat.

**Ciri Khas Skenario Soal:**
- Proyek lintas divisi yang tersendat akibat miskomunikasi, anggota tim yang pasif atau berselisih paham, rotasi ke unit kerja baru, atau peluang bermitra dengan instansi lain.
- Penilaian berfokus pada kemampuan **berkomunikasi terbuka, menyatukan peran, menghargai kontribusi pihak lain, serta menjaga relasi profesional berkelanjutan**.`,
      },
      {
        heading: 'Indikator Skor 5 vs Jebakan Skor 1–3',
        body: `| Aspek Penilaian | Ciri Jawaban Skor 5 (Terbaik) | Jebakan Skor 1–3 (Hindari) |
| --- | --- | --- |
| **Konflik / Ego Sektoral** | Mengajak dialog terbuka fokus pada tujuan bersama, menyepakati pembagian peran yang jelas, dan membangun jembatan komunikasi | Saling menyalahkan antarunit, melaporkan diam-diam tanpa komunikasi, atau membiarkan konflik berlarut |
| **Masuk Unit / Tim Baru** | Proaktif memperkenalkan diri, mempelajari pola kerja tim, mendengarkan masukan senior, dan siap berkontribusi | Menunggu diajak bicara dulu, hanya bergaul dengan rekan satu angkatan, atau langsung mengkritik sistem lama |
| **Rekan Kesulitan / Pasif** | Mengajak berdiskusi untuk memahami kendalanya lalu berkolaborasi membagi dukungan agar target tim tetap tercapai | Mengambil alih semua tugas sendirian sambil kesal atau membiarkannya gagal agar terlihat unggul sendiri |
| **Relasi Mitra Eksternal** | Menjalin komunikasi profesional, saling menguntungkan secara transparan, dan tetap menjaga integritas aturan | Membangun relasi berbasis kepentingan pribadi/klik atau menutup diri dari koordinasi luar |`,
      },
    ],
    quickTips: [
      'Cari kata kunci kolaborasi aktif: **berkoordinasi**, **berdiskusi terbuka**, **menyamakan persepsi**, **sinergi lintas unit**, dan **membangun komunikasi konstruktif**.',
      'Hati-hati jebakan "pahlawan tunggal" (mengerjakan semua bagian tim sendirian)—dalam Jejaring Kerja, mengajak tim kembali bergerak bersama jauh lebih tinggi nilainya daripada bekerja solo.',
      'Saat terjadi perbedaan pendapat dalam rapat, skor 5 selalu mengarah pada musyawarah berbasis data dan tujuan organisasi, bukan memaksakan kehendak atau langsung mengalah pasif.',
      'Jejaring kerja tetap wajib profesional dan bebas KKN—menjaga relasi bukan berarti membenarkan perlakuan istimewa bagi kenalan.',
    ],
    checklist: [
      {
        key: 'skd:tkp_jejaring_kerja:berakhlak_kolaboratif',
        label: 'Memahami kaitan Jejaring Kerja dengan nilai Kolaboratif dalam BerAKHLAK',
      },
      {
        key: 'skd:tkp_jejaring_kerja:ego_sektoral',
        label: 'Mampu memilih strategi penyelesaian miskomunikasi dan ego sektoral lintas unit',
      },
      {
        key: 'skd:tkp_jejaring_kerja:adaptasi_tim_baru',
        label: 'Menguasai sikap proaktif membangun relasi profesional di lingkungan kerja baru',
      },
      {
        key: 'skd:tkp_jejaring_kerja:hindari_solo_hero',
        label: 'Menghindari jebakan kerja individualistis (solo hero) saat rekan tim mengalami hambatan',
      },
    ],
    guidedExample: {
      question:
        'Anda ditunjuk menjadi koordinator penyusunan laporan kinerja lintas bidang. Namun, perwakilan dari bidang teknis belum mengirimkan data padahal tenggat tinggal tiga hari, dan diketahui mereka merasa format laporan baru terlalu rumit serta tidak melibatkan masukan bidangnya sejak awal. Tindakan terbaik Anda adalah...',
      options: [
        {
          label: 'A',
          text: 'Langsung melaporkan keterlambatan bidang teknis kepada kepala dinas agar mereka segera diberi teguran resmi.',
        },
        {
          label: 'B',
          text: 'Menyusun sendiri perkiraan data bidang teknis dari laporan tahun lalu agar laporan selesai tepat waktu.',
        },
        {
          label: 'C',
          text: 'Segera menghubungi dan menemui perwakilan bidang teknis untuk mendengarkan kendala formatnya, menyelaraskan pemahaman bersama, serta mendampingi pengisian data agar selesai tepat waktu.',
        },
        {
          label: 'D',
          text: 'Mengirimkan surat pengingat formal berulang kali melalui surel sambil menunggu data mereka masuk.',
        },
        {
          label: 'E',
          text: 'Menyerahkan laporan apa adanya tanpa data bidang teknis dengan catatan kaki bahwa bidang tersebut tidak kooperatif.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Opsi **C mendapat skor 5** karena menyelesaikan akar masalah secara **kolaboratif dan komunikatif**: membuka ruang dialog, mendengarkan keberatan unit lain, menyelaraskan persepsi, dan memberi pendampingan konkret demi target organisasi. Opsi D hanya pasif administratif (skor 3–4); opsi A dan E memperuncing ego sektoral; opsi B melanggar akurasi data serta meniadakan kolaborasi.',
    },
  },

  {
    id: 'TKP_SOSIAL_BUDAYA',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    title: 'Sosial Budaya',
    tagline: 'Adaptasi dalam keberagaman adat, bahasa, agama, dan lintas generasi di lingkungan kerja maupun masyarakat.',
    examQuota2026: '7 soal • Passing Grade TKP 166',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Kaitan BerAKHLAK & Ciri Khas Soal Sosial Budaya',
        body: `Aspek **Sosial Budaya** mencerminkan nilai **Harmonis** dan **Adaptif** dalam Core Values ASN BerAKHLAK. Sebagai perekat dan pemersatu bangsa (UU ASN), seorang ASN harus mampu bekerja efektif di tengah keragaman suku, bahasa daerah, tradisi, keyakinan, status sosial, serta perbedaan gaya kerja lintas generasi (senior vs generasi muda).

**Ciri Khas Skenario Soal:**
- Penempatan kerja di daerah baru yang berbeda adat, bahasa, atau kebiasaan lokal.
- Perbedaan gaya komunikasi antarrekan kerja lintas daerah atau lintas generasi (misal senior terbiasa formal tatap muka, junior terbiasa serba cepat digital).
- Pelaksanaan program pemerintah di masyarakat yang menemui resistensi budaya lokal.`,
      },
      {
        heading: 'Indikator Skor 5 vs Jebakan Skor 1–3',
        body: `| Aspek Penilaian | Ciri Jawaban Skor 5 (Terbaik) | Jebakan Skor 1–3 (Hindari) |
| --- | --- | --- |
| **Penempatan Daerah Baru** | Menghormati kearifan lokal, aktif belajar adat/bahasa setempat, dan menyesuaikan pendekatan komunikasi tanpa mengorbankan integritas | Membanding-bandingkan dengan daerah asal, merasa paling modern, atau membatasi pergaulan hanya dengan sesama perantau |
| **Resistensi Budaya Warga** | Menggandeng tokoh adat/masyarakat, berdialog persuasif, dan mengemas program pemerintah selaras kearifan lokal | Memaksakan aturan sepihak secara kaku atau langsung menghentikan program tanpa pendekatan sosial |
| **Perbedaan Lintas Generasi** | Saling menghargai pengalaman senior dan gagasan junior, menjembatani perbedaan gaya kerja secara santun | Meremehkan senior yang lamban digital atau menganggap remeh ide pegawai baru |
| **Tradisi vs Prinsip Hukum** | Tetap sopan dan menghormati adat, tetapi menolak secara halus dan berprinsip apabila ada praktik yang melanggar hukum/etika ASN | Mengikuti praktik melanggar aturan demi "menghargai tradisi" atau menghina adat setempat secara frontal |`,
      },
    ],
    quickTips: [
      'Pola skor 5 Sosial Budaya selalu memuat sikap **terbuka, menghargai kearifan lokal, adaptif, dan menjembatani perbedaan secara persuasif**.',
      'Saat bertugas di masyarakat yang memegang kuat tradisi, melibatkan **tokoh adat, tokoh agama, atau tokoh masyarakat** adalah strategi komunikasi sosial yang sangat dihargai.',
      'Bedakan **Sosial Budaya** (adaptasi keragaman adat, bahasa, lintas generasi) dengan **Anti-Radikalisme** (pencegahan intoleransi ekstrem, ujaran kebencian, dan paham anti-Pancasila).',
      'Menghormati adat lokal tidak berarti berkompromi dengan pelanggaran hukum atau diskriminasi layanan.',
    ],
    checklist: [
      {
        key: 'skd:tkp_sosial_budaya:berakhlak_harmonis',
        label: 'Memahami kaitan Sosial Budaya dengan nilai Harmonis dan Adaptif (BerAKHLAK)',
      },
      {
        key: 'skd:tkp_sosial_budaya:adaptasi_lokal',
        label: 'Menguasai strategi adaptasi saat ditempatkan di daerah dengan bahasa dan adat berbeda',
      },
      {
        key: 'skd:tkp_sosial_budaya:lintas_generasi',
        label: 'Mampu menjembatani perbedaan gaya kerja rekan senior dan generasi muda secara santun',
      },
      {
        key: 'skd:tkp_sosial_budaya:pendekatan_persuasif',
        label: 'Mengutamakan dialog dan pelibatan tokoh lokal dalam menyosialisasikan kebijakan publik',
      },
    ],
    guidedExample: {
      question:
        'Anda baru ditempatkan sebagai penyuluh di wilayah pedalaman yang masyarakatnya sangat menjunjung tinggi adat musyawarah lokal. Sebagian warga awalnya enggan mengikuti program pencatatan administrasi modern yang Anda bawa karena menganggapnya rumit dan tidak sesuai kebiasaan lama. Langkah paling efektif yang Anda lakukan adalah...',
      options: [
        {
          label: 'A',
          text: 'Menjelaskan dengan tegas bahwa warga yang tidak mendaftar akan kehilangan hak atas seluruh layanan pemerintah.',
        },
        {
          label: 'B',
          text: 'Mendekati tokoh adat dan tokoh masyarakat setempat terlebih dahulu, mendengarkan kekhawatiran warga, lalu menyosialisasikan manfaat program dengan bahasa yang sederhana dan selaras nilai lokal.',
        },
        {
          label: 'C',
          text: 'Menunda seluruh pelaksanaan program sampai masyarakat dengan sendirinya datang ke kantor meminta dilayani.',
        },
        {
          label: 'D',
          text: 'Mengirimkan brosur panduan berbahasa formal ke setiap rumah lalu mencatat warga yang menolak untuk dilaporkan.',
        },
        {
          label: 'E',
          text: 'Meminta pindah tugas ke wilayah perkotaan yang masyarakatnya sudah melek administrasi digital.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Opsi **B mendapat skor 5** karena menunjukkan kepekaan sosial budaya, kerendahan hati untuk belajar dan mendengar, serta strategi adaptif-persuasif dengan menggandeng tokoh adat setempat. Opsi A dan D bersifat top-down dan berpotensi memperbesar penolakan; opsi C pasif; opsi E menunjukkan ketidakmampuan beradaptasi sebagai ASN perekat bangsa.',
    },
  },

  {
    id: 'TKP_TIK',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    title: 'Teknologi Informasi & Komunikasi',
    tagline: 'Transformasi kerja digital, pemanfaatan AI secara etis (2026), dan keamanan siber ASN.',
    examQuota2026: '8 soal • Passing Grade TKP 166',
    editionNote: 'KepmenPANRB 674/2026 • Etika AI & Keamanan Siber',
    summarySections: [
      {
        heading: 'Kaitan BerAKHLAK & Pembaruan Konteks TIK 2026',
        body: `Aspek **TIK** terhubung erat dengan nilai **Adaptif** dan **Kompeten** (serta **Loyal** dalam menjaga kerahasiaan data). Pada kisi-kisi **CPNS 2026**, konteks TIK berkembang melampaui sekadar mau memakai aplikasi perkantoran menuju **pemanfaatan kecerdasan buatan (AI) secara etis** dan **keamanan siber (cyber hygiene)** ASN:

- **Adaptasi Sistem Digital:** Antusias mempelajari aplikasi baru instansi (SPBE/e-office), memanfaatkan fitur otomatisasi untuk efisiensi, dan bersedia mendampingi rekan yang kesulitan.
- **Etika Pemanfaatan AI Generatif (2026):** AI boleh digunakan sebagai **alat bantu draf atau analisis awal**, tetapi ASN **wajib memverifikasi fakta/regulasi** (mencegah halusinasi AI), **dilarang mengunggah data rahasia negara atau data pribadi warga (NIK/dokumen sensitif)** ke layanan AI publik, dan tetap memegang penuh tanggung jawab atas hasil akhir.
- **Keamanan Siber ASN:** Menggunakan kata sandi kuat + autentikasi dua faktor (2FA), waspada tautan phishing, tidak memakai Wi-Fi publik tanpa pengaman untuk akses sistem dinas, serta segera melapor ke tim IT/CSIRT bila menemukan indikasi peretasan.`,
      },
      {
        heading: 'Indikator Skor 5 vs Jebakan Skor 1–3',
        body: `| Aspek Penilaian | Ciri Jawaban Skor 5 (Terbaik) | Jebakan Skor 1–3 (Hindari) |
| --- | --- | --- |
| **Aplikasi / Sistem Baru** | Proaktif mempelajari panduan, menguji coba untuk meningkatkan efisiensi kerja, dan membantu rekan yang belum paham | Menolak beralih dari cara manual, menunggu pelatihan resmi baru mau menyentuh sistem, atau mengeluh ribet |
| **Penggunaan AI di Kantor** | Memanfaatkan AI secara bijak tanpa memasukkan data rahasia/pribadi, lalu menyunting dan memverifikasi keakuratan hasilnya | Menempelkan data pribadi warga/dokumen rahasia ke AI publik atau menyalin mentah output AI tanpa pengecekan |
| **Insiden Keamanan Siber** | Tidak mengeklik tautan mencurigakan, langsung memverifikasi lewat kanal resmi, dan melapor ke tim IT/keamanan informasi | Mengeklik tautan untuk "mengecek dulu", mengabaikan peringatan keamanan, atau membagikan akun/OTP kepada rekan |
| **Gangguan Sistem Layanan** | Segera berkoordinasi dengan tim IT, memberi informasi transparan kepada pengguna, dan menyiapkan prosedur cadangan sesuai SOP | Berhenti bekerja total sambil menunggu sistem pulih sendiri tanpa memberi kepastian kepada publik |`,
      },
    ],
    quickTips: [
      'Prinsip emas AI untuk ASN 2026: **Manfaatkan untuk efisiensi, JANGAN unggah data rahasia/pribadi warga ke AI publik, dan SELALU verifikasi hasil akhir secara mandiri**.',
      'Pada kasus rekan senior yang kesulitan memakai aplikasi baru, skor 5 selalu menggabungkan kesabaran membimbing (transfer pengetahuan) agar mereka mandiri—bukan mengambil alih kerjaannya terus-menerus.',
      'Menjaga kredensial akun dinas (tidak berbagi password/OTP meski kepada rekan satu tim) adalah syarat mutlak keamanan siber.',
      'Solusi TIK terbaik selalu relevan dengan tujuan efisiensi layanan publik, bukan sekadar memakai teknologi canggih yang tidak sesuai kebutuhan atau melanggar kebijakan IT instansi.',
    ],
    checklist: [
      {
        key: 'skd:tkp_tik:berakhlak_adaptif',
        label: 'Memahami kaitan aspek TIK dengan nilai Adaptif dan Kompeten (BerAKHLAK)',
      },
      {
        key: 'skd:tkp_tik:adopsi_spbe',
        label: 'Siap mengadopsi sistem digital instansi sekaligus membimbing rekan kerja yang kesulitan',
      },
      {
        key: 'skd:tkp_tik:etika_ai_2026',
        label: 'Menguasai prinsip Etika AI ASN 2026 (verifikasi akurasi & larangan unggah data sensitif ke AI publik)',
      },
      {
        key: 'skd:tkp_tik:keamanan_siber',
        label: 'Menerapkan cyber hygiene (anti-phishing, jaga akun/OTP, lapor insiden ke tim IT/CSIRT)',
      },
    ],
    guidedExample: {
      question:
        'Untuk mempercepat penyusunan ringkasan hasil audit internal yang memuat daftar identitas lengkap pegawai dan temuan keuangan sensitif, seorang rekan menyarankan agar seluruh file laporan diunggah langsung ke layanan chatbot AI publik agar ringkasannya selesai dalam dua menit. Sikap paling tepat yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Menyetujui usulan tersebut karena penggunaan AI merupakan bentuk adaptasi teknologi agar pekerjaan selesai cepat.',
        },
        {
          label: 'B',
          text: 'Menolak penggunaan segala bentuk teknologi AI di kantor dan kembali mengerjakan seluruh pengolahan data secara manual tanpa alat bantu digital.',
        },
        {
          label: 'C',
          text: 'Mengingatkan rekan bahwa mengunggah dokumen sensitif dan data pribadi ke AI publik melanggar keamanan informasi; mengusulkan penggunaan alat resmi instansi atau menganonimkan kerangka umum saja serta tetap memverifikasi manual seluruh isi ringkasan.',
        },
        {
          label: 'D',
          text: 'Mengunggah dokumen tersebut ke AI publik menggunakan akun pribadi agar tidak tercatat pada jaringan kantor.',
        },
        {
          label: 'E',
          text: 'Membiarkan rekan melakukannya sendiri asalkan nama Anda tidak dicantumkan dalam berkas laporan.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Opsi **C mendapat skor 5** karena memadukan **literasi keamanan siber dan etika AI 2026** secara seimbang: melindungi data pribadi/rahasia instansi, tetap adaptif melalui solusi aman yang diizinkan (alat resmi atau data teranonimkan), dan menjaga akuntabilitas lewat verifikasi mandiri. Opsi A dan D membahayakan kerahasiaan data negara (skor 1–2); opsi B anti-teknologi; opsi E membiarkan pelanggaran keamanan data terjadi di tim.',
    },
  },

  {
    id: 'TKP_PROFESIONALISME',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    title: 'Profesionalisme',
    tagline: 'Tanggung jawab tuntas, ketelitian, orientasi mutu, manajemen prioritas, dan integritas kinerja.',
    examQuota2026: '8 soal • Passing Grade TKP 166',
    editionNote: 'KepmenPANRB 674/2026',
    summarySections: [
      {
        heading: 'Kaitan BerAKHLAK & Ciri Khas Soal Profesionalisme',
        body: `Aspek **Profesionalisme** merupakan perwujudan nilai **Akuntabel**, **Kompeten**, dan **Loyal** dalam Core Values ASN BerAKHLAK. Soal ini mengukur konsistensi Anda dalam menjaga mutu pekerjaan, ketepatan waktu, objektivitas, dan pemisahan tegas antara urusan pribadi dengan kepentingan dinas.

**Ciri Khas Skenario Soal:**
- Tumpukan tugas mendesak dengan tenggat bersamaan (dilema manajemen prioritas).
- Benturan antara urusan keluarga/pribadi yang tidak darurat dengan agenda dinas penting.
- Penemuan kesalahan dalam laporan sendiri atau rekan, maupun tawaran jalan pintas untuk mempercepat pekerjaan.
- Kesempatan pengembangan diri atau rotasi tugas baru di luar zona nyaman.`,
      },
      {
        heading: 'Indikator Skor 5 vs Jebakan Skor 1–3',
        body: `| Aspek Penilaian | Ciri Jawaban Skor 5 (Terbaik) | Jebakan Skor 1–3 (Hindari) |
| --- | --- | --- |
| **Tenggat Bersamaan** | Memetakan prioritas berdasarkan urgensi dan dampak, menyusun jadwal terukur, dan berkomunikasi proaktif bila butuh penyelarasan | Mengerjakan acak secara terburu-buru hingga banyak salah atau langsung mengeluh beban kerja tak adil |
| **Dilema Pribadi vs Dinas** | Memenuhi tanggung jawab dinas secara penuh; bila kondisi darurat benar-benar memaksa, menempuh prosedur izin resmi dan menyiapkan serah terima tugas | Meninggalkan kantor tanpa izin, menitip presensi, atau membawa konflik pribadi merusak kinerja tim |
| **Kesalahan Kerja** | Mengakui dengan jujur tanpa mencari kambing hitam, segera memperbaiki sampai tuntas, dan membuat pencegahan agar tidak terulang | Menutupi kesalahan berharap tidak ketahuan atau menyalahkan sistem/rekan lain |
| **Standar Mutu & Aturan** | Konsisten menjaga ketelitian dan kepatuhan prosedur meski tidak diawasi atasan | Memilih jalan pintas asalkan "cepat beres" atau bekerja giat hanya ketika dinilai pimpinan |`,
      },
    ],
    quickTips: [
      'Gunakan matriks prioritas: **Penting & Mendesak** dikerjakan dulu, bukan yang paling mudah atau paling disukai.',
      'Jika soal menyinggung kesalahan pribadi, opsi skor 5 selalu terdiri dari 3 unsur: **akui jujur + perbaiki cepat + evaluasi pencegahan**.',
      'Pada dilema tugas mendadak di luar jam kerja vs rencana liburan/acara non-darurat, profesionalisme ASN menempatkan kepentingan dinas/publik sebagai prioritas utama dengan tetap menjaga komunikasi baik kepada keluarga.',
      'Jangan terkecoh opsi yang sekadar "bekerja lembur tanpa strategi"—pilihan terbaik tetap memadukan kerja keras dengan perencanaan cerdas dan ketelitian.',
    ],
    checklist: [
      {
        key: 'skd:tkp_profesionalisme:berakhlak_akuntabel',
        label: 'Memahami kaitan Profesionalisme dengan nilai Akuntabel dan Kompeten (BerAKHLAK)',
      },
      {
        key: 'skd:tkp_profesionalisme:prioritas_tenggat',
        label: 'Mampu menentukan skala prioritas saat menghadapi beberapa tugas mendesak sekaligus',
      },
      {
        key: 'skd:tkp_profesionalisme:batas_pribadi_dinas',
        label: 'Menjaga objektivitas dan pemisahan tegas antara urusan pribadi dan kewajiban dinas',
      },
      {
        key: 'skd:tkp_profesionalisme:tanggung_jawab_kesalahan',
        label: 'Menguasai pola respons bertanggung jawab saat menemukan kesalahan kerja atau audit',
      },
    ],
    guidedExample: {
      question:
        'Sesaat sebelum rapat evaluasi anggaran dimulai, Anda menemukan kekeliruan perhitungan pada salah satu tabel data yang Anda susun kemarin, padahal berkas tersebut sudah dibagikan ke meja pimpinan. Tindakan paling profesional yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Berdiam diri berharap pimpinan tidak menyadari selisih angka tersebut karena rapat hanya berlangsung singkat.',
        },
        {
          label: 'B',
          text: 'Segera mengakui kekeliruan secara terbuka kepada pimpinan sebelum pembahasan masuk ke tabel tersebut, menyampaikan angka koreksi yang sudah diverifikasi, dan memastikan pembaruan berkas didistribusikan.',
        },
        {
          label: 'C',
          text: 'Menyalahkan staf penginput data awal agar reputasi Anda sebagai penyusun laporan tetap terjaga.',
        },
        {
          label: 'D',
          text: 'Menunggu rapat selesai seluruhnya baru mengirimkan revisi lewat pesan singkat tanpa penjelasan di forum.',
        },
        {
          label: 'E',
          text: 'Meminta rapat ditunda ke minggu depan dengan alasan teknis agar Anda punya waktu menyusun ulang secara diam-diam.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Opsi **B mendapat skor 5** karena mencerminkan **akuntabilitas dan integritas profesional** tingkat tertinggi: jujur mengakui kesalahan sebelum memicu keputusan anggaran yang keliru, langsung hadir dengan koreksi terverifikasi, dan bertanggung jawab memperbarui dokumen. Opsi D berisiko membuat keputusan rapat diambil dari data salah (skor 3); opsi A, C, dan E menghindari tanggung jawab (skor 1–2).',
    },
  },

  {
    id: 'TKP_ANTI_RADIKALISME',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    title: 'Anti Radikalisme',
    tagline: 'Moderasi beragama, deteksi dini intoleransi & ujaran kebencian, serta keteguhan menjaga Pancasila dan NKRI.',
    examQuota2026: '7 soal • Passing Grade TKP 166',
    editionNote: 'Wajib mulai CPNS 2021–2026',
    summarySections: [
      {
        heading: 'Kaitan BerAKHLAK & Empat Indikator Moderasi Beragama',
        body: `Aspek **Anti Radikalisme** diperkenalkan sejak CPNS 2021 hingga 2026 dan menjadi cerminan nilai **Loyal** serta **Harmonis** dalam Core Values ASN BerAKHLAK. Fokus utamanya adalah memastikan ASN menjadi garda terdepan penjaga Pancasila, UUD 1945, NKRI, dan kerukunan umat.

Kementerian Agama dan pemerintah merumuskan **4 Indikator Moderasi Beragama** yang sering menjadi ruh soal:
- **Komitmen Kebangsaan:** Menerima Pancasila dan UUD 1945 sebagai kesepakatan final berbangsa, tidak mempertentangkan ajaran agama dengan konstitusi negara.
- **Toleransi:** Menghormati kebebasan keyakinan dan hak beribadah pemeluk agama/kepercayaan lain tanpa diskriminasi.
- **Anti-Kekerasan:** Menolak segala bentuk paksaan, persekusi, atau perubahan tatanan sosial-politik dengan cara kekerasan.
- **Penerimaan terhadap Tradisi Lokal:** Ramah terhadap kebudayaan lokal yang tidak bertentangan dengan nilai kemanusiaan dan hukum.`,
      },
      {
        heading: 'Indikator Skor 5 vs Jebakan Skor 1–3',
        body: `| Aspek Penilaian | Ciri Jawaban Skor 5 (Terbaik) | Jebakan Skor 1–3 (Hindari) |
| --- | --- | --- |
| **Konten Intoleran di Grup Kerja** | Mengingatkan dengan santun dan tegas berbasis etika ASN/Pancasila, meluruskan dengan pesan moderasi, serta melapor ke atasan/unit pengawasan jika berulang | Ikut menyebarkan, diam membiarkan karena "takut merusak pertemanan", atau membalas dengan cacian emosional |
| **Rekan Terpapar Paham Eksklusif** | Mengajak berdialog persuasif dengan pendekatan humanis, merangkul dalam kegiatan inklusif, dan berkoordinasi dengan pimpinan/pembina kepegawaian | Langsung mengucilkan atau menuduh tanpa klarifikasi, atau justru membenarkan narasi anti-NKRI tersebut |
| **Layanan & Pergaulan Lintas Iman** | Melayani dan bekerja sama secara setara dengan semua warga/rekan tanpa membedakan keyakinan | Menolak bekerja dalam satu tim dengan rekan berbeda agama atau mempersulit izin kegiatan kelompok tertentu |
| **Ajakan Organisasi Terlarang** | Menolak tegas tanpa kompromi, berpegang pada sumpah setia ASN terhadap Pancasila & NKRI, dan melapor lewat jalur resmi bila terindikasi perekrutan | Ikut menghadiri "sekadar melihat-lihat" atau merahasiakan adanya perekrutan paham ekstrem di instansi |`,
      },
    ],
    quickTips: [
      'Ingat formula skor 5 Anti-Radikalisme: **Tegas Menolak Paham Ekstrem + Pendekatan Dialog/Edukasi Damai + Koordinasi Jalur Resmi (Atasan/Pembina)**.',
      'Sikap **diam/pasif** saat melihat penyebaran ujaran kebencian atau paham anti-Pancasila di lingkungan kantor selalu mendapat skor rendah (bukan sikap aman!).',
      'Hindari juga opsi yang terlalu emosional/represif sendiri (mempermalukan di depan umum atau main hakim sendiri)—tindakan ASN harus terukur, humanis, namun tidak kompromistis terhadap ideologi yang merongrong NKRI.',
      'Di ruang digital/media sosial, ASN wajib menyaring informasi (tabayyun/cek fakta) dan tidak menyukai, mengomentari positif, atau membagikan konten bermuatan SARA.',
    ],
    checklist: [
      {
        key: 'skd:tkp_anti_radikalisme:moderasi_beragama',
        label: 'Memahami 4 indikator Moderasi Beragama dan kaitannya dengan nilai Loyal & Harmonis',
      },
      {
        key: 'skd:tkp_anti_radikalisme:konten_sara_digital',
        label: 'Menguasai langkah terukur saat menemukan ujaran kebencian atau konten intoleran di grup kerja',
      },
      {
        key: 'skd:tkp_anti_radikalisme:deteksi_dini_rekan',
        label: 'Mampu membedakan pendekatan persuasif-koordinatif dari sikap pasif maupun main hakim sendiri',
      },
      {
        key: 'skd:tkp_anti_radikalisme:komitmen_pancasila',
        label: 'Meneguhkan prinsip anti-kompromi terhadap ajakan paham atau organisasi yang menolak Pancasila/NKRI',
      },
    ],
    guidedExample: {
      question:
        'Dalam grup percakapan resmi antarpegawai bidang Anda, seorang rekan mulai rutin meneruskan video ceramah yang merendahkan pemeluk agama lain dan menyebut sistem pemerintahan berdasarkan Pancasila tidak layak ditaati. Beberapa pegawai lain tampak tidak nyaman tetapi memilih diam. Sikap paling tepat yang Anda lakukan adalah...',
      options: [
        {
          label: 'A',
          text: 'Ikut diam dan keluar dari grup agar tidak terlibat konflik dengan rekan tersebut.',
        },
        {
          label: 'B',
          text: 'Menegur rekan tersebut dengan kata-kata keras di grup lalu menyebarkan tangkapan layarnya ke media sosial publik agar viral.',
        },
        {
          label: 'C',
          text: 'Mengingatkan secara santun namun tegas bahwa grup dinas terikat kode etik ASN dan nilai Pancasila, mengajak berdiskusi secara pribadi dengan pendekatan persuasif, serta melaporkan kepada atasan/unit pembina kepegawaian bila perilaku berlanjut.',
        },
        {
          label: 'D',
          text: 'Menghormati unggahan tersebut sebagai bagian dari kebebasan berpendapat yang dijamin undang-undang.',
        },
        {
          label: 'E',
          text: 'Mengajak rekan-rekan lain untuk memboikot dan tidak lagi bekerja sama dalam tugas kantor dengan pegawai tersebut.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Opsi **C mendapat skor 5** karena menunjukkan ketegasan ideologis ASN tanpa kehilangan kecerdasan sosial: menolak konten intoleran dan anti-Pancasila secara **santun namun tegas**, menempuh **dialog persuasif**, serta memakai **mekanisme pembinaan resmi instansi**. Opsi A dan D pasif/permisif terhadap radikalisme (skor 1–2); opsi B melanggar etika penyelesaian internal (memviralkan); opsi E memicu perpecahan kerja tanpa jalur pembinaan.',
    },
  },
];
