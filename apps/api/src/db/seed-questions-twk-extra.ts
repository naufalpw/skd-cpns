import type { SeedQuestion } from './seed-data';

/**
 * 18 soal TWK HOTS tambahan agar kuota Simulasi Penuh terpenuhi penuh di semua edisi:
 * - TWK_NASIONALISME (+4)
 * - TWK_INTEGRITAS (+4)
 * - TWK_BELA_NEGARA (+4)
 * - TWK_PILAR_NEGARA (+3)
 * - TWK_BAHASA_INDONESIA (+3)
 */
export const TWK_EXTRA_SEED_QUESTIONS: SeedQuestion[] = [
  // ================= TWK_NASIONALISME (+4) =================
  {
    seedKey: 'TWK-EXT-NAS-01',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Sebuah instansi daerah mewajibkan pengadaan seragam dinas dan cenderamata resmi kegiatan kenegaraan memprioritaskan produk UMKM lokal yang memenuhi Tingkat Komponen Dalam Negeri (TKDN). Kebijakan ini mencerminkan wujud nasionalisme di bidang ekonomi karena...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Nasionalisme ekonomi (kemandirian bangsa) diwujudkan melalui keberpihakan nyata pada produk dalam negeri dan pelaku UMKM agar nilai tambah ekonomi berputar di dalam negeri, sekaligus memperkuat daya saing nasional.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Memperkuat kemandirian ekonomi bangsa dan memberdayakan produsen dalam negeri melalui belanja negara yang produktif',
        scoreWeight: 5,
        rationale:
          'Tepat — belanja pemerintah yang mengutamakan produk dalam negeri/TKDN memperkuat kemandirian dan kedaulatan ekonomi nasional.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menutup seluruh hubungan perdagangan internasional agar negara tidak pernah mengimpor barang apa pun',
        scoreWeight: 0,
        rationale:
          'Keliru — nasionalisme ekonomi bukan isolasi mutlak (autarki), melainkan penguatan daya saing dalam negeri di tengah perdagangan global.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menghapus standar mutu barang selama produk tersebut dibuat oleh pelaku usaha setempat',
        scoreWeight: 0,
        rationale:
          'Keliru — kebijakan TKDN tetap mensyaratkan kualitas dan spesifikasi yang akuntabel.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Membatasi kesempatan usaha hanya bagi warga asli kabupaten tersebut dan melarang pelaku usaha dari provinsi lain',
        scoreWeight: 0,
        rationale:
          'Keliru — nasionalisme merangkul seluruh warga negara Indonesia, bukan sikap kedaerahan sempit (primordialisme).',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Mengganti seluruh mekanisme tender terbuka dengan penunjukan langsung kepada kerabat pegawai',
        scoreWeight: 0,
        rationale:
          'Keliru — bertentangan dengan prinsip akuntabilitas dan justru menimbulkan praktik nepotisme.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-NAS-02',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Organisasi Indische Partij yang didirikan oleh Tiga Serangkai (Douwes Dekker, Tjipto Mangoenkoesoemo, dan Ki Hajar Dewantara) pada 1912 memiliki peran penting dalam sejarah nasionalisme Indonesia karena menjadi pelopor...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Indische Partij dikenal sebagai organisasi politik pertama yang secara tegas dan terbuka memperjuangkan kemerdekaan Hindia (Indonesia) penuh serta membangun konsep kebangsaan inklusif lintas suku dan keturunan tanpa diskriminasi rasial.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Gagasan kebangsaan yang inklusif lintas suku serta tujuan politik tegas menuju kemerdekaan Indonesia',
        scoreWeight: 5,
        rationale:
          'Tepat — Indische Partij adalah partai politik pertama yang secara eksplisit menuntut kemerdekaan dan kebangsaan inklusif.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Perjuangan bersenjata gerilya yang dipimpin kerajaan-kerajaan daerah secara terpisah',
        scoreWeight: 0,
        rationale:
          'Keliru — perlawanan fisik kedaerahan terjadi sebelum era pergerakan nasional 1908.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Pembentukan organisasi serikat dagang khusus pengusaha batik di wilayah Surakarta',
        scoreWeight: 0,
        rationale:
          'Keliru — itu merupakan latar belakang Sarekat Dagang Islam (SDI), bukan Indische Partij.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Perumusan naskah Pembukaan UUD 1945 pada sidang pertama BPUPKI',
        scoreWeight: 0,
        rationale:
          'Keliru — perumusan Pembukaan UUD 1945 berlangsung jauh kemudian pada tahun 1945.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Gerakan pelajar Jawa untuk melestarikan kebudayaan keraton tanpa terlibat urusan politik',
        scoreWeight: 0,
        rationale:
          'Keliru — deskripsi tersebut lebih merujuk pada fase awal Budi Utomo, bukan Indische Partij.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-NAS-03',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam rapat penyusunan program bantuan sosial lintas wilayah, seorang kepala bidang terus mendesak agar sebagian besar alokasi anggaran dipusatkan ke kecamatan kelahirannya meskipun data kemiskinan ekstrem justru tertinggi di kecamatan lain. Sikap yang mencerminkan nasionalisme sejati bagi ASN dalam rapat tersebut adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Nasionalisme menempatkan kepentingan bangsa dan keadilan bagi seluruh warga negara di atas sentimen kedaerahan sempit (primordialisme/etnosentrisme). Pengambilan keputusan publik harus berbasis data objektif dan pemerataan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyajikan data kemiskinan objektif dan mendorong alokasi anggaran sesuai prioritas kebutuhan masyarakat secara adil tanpa bias asal daerah',
        scoreWeight: 5,
        rationale:
          'Tepat — mengutamakan keadilan sosial dan kepentingan publik nasional di atas primordialisme daerah.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menyetujui usulan tersebut sebagai bentuk penghormatan terhadap rasa cinta kampung halaman pimpinan',
        scoreWeight: 0,
        rationale:
          'Keliru — menyetujui bias kedaerahan merugikan warga yang paling membutuhkan dan melanggar asas keadilan.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengusulkan agar anggaran justru dipindahkan ke daerah asal Anda sendiri sebagai penyeimbang',
        scoreWeight: 0,
        rationale:
          'Keliru — sama-sama mencerminkan primordialisme dan menyalahi objektivitas kebijakan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Membagi anggaran sama rata tanpa melihat jumlah penduduk miskin agar tidak memicu perdebatan',
        scoreWeight: 0,
        rationale:
          'Keliru — pembagian rata mengabaikan asas keadilan proporsional berdasarkan urgensi kebutuhan.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Memilih diam selama rapat agar hubungan pribadi dengan kepala bidang tetap terjaga',
        scoreWeight: 0,
        rationale:
          'Keliru — membiarkan keputusan bias terjadi bertentangan dengan tanggung jawab publik ASN.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-NAS-04',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Perbedaan mendasar antara semangat nasionalisme yang sehat dengan sikap chauvinisme dalam pergaulan antarbangsa terletak pada...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Nasionalisme Indonesia berlandaskan Pancasila (sila ke-2 dan ke-3): mencintai tanah air secara mendalam sambil tetap menghormati harkat, kedaulatan, dan kesetaraan bangsa lain. Sebaliknya, chauvinisme mengagungkan bangsa sendiri secara ekstrem sembari merendahkan bangsa lain.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Nasionalisme mencintai bangsa sendiri sambil menghargai kesetaraan bangsa lain, sedangkan chauvinisme merendahkan bangsa lain',
        scoreWeight: 5,
        rationale:
          'Tepat — nasionalisme beradab menghormati kemanusiaan universal, berbeda dari chauvinisme yang fanatik dan eksklusif.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Nasionalisme hanya berlaku pada masa perang kemerdekaan, sedangkan chauvinisme berlaku pada masa damai',
        scoreWeight: 0,
        rationale:
          'Keliru — nasionalisme tetap relevan sepanjang masa pembangunan dan perdamaian.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Chauvinisme mendorong kerja sama internasional yang setara, sedangkan nasionalisme menolak diplomasi',
        scoreWeight: 0,
        rationale:
          'Keliru — justru kebalikannya; chauvinisme bersikap agresif/merendahkan bangsa lain.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Nasionalisme berfokus pada pelestarian bahasa asing, sedangkan chauvinisme fokus pada bahasa daerah',
        scoreWeight: 0,
        rationale:
          'Keliru — bukan soal bahasa asing vs daerah, melainkan sikap menghargai vs merendahkan bangsa lain.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Keduanya identik karena sama-sama menuntut warga negara menganggap bangsanya paling unggul di dunia',
        scoreWeight: 0,
        rationale:
          'Keliru — anggapan superioritas mutlak atas bangsa lain adalah ciri chauvinisme, bukan nasionalisme Pancasila.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-NAS-05',
    category: 'TWK',
    subTopicCode: 'TWK_NASIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Deklarasi Djuanda 13 Desember 1957 merupakan tonggak penting nasionalisme dan kedaulatan wilayah Indonesia karena menegaskan prinsip negara kepulauan (Wawasan Nusantara) yang menyatakan bahwa...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Deklarasi Djuanda 1957 menyatakan bahwa seluruh perairan di sekitar, di antara, dan yang menghubungkan pulau-pulau Indonesia adalah bagian yang tak terpisahkan dari kedaulatan NKRI — laut bukan pemisah, melainkan pemersatu bangsa.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Laut di antara dan yang menghubungkan pulau-pulau Indonesia merupakan bagian utuh dari wilayah kedaulatan NKRI sebagai pemersatu bangsa',
        scoreWeight: 5,
        rationale:
          'Tepat — inti Deklarasi Djuanda 1957 yang kemudian diakui secara internasional dalam UNCLOS 1982.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Perairan di antara pulau-pulau besar Indonesia berstatus laut bebas internasional milik seluruh negara',
        scoreWeight: 0,
        rationale:
          'Keliru — justru aturan kolonial (Ordonansi 1939) yang menjadikan laut antar-pulau sebagai laut bebas, dan Deklarasi Djuanda menghapusnya.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Setiap provinsi kepulauan berhak menetapkan batas wilayah laut sendiri secara terpisah dari pemerintah pusat',
        scoreWeight: 0,
        rationale:
          'Keliru — kedaulatan wilayah laut adalah satu kesatuan NKRI, bukan terpecah per provinsi.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Kapal dagang asing dilarang sepenuhnya melintasi perairan Indonesia dalam kondisi apa pun',
        scoreWeight: 0,
        rationale:
          'Keliru — Indonesia tetap menghormati hak lintas damai internasional sesuai hukum laut.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Wilayah kedaulatan Indonesia hanya mencakup daratan pulau utama tanpa meliputi zona perairan di sekitarnya',
        scoreWeight: 0,
        rationale:
          'Keliru — bertentangan langsung dengan prinsip negara kepulauan (Archipelagic State).',
      },
    ],
  },

  // ================= TWK_INTEGRITAS (+4) =================
  {
    seedKey: 'TWK-EXT-INT-01',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Setelah menandatangani berita acara penyelesaian proyek infrastruktur, seorang pejabat pembuat komitmen (PPK) menerima kiriman bingkisan hari raya bernilai mahal di rumahnya dari pihak kontraktor tanpa sepengetahuannya saat penyerahan. Langkah paling berintegritas sesuai ketentuan pengendalian gratifikasi adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Sesuai UU Pemberantasan Tindak Pidana Korupsi (Pasal 12B & 12C), penerimaan gratifikasi yang berhubungan dengan jabatan dan tidak dapat ditolak langsung wajib dilaporkan kepada Unit Pengendali Gratifikasi (UPG) instansi atau KPK paling lambat 30 hari kerja sejak diterima.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Tidak menggunakan bingkisan tersebut dan segera melaporkannya kepada Unit Pengendali Gratifikasi (UPG) atau KPK paling lambat 30 hari kerja',
        scoreWeight: 5,
        rationale:
          'Tepat — memenuhi prosedur hukum pelaporan gratifikasi dalam batas 30 hari kerja dan menjaga integritas jabatan.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Membagikan bingkisan tersebut kepada staf kantor agar tidak dinikmati sendiri',
        scoreWeight: 0,
        rationale:
          'Keliru — tetap tergolong menerima dan memanfaatkan gratifikasi tanpa penetapan status kepemilikan resmi.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menyimpannya di rumah karena proyek sudah selesai dan berita acara sudah ditandatangani sehingga tidak memengaruhi keputusan',
        scoreWeight: 0,
        rationale:
          'Keliru — pemberian pascaproyek tetap terkait jabatan dan berpotensi menjadi gratifikasi terlarang/suap terselubung.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menyumbangkannya secara diam-diam ke panti asuhan tanpa membuat laporan tertulis apa pun',
        scoreWeight: 0,
        rationale:
          'Keliru — penyaluran barang gratifikasi tidak dapat dilakukan sepihak tanpa pelaporan dan penetapan KPK/UPG.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menerimanya sepanjang tidak ada perjanjian tertulis mengenai proyek baru di tahun berikutnya',
        scoreWeight: 0,
        rationale:
          'Keliru — gratifikasi terlarang tidak mensyaratkan adanya perjanjian tertulis sebelumnya.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-INT-02',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Saat melakukan verifikasi berkas perjalanan dinas, bendahara menemukan bukti kuitansi penginapan yang nilainya digelembungkan dari tarif sebenarnya. Pemilik berkas adalah pegawai senior yang meminta bendahara "memahami kebiasaan lama". Tindakan yang mencerminkan integritas adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Integritas berarti konsisten memegang kejujuran dan aturan hukum meski menghadapi tekanan senioritas atau kebiasaan menyimpang. Penggelembungan (mark-up) kuitansi perjalanan dinas merupakan bentuk kecurangan keuangan negara yang harus ditolak dan dikoreksi sesuai bukti sah.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menolak pencairan kuitansi yang tidak sesuai fakta, meminta perbaikan sesuai bukti riil yang sah, dan mencatat verifikasi sesuai prosedur',
        scoreWeight: 5,
        rationale:
          'Tepat — teguh pada kebenaran, akuntabilitas anggaran negara, dan tidak tunduk pada tekanan senioritas.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Meloloskan berkas kali ini karena selisih nominalnya dianggap kecil dan agar tidak merusak hubungan kerja',
        scoreWeight: 0,
        rationale:
          'Keliru — toleransi pada kecurangan kecil membuka jalan normalisasi korupsi.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Meminta bagian dari selisih dana tersebut sebagai syarat agar berkas bisa segera dicairkan',
        scoreWeight: 0,
        rationale:
          'Keliru — tindakan tersebut adalah kolusi dan tindak pidana korupsi.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menyerahkan persetujuan berkas kepada staf magang agar Anda tidak ikut menandatangani',
        scoreWeight: 0,
        rationale:
          'Keliru — menghindar dari tanggung jawab verifikasi dan membiarkan pelanggaran tetap terjadi.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membiarkan kuitansi cair terlebih dahulu lalu menasihatinya secara lisan bulan depan',
        scoreWeight: 0,
        rationale:
          'Keliru — kerugian keuangan negara sudah terjadi jika dana tetap dicairkan.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-INT-03',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Seorang ASN menemukan indikasi penyimpangan sistematis pada pengelolaan retribusi di unit kerjanya yang melibatkan oknum pejabat struktural. Agar integritas terjaga sekaligus tetap efektif dan aman secara prosedural, mekanisme pelaporan yang paling tepat digunakan adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Whistleblowing System (WBS) resmi instansi atau Aparat Pengawasan Intern Pemerintah (APIP/Inspektorat) dirancang khusus untuk melaporkan dugaan pelanggaran/korupsi disertai bukti awal dengan perlindungan kerahasiaan identitas pelapor.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengumpulkan bukti awal secara objektif lalu melaporkannya melalui kanal Whistleblowing System (WBS) resmi atau Inspektorat/APIP',
        scoreWeight: 5,
        rationale:
          'Tepat — menggunakan saluran pengawasan resmi berbasis bukti dengan perlindungan pelapor yang sah.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengunggah dokumen internal kantor secara mentah di akun media sosial pribadi tanpa verifikasi hukum',
        scoreWeight: 0,
        rationale:
          'Keliru — berisiko membocorkan data rahasia, mengganggu proses pembuktian hukum, dan melanggar etika ASN.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengabaikan temuan tersebut karena bukan bagian dari uraian tugas langsung Anda',
        scoreWeight: 0,
        rationale:
          'Keliru — pembiaran terhadap korupsi mencederai komitmen integritas aparatur.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menyebarkan rumor di grup percakapan pegawai agar oknum pejabat tersebut merasa malu sendiri',
        scoreWeight: 0,
        rationale:
          'Keliru — desas-desus tidak menyelesaikan pelanggaran dan dapat merusak barang bukti.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menemui oknum pejabat tersebut berdua saja untuk bernegosiasi agar temuan tidak diperpanjang',
        scoreWeight: 0,
        rationale:
          'Keliru — membuka ruang intimidasi atau kompromi yang melanggar hukum.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-INT-04',
    category: 'TWK',
    subTopicCode: 'TWK_INTEGRITAS',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam pengisian Laporan Harta Kekayaan Penyelenggara Negara (LHKPN) atau pelaporan harta ASN, kewajiban melaporkan aset secara jujur dan berkala pada hakikatnya bertujuan untuk...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pelaporan harta kekayaan merupakan instrumen pencegahan korupsi melalui transparansi dan akuntabilitas, memudahkan pemantauan kewajaran pertambahan harta penyelenggara negara dibandingkan penghasilan sahnya.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mewujudkan transparansi, akuntabilitas, dan deteksi dini terhadap potensi penyalahgunaan wewenang atau kekayaan tidak wajar',
        scoreWeight: 5,
        rationale:
          'Tepat — pelaporan harta adalah instrumen pencegahan korupsi dan pengujian kewajaran aset aparatur.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Memamerkan tingkat kesejahteraan pribadi aparatur kepada masyarakat umum',
        scoreWeight: 0,
        rationale:
          'Keliru — tujuannya pengawasan publik dan akuntabilitas, bukan pamer kekayaan.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Memenuhi syarat administratif semata sehingga nilai aset boleh diperkirakan secara asal',
        scoreWeight: 0,
        rationale:
          'Keliru — data yang tidak akurat menyalahi prinsip kejujuran dan integritas pelaporan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menggantikan kewajiban pelaporan pajak tahunan (SPT) pribadi kepada negara',
        scoreWeight: 0,
        rationale:
          'Keliru — pelaporan LHKPN/harta ASN tidak menghapus kewajiban perpajakan SPT.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membatasi ASN agar tidak diperbolehkan memiliki tabungan atau aset sah dari penghasilan resmi',
        scoreWeight: 0,
        rationale:
          'Keliru — kepemilikan aset yang sah tetap diperbolehkan selama diperoleh secara legal dan dilaporkan jujur.',
      },
    ],
  },

  // ================= TWK_BELA_NEGARA (+4) =================
  {
    seedKey: 'TWK-EXT-BN-01',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Pasal 27 ayat (3) UUD NRI Tahun 1945 menegaskan bahwa setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara. Dalam konteks ancaman nonmiliter di era modern, contoh kontribusi bela negara yang paling relevan bagi seorang tenaga kesehatan atau guru di daerah 3T adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Sesuai UU tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara, pengabdian sesuai profesi merupakan salah satu wujud nyata bela negara menghadapi ancaman nonmiliter seperti ketertinggalan pendidikan, kesehatan, dan kesenjangan wilayah.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengabdi secara profesional meningkatkan kualitas kesehatan dan pendidikan masyarakat perbatasan agar ketahanan sosial bangsa menguat',
        scoreWeight: 5,
        rationale:
          'Tepat — pengabdian sesuai profesi di wilayah 3T memperkuat ketahanan nasional di bidang sosial dan SDM.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Meninggalkan tugas layanan dasar di daerah 3T untuk mengikuti latihan tempur penuh waktu sepanjang tahun',
        scoreWeight: 0,
        rationale:
          'Keliru — bela negara tidak hanya melalui kekuatan bersenjata; meninggalkan tugas profesi justru melemahkan layanan negara di daerah 3T.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menolak bantuan fasilitas kesehatan modern karena dianggap berasal dari pengaruh luar negeri',
        scoreWeight: 0,
        rationale:
          'Keliru — sikap tertutup terhadap kemajuan ilmu pengetahuan tidak sejalan dengan bela negara modern.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menunggu situasi darurat perang terlebih dahulu karena bela negara hanya berlaku saat agresi militer',
        scoreWeight: 0,
        rationale:
          'Keliru — ancaman nonmiliter (kemiskinan, wabah, disinformasi) berlangsung setiap saat dan membutuhkan bela negara aktif.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Meminta pemindahan ke kota besar agar hanya bekerja di pusat pemerintahan',
        scoreWeight: 0,
        rationale:
          'Keliru — tidak mencerminkan kerelaan berkorban untuk bangsa dan negara.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-BN-02',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam Sistem Pertahanan dan Keamanan Rakyat Semesta (Sishankamrata) sebagaimana diatur dalam Pasal 30 ayat (2) UUD NRI Tahun 1945, pembagian peran komponen pertahanan negara yang tepat adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pasal 30 ayat (2) UUD NRI Tahun 1945 menyatakan bahwa usaha pertahanan dan keamanan negara dilaksanakan melalui Sishankamrata oleh TNI dan Kepolisian Negara RI sebagai kekuatan utama, dan rakyat sebagai kekuatan pendukung.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'TNI dan Polri berperan sebagai kekuatan utama, sedangkan seluruh rakyat berperan sebagai kekuatan pendukung',
        scoreWeight: 5,
        rationale:
          'Tepat — sesuai rumusan eksplisit Pasal 30 ayat (2) UUD NRI Tahun 1945 tentang Sishankamrata.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Rakyat sipil berperan sebagai kekuatan utama tempur, sedangkan TNI hanya menjadi penasihat teknis',
        scoreWeight: 0,
        rationale:
          'Keliru — terbalik; TNI dan Polri adalah kekuatan utama, sedangkan rakyat adalah kekuatan pendukung.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Pertahanan dan keamanan sepenuhnya menjadi tanggung jawab TNI saja tanpa keterlibatan Polri maupun masyarakat',
        scoreWeight: 0,
        rationale:
          'Keliru — Sishankamrata bersifat semesta, melibatkan TNI, Polri, dan seluruh warga negara.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Polri bertugas menjaga kedaulatan militer di perbatasan laut, sedangkan TNI mengurus keamanan lalu lintas perkotaan',
        scoreWeight: 0,
        rationale:
          'Keliru — Pasal 30 ayat (3)–(4) menegaskan TNI sebagai alat negara di bidang pertahanan, sedangkan Polri di bidang keamanan dan ketertiban masyarakat.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Organisasi masyarakat daerah memegang wewenang penuh membentuk pasukan bersenjata mandiri di tiap provinsi',
        scoreWeight: 0,
        rationale:
          'Keliru — kekuatan bersenjata negara berada di bawah komando resmi negara (TNI/Polri), bukan milisi daerah.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-BN-03',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Menjelang agenda strategis nasional, beredar kabar bohong (hoaks) terstruktur di media sosial yang memprovokasi perpecahan antarumat dan merusak kepercayaan masyarakat terhadap layanan publik. Wujud bela negara yang paling tepat dilakukan warga negara dan ASN adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Disinformasi dan polarisasi sosial merupakan bentuk ancaman nonmiliter terhadap persatuan bangsa. Literasi digital, verifikasi informasi (tabayyun/saring sebelum sharing), serta pelaporan konten hoaks melalui kanal resmi merupakan wujud bela negara di ruang siber.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Memverifikasi fakta melalui sumber resmi, tidak ikut menyebarkan konten provokatif, melaporkannya ke kanal resmi, serta membagikan klarifikasi akurat',
        scoreWeight: 5,
        rationale:
          'Tepat — menjaga ketahanan informasi dan persatuan bangsa dari ancaman disinformasi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Langsung meneruskan pesan tersebut ke grup keluarga dengan tambahan catatan "entah benar atau tidak"',
        scoreWeight: 0,
        rationale:
          'Keliru — meneruskan informasi belum terverifikasi tetap memperluas dampak hoaks dan keresahan publik.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Membalas dengan membuat narasi balasan yang juga memuat fitnah agar pihak penyebar jera',
        scoreWeight: 0,
        rationale:
          'Keliru — melawan hoaks dengan fitnah baru memperkeruh polarisasi sosial.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menutup seluruh akses internet masyarakat secara permanen agar tidak ada lagi informasi beredar',
        scoreWeight: 0,
        rationale:
          'Keliru — tidak proporsional dan merugikan aktivitas ekonomi, pendidikan, dan layanan publik.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membiarkannya saja karena urusan kebenaran informasi hanya tanggung jawab kementerian terkait',
        scoreWeight: 0,
        rationale:
          'Keliru — ketahanan ruang digital memerlukan partisipasi aktif seluruh warga negara.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-BN-04',
    category: 'TWK',
    subTopicCode: 'TWK_BELA_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Salah satu dari lima nilai dasar Bela Negara adalah "kesadaran berbangsa dan bernegara". Indikator perilaku nyata seorang aparatur negara yang mencerminkan nilai tersebut dalam kehidupan sehari-hari adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Lima nilai dasar Bela Negara mencakup: (1) Cinta tanah air, (2) Sadar berbangsa dan bernegara, (3) Setia pada Pancasila sebagai ideologi negara, (4) Rela berkorban untuk bangsa dan negara, dan (5) Kemampuan awal bela negara. Kesadaran berbangsa dan bernegara tampak dari kepatuhan hukum, pelaksanaan hak dan kewajiban konstitusional, serta mengutamakan kepentingan umum.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Taat membayar pajak tepat waktu, mematuhi peraturan perundang-undangan, serta berpartisipasi aktif dan tertib dalam kehidupan demokrasi',
        scoreWeight: 5,
        rationale:
          'Tepat — mencerminkan pelaksanaan hak dan kewajiban warga negara secara sadar serta kepatuhan pada hukum negara.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Hanya menaati peraturan lalu lintas ketika ada petugas yang sedang berjaga di persimpangan',
        scoreWeight: 0,
        rationale:
          'Keliru — kepatuhan semu menunjukkan rendahnya kesadaran hukum bernegara.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Memanfaatkan fasilitas dinas kantor untuk kepentingan liburan pribadi di akhir pekan',
        scoreWeight: 0,
        rationale:
          'Keliru — penyalahgunaan aset negara bertentangan dengan disiplin dan kesadaran bernegara.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menghindari kewajiban sebagai warga negara dengan alasan pemerintah sudah memiliki pegawai khusus',
        scoreWeight: 0,
        rationale:
          'Keliru — mengabaikan tanggung jawab bersama dalam kehidupan bernegara.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Mengutamakan kepentingan kelompok profesi di atas ketentuan hukum nasional yang berlaku',
        scoreWeight: 0,
        rationale:
          'Keliru — hukum dan kepentingan nasional harus berada di atas kepentingan sektoral.',
      },
    ],
  },

  // ================= TWK_PILAR_NEGARA (+3) =================
  {
    seedKey: 'TWK-EXT-PIL-01',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam sistem ketatanegaraan Indonesia pasca-amandemen UUD NRI Tahun 1945, mekanisme checks and balances antara lembaga legislatif dan yudikatif tercermin pada kewenangan Mahkamah Konstitusi (MK) untuk...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Berdasarkan Pasal 24C ayat (1) UUD NRI Tahun 1945, Mahkamah Konstitusi berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final untuk menguji undang-undang terhadap UUD (judicial review), memutus sengketa kewenangan lembaga negara, pembubaran partai politik, dan perselisihan hasil pemilu.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menguji undang-undang terhadap UUD NRI Tahun 1945 pada tingkat pertama dan terakhir yang putusannya bersifat final',
        scoreWeight: 5,
        rationale:
          'Tepat — sesuai Pasal 24C ayat (1) UUD 1945, MK menguji konstitusionalitas UU yang dibentuk DPR dan Presiden.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menguji peraturan pemerintah dan peraturan daerah terhadap undang-undang',
        scoreWeight: 0,
        rationale:
          'Keliru — pengujian peraturan perundang-undangan di bawah UU terhadap UU adalah kewenangan Mahkamah Agung (Pasal 24A ayat 1).',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menyusun dan mengesahkan Rancangan Anggaran Pendapatan dan Belanja Negara setiap tahun',
        scoreWeight: 0,
        rationale:
          'Keliru — penetapan APBN merupakan kewenangan Presiden bersama DPR (Pasal 23 UUD 1945).',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Mengangkat dan memberhentikan menteri-menteri dalam kabinet pemerintahan',
        scoreWeight: 0,
        rationale:
          'Keliru — pengangkatan dan pemberhentian menteri merupakan hak prerogatif Presiden (Pasal 17 ayat 2).',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Melakukan pemeriksaan pengelolaan dan tanggung jawab keuangan negara secara berkala',
        scoreWeight: 0,
        rationale:
          'Keliru — pemeriksaan keuangan negara merupakan wewenang Badan Pemeriksa Keuangan (BPK, Pasal 23E).',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-PIL-02',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Pasal 37 ayat (5) UUD NRI Tahun 1945 memuat klausul khusus yang tidak dapat dilakukan perubahan dalam proses amandemen konstitusi oleh MPR. Ketentuan yang secara tegas tidak dapat diubah tersebut adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pasal 37 ayat (5) UUD NRI Tahun 1945 secara tegas menyatakan: "Khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan." Hal ini menegaskan komitmen final terhadap keutuhan NKRI.',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Bentuk Negara Kesatuan Republik Indonesia (NKRI)',
        scoreWeight: 5,
        rationale:
          'Tepat — bunyi eksplisit Pasal 37 ayat (5) UUD NRI Tahun 1945.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Jumlah kementerian negara dan struktur badan pemerintahan daerah',
        scoreWeight: 0,
        rationale:
          'Keliru — jumlah kementerian diatur lebih lanjut dengan undang-undang dan dapat disesuaikan.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Masa sidang tahunan DPR dan tata cara pembentukan fraksi di parlemen',
        scoreWeight: 0,
        rationale:
          'Keliru — hal tersebut bersifat teknis kelembagaan dan tidak termasuk klausul Pasal 37 ayat (5).',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Daftar batas usia minimal calon kepala daerah dalam pemilihan umum',
        scoreWeight: 0,
        rationale:
          'Keliru — diatur melalui undang-undang, bukan ketentuan abadi Pasal 37 ayat (5).',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Pembagian jumlah provinsi dan kabupaten/kota di seluruh wilayah Indonesia',
        scoreWeight: 0,
        rationale:
          'Keliru — pemekaran daerah dapat dilakukan melalui undang-undang sesuai kebutuhan pemerintahan.',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-PIL-03',
    category: 'TWK',
    subTopicCode: 'TWK_PILAR_NEGARA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Sebagai ideologi terbuka, Pancasila mampu mengikuti perkembangan zaman tanpa kehilangan jati dirinya. Dimensi Pancasila yang menunjukkan bahwa nilai-nilai dasarnya selalu dapat dijabarkan secara operasional ke dalam kebijakan publik dan peraturan perundang-undangan yang adaptif adalah dimensi...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Menurut Alfian, Pancasila sebagai ideologi terbuka memiliki 3 dimensi: (1) Dimensi Realitas (nilai berakar dari budaya masyarakat), (2) Dimensi Idealisme (mengandung cita-cita luhur), dan (3) Dimensi Fleksibilitas/Pengembangan (mampu dijabarkan menjadi pemikiran baru dan kebijakan operasional yang relevan dengan perkembangan zaman).',
    options: [
      {
        canonicalLabel: 'A',
        optionText: 'Dimensi Fleksibilitas (Pengembangan)',
        scoreWeight: 5,
        rationale:
          'Tepat — dimensi fleksibilitas menunjukkan keluwesan Pancasila untuk dijabarkan secara kontekstual mengikuti perkembangan zaman.',
      },
      {
        canonicalLabel: 'B',
        optionText: 'Dimensi Idealisme',
        scoreWeight: 0,
        rationale:
          'Keliru — dimensi idealisme menekankan cita-cita luhur dan harapan masa depan yang ingin diwujudkan.',
      },
      {
        canonicalLabel: 'C',
        optionText: 'Dimensi Realitas',
        scoreWeight: 0,
        rationale:
          'Keliru — dimensi realitas menekankan bahwa nilai dasar Pancasila sungguh hidup dan berakar dari budaya bangsa.',
      },
      {
        canonicalLabel: 'D',
        optionText: 'Dimensi Dogmatis',
        scoreWeight: 0,
        rationale:
          'Keliru — dogmatis justru ciri ideologi tertutup yang kaku, bukan Pancasila.',
      },
      {
        canonicalLabel: 'E',
        optionText: 'Dimensi Sentralistik',
        scoreWeight: 0,
        rationale:
          'Keliru — bukan merupakan salah satu dari tiga dimensi Pancasila sebagai ideologi terbuka.',
      },
    ],
  },

  // ================= TWK_BAHASA_INDONESIA (+3) =================
  {
    seedKey: 'TWK-EXT-BI-01',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Manakah di antara kalimat dinas berikut yang seluruh kata serapan dan penulisannya BAKU sesuai kaidah EYD V dan KBBI?',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Bentuk baku menurut KBBI adalah "sistem" (bukan sistim), "analisis" (bukan analisa), "risiko" (bukan resiko), "praktik" (bukan praktek), dan "koordinasi" (bukan kordinasi). Hanya opsi A yang seluruh ejaannya baku.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Tim audit sedang menyusun analisis risiko untuk meningkatkan efektivitas sistem pelayanan publik.',
        scoreWeight: 5,
        rationale:
          'Tepat — seluruh kata (analisis, risiko, efektivitas, sistem) sesuai ejaan baku KBBI dan EYD V.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Tim audit sedang menyusun analisa resiko untuk meningkatkan efektifitas sistim pelayanan publik.',
        scoreWeight: 0,
        rationale:
          'Keliru — mengandung empat bentuk tidak baku: analisa, resiko, efektifitas, dan sistim.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Kordinasi lintas dinas diperlukan agar praktek pungutan liar dapat segera dihapuskan.',
        scoreWeight: 0,
        rationale:
          'Keliru — bentuk bakunya adalah "koordinasi" dan "praktik".',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Seluruh peserta wajib membawa fotocopy ijasah yang telah dilegalisir oleh pejabat berwenang.',
        scoreWeight: 0,
        rationale:
          'Keliru — bentuk bakunya adalah "fotokopi", "ijazah", dan "dilegalisasi".',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Jadual sosialisasi perubahan tehnis pelaporan akan diumumkan pada hari Jum\'at.',
        scoreWeight: 0,
        rationale:
          'Keliru — bentuk bakunya adalah "jadwal", "teknis", dan "Jumat".',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-BI-02',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Perhatikan kalimat tidak efektif berikut:\n"Bagi seluruh pegawai yang belum mengumpulkan laporan kinerja triwulan harap segera menyerahkannya kepada bagian kepegawaian."\n\nPerbaikan kalimat agar menjadi kalimat EFEKTIF (memiliki subjek yang jelas dan hemat kata) adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Penggunaan kata depan "Bagi" di awal kalimat membuat frasa "seluruh pegawai..." berubah menjadi keterangan sehingga kalimat kehilangan subjek. Menghapus preposisi "Bagi" menjadikan "Seluruh pegawai yang belum mengumpulkan laporan kinerja triwulan" sebagai subjek yang jelas.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Seluruh pegawai yang belum mengumpulkan laporan kinerja triwulan harap segera menyerahkannya kepada bagian kepegawaian.',
        scoreWeight: 5,
        rationale:
          'Tepat — subjek kalimat menjadi jelas, lugas, dan bebas dari kelebihan preposisi di awal kalimat.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Untuk bagi seluruh pegawai yang belum mengumpulkan laporan kinerja triwulan agar segera menyerahkan.',
        scoreWeight: 0,
        rationale:
          'Keliru — menggunakan preposisi ganda ("Untuk bagi") dan tetap kehilangan subjek.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Kepada semua para pegawai yang belum mengumpulkan laporan kinerja harap segera menyerahkan.',
        scoreWeight: 0,
        rationale:
          'Keliru — pleonasme ("semua para") dan diawali preposisi "Kepada" sehingga tanpa subjek.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Dimana seluruh pegawai yang belum mengumpulkan laporan kinerja agar segera menyerahkannya.',
        scoreWeight: 0,
        rationale:
          'Keliru — kata tanya/hubung "di mana" tidak tepat digunakan sebagai pembuka kalimat berita/perintah.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Bagi para pegawai-pegawai yang belum mengumpulkan laporan kinerja triwulan supaya menyerahkan segera.',
        scoreWeight: 0,
        rationale:
          'Keliru — masih diawali preposisi "Bagi" dan mengandung pengulangan jamak ("para pegawai-pegawai").',
      },
    ],
  },
  {
    seedKey: 'TWK-EXT-BI-03',
    category: 'TWK',
    subTopicCode: 'TWK_BAHASA_INDONESIA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Bacalah paragraf berikut dengan saksama!\n"Transformasi arsip ke format digital memangkas waktu pencarian dokumen perizinan dari rata-rata dua hari kerja menjadi kurang dari sepuluh menit. Selain menghemat ruang penyimpanan fisik dan biaya cetak kertas, sistem ini juga memudahkan audit karena setiap riwayat akses tercatat otomatis. Oleh karena itu, percepatan digitalisasi arsip menjadi langkah strategis untuk meningkatkan akuntabilitas birokrasi."\n\nGagasan utama paragraf tersebut adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Paragraf tersebut berpola induktif: kalimat pertama dan kedua menyajikan fakta pendukung (efisiensi waktu, penghematan ruang/kertas, kemudahan audit), lalu disimpulkan pada kalimat terakhir ("Oleh karena itu...") sebagai gagasan utama paragraf.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Percepatan digitalisasi arsip merupakan langkah strategis untuk meningkatkan akuntabilitas birokrasi',
        scoreWeight: 5,
        rationale:
          'Tepat — merupakan simpulan kalimat utama pada akhir paragraf induktif yang merangkum keseluruhan isi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Pencarian dokumen fisik di seluruh instansi pemerintah selalu memakan waktu tepat dua hari kerja',
        scoreWeight: 0,
        rationale:
          'Keliru — hanya rincian pendukung pada kalimat pertama, bukan gagasan utama paragraf.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Biaya cetak kertas adalah pengeluaran terbesar dalam anggaran operasional instansi',
        scoreWeight: 0,
        rationale:
          'Keliru — tidak dinyatakan sebagai pengeluaran terbesar dalam teks.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Audit dokumen tidak lagi diperlukan setelah instansi beralih ke sistem arsip digital',
        scoreWeight: 0,
        rationale:
          'Keliru — bertentangan dengan teks yang justru menyebut sistem digital memudahkan audit.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Ruang penyimpanan fisik harus segera dibongkar begitu arsip dipindai',
        scoreWeight: 0,
        rationale:
          'Keliru — merupakan kesimpulan berlebihan yang tidak tercantum dalam paragraf.',
      },
    ],
  },
];
