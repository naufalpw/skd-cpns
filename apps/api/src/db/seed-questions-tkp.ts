import type { SeedQuestion } from './seed-data';

export const TKP_SEED_QUESTIONS: SeedQuestion[] = [
  // --- PELAYANAN PUBLIK (3) ---
  {
    seedKey: 'TKP-PEL-01',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda bertugas di loket pelayanan terpadu yang menerapkan pendaftaran daring mandiri. Saat antrean cukup padat, seorang warga lanjut usia tampak kebingungan mengoperasikan gawainya dan menghambat alur di area pendaftaran. Sikap terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Nilai tertinggi (5) pada aspek Pelayanan Publik mencerminkan pelayanan inklusif, empatik, solutif, serta tetap menjaga kelancaran antrean keseluruhan. Membantu pemohon lansia melalui jalur/petugas pendamping ramah disabilitas & lansia memastikan layanan adil tanpa mengabaikan pemohon lain.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyapa dengan ramah, mengarahkan ke meja pendampingan prioritas lansia, atau membantu pengisian secara singkat sambil tetap menjaga ketertiban antrean',
        scoreWeight: 5,
        rationale: 'Paling solutif, empatik, inklusif, dan menjaga efektivitas layanan secara keseluruhan.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menjelaskan langkah-langkah penggunaan aplikasi dari balik loket secara perlahan hingga ia memahami sendiri',
        scoreWeight: 4,
        rationale: 'Baik dan sabar, namun kurang optimal jika kondisi antrean padat dan pemohon kesulitan teknis.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Meminta pemohon tersebut menepi terlebih dahulu dan menunggu antrean sepi baru akan dibantu',
        scoreWeight: 3,
        rationale: 'Menjaga antrean, tetapi menunda hak layanan kelompok rentan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menyarankannya pulang dan datang kembali besok bersama anggota keluarga yang lebih muda',
        scoreWeight: 2,
        rationale: 'Kurang responsif dan menyulitkan masyarakat yang sudah hadir.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membiarkannya menyelesaikan sendiri karena seluruh prosedur daring sudah terpampang di papan pengumuman',
        scoreWeight: 1,
        rationale: 'Mengabaikan empati dan standar pelayanan publik ramah kelompok rentan.',
      },
    ],
  },
  {
    seedKey: 'TKP-PEL-02',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Seorang pemohon datang dengan nada bicara tinggi karena berkas permohonannya dikembalikan akibat satu dokumen persyaratan terbaru belum dilampirkan, padahal ia merujuk pada brosur lama dari pihak luar. Respon Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Opsi bernilai 5 memadukan pengendalian emosi, empati aktif, penjelasan transparan berbasis regulasi resmi, serta bantuan solusi cepat (daftar periksa/kanal unggah susulan) agar warga terbantu dan suasana tetap kondusif.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Membalas dengan nada tegas agar ia sadar bahwa kesalahan terletak pada dirinya sendiri',
        scoreWeight: 1,
        rationale: 'Konfrontatif dan memperburuk citra pelayanan publik.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menyerahkan brosur persyaratan baru tanpa komentar agar tidak memicu debat berkepanjangan',
        scoreWeight: 2,
        rationale: 'Minim empati dan berpotensi membuat pemohon merasa diabaikan.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mendengarkan keluhannya dengan tenang, lalu meminta maaf atas ketidaknyamanannya meski bukan kesalahan instansi',
        scoreWeight: 3,
        rationale: 'Menenangkan situasi, namun belum memberikan solusi konkret atas kelengkapan berkasnya.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menjelaskan dengan tenang perubahan ketentuan resmi yang berlaku dan menunjuk dokumen yang masih kurang',
        scoreWeight: 4,
        rationale: 'Informatif dan tenang, namun akan lebih optimal jika disertai pendampingan solusi lanjutan.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Mendengarkan dengan tenang, menjelaskan persyaratan terbaru secara empatik beserta daftar cek resmi, serta menginformasikan cara tercepat melengkapi berkas susulan',
        scoreWeight: 5,
        rationale: 'Menunjukkan kecerdasan emosi, transparansi, dan orientasi solusi maksimal.',
      },
    ],
  },
  {
    seedKey: 'TKP-PEL-03',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Menjelang waktu istirahat siang, masih tersisa lima warga yang telah menunggu sejak pagi untuk pengambilan dokumen kependudukan yang mendesak digunakan sore hari. Tindakan paling berorientasi pelayanan publik yang Anda lakukan adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'ASN berorientasi pelayanan mengutamakan kepastian layanan bagi masyarakat melalui pengaturan giliran petugas (shift istirahat) sehingga warga yang sudah lama menunggu tetap terlayani tanpa melanggar hak istirahat pegawai secara keseluruhan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Berkoordinasi dengan rekan loket untuk bergantian istirahat sehingga kelima warga yang sudah menunggu tetap dapat dilayani tanpa penundaan',
        scoreWeight: 5,
        rationale: 'Solutif, menjaga kontinuitas layanan publik, sekaligus tetap tertib secara tim.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menyelesaikan berkas seluruh lima warga terlebih dahulu lalu baru mengambil waktu istirahat setelahnya',
        scoreWeight: 4,
        rationale: 'Sangat peduli warga, meski koordinasi bergantian antarpetugas lebih berkelanjutan.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Mengumumkan dengan sopan agar mereka menunggu satu jam hingga loket dibuka kembali pukul 13.00',
        scoreWeight: 3,
        rationale: 'Sesuai jam istirahat formal, namun kurang fleksibel terhadap kebutuhan mendesak warga yang sudah lama mengantre.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Meminta warga datang kembali besok pagi karena jam pelayanan pagi sudah hampir selesai',
        scoreWeight: 2,
        rationale: 'Merugikan waktu dan biaya transportasi warga.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Langsung menutup tirai loket tepat pukul 12.00 tanpa memberikan penjelasan kepada warga yang menunggu',
        scoreWeight: 1,
        rationale: 'Tidak ramah dan mencederai kepercayaan masyarakat terhadap pelayanan publik.',
      },
    ],
  },

  // --- JEJARING KERJA (3) ---
  {
    seedKey: 'TKP-JEJ-01',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda ditunjuk menjadi koordinator penyusunan laporan kinerja lintas bidang yang melibatkan tiga unit kerja baru yang belum pernah berkolaborasi langsung dengan Anda sebelumnya. Langkah awal yang paling efektif adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Jejaring kerja efektif dibangun melalui komunikasi proaktif, penyamaan persepsi tujuan, pembagian peran transparan, dan kesepakatan jadwal sejak awal agar seluruh unit merasa dilibatkan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menginisiasi rapat perkenalan singkat untuk menyamakan tujuan, menyepakati linimasa, dan membagi peran sesuai kekuatan masing-masing unit',
        scoreWeight: 5,
        rationale: 'Proaktif, kolaboratif, terstruktur, dan membangun rasa kepemilikan bersama.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengirimkan surat permintaan data resmi beserta tenggat waktu kepada tiap unit lalu menunggu hasilnya',
        scoreWeight: 3,
        rationale: 'Formal dan administratif, tetapi kurang membangun sinergi awal.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menghubungi kepala unit masing-masing secara terpisah agar mereka menugaskan staf yang sudah Anda kenal',
        scoreWeight: 4,
        rationale: 'Cukup komunikatif, namun belum menyatukan seluruh tim dalam satu pemahaman bersama.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Mengerjakan draf utama sendirian terlebih dahulu agar tidak terhambat perbedaan gaya kerja unit lain',
        scoreWeight: 2,
        rationale: 'Mengabaikan potensi kolaborasi lintas unit.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menunggu unit lain menghubungi Anda terlebih dahulu agar tidak terkesan terlalu mengatur',
        scoreWeight: 1,
        rationale: 'Pasif dan gagal menjalankan peran koordinator.',
      },
    ],
  },
  {
    seedKey: 'TKP-JEJ-02',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam rapat persiapan kegiatan bersama instansi mitra, perwakilan mitra mengusulkan format pelaporan yang berbeda dari kebiasaan instansi Anda dan diskusi mulai memanas. Sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Nilai 5 pada Jejaring Kerja menekankan mediasi kolaboratif berbasis kepentingan bersama (win-win) dan standar keluaran yang dibutuhkan kedua pihak, bukan mempertahankan ego sektoral.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Bersikeras memakai format instansi sendiri karena sudah teruji selama bertahun-tahun',
        scoreWeight: 2,
        rationale: 'Kaku dan memicu ego sektoral.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Diam saja dan membiarkan pimpinan kedua pihak memutuskan di akhir rapat',
        scoreWeight: 1,
        rationale: 'Tidak berkontribusi aktif dalam mencari titik temu.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengajak kedua pihak memetakan kebutuhan informasi inti terlebih dahulu lalu merumuskan format kompromi yang kompatibel bagi keduanya',
        scoreWeight: 5,
        rationale: 'Solutif, objektif, menjaga hubungan mitra, dan berorientasi tujuan bersama.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menerima seluruh usulan mitra demi menjaga keharmonisan meskipun sebagian indikator instansi Anda belum terakomodasi',
        scoreWeight: 3,
        rationale: 'Menghindari konflik, tetapi berisiko mengorbankan kebutuhan akuntabilitas instansi.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menjelaskan kelebihan format instansi Anda secara sopan sembari mencatat masukan mitra untuk dibahas kemudian',
        scoreWeight: 4,
        rationale: 'Sopan dan terbuka, tetapi belum langsung menawarkan jembatan solusi di rapat.',
      },
    ],
  },
  {
    seedKey: 'TKP-JEJ-03',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2024', '2026'],
    stem: 'Unit kerja lain meminta pertukaran data agregat statistik untuk percepatan program bantuan sosial terpadu, namun selama ini belum pernah ada prosedur berbagi data rutin antar dua unit tersebut. Sikap kolaboratif yang paling tepat adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Kolaborasi lintas instansi/unit yang sehat menyeimbangkan semangat keterbukaan satu data dengan tata kelola keamanan dan regulasi (persetujuan pejabat berwenang & perlindungan data pribadi).',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyambut baik kerja sama, mengonfirmasi ruang lingkup data agregat yang aman dibagikan sesuai regulasi, dan mengusulkan mekanisme pertukaran resmi ke pimpinan',
        scoreWeight: 5,
        rationale: 'Kolaboratif, cepat tanggap, sekaligus taat tata kelola keamanan data.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Meminta unit tersebut menyusun surat permohonan resmi terlebih dahulu baru akan dipertimbangkan',
        scoreWeight: 4,
        rationale: 'Tertib prosedur, namun lebih baik bila dibantu memetakan format datanya secara paralel.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Langsung mengirimkan seluruh basis data mentah termasuk data pribadi warga lewat pesan pribadi agar cepat',
        scoreWeight: 2,
        rationale: 'Niat membantu baik, tetapi melanggar perlindungan data pribadi dan tata kelola resmi.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menolak permintaan tersebut karena belum tercantum dalam uraian tugas harian Anda',
        scoreWeight: 1,
        rationale: 'Menunjukkan ego sektoral yang menghambat program pelayanan publik.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menyerahkan kontak staf lain agar unit tersebut mencari sendiri informasi yang dibutuhkan',
        scoreWeight: 3,
        rationale: 'Cukup memberi arah, namun kurang mengambil peran aktif dalam jejaring kerja.',
      },
    ],
  },

  // --- SOSIAL BUDAYA (3) ---
  {
    seedKey: 'TKP-SOS-01',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda baru saja dimutasi ke unit pelayanan di daerah dengan adat istiadat dan gaya komunikasi masyarakat yang sangat berbeda dari daerah asal Anda. Agar dapat bekerja efektif sekaligus diterima dengan baik, hal pertama yang Anda lakukan adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Adaptabilitas sosial budaya terbaik ditunjukkan dengan sikap proaktif mempelajari kearifan lokal, tata krama, dan komunikasi masyarakat setempat tanpa meninggalkan standar profesionalitas ASN.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Tetap menggunakan gaya komunikasi daerah asal agar masyarakat terbiasa dengan keragaman',
        scoreWeight: 2,
        rationale: 'Kurang fleksibel dan berisiko menimbulkan salah paham budaya.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Aktif mempelajari adat, tata krama, serta ungkapan dasar setempat dari rekan lokal sambil tetap menjaga standar pelayanan profesional',
        scoreWeight: 5,
        rationale: 'Adaptif, rendah hati, menghormati kearifan lokal, dan tetap profesional.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Mengamati dari jauh terlebih dahulu sampai merasa benar-benar nyaman baru mulai berbaur',
        scoreWeight: 3,
        rationale: 'Aman namun terlalu lambat dalam membangun kedekatan pelayanan.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Fokus menyelesaikan tugas administratif di belakang layar agar minim interaksi langsung',
        scoreWeight: 1,
        rationale: 'Menghindari proses adaptasi sosial budaya.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Meminta rekan putra daerah mendampingi Anda pada minggu-minggu awal sambil belajar sedikit demi sedikit',
        scoreWeight: 4,
        rationale: 'Baik dan realistis, namun akan lebih optimal jika disertai inisiatif belajar aktif sejak awal.',
      },
    ],
  },
  {
    seedKey: 'TKP-SOS-02',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Menjelang salah satu perayaan hari besar keagamaan, terjadi perbedaan pendapat di ruang kerja mengenai pemasangan dekorasi di area bersama sehingga suasana tim sedikit canggung. Sebagai bagian dari tim, tindakan Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Opsi bernilai 5 mengedepankan dialog inklusif, penghormatan setara terhadap seluruh keyakinan, dan kesepakatan etika ruang kerja bersama agar kerukunan tim tetap harmonis.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengajak rekan-rekan berdiskusi santai untuk menyepakati tata letak ruang bersama yang inklusif dan saling menghormati semua perayaan hari besar',
        scoreWeight: 5,
        rationale: 'Membangun konsensus inklusif, adil, dan memulihkan keharmonisan tim.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Mengusulkan agar seluruh perayaan tetap boleh memasang dekorasi kecil di meja masing-masing saja',
        scoreWeight: 4,
        rationale: 'Cukup bijak dan adil, meski kurang menyentuh kesepakatan ruang bersama secara terbuka.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Mengikuti suara kelompok mayoritas di ruangan agar persoalan cepat selesai',
        scoreWeight: 2,
        rationale: 'Kurang memperhatikan kepekaan kelompok minoritas.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Tidak ikut berkomentar sama sekali karena menganggap itu bukan urusan pekerjaan inti',
        scoreWeight: 1,
        rationale: 'Apatis terhadap iklim kerja yang harmonis.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Melaporkan kecanggungan tersebut langsung kepada kepala bagian untuk dibuatkan larangan tertulis',
        scoreWeight: 3,
        rationale: 'Mengandalkan aturan formal, padahal dialog musyawarah rekan sejawat lebih persuasif.',
      },
    ],
  },
  {
    seedKey: 'TKP-SOS-03',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2024', '2026'],
    stem: 'Dalam tim proyek lintas generasi, rekan kerja muda menyampaikan kritik ide secara sangat lugas dan cepat, sehingga seorang rekan senior tersinggung dan menganggapnya kurang sopan. Sebagai anggota tim yang menyaksikan, sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Kepekaan sosial budaya mencakup komunikasi lintas generasi: menjembatani perbedaan gaya bahasa tanpa menghakimi, mengapresiasi substansi ide sekaligus menjaga tata krama saling menghormati.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menjembatani komunikasi kedua pihak secara santun dengan mengapresiasi substansi ide rekan muda sekaligus mengajak penyampaian yang saling menghormati pengalaman senior',
        scoreWeight: 5,
        rationale: 'Empatik, adil pada kedua generasi, dan memulihkan produktivitas kolaborasi tim.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menenangkan rekan senior setelah rapat dan menjelaskan bahwa rekan muda tidak bermaksud tidak sopan',
        scoreWeight: 4,
        rationale: 'Baik untuk meredakan emosi, namun lebih lengkap jika kedua pihak juga diselaraskan gaya komunikasinya.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menegur rekan muda di depan rapat agar selalu mengikuti cara komunikasi rekan senior',
        scoreWeight: 3,
        rationale: 'Menjaga kesopanan, tetapi berisiko mematikan keberanian menyampaikan ide kritis.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Membela rekan muda secara terbuka karena yang terpenting hanyalah isi gagasan, bukan cara menyampaikannya',
        scoreWeight: 2,
        rationale: 'Mengabaikan sensitivitas relasi interpersonal dan budaya kerja harmonis.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Membiarkan ketegangan itu berlanjut karena menganggap wajar terjadi di setiap tim',
        scoreWeight: 1,
        rationale: 'Pasif terhadap potensi konflik yang mengganggu kinerja tim.',
      },
    ],
  },

  // --- TIK 2026 (4 SOAL — TERMASUK AI & KEAMANAN DATA) ---
  {
    seedKey: 'TKP-TIK-01',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Instansi Anda mulai mewajibkan penggunaan aplikasi tata naskah dinas elektronik baru. Anda sudah cukup mahir menggunakannya, sementara beberapa rekan senior masih kesulitan sehingga pengiriman surat kerap tertunda. Tindakan Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Nilai tertinggi pada aspek TIK tidak hanya tercermin dari penguasaan pribadi, tetapi juga kemauan mentransfer pengetahuan dan mendampingi rekan kerja secara sistematis agar kinerja seluruh unit meningkat.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Membuat panduan ringkas bergambar dan menawarkan pendampingan praktik singkat kepada rekan senior agar mereka segera mandiri',
        scoreWeight: 5,
        rationale: 'Proaktif, kolaboratif, memberdayakan rekan kerja, dan berkelanjutan.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Membantu apabila mereka datang meminta tolong ke meja kerja Anda',
        scoreWeight: 3,
        rationale: 'Kooperatif, namun kurang inisiatif terhadap hambatan kinerja unit.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Mengambil alih seluruh pengunggahan surat milik rekan senior agar tenggat tidak terlewat',
        scoreWeight: 2,
        rationale: 'Menyelesaikan jangka pendek, tetapi menciptakan ketergantungan dan melanggar akuntabilitas akun.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menyarankan rekan senior mengikuti pelatihan ulang dari bagian IT tanpa ikut membantu',
        scoreWeight: 1,
        rationale: 'Kurang peduli terhadap sinergi tim.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menunjukkan cara penggunaan secara lisan saat senggang sambil menyarankan mereka banyak berlatih',
        scoreWeight: 4,
        rationale: 'Baik dan peduli, tetapi belum terstruktur seperti panduan ringkas dan sesi praktik.',
      },
    ],
  },
  {
    seedKey: 'TKP-TIK-02',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2024', '2026'],
    stem: 'Anda menerima pesan berantai di grup pegawai berisi tautan situs tidak resmi yang meminta pengisian NIP, kata sandi email dinas, dan kode OTP untuk "pemutakhiran tunjangan kinerja hari ini". Langkah yang paling tepat adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Literasi keamanan digital (cyber hygiene) ASN menuntut kewaspadaan terhadap phishing: tidak mengklik/mengisi kredensial, memverifikasi lewat kanal resmi instansi, melaporkan ke tim IT/keamanan informasi, dan mengingatkan rekan di grup agar tidak menjadi korban.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Segera mengisi formulir agar tidak ketinggalan pemutakhiran tunjangan',
        scoreWeight: 1,
        rationale: 'Sangat berbahaya dan langsung jatuh ke jebakan phishing.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Mengabaikan pesan tersebut dan menghapusnya dari ponsel pribadi saja',
        scoreWeight: 3,
        rationale: 'Melindungi diri sendiri, tetapi membiarkan rekan lain berisiko tertipu.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menanyakan di grup apakah ada rekan lain yang sudah mencoba mengisi tautan tersebut',
        scoreWeight: 2,
        rationale: 'Berpotensi mendorong orang lain mengklik tautan berbahaya.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Tidak membuka tautan, memverifikasi ke kanal resmi kepegawaian, melaporkan ke tim IT, dan segera mengingatkan rekan di grup akan indikasi phishing',
        scoreWeight: 5,
        rationale: 'Respons keamanan siber lengkap: proteksi diri, verifikasi resmi, pelaporan, dan edukasi tim.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Tidak mengisi data pribadi dan langsung mengingatkan rekan di grup untuk berhati-hati',
        scoreWeight: 4,
        rationale: 'Cukup baik dan peduli rekan, meski akan lebih tuntas bila juga melapor ke tim IT/kepegawaian.',
      },
    ],
  },
  {
    seedKey: 'TKP-TIK-03',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2026'],
    stem: 'Untuk mempercepat penyusunan ringkasan laporan evaluasi yang berisi data kependudukan dan NIK warga, rekan kerja Anda menyarankan agar seluruh file Excel tersebut langsung diunggah ke layanan AI generatif publik gratis di internet. Sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Transformasi digital ASN 2026 menuntut pemanfaatan AI secara cerdas DAN bertanggung jawab: dilarang mengunggah data pribadi/rahasia negara ke platform publik eksternal; gunakan alat internal yang disetujui atau anonimisasi data terlebih dahulu, serta tetap memverifikasi akurasi keluarannya secara manual.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menolak mengunggah data pribadi warga ke layanan publik, mengusulkan penggunaan metode analisis aman/data teranonimisasi sesuai kebijakan keamanan TI, dan selalu memverifikasi hasilnya',
        scoreWeight: 5,
        rationale: 'Adaptif terhadap teknologi sekaligus melindungi data pribadi warga dan menjaga akurasi substansi.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menolak penggunaan layanan AI publik tersebut dan mengerjakan seluruh ringkasan secara manual bersama tim',
        scoreWeight: 4,
        rationale: 'Aman dari sisi perlindungan data, namun kurang mengeksplorasi cara pemanfaatan teknologi yang tetap aman.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menghapus sebagian kolom nama saja namun tetap mengunggah kolom NIK ke layanan AI publik gratis',
        scoreWeight: 2,
        rationale: 'Masih melanggar perlindungan data pribadi karena NIK adalah identitas spesifik warga.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mengunggah seluruh berkas ke layanan AI publik agar selesai cepat, lalu menghapus riwayat percakapannya',
        scoreWeight: 1,
        rationale: 'Membahayakan kerahasiaan data negara dan melanggar UU Perlindungan Data Pribadi.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menanyakan terlebih dahulu kepada bagian IT mengenai batasan penggunaan AI sebelum mengambil keputusan',
        scoreWeight: 3,
        rationale: 'Hati-hati dan prosedural, meski prinsip larangan unggah data pribadi ke publik seharusnya sudah diterapkan langsung.',
      },
    ],
  },
  {
    seedKey: 'TKP-TIK-04',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Saat Anda sedang cuti singkat, seorang rekan meminta kata sandi akun aplikasi keuangan dinas pribadi Anda agar ia dapat langsung menyetujui transaksi rutin atas nama Anda. Respon yang paling tepat adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Prinsip keamanan sistem informasi melarang keras berbagi kata sandi pribadi karena merusak jejak audit (audit trail) dan akuntabilitas hukum. Pengalihan wewenang saat cuti harus melalui mekanisme pelaksana harian (Plh) atau delegasi peran resmi di sistem.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menolak secara santun berbagi kata sandi, lalu mengarahkan proses melalui mekanisme delegasi/Plh resmi atau membantu memproses sendiri sesuai kewenangan',
        scoreWeight: 5,
        rationale: 'Menjaga keamanan akun, keabsahan jejak audit, dan tetap memastikan operasional tidak macet.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menolak berbagi kata sandi dan meminta transaksi ditunggu hingga Anda masuk kembali minggu depan',
        scoreWeight: 4,
        rationale: 'Aman secara keamanan TI, tetapi belum menawarkan solusi delegasi resmi bila transaksi bersifat mendesak.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Memberikan kata sandi sementara dengan syarat ia berjanji segera keluar setelah selesai dan Anda ganti besok',
        scoreWeight: 2,
        rationale: 'Tetap melanggar kebijakan keamanan informasi dan merusak akuntabilitas jejak audit.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Memberikan kata sandi langsung karena Anda sudah sangat mempercayai rekan tersebut',
        scoreWeight: 1,
        rationale: 'Pelanggaran berat prinsip keamanan siber dan tata kelola akun dinas.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Meminta rekan menghubungi admin TI untuk mereset kata sandi akun Anda tanpa surat tugas',
        scoreWeight: 3,
        rationale: 'Tidak tepat secara prosedur; seharusnya menggunakan mekanisme delegasi resmi, bukan mereset akun orang lain.',
      },
    ],
  },

  // --- PROFESIONALISME (3) ---
  {
    seedKey: 'TKP-PRO-01',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Tiga puluh menit sebelum laporan triwulan diserahkan ke pimpinan, Anda menemukan selisih angka kecil pada salah satu tabel lampiran yang kemungkinan tidak langsung disadari saat rapat. Sikap profesional Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Profesionalisme menuntut akurasi data, integritas mutu, dan tanggung jawab penuh. Menelusuri sumber selisih, memperbaikinya segera, dan melampirkan versi terkoreksi secara transparan menjaga kredibilitas keputusan pimpinan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Segera menelusuri sumber selisih, memperbaiki perhitungan secara tuntas, dan menyerahkan laporan akurat tepat waktu (atau melaporkan pembaruan singkat bila butuh tambahan beberapa menit)',
        scoreWeight: 5,
        rationale: 'Menjunjung akurasi, transparansi, dan tanggung jawab penuh atas mutu kerja.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menyesuaikan angka total secara manual tanpa memeriksa rumus sumber agar terlihat cocok',
        scoreWeight: 1,
        rationale: 'Memanipulasi data dan berisiko menimbulkan kesalahan lebih besar di kemudian hari.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Tetap menyerahkan laporan apa adanya karena selisihnya kecil dan waktunya sudah mepet',
        scoreWeight: 2,
        rationale: 'Mengabaikan standar akurasi kerja.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menyerahkan laporan sementara dengan catatan kaki bahwa lampiran masih dalam pemeriksaan ulang',
        scoreWeight: 4,
        rationale: 'Transparan dan menjaga tenggat, namun lebih optimal bila langsung diperbaiki tuntas dalam 30 menit yang masih tersedia.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Meminta rekan lain mengeceknya besok jika pimpinan ternyata menanyakan angka tersebut',
        scoreWeight: 3,
        rationale: 'Reaktif dan kurang mengambil inisiatif perbaikan sebelum diserahkan.',
      },
    ],
  },
  {
    seedKey: 'TKP-PRO-02',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Ketika Anda sedang fokus menyelesaikan tugas rutin yang jatuh tempo sore hari, atasan memberikan tugas mendesak untuk menyiapkan bahan paparan rapat pimpinan pukul 13.00. Langkah terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Profesionalisme dalam manajemen beban kerja tercermin dari kemampuan menyusun skala prioritas, berkomunikasi terbuka dengan atasan mengenai dampak tenggat, dan mengeksekusi kedua tugas secara terukur.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Menolak tugas mendadak tersebut karena tugas rutin Anda sudah dijadwalkan lebih dulu',
        scoreWeight: 1,
        rationale: 'Tidak fleksibel dan mengabaikan kebutuhan mendesak organisasi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengonfirmasi prioritas dengan atasan secara singkat, memprioritaskan bahan paparan pukul 13.00, lalu menjadwalkan ulang ritme kerja agar tugas rutin tetap selesai sore hari',
        scoreWeight: 5,
        rationale: 'Menunjukkan manajemen prioritas matang, komunikasi asertif, dan komitmen penyelesaian menyeluruh.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Langsung mengerjakan bahan paparan tanpa memberi tahu status tugas rutin Anda',
        scoreWeight: 3,
        rationale: 'Responsif pada perintah baru, namun minim komunikasi risiko tenggat tugas rutin.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mengerjakan keduanya secara bergantian tiap 15 menit agar sama-sama berjalan',
        scoreWeight: 2,
        rationale: 'Multitasking berlebihan menurunkan fokus dan berisiko keduanya terlambat/kurang berkualitas.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menyelesaikan bahan paparan terlebih dahulu lalu meminta bantuan rekan untuk membantu sebagian tugas rutin',
        scoreWeight: 4,
        rationale: 'Solutif dan kolaboratif, meski lebih baik tetap dikonfirmasi prioritasnya ke atasan terlebih dahulu.',
      },
    ],
  },
  {
    seedKey: 'TKP-PRO-03',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda baru saja mendapatkan surat keputusan rotasi ke bidang baru yang menuntut penguasaan regulasi teknis yang belum pernah Anda tangani sebelumnya. Langkah profesional Anda pada minggu pertama adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Profesionalisme ASN ditandai oleh kemauan belajar mandiri yang cepat, keterbukaan terhadap masukan rekan berpengalaman, dan tanggung jawab memastikan standar kualitas sejak masa transisi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mempelajari dokumen regulasi & SOP bidang baru secara mandiri, menyusun daftar pertanyaan terfokus untuk berdiskusi dengan senior, dan langsung menerapkannya secara cermat',
        scoreWeight: 5,
        rationale: 'Inisiatif tinggi, sistematis, rendah hati untuk belajar, dan berorientasi mutu.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Meminta atasan mengirimkan Anda ke diklat resmi terlebih dahulu sebelum menerima penugasan harian',
        scoreWeight: 3,
        rationale: 'Niat belajar baik, namun pasif menunggu pelatihan formal menghambat kontribusi awal.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Meniru persis dokumen-dokumen lama tahun sebelumnya tanpa membaca pembaruan regulasi terbaru',
        scoreWeight: 2,
        rationale: 'Berisiko mengulang kesalahan lama atau menggunakan aturan yang sudah dicabut.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Mengajukan keberatan rotasi karena merasa lebih nyaman bekerja di bidang sebelumnya',
        scoreWeight: 1,
        rationale: 'Kurang siap beradaptasi terhadap kebutuhan organisasi.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Mengamati cara kerja rekan satu ruangan selama beberapa hari sambil sesekali membaca peraturan saat luang',
        scoreWeight: 4,
        rationale: 'Cukup adaptif, tetapi akselerasi belajarnya belum seproaktif dan seterstruktur opsi bernilai 5.',
      },
    ],
  },

  // --- ANTI RADIKALISME 2026 (4 SOAL — MODERASI & MEDIA SOSIAL ASN) ---
  {
    seedKey: 'TKP-RAD-01',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Di grup percakapan informal unit kerja, seorang rekan membagikan artikel provokatif yang mendiskreditkan kelompok masyarakat tertentu disertai ajakan memboikot pelayanan bagi kelompok tersebut. Sikap Anda yang paling tepat adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'ASN berfungsi sebagai perekat dan pemersatu bangsa serta wajib melayani seluruh warga tanpa diskriminasi. Mengingatkan rekan secara santun namun tegas tentang netralitas/etika ASN, meluruskan dengan prinsip pelayanan nondiskriminatif, dan melapor ke atasan bila berulang mencerminkan nilai Anti Radikalisme tertinggi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Mendiamkannya agar tidak menimbulkan perdebatan pribadi di grup kantor',
        scoreWeight: 2,
        rationale: 'Pembiaran terhadap narasi intoleran di ruang kerja ASN.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Keluar dari grup percakapan tanpa memberikan tanggapan apa pun',
        scoreWeight: 1,
        rationale: 'Menghindar tanpa upaya pencegahan dampak provokasi.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengingatkan secara santun namun tegas mengenai kode etik ASN dan kewajiban melayani tanpa diskriminasi, serta melaporkan kepada atasan/pembina kepegawaian bila perilaku tersebut berlanjut',
        scoreWeight: 5,
        rationale: 'Tegas, edukatif, menjaga persatuan, dan sesuai mekanisme pembinaan ASN.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menegurnya dengan bahasa keras di depan semua anggota grup agar langsung jera',
        scoreWeight: 3,
        rationale: 'Berani menolak intoleransi, tetapi cara yang emosional berisiko memicu polarisasi baru.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menghubunginya secara pribadi untuk mengajaknya menghapus unggahan tersebut demi kebaikan bersama',
        scoreWeight: 4,
        rationale: 'Bijak dan persuasif, namun perlu juga pelurusan norma di grup agar tidak memengaruhi anggota lain.',
      },
    ],
  },
  {
    seedKey: 'TKP-RAD-02',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Anda diundang menghadiri diskusi sosial kemasyarakatan di lingkungan tempat tinggal. Di tengah acara, pembicara mulai mengarahkan peserta agar menolak dasar negara Pancasila dan menggantinya dengan ideologi lain. Sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Kesetiaan terhadap Pancasila, UUD NRI 1945, dan NKRI merupakan sumpah jabatan ASN. Menolak ajakan tersebut secara tegas dan santun, meninggalkan forum, serta melaporkan indikasi penyebaran paham bertentangan dengan konstitusi kepada pihak berwenang adalah langkah paling tepat dan bertanggung jawab.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Tetap duduk mengikuti hingga selesai demi menghormati panitia yang mengundang',
        scoreWeight: 1,
        rationale: 'Berisiko memberi legitimasi pasif pada paham yang bertentangan dengan konstitusi.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Segera meninggalkan ruangan secara diam-diam tanpa mengambil langkah lanjutan',
        scoreWeight: 3,
        rationale: 'Menyelamatkan diri sendiri, tetapi belum ada langkah pencegahan di lingkungan.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menyanggah dengan emosi tinggi di tempat hingga terjadi keributan dengan panitia',
        scoreWeight: 2,
        rationale: 'Berpotensi menimbulkan konflik fisik dan tidak efektif.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Meninggalkan acara secara sopan dan mengingatkan tetangga terdekat agar tidak mudah terpengaruh',
        scoreWeight: 4,
        rationale: 'Baik dan peduli lingkungan, namun akan lebih tuntas jika juga melapor ke perangkat wilayah/pihak berwenang.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menolak secara tegas namun tenang, meninggalkan forum, serta melaporkan indikasi penyebaran paham anti-Pancasila tersebut kepada pengurus lingkungan atau aparat berwenang',
        scoreWeight: 5,
        rationale: 'Menunjukkan keteguhan ideologi, kehati-hatian, dan tanggung jawab kewarganegaraan penuh.',
      },
    ],
  },
  {
    seedKey: 'TKP-RAD-03',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Anda melihat akun media sosial pribadi milik seorang rekan sesama ASN aktif mengunggah komentar bernada kebencian terhadap pemeluk keyakinan lain dan menyukai konten organisasi terlarang. Langkah paling tepat yang Anda ambil adalah...',
    shuffleOptions: true,
    difficulty: 'hard',
    explanation:
      'Sesuai Surat Keputusan Bersama penanganan radikalisme ASN, ujaran kebencian di media sosial termasuk pelanggaran disiplin dan etika berat. Pendekatan persuasif untuk menghentikan konten disertai pelaporan melalui kanal pengawasan kepegawaian resmi (atasan/BKN/KASN/portal aduan) menjaga integritas aparatur negara.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengingatkannya secara pribadi tentang etika bermedia sosial ASN dan bahaya ujaran kebencian, serta mendokumentasikan dan melaporkannya melalui saluran pembinaan kepegawaian resmi bila tetap berlanjut',
        scoreWeight: 5,
        rationale: 'Tegas, berorientasi pembinaan sekaligus taat jalur pelaporan resmi penanganan radikalisme ASN.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Langsung mengingatkan secara pribadi tanpa menyimpan bukti maupun menindaklanjuti lebih jauh',
        scoreWeight: 4,
        rationale: 'Persuasif dan peduli, namun kurang mitigasi bila perilaku tersebut terus berulang.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Memblokir akunnya agar tidak lagi muncul di beranda media sosial Anda',
        scoreWeight: 2,
        rationale: 'Mengabaikan potensi dampak buruk radikalisme di tubuh aparatur negara.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Menganggap akun media sosial pribadi adalah hak sepenuhnya yang tidak terkait dengan status ASN',
        scoreWeight: 1,
        rationale: 'Keliru — etika dan netralitas ASN melekat termasuk dalam aktivitas ruang digital pribadi.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Menyindirnya secara anonim di kolom komentar agar ia malu dan menghapus unggahannya',
        scoreWeight: 3,
        rationale: 'Tidak profesional dan dapat memicu perdebatan publik yang kontraproduktif.',
      },
    ],
  },
  {
    seedKey: 'TKP-RAD-04',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Saat merancang kegiatan pembinaan pemuda di daerah yang cukup majemuk, salah satu anggota panitia mengusulkan narasumber yang rekam jejak publiknya sering menyampaikan ceramah eksklusif dan merendahkan kelompok lain. Sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pencegahan radikalisme dimulai dari hulu melalui kurasi program dan narasumber yang moderat, inklusif, dan berwawasan kebangsaan. Mengajukan pertimbangan objektif berbasis rekam jejak serta menawarkan alternatif narasumber yang kompeten dan moderat adalah solusi terbaik.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyampaikan keberatan secara objektif berbasis rekam jejak publiknya dalam rapat panitia dan mengusulkan alternatif narasumber yang moderat, kompeten, serta merangkul semua golongan',
        scoreWeight: 5,
        rationale: 'Preventif, objektif, menjaga moderasi kebangsaan, dan langsung memberikan solusi alternatif.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Menyetujui narasumber tersebut tetapi memintanya menandatangani surat agar tidak menyinggung isu sensitif',
        scoreWeight: 3,
        rationale: 'Ada upaya mitigasi, namun tetap berisiko memberi panggung resmi instansi pada narasi eksklusif.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Menolak usulan tersebut secara keras dan menuduh anggota panitia pengusul berpaham radikal',
        scoreWeight: 2,
        rationale: 'Stigmatisasi tanpa klarifikasi objektif justru merusak iklim kerja tim.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Diam dan menyetujui saja agar persiapan kegiatan tidak tertunda',
        scoreWeight: 1,
        rationale: 'Lalainya pengawasan ideologis pada program resmi pemerintah.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Meminta ketua panitia melakukan penelusuran latar belakang terlebih dahulu sebelum menetapkan narasumber',
        scoreWeight: 4,
        rationale: 'Hati-hati dan prosedural, meski lebih baik bila Anda langsung menyampaikan data objektif & alternatifnya.',
      },
    ],
  },
];
