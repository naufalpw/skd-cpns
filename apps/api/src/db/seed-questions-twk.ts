import type { SeedQuestion } from './seed-data';

export const TWK_SEED_QUESTIONS: SeedQuestion[] = [
  // --- NASIONALISME (4) ---
  {
    seedKey: 'TWK-NAS-01',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Makna strategis ikrar Sumpah Pemuda 28 Oktober 1928 dalam perjalanan pembentukan identitas kebangsaan Indonesia adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Sumpah Pemuda 1928 menandai pergeseran perjuangan dari yang bersifat kedaerahan dan primordial menjadi gerakan kebangsaan yang terintegrasi melalui pengakuan satu tanah air, satu bangsa, dan satu bahasa persatuan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengikat keragaman suku dan kedaerahan ke dalam satu kesadaran berbangsa serta berbahasa persatuan',
        scoreWeight: 5,
        rationale: 'Tepat — merangkum esensi Sumpah Pemuda sebagai konsolidasi identitas nasional lintas daerah.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menghapus penggunaan seluruh bahasa daerah dalam komunikasi masyarakat sehari-hari',
        scoreWeight: 0,
        rationale: 'Keliru — bahasa Indonesia sebagai bahasa persatuan tidak menghapus pelestarian bahasa daerah (Pasal 32 ayat 2 UUD 1945).',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menetapkan susunan kabinet pemerintahan Indonesia sebelum proklamasi kemerdekaan',
        scoreWeight: 0,
        rationale: 'Keliru — susunan pemerintahan baru dibahas oleh PPKI pada Agustus 1945.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Membatasi peran organisasi kepemudaan hanya pada bidang kesenian dan olahraga',
        scoreWeight: 0,
        rationale: 'Keliru — Sumpah Pemuda justru memperluas peran pemuda pada persatuan politik dan kebangsaan.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menyeragamkan adat istiadat seluruh wilayah Nusantara agar identik satu sama lain',
        scoreWeight: 0,
        rationale: 'Keliru — nasionalisme Indonesia mengakui kemajemukan (Bhinneka Tunggal Ika), bukan penyeragaman adat.',
      },
    ],
  },
  {
    seedKey: 'TWK-NAS-02',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Di tengah keterbukaan perdagangan global, wujud sikap nasionalisme konstruktif yang tepat bagi seorang Aparatur Sipil Negara adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Nasionalisme konstruktif (bukan chauvinisme sempit) diwujudkan dengan memprioritaskan produk dalam negeri dan penguatan daya saing UMKM sambil tetap terbuka terhadap inovasi dan transfer teknologi yang bermanfaat bagi kemajuan bangsa.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Menolak seluruh kerja sama teknologi dengan negara lain demi menjaga kemandirian',
        scoreWeight: 0,
        rationale: 'Keliru — sikap isolasionis menghambat kemajuan teknologi dan bukan ciri nasionalisme terbuka.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mendorong penggunaan dan peningkatan mutu produk UMKM dalam negeri sembari terbuka pada transfer teknologi',
        scoreWeight: 5,
        rationale: 'Tepat — memadukan keberpihakan pada ekonomi nasional (P3DN/TKDN) dengan keterbukaan adaptif.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Mengutamakan barang impor untuk seluruh pengadaan kantor karena dianggap selalu lebih unggul',
        scoreWeight: 0,
        rationale: 'Keliru — bertentangan dengan kebijakan Peningkatan Penggunaan Produk Dalam Negeri (P3DN).',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Melarang masyarakat mempelajari bahasa asing agar identitas nasional tidak luntur',
        scoreWeight: 0,
        rationale: 'Keliru — penguasaan bahasa asing justru mendukung diplomasi dan daya saing global tanpa melunturkan jati diri.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menganggap budaya bangsa sendiri paling tinggi sehingga tidak perlu menghormati budaya negara lain',
        scoreWeight: 0,
        rationale: 'Keliru — merupakan sikap chauvinisme yang bertentangan dengan sila Kemanusiaan yang Adil dan Beradab.',
      },
    ],
  },
  {
    seedKey: 'TWK-NAS-03',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Dalam pengadaan perlengkapan operasional di instansi daerah, panitia dihadapkan pada dua pilihan: produk dalam negeri bersertifikat TKDN yang memenuhi spesifikasi teknis dengan harga sedikit lebih tinggi, atau produk impor lebih murah yang belum memiliki layanan purnajual lokal. Keputusan yang paling mencerminkan semangat nasionalisme ekonomi adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Sesuai kebijakan afirmasi Produk Dalam Negeri (P3DN), apabila produk lokal dengan TKDN memenuhi spesifikasi dan ketentuan preferensi harga dalam regulasi pengadaan, memilih produk dalam negeri menggerakkan industri nasional, menjaga keberlanjutan layanan purnajual, dan memperkuat kemandirian ekonomi bangsa.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Memilih produk dalam negeri bersertifikat TKDN sesuai ketentuan preferensi harga dan standar spesifikasi',
        scoreWeight: 5,
        rationale: 'Tepat — selaras dengan regulasi P3DN, menjaga kualitas teknis, sekaligus memberdayakan industri nasional.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Memilih produk impor termurah semata-mata agar sisa anggaran terlihat besar di akhir tahun',
        scoreWeight: 0,
        rationale: 'Keliru — mengabaikan keberpihakan produk nasional serta risiko biaya pemeliharaan tanpa layanan purnajual lokal.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Membatalkan pengadaan hingga seluruh produsen lokal menurunkan harga di bawah harga impor',
        scoreWeight: 0,
        rationale: 'Keliru — menunda kebutuhan operasional pelayanan publik dan tidak menggunakan instrumen preferensi harga resmi.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Membeli produk impor lalu mengganti label kemasannya agar tampak seperti buatan dalam negeri',
        scoreWeight: 0,
        rationale: 'Keliru — melanggar hukum, etika integritas, dan merupakan manipulasi informasi pengadaan.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Memecah paket pengadaan secara tidak wajar agar terhindar dari kewajiban verifikasi TKDN',
        scoreWeight: 0,
        rationale: 'Keliru — pemecahan paket untuk menghindari aturan melanggar ketentuan pengadaan barang dan jasa pemerintah.',
      },
    ],
  },
  {
    seedKey: 'TWK-NAS-04',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Menjelang agenda demokrasi nasional, marak narasi di media sosial yang mempertentangkan identitas kedaerahan dan asal-usul kelompok masyarakat sehingga memicu ketegangan sosial. Peran ASN sebagai perekat dan pemersatu bangsa dalam situasi tersebut adalah...',
    shuffleOptions: true,
    difficulty: 'hard',
    explanation:
      'UU ASN menegaskan fungsi ASN sebagai perekat dan pemersatu bangsa. ASN wajib menjaga netralitas, tidak menyebarkan sentimen primordial, mengedepankan komunikasi publik yang menyejukkan berbasis fakta, serta menjamin pelayanan publik tetap setara bagi semua golongan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Ikut membela kelompok daerah asalnya di kolom komentar agar marwah daerah tidak direndahkan',
        scoreWeight: 0,
        rationale: 'Keliru — memperkeruh polarisasi primordial dan melanggar netralitas serta peran pemersatu ASN.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menjaga netralitas, menyebarkan pesan persatuan berbasis fakta, dan memastikan pelayanan publik tetap adil tanpa diskriminasi',
        scoreWeight: 5,
        rationale: 'Tepat — mencerminkan fungsi ASN sebagai perekat bangsa sekaligus penjaga kualitas pelayanan publik yang imparsial.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menutup seluruh kanal informasi resmi instansi sampai situasi politik kembali tenang',
        scoreWeight: 0,
        rationale: 'Keliru — menghambat hak informasi publik dan justru membuka ruang lebih lebar bagi hoaks.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menghindari interaksi dengan masyarakat dari daerah yang sedang berkonflik narasi di media sosial',
        scoreWeight: 0,
        rationale: 'Keliru — bersikap diskriminatif dan bertentangan dengan sumpah jabatan ASN.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Mengeluarkan pernyataan pribadi yang menyudutkan salah satu kelompok demi meredam kegaduhan',
        scoreWeight: 0,
        rationale: 'Keliru — memihak dan menyudutkan kelompok warga justru merusak persatuan nasional.',
      },
    ],
  },

  // --- INTEGRITAS (4) ---
  {
    seedKey: 'TWK-INT-01',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Saat bertugas sebagai anggota pokja pemilihan pengadaan barang dan jasa, Raka mendapati salah satu penyedia yang mendaftar adalah perusahaan milik saudara kandungnya. Tindakan berintegritas yang wajib dilakukan Raka adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Prinsip pencegahan konflik kepentingan mengharuskan pejabat/panitia mengungkapkan hubungan afiliasi secara transparan kepada atasan/pejabat berwenang dan menarik diri dari proses evaluasi paket tersebut agar objektivitas dan akuntabilitas pengadaan tetap terjaga.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Tetap menilai secara diam-diam sambil berjanji dalam hati untuk bersikap objektif',
        scoreWeight: 0,
        rationale: 'Keliru — potensi konflik kepentingan tetap ada dan merusak kepercayaan publik walau berniat objektif.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Meminta perusahaan saudaranya mengganti nama pendaftar agar tidak diketahui peserta lain',
        scoreWeight: 0,
        rationale: 'Keliru — merupakan persekongkolan dan rekayasa dokumen pengadaan yang melanggar hukum.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Melaporkan potensi konflik kepentingan secara tertulis kepada atasan berwenang dan mengundurkan diri dari evaluasi paket tersebut',
        scoreWeight: 5,
        rationale: 'Tepat — memenuhi asas keterbukaan, pencegahan konflik kepentingan, dan menjaga integritas keputusan.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Langsung menggugurkan perusahaan saudaranya tanpa dasar dokumen evaluasi yang sah',
        scoreWeight: 0,
        rationale: 'Keliru — keputusan diskriminatif tanpa dasar evaluasi tetap melanggar prinsip keadilan pengadaan.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menyerahkan seluruh keputusan kepada anggota lain tanpa mencatatkan adanya hubungan keluarga',
        scoreWeight: 0,
        rationale: 'Keliru — tidak transparan; deklarasi konflik kepentingan harus tercatat resmi.',
      },
    ],
  },
  {
    seedKey: 'TWK-INT-02',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Setelah layanan perizinan selesai tepat waktu, seorang pemohon menitipkan parsel mewah di meja resepsionis yang ditujukan khusus kepada petugas verifikasi sebagai ucapan terima kasih. Berdasarkan prinsip pengendalian gratifikasi ASN, sikap yang paling tepat adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pemberian yang berhubungan dengan jabatan dan berlawanan dengan kewajiban termasuk gratifikasi. ASN wajib menolak secara santun; apabila barang telah terlanjur diterima/dititipkan tanpa diketahui sebelumnya, wajib melaporkannya ke Unit Pengendalian Gratifikasi (UPG) atau KPK paling lambat 30 hari kerja.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Menerima parsel tersebut karena layanan sudah selesai dan tidak diminta sebelumnya',
        scoreWeight: 0,
        rationale: 'Keliru — pemberian terkait jabatan tetap tergolong gratifikasi meski diberikan sesudah layanan dan tanpa diminta.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Membagikan isi parsel kepada seluruh rekan satu ruangan agar tidak dinikmati sendiri',
        scoreWeight: 0,
        rationale: 'Keliru — membagikan barang gratifikasi tanpa pelaporan tidak menghapus pelanggaran etika/hukum.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menyimpannya di gudang kantor sampai pemohon datang kembali suatu saat nanti',
        scoreWeight: 0,
        rationale: 'Keliru — membiarkan tanpa mekanisme pengembalian jelas atau pelaporan UPG/KPK melanggar prosedur.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Mengembalikan secara santun bila memungkinkan atau segera melaporkannya kepada UPG/KPK maksimal dalam 30 hari kerja',
        scoreWeight: 5,
        rationale: 'Tepat — sesuai amanat UU Tipikor Pasal 12B dan pedoman pengendalian gratifikasi ASN.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menyumbangkan parsel langsung ke pihak luar tanpa membuat pencatatan maupun pelaporan',
        scoreWeight: 0,
        rationale: 'Keliru — status kepemilikan barang gratifikasi ditetapkan oleh KPK/UPG setelah dilaporkan, bukan diputuskan sepihak.',
      },
    ],
  },
  {
    seedKey: 'TWK-INT-03',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2024', '2026'],
    stem: 'Anda menemukan ketidaksesuaian mencolok antara realisasi fisik kegiatan lapangan dan laporan pertanggungjawaban keuangan yang disusun oleh bendahara kegiatan, dan Anda diminta ikut menandatangani berita acara serah terima. Tindakan yang mencerminkan integritas ASN adalah...',
    shuffleOptions: true,
    difficulty: 'hard',
    explanation:
      'Integritas berarti konsistensi antara kebenaran fakta, aturan hukum, dan tindakan nyata meski menghadapi tekanan rekan kerja. Menolak menandatangani dokumen fiktif, meminta verifikasi serta perbaikan berdasarkan bukti sah, dan melaporkan melalui saluran pengawasan internal (SPIP/APIP/whistleblowing) bila ditemukan kesengajaan merupakan langkah tepat.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Tetap menandatangani demi menjaga solidaritas tim sambil meminta bendahara berhati-hati lain kali',
        scoreWeight: 0,
        rationale: 'Keliru — turut mengesahkan dokumen tidak sesuai fakta berarti terlibat dalam pelanggaran akuntabilitas keuangan negara.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menolak menandatangani sebelum laporan diperbaiki sesuai realisasi fisik yang sah, serta melaporkannya ke pengawas internal bila ada unsur kesengajaan',
        scoreWeight: 5,
        rationale: 'Tepat — menegakkan kebenaran data, akuntabilitas anggaran, dan mekanisme pengendalian internal.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menyebarkan foto dokumen keuangan tersebut ke media sosial publik tanpa verifikasi internal terlebih dahulu',
        scoreWeight: 0,
        rationale: 'Keliru — melanggar prosedur kerahasiaan dokumen dan mekanisme pelaporan resmi (whistleblowing system).',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menghindari rapat serah terima dengan mengajukan cuti mendadak agar orang lain yang menandatangani',
        scoreWeight: 0,
        rationale: 'Keliru — menghindar tidak menghentikan potensi kerugian negara dan menunjukkan kurangnya keberanian moral.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menandatangani dengan memberi catatan kecil di luar berkas resmi sebagai pegangan pribadi',
        scoreWeight: 0,
        rationale: 'Keliru — secara hukum tanda tangan pada berita acara resmi tetap mengikat tanggung jawab Anda.',
      },
    ],
  },
  {
    seedKey: 'TWK-INT-04',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Prinsip dasar integritas publik yang paling membedakan antara kepatuhan semu (compliance) dan integritas sejati pada aparatur negara adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Kepatuhan semu hanya muncul ketika diawasi atau karena takut sanksi, sedangkan integritas sejati lahir dari internalisasi nilai moral dan etika publik sehingga seseorang tetap bertindak jujur dan adil sekalipun tidak ada pihak yang mengawasi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Bekerja sesuai aturan hanya saat inspektorat atau auditor eksternal melakukan pemeriksaan rutin',
        scoreWeight: 0,
        rationale: 'Keliru — ini adalah contoh kepatuhan semu yang bergantung pada pengawasan eksternal.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Konsisten menjunjung kejujuran, aturan, dan kepentingan publik meskipun tidak ada pengawasan langsung',
        scoreWeight: 5,
        rationale: 'Tepat — mendefinisikan esensi integritas sebagai keselarasan nilai batin dan perilaku dalam segala situasi.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Mengutamakan kecepatan penyelesaian dokumen sekalipun harus memangkas tahapan verifikasi wajib',
        scoreWeight: 0,
        rationale: 'Keliru — mengabaikan tahapan verifikasi membuka celah kesalahan dan penyalahgunaan wewenang.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mengikuti kebiasaan informal lama di kantor agar tidak dianggap kaku oleh rekan sejawat',
        scoreWeight: 0,
        rationale: 'Keliru — kebiasaan informal yang menyimpang dari aturan tidak boleh dijadikan pembenaran.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menaati perintah lisan atasan secara mutlak walaupun bertentangan dengan peraturan perundang-undangan',
        scoreWeight: 0,
        rationale: 'Keliru — loyalitas ASN tunduk pada hukum dan konstitusi, bukan pada perintah yang melanggar aturan.',
      },
    ],
  },

  // --- BELA NEGARA (4) ---
  {
    seedKey: 'TWK-BEL-01',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2024', '2026'],
    stem: 'Di era ancaman siber dan disinformasi digital, bentuk pengamalan bela negara non-fisik yang paling relevan bagi ASN dalam menjalankan tugas sehari-hari adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Bela negara non-fisik mencakup pengabdian sesuai profesi. Bagi ASN, melindungi keamanan informasi/data negara dan menyampaikan informasi publik yang akurat untuk menangkal hoaks adalah kontribusi nyata menjaga ketahanan nasional.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menjaga kerahasiaan data negara, menerapkan keamanan siber kerja, dan aktif menangkal disinformasi dengan data valid',
        scoreWeight: 5,
        rationale: 'Tepat — merupakan implementasi langsung bela negara sesuai profesi ASN menghadapi ancaman non-militer.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Membagikan dokumen internal instansi di media sosial agar masyarakat melihat kinerja cepat',
        scoreWeight: 0,
        rationale: 'Keliru — membocorkan dokumen internal justru membahayakan keamanan informasi negara.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menghindari penggunaan seluruh perangkat digital dan kembali sepenuhnya ke arsip kertas',
        scoreWeight: 0,
        rationale: 'Keliru — tidak adaptif; ketahanan siber dicapai melalui tata kelola aman, bukan menolak digitalisasi.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menyerahkan seluruh tanggung jawab keamanan informasi hanya kepada tim IT pusat',
        scoreWeight: 0,
        rationale: 'Keliru — keamanan siber adalah tanggung jawab setiap pengguna perangkat kerja.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menunggu terjadinya serangan siber besar terlebih dahulu sebelum mengikuti literasi keamanan data',
        scoreWeight: 0,
        rationale: 'Keliru — bersikap reaktif tidak mencegah kerusakan data pelayanan publik.',
      },
    ],
  },
  {
    seedKey: 'TWK-BEL-02',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Perhatikan pernyataan mengenai keikutsertaan warga negara dalam upaya bela negara berikut. Manakah pilihan yang paling tepat?',
    shuffleOptions: false,
    difficulty: 'medium',
    explanation:
      'Sesuai UU No. 23 Tahun 2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara, keikutsertaan bela negara diselenggarakan melalui: (1) pendidikan kewarganegaraan, (2) pelatihan dasar kemiliteran secara wajib, (3) pengabdian sebagai prajurit TNI secara sukarela atau wajib, dan (4) pengabdian sesuai profesi. Oleh karena itu pernyataan A dan B benar, sedangkan C keliru.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Pendidikan kewarganegaraan dan pengabdian sesuai profesi merupakan wujud bela negara.',
        scoreWeight: 0,
        rationale: 'Belum lengkap — pernyataan A memang benar, tetapi pernyataan B juga benar sehingga opsi D lebih tepat.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Pelatihan dasar kemiliteran secara wajib dan pengabdian sebagai prajurit TNI merupakan wujud bela negara.',
        scoreWeight: 0,
        rationale: 'Belum lengkap — pernyataan B memang benar, tetapi pernyataan A juga benar sehingga opsi D lebih tepat.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Bela negara hanya menjadi kewajiban personel TNI dan Polri saat terjadi konflik bersenjata.',
        scoreWeight: 0,
        rationale: 'Keliru — Pasal 27 ayat (3) UUD 1945 menegaskan bela negara adalah hak dan kewajiban setiap warga negara.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Pernyataan A dan B benar.',
        scoreWeight: 5,
        rationale: 'Tepat — merangkum kedua pernyataan yang sesuai dengan 4 jalur bela negara dalam UU No. 23 Tahun 2019.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Semua pernyataan A, B, dan C benar.',
        scoreWeight: 0,
        rationale: 'Keliru — pernyataan C salah karena menyempitkan bela negara hanya kepada TNI/Polri.',
      },
    ],
  },
  {
    seedKey: 'TWK-BEL-03',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2024', '2026'],
    stem: 'Ketika terjadi bencana hidrometeorologi di wilayah terpencil, seorang tenaga kesehatan ASN yang bertugas di puskesmas setempat tetap mengoordinasikan pos layanan darurat, memastikan rantai dingin vaksin terjaga, dan menyalurkan informasi kebutuhan medis secara akurat ke dinas terkait. Nilai dasar bela negara yang paling menonjol dalam tindakan tersebut adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Lima nilai dasar bela negara meliputi cinta tanah air, sadar berbangsa dan bernegara, setia pada Pancasila, rela berkorban untuk bangsa dan negara, serta kemampuan awal bela negara. Mengutamakan keselamatan warga di situasi darurat dengan profesionalisme profesi secara nyata mencerminkan rela berkorban dan pengabdian sesuai profesi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Rela berkorban untuk bangsa dan negara melalui pengabdian sesuai profesi',
        scoreWeight: 5,
        rationale: 'Tepat — mengedepankan keselamatan masyarakat di kondisi sulit dengan kompetensi profesi adalah inti rela berkorban dan bela profesi.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Kesiapsiagaan militer dalam operasi tempur pertahanan wilayah perbatasan',
        scoreWeight: 0,
        rationale: 'Keliru — konteks kasus adalah penanggulangan bencana dan pelayanan kesehatan (non-militer).',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Kepatuhan administratif semata demi memperoleh tunjangan tambahan bencana',
        scoreWeight: 0,
        rationale: 'Keliru — mereduksi pengabdian tulus menjadi orientasi pamrih materi.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Sikap pasrah terhadap kondisi geografis daerah terpencil tanpa melapor ke pusat',
        scoreWeight: 0,
        rationale: 'Keliru — bertolak belakang dengan fakta kasus bahwa petugas aktif berkoordinasi dengan dinas terkait.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Kemandirian individu dengan menolak bantuan lintas instansi di lokasi bencana',
        scoreWeight: 0,
        rationale: 'Keliru — justru kolaborasi dan koordinasi lintas instansi yang ditonjolkan dalam kasus.',
      },
    ],
  },
  {
    seedKey: 'TWK-BEL-04',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Mengapa kepatuhan warga negara dalam membayar pajak tepat waktu secara substantif dikategorikan sebagai wujud nyata kesadaran berbangsa dan bela negara?',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pajak merupakan tulang punggung pembiayaan APBN untuk pertahanan, pendidikan, kesehatan, infrastruktur, dan perlindungan sosial. Kepatuhan pajak memperkuat kedaulatan fiskal sehingga negara tidak bergantung secara rentan pada pembiayaan luar negeri.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Menopang kemandirian fiskal negara untuk membiayai pertahanan, pelayanan publik, dan pembangunan merata',
        scoreWeight: 5,
        rationale: 'Tepat — menjelaskan keterkaitan langsung antara pajak, kedaulatan fiskal, dan keberlangsungan negara.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menjadi syarat satu-satunya agar warga negara memperoleh hak suara dalam pemilihan umum',
        scoreWeight: 0,
        rationale: 'Keliru — hak pilih warga negara dijamin konstitusi tanpa dikaitkan dengan besaran pajak.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menghapus kewajiban negara dalam mempertanggungjawabkan penggunaan APBN kepada publik',
        scoreWeight: 0,
        rationale: 'Keliru — justru pembayaran pajak menuntut transparansi dan akuntabilitas pengelolaan APBN.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Membebaskan warga negara dari seluruh aturan hukum lainnya di lingkungan masyarakat',
        scoreWeight: 0,
        rationale: 'Keliru — kepatuhan pajak tidak membebaskan siapa pun dari kewajiban hukum lain.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Hanya berlaku bagi aparatur negara dan tidak berkaitan dengan kontribusi masyarakat umum',
        scoreWeight: 0,
        rationale: 'Keliru — kewajiban pajak sesuai ketentuan berlaku bagi setiap wajib pajak, baik ASN maupun non-ASN.',
      },
    ],
  },

  // --- PILAR NEGARA (3) ---
  {
    seedKey: 'TWK-PIL-01',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Kedudukan Pancasila sebagai sumber dari segala sumber hukum negara sebagaimana ditegaskan dalam Undang-Undang Pembentukan Peraturan Perundang-undangan membawa konsekuensi bahwa...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Sebagai sumber dari segala sumber hukum (staatsfundamentalnorm), Pancasila menjadi norma dasar penilai: setiap materi muatan peraturan perundang-undangan dari tingkat pusat sampai daerah wajib selaras dan tidak boleh bertentangan dengan nilai Pancasila.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Pancasila dapat diubah melalui peraturan pemerintah apabila terjadi dinamika ekonomi',
        scoreWeight: 0,
        rationale: 'Keliru — Pancasila adalah dasar negara permanen yang tidak dapat diubah oleh peraturan di bawahnya.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Setiap peraturan perundang-undangan dari tingkat pusat hingga daerah tidak boleh bertentangan dengan nilai-nilai Pancasila',
        scoreWeight: 5,
        rationale: 'Tepat — mencerminkan konsekuensi yuridis Pasal 2 UU No. 12 Tahun 2011 tentang Pembentukan Peraturan Perundang-undangan.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Peraturan daerah hanya perlu menyesuaikan dengan kebijakan kepala daerah setempat',
        scoreWeight: 0,
        rationale: 'Keliru — Perda berada dalam hierarki hukum nasional dan wajib selaras dengan Pancasila serta peraturan lebih tinggi.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'UUD NRI Tahun 1945 memiliki kedudukan lebih tinggi daripada nilai dasar Pancasila',
        scoreWeight: 0,
        rationale: 'Keliru — UUD NRI 1945 adalah penjabaran hukum dasar dari Pancasila sebagai sumber dari segala sumber hukum.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Pancasila hanya berlaku sebagai pedoman moral pribadi dan tidak berkaitan dengan norma hukum',
        scoreWeight: 0,
        rationale: 'Keliru — selain pedoman moral, Pancasila adalah norma fundamental negara dalam sistem hukum positif Indonesia.',
      },
    ],
  },
  {
    seedKey: 'TWK-PIL-02',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam sistem ketatanegaraan Indonesia pasca perubahan UUD NRI Tahun 1945, mekanisme checks and balances pada proses pembentukan undang-undang tercermin melalui ketentuan bahwa...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pasal 20 ayat (2) UUD NRI Tahun 1945 menegaskan bahwa setiap rancangan undang-undang dibahas oleh Dewan Perwakilan Rakyat dan Presiden untuk mendapat persetujuan bersama, sehingga kekuasaan legislasi tidak dimonopoli satu cabang kekuasaan saja.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Presiden dapat menetapkan undang-undang secara sepihak tanpa pembahasan dengan DPR',
        scoreWeight: 0,
        rationale: 'Keliru — Presiden hanya dapat menerbitkan Perppu dalam ihwal kegentingan memaksa yang tetap wajib mendapat persetujuan DPR.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'DPR dapat mengesahkan undang-undang tanpa melibatkan pembahasan bersama Presiden',
        scoreWeight: 0,
        rationale: 'Keliru — Pasal 20 ayat (2) mewajibkan pembahasan dan persetujuan bersama antara DPR dan Presiden.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Setiap rancangan undang-undang dibahas oleh DPR dan Presiden untuk mendapat persetujuan bersama',
        scoreWeight: 5,
        rationale: 'Tepat — persis bunyi dan prinsip checks and balances Pasal 20 ayat (2) UUD NRI Tahun 1945.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mahkamah Agung bertindak sebagai pengusul dan pengesah utama rancangan undang-undang',
        scoreWeight: 0,
        rationale: 'Keliru — Mahkamah Agung adalah pemegang kekuasaan kehakiman (yudikatif), bukan pembentuk undang-undang.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'MPR wajib memberikan persetujuan tertulis sebelum suatu rancangan undang-undang dibahas DPR',
        scoreWeight: 0,
        rationale: 'Keliru — MPR berwenang mengubah/menetapkan UUD, bukan menyetujui setiap rancangan undang-undang biasa.',
      },
    ],
  },
  {
    seedKey: 'TWK-PIL-03',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam kerangka Negara Kesatuan Republik Indonesia (NKRI) yang menganut asas desentralisasi, pemerintah daerah diberikan otonomi seluas-luasnya. Namun demikian, urusan pemerintahan absolut yang tetap menjadi kewenangan mutlak pemerintah pusat mencakup...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Berdasarkan UU Pemerintahan Daerah (UU No. 23 Tahun 2014 Pasal 10), terdapat 6 urusan pemerintahan absolut yang sepenuhnya menjadi kewenangan Pemerintah Pusat: politik luar negeri, pertahanan, keamanan, yustisi, moneter dan fiskal nasional, serta agama.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Politik luar negeri, pertahanan, keamanan, yustisi, moneter dan fiskal nasional, serta agama',
        scoreWeight: 5,
        rationale: 'Tepat — mencakup keenam urusan pemerintahan absolut sebagaimana diatur dalam UU Pemerintahan Daerah.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Pendidikan dasar, kesehatan masyarakat, pengelolaan sampah, dan penataan pasar tradisional',
        scoreWeight: 0,
        rationale: 'Keliru — bidang-bidang tersebut merupakan urusan pemerintahan konkuren yang sebagian besar dijalankan daerah.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Pariwisata daerah, pertanian lokal, koperasi, dan perizinan usaha mikro',
        scoreWeight: 0,
        rationale: 'Keliru — termasuk urusan konkuren pilihan/wajib non-pelayanan dasar di tingkat daerah.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Hanya urusan pertahanan dan keamanan, sedangkan kebijakan moneter diserahkan ke provinsi',
        scoreWeight: 0,
        rationale: 'Keliru — moneter dan fiskal nasional harus dikelola terpusat untuk menjaga stabilitas ekonomi NKRI.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Seluruh urusan pelayanan publik tanpa terkecuali agar daerah tidak memiliki peraturan daerah',
        scoreWeight: 0,
        rationale: 'Keliru — UUD 1945 Pasal 18 secara tegas mengakui asas otonomi daerah dalam kerangka NKRI.',
      },
    ],
  },

  // --- BAHASA INDONESIA (3) ---
  {
    seedKey: 'TWK-BHS-01',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Manakah kalimat berikut yang paling efektif dan sesuai dengan kaidah bahasa Indonesia baku untuk naskah dinas pemerintahan?',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Kalimat "Para kepala dinas menghadiri rapat koordinasi yang membahas penyusunan anggaran tahun depan." memenuhi syarat kehematan (tidak pleonasme "para kepala-kepala"), kelengkapan unsur S-P-O, dan tidak menyalahgunakan kata tanya "di mana" sebagai konjungsi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Para kepala-kepala dinas menghadiri rapat koordinasi di mana membahas tentang penyusunan anggaran tahun depan.',
        scoreWeight: 0,
        rationale: 'Keliru — mengandung pleonasme ("para kepala-kepala") serta salah pakai kata tanya "di mana" sebagai konjungsi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Bagi para kepala dinas harap menghadiri rapat koordinasi yang mana membahas penyusunan anggaran tahun depan.',
        scoreWeight: 0,
        rationale: 'Keliru — preposisi "bagi" di awal menghilangkan subjek kalimat dan "yang mana" tidak baku sebagai penghubung.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Para kepala dinas menghadiri rapat koordinasi yang membahas penyusunan anggaran tahun depan.',
        scoreWeight: 5,
        rationale: 'Tepat — struktur S-P-O jelas, hemat kata, lugas, dan sesuai kaidah EYD V untuk naskah dinas.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Dalam rapat koordinasi tersebut dihadiri oleh semua para kepala dinas untuk membahas anggaran tahun depan.',
        scoreWeight: 0,
        rationale: 'Keliru — kehilangan subjek karena preposisi "dalam" serta pleonasme ganda "semua para".',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Rapat koordinasi yang dihadiri para kepala dinas membahas daripada penyusunan anggaran tahun depan.',
        scoreWeight: 0,
        rationale: 'Keliru — kata "daripada" hanya dipakai untuk perbandingan, bukan penghubung kata kerja transitif "membahas".',
      },
    ],
  },
  {
    seedKey: 'TWK-BHS-02',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Bacalah paragraf berikut: "Digitalisasi arsip instansi publik mempercepat temu kembali dokumen sekaligus menekan risiko kerusakan fisik akibat usia maupun bencana. Meski membutuhkan investasi awal untuk pemindaian dan pelatihan SDM, efisiensi biaya penyimpanan jangka panjang jauh lebih besar. Selain itu, pencarian berkas lintas unit dapat dilakukan secara terukur dengan pencatatan jejak akses." Gagasan utama paragraf tersebut adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Paragraf tersebut berpola deduktif dengan kalimat utama di awal paragraf. Kalimat kedua dan ketiga berfungsi sebagai kalimat penjelas mengenai biaya investasi, efisiensi jangka panjang, dan kemudahan pencarian lintas unit.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Digitalisasi arsip mempercepat temu kembali dokumen dan menurunkan risiko kerusakan fisik',
        scoreWeight: 5,
        rationale: 'Tepat — merupakan inti kalimat utama pada paragraf deduktif tersebut.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Investasi awal pemindaian arsip menjadi hambatan utama seluruh instansi pemerintah',
        scoreWeight: 0,
        rationale: 'Keliru — hanya rincian pendukung pada kalimat kedua, bukan ide pokok seluruh paragraf.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Pelatihan SDM arsiparis membutuhkan anggaran yang lebih besar daripada ruang arsip',
        scoreWeight: 0,
        rationale: 'Keliru — tidak sesuai isi bacaan yang justru menyebut efisiensi jangka panjang jauh lebih besar.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Pencatatan jejak akses hanya diperlukan pada dokumen yang sering mengalami bencana',
        scoreWeight: 0,
        rationale: 'Keliru — menggabungkan dua informasi berbeda secara tidak tepat.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Arsip fisik harus segera dimusnahkan seluruhnya setelah proses pemindaian selesai',
        scoreWeight: 0,
        rationale: 'Keliru — informasi tersebut tidak pernah disebutkan dalam paragraf.',
      },
    ],
  },
  {
    seedKey: 'TWK-BHS-03',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Perhatikan penggunaan kata baku dan tanda baca sesuai EYD V pada kalimat-kalimat berikut. Manakah penulisan yang seluruhnya tepat?',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Kata baku menurut KBBI adalah "sistem" (bukan sistim), "analisis" (bukan analisa), "risiko" (bukan resiko), dan "kualitas" (bukan kwalitas). Tanda koma diletakkan sebelum "sedangkan" pada kalimat majemuk setara pertentangan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Tim melakukan analisa resiko terhadap sistim pelayanan, sedangkan bagian IT mengevaluasi kwalitas jaringan.',
        scoreWeight: 0,
        rationale: 'Keliru — terdapat empat kata tidak baku: "analisa", "resiko", "sistim", dan "kwalitas".',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Tim melakukan analisis risiko terhadap sistem pelayanan, sedangkan bagian IT mengevaluasi kualitas jaringan.',
        scoreWeight: 5,
        rationale: 'Tepat — seluruh kata baku ("analisis", "risiko", "sistem", "kualitas") dan tanda koma sebelum "sedangkan" sesuai EYD V.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Tim melakukan analisis resiko terhadap sistem pelayanan sedangkan bagian IT mengevaluasi kualitas jaringan.',
        scoreWeight: 0,
        rationale: 'Keliru — "resiko" tidak baku (seharusnya "risiko") dan kurang tanda koma sebelum "sedangkan".',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Tim melakukan analisa risiko terhadap sistem pelayanan, sedangkan bagian IT mengevaluasi kwalitas jaringan.',
        scoreWeight: 0,
        rationale: 'Keliru — masih menggunakan kata tidak baku "analisa" dan "kwalitas".',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Tim melakukan analisis risiko terhadap sistim pelayanan; sedangkan bagian IT mengevaluasi kualitas jaringan.',
        scoreWeight: 0,
        rationale: 'Keliru — "sistim" tidak baku dan tanda titik koma (;) tidak tepat diletakkan sebelum konjungsi "sedangkan".',
      },
    ],
  },
];
