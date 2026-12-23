import type { SeedQuestion } from './seed-data';

/**
 * 27 soal TKP tambahan agar kuota Simulasi Penuh terpenuhi penuh di semua edisi:
 * - TKP_PELAYANAN_PUBLIK (+5) ['2019', '2024', '2026']
 * - TKP_JEJARING_KERJA (+4) ['2019', '2024', '2026']
 * - TKP_SOSIAL_BUDAYA (+5) ['2019', '2024', '2026']
 * - TKP_TIK (+5) ['2019', '2024', '2026']
 * - TKP_PROFESIONALISME (+5) ['2019', '2024', '2026']
 * - TKP_ANTI_RADIKALISME (+3) ['2024', '2026'] (tidak masuk CPNS 2019)
 */
export const TKP_EXTRA_SEED_QUESTIONS: SeedQuestion[] = [
  // ================= TKP_PELAYANAN_PUBLIK (+5) =================
  {
    seedKey: 'TKP-EXT-PEL-01',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Sistem antrean daring di kantor pelayanan Anda mengalami gangguan koneksi selama 20 menit sementara ruang tunggu mulai penuh dan beberapa warga mulai mengeluh karena khawatir terlambat kembali bekerja. Sikap Anda sebagai petugas pelayanan adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pilihan bernilai 5 memadukan komunikasi transparan yang menenangkan, koordinasi cepat dengan tim TI, serta penerapan layanan manual darurat (contingent workflow) agar warga tetap terlayani tanpa kebingungan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyampaikan permohonan maaf dan informasi perkiraan penanganan secara terbuka, berkoordinasi dengan tim TI, serta mengaktifkan pencatatan verifikasi manual sementara agar proses warga tetap berjalan',
        scoreWeight: 5,
        rationale:
          'Paling proaktif, transparan, empatik, dan menghadirkan solusi darurat agar layanan tidak berhenti total.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menenangkan warga dengan menjelaskan gangguan jaringan sedang diperbaiki dan meminta mereka menunggu di kursi ruang tunggu',
        scoreWeight: 4,
        rationale:
          'Komunikatif dan sopan, namun belum menyiapkan langkah alternatif sementara agar antrean tetap bergerak.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Memasang pengumuman tertulis "Sistem Sedang Gangguan" di kaca loket lalu menunggu tim TI menyelesaikannya',
        scoreWeight: 3,
        rationale:
          'Memberi informasi dasar, tetapi terkesan pasif dan kurang empatik terhadap kegelisahan pemohon.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Meminta warga yang terburu-buru untuk pulang dulu dan datang kembali keesokan hari',
        scoreWeight: 2,
        rationale:
          'Menyulitkan warga yang sudah meluangkan waktu datang padahal gangguan masih bisa ditangani.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menutup tirai loket dan membiarkan bagian keamanan menghadapi keluhan warga',
        scoreWeight: 1,
        rationale:
          'Menghindari tanggung jawab pelayanan dan memperburuk citra instansi.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PEL-02',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Seorang warga penyandang tunarungu datang mengurus surat keterangan usaha di loket Anda. Ia kesulitan memahami penjelasan lisan petugas di balik partisi kaca. Tindakan terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pelayanan publik yang berkualitas wajib bersifat inklusif dan ramah disabilitas. Menggunakan media komunikasi visual/tertulis yang jelas, bahasa tubuh ramah, serta pendampingan setara menjamin hak layanan tanpa diskriminasi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyambut dengan ramah, berkomunikasi melalui tulisan jelas atau layar tablet beserta daftar syarat visual langkah demi langkah, dan memastikan seluruh keperluannya selesai tuntas',
        scoreWeight: 5,
        rationale:
          'Sangat inklusif, adaptif, menghormati martabat pemohon disabilitas, dan memastikan layanan tuntas.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Berbicara lebih lambat dengan artikulasi mulut jelas sambil menuliskan poin syarat utama di secarik kertas',
        scoreWeight: 4,
        rationale:
          'Sangat baik dan membantu, hanya sedikit kurang terstruktur dibanding panduan visual lengkap.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menyerahkan brosur persyaratan umum lalu menunjuk bagian formulir yang harus diisi',
        scoreWeight: 3,
        rationale:
          'Cukup membantu, namun masih minim pendampingan personal untuk memastikan pemohon paham.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Memintanya datang kembali bersama pendamping keluarga yang bisa mendengar agar komunikasi lebih mudah',
        scoreWeight: 2,
        rationale:
          'Membebani pemohon dan belum memenuhi asas pelayanan publik yang ramah disabilitas.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Meninggikan volume suara berulang kali dari balik kaca hingga warga di sekitar ikut menoleh',
        scoreWeight: 1,
        rationale:
          'Tidak efektif bagi penyandang tunarungu dan berpotensi membuatnya merasa tidak nyaman.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PEL-03',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Lima belas menit sebelum jam tutup loket, seorang warga dari kecamatan terpencil datang dengan berkas yang masih kurang satu lembar fotokopi dokumen pendukung. Ia tampak kelelahan karena menempuh perjalanan dua jam. Sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pelayanan publik berorientasi solusi menyeimbangkan kepatuhan syarat administratif dengan empati terhadap kondisi warga. Membantu memfasilitasi kelengkapan sederhana atau solusi digital sah dalam batas aturan membuat warga tidak perlu pulang dengan tangan kosong.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Memeriksa dokumen aslinya terlebih dahulu, membantu memindai/mencetak salinan dokumen sesuai fasilitas layanan yang tersedia, dan menyelesaikan permohonannya selama syarat sah terpenuhi',
        scoreWeight: 5,
        rationale:
          'Empatik, solutif, tetap taat aturan kelengkapan berkas, dan meringankan beban warga dari daerah jauh.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengarahkan lokasi tempat fotokopi terdekat di seberang kantor dan bersedia menunggu sebentar jika ia bisa kembali sebelum loket benar-benar ditutup',
        scoreWeight: 4,
        rationale:
          'Cukup membantu dan fleksibel, meski belum memanfaatkan solusi tercepat di dalam kantor.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menerima berkas lainnya terlebih dahulu sebagai tanda terima sementara dan memintanya mengirim salinan yang kurang besok atau via kanal resmi',
        scoreWeight: 3,
        rationale:
          'Ada niat membantu, namun warga tetap harus mengurus susulan jika tidak tuntas hari itu.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menolak berkas secara langsung dan memintanya kembali minggu depan dengan dokumen lengkap',
        scoreWeight: 2,
        rationale:
          'Kaku dan kurang berempati terhadap jarak tempuh pemohon.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Meloloskan permohonan tanpa dokumen pendukung wajib agar cepat pulang tepat waktu',
        scoreWeight: 1,
        rationale:
          'Melanggar prosedur administrasi dan berisiko menimbulkan cacat hukum dokumen.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PEL-04',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Di kanal pengaduan resmi instansi, seorang warga menuliskan keluhan dengan nada cukup emosional mengenai lambatnya penerbitan izin usahanya yang ternyata tertahan karena salah input alamat oleh petugas. Langkah terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Respons pengaduan publik yang unggul mengutamakan pengakuan objektif tanpa defensif, permintaan maaf tulus, perbaikan kesalahan segera, serta pemberian kepastian waktu penyelesaian kepada warga.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menghubungi warga secara sopan, memohon maaf atas kekeliruan internal, segera memprioritaskan koreksi data dan penerbitan izin, serta menginformasikan estimasi waktu pastinya',
        scoreWeight: 5,
        rationale:
          'Bertanggung jawab penuh, cepat memperbaiki kesalahan internal, dan memberikan kepastian layanan kepada warga.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Segera memperbaiki data yang keliru di sistem dan membalas aduan dengan pemberitahuan bahwa berkas sedang diproses ulang',
        scoreWeight: 4,
        rationale:
          'Sudah solutif, namun belum disertai permintaan maaf tulus dan kepastian estimasi waktu penyelesaian.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Meneruskan keluhan kepada petugas yang melakukan salah input agar ia sendiri yang menyelesaikannya',
        scoreWeight: 3,
        rationale:
          'Berpotensi memperlambat penyelesaian bagi warga bila tidak dipantau hingga tuntas.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Membalas komentar dengan menjelaskan bahwa volume permohonan memang sangat tinggi sehingga kesalahan wajar terjadi',
        scoreWeight: 2,
        rationale:
          'Bersikap defensif dan terkesan mencari pembenaran atas kekeliruan internal.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menghapus komentar warga tersebut karena bahasanya dianggap tidak sopan terhadap instansi',
        scoreWeight: 1,
        rationale:
          'Anti-kritik, tidak transparan, dan melanggar prinsip pengelolaan pengaduan publik.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PEL-05',
    category: 'TKP',
    subTopicCode: 'TKP_PELAYANAN_PUBLIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Saat Anda sedang melayani antrean masyarakat, seorang kenalan lama datang langsung menghampiri meja Anda dan berbisik meminta berkasnya didahulukan karena ia sedang buru-buru. Sikap yang paling tepat adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Asas keadilan dan non-diskriminasi dalam pelayanan publik mengharuskan setiap warga dilayani sesuai urutan antrean yang sah tanpa keistimewaan pribadi, disampaikan dengan ramah dan santun.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyapa dengan ramah namun menjelaskan secara tegas dan sopan bahwa semua warga harus mengikuti urutan antrean demi keadilan, lalu mengarahkannya mengambil nomor antrean',
        scoreWeight: 5,
        rationale:
          'Menjaga asas keadilan, integritas pelayanan, dan tetap menjaga kesantunan komunikasi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Memintanya mengambil nomor antrean dan berjanji akan mengecek kelengkapan berkasnya begitu tiba gilirannya',
        scoreWeight: 4,
        rationale:
          'Tetap adil pada antrean, hanya penjelasan prinsip keadilannya kurang ditegaskan sejak awal.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menyuruhnya menunggu di luar ruangan hingga antrean agak sepi baru Anda panggil',
        scoreWeight: 3,
        rationale:
          'Tidak memotong antrean saat ramai, tetapi tetap kurang transparan dari sisi sistem antrean resmi.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menitipkan berkas kenalan tersebut ke loket rekan di sebelah agar tidak terlihat warga di antrean Anda',
        scoreWeight: 2,
        rationale:
          'Tetap melanggar prinsip keadilan antrean dengan cara terselubung.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Langsung memproses berkasnya saat itu juga demi menjaga hubungan pertemanan',
        scoreWeight: 1,
        rationale:
          'Diskriminatif, tidak adil terhadap warga lain, dan merusak kepercayaan publik.',
      },
    ],
  },

  // ================= TKP_JEJARING_KERJA (+4) =================
  {
    seedKey: 'TKP-EXT-JEJ-01',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Instansi Anda ditugaskan menyusun program penurunan stunting bersama dinas kesehatan, dinas sosial, dan pemerintah desa, namun tiap pihak awalnya masih berjalan dengan format data yang berbeda-beda. Inisiatif jejaring kerja terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Jejaring kerja lintas sektor membutuhkan kemampuan membangun kesepahaman bersama, menyatukan standar kolaborasi, serta membagi peran yang saling melengkapi agar target program tercapai efektif.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menginisiasi forum sinkronisasi singkat untuk menyepakati format data bersama, alur berbagi informasi, dan pembagian peran yang jelas antarinstansi',
        scoreWeight: 5,
        rationale:
          'Proaktif membangun sinergi lintas sektor, menghilangkan ego sektoral, dan menyamakan standar kerja.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengirimkan format data dari unit Anda kepada instansi lain dan berharap mereka menyesuaikan',
        scoreWeight: 4,
        rationale:
          'Ada inisiatif penyelarasan, tetapi masih satu arah tanpa musyawarah bersama mitra.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Tetap mengerjakan bagian instansi Anda saja dengan rapi sambil menunggu dinas lain selesai',
        scoreWeight: 3,
        rationale:
          'Bertanggung jawab pada tugas sendiri, namun belum memecahkan hambatan kolaborasi lintas unit.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Melaporkan ke pimpinan bahwa instansi lain tidak kooperatif sehingga program sulit dijalankan',
        scoreWeight: 2,
        rationale:
          'Cenderung menyalahkan mitra alih-alih mencari titik temu koordinasi.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menolak bergabung dalam tim lintas sektor karena proses koordinasinya dianggap terlalu rumit',
        scoreWeight: 1,
        rationale:
          'Menunjukkan ego sektoral tinggi dan enggan berkolaborasi.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-JEJ-02',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Salah satu anggota tim proyek Anda yang berasal dari divisi berbeda sedang mengalami kendala beban kerja mendadak sehingga penyerahan bagian datanya berpotensi mundur dua hari dari jadwal tim. Sikap kolaboratif Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Kolaborasi tim yang matang mengedepankan komunikasi terbuka, saling bantu sesuai kapasitas, dan penyesuaian rencana kerja bersama agar tujuan tim tetap tercapai tanpa menyalahkan rekan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menghubunginya dengan baik untuk memetakan kendala, menawarkan bantuan teknis pada bagian yang bisa dibagi, serta menyusun ulang linimasa mikro bersama tim agar tenggat akhir tetap aman',
        scoreWeight: 5,
        rationale:
          'Sangat suportif, komunikatif, solutif, dan menjaga keberhasilan target bersama tim.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menanyakan kepastian kapan data bisa selesai lalu menyesuaikan urutan pekerjaan bagian Anda terlebih dahulu',
        scoreWeight: 4,
        rationale:
          'Adaptif dan konstruktif, meski belum menawarkan dukungan kolaboratif langsung.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengingatkannya melalui grup proyek mengenai kesepakatan tenggat waktu yang sudah ditetapkan',
        scoreWeight: 3,
        rationale:
          'Menjaga jadwal, tetapi kurang empatik dan belum membantu menyelesaikan hambatan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Langsung melaporkan keterlambatannya ke pimpinan divisi tanpa berbicara dulu dengannya',
        scoreWeight: 2,
        rationale:
          'Merusak rasa saling percaya antaranggota tim sebelum upaya komunikasi dilakukan.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membiarkan proyek tertunda sambil menegaskan bahwa keterlambatan bukan salah bagian Anda',
        scoreWeight: 1,
        rationale:
          'Individualistis dan mengabaikan tanggung jawab bersama atas hasil tim.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-JEJ-03',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda mewakili instansi menghadiri seminar nasional pengembangan layanan publik bersama perwakilan kementerian, akademisi, dan komunitas masyarakat. Cara terbaik memanfaatkan forum tersebut untuk memperkuat jejaring kerja adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Jejaring kerja profesional dibangun secara aktif melalui pertukaran gagasan yang bernilai, saling mengenal peran lintas pemangku kepentingan, dan tindak lanjut konkret yang bermanfaat bagi organisasi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Berpartisipasi aktif dalam diskusi, bertukar kontak profesional dengan narasumber dan peserta relevan, serta merangkum peluang kolaborasi nyata untuk dilaporkan ke unit kerja',
        scoreWeight: 5,
        rationale:
          'Membangun relasi profesional secara strategis dan membawa manfaat konkret bagi instansi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengikuti seluruh sesi materi dengan serius dan bertukar kartu nama dengan beberapa peserta di meja yang sama',
        scoreWeight: 4,
        rationale:
          'Baik dan terbuka, hanya belum melangkah pada pemetaan tindak lanjut kerja sama.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Fokus mencatat materi seminar saja dan hanya berbicara dengan rekan yang datang satu kantor',
        scoreWeight: 3,
        rationale:
          'Tertib mengikuti acara, tetapi melewatkan kesempatan memperluas jejaring eksternal.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Hanya hadir untuk mengisi daftar hadir dan berfoto bersama lalu pulang lebih awal',
        scoreWeight: 2,
        rationale:
          'Formalitas belaka dan tidak memberi nilai tambah bagi organisasi.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menghindari interaksi dengan peserta instansi lain karena merasa sudah cukup sibuk dengan pekerjaan internal',
        scoreWeight: 1,
        rationale:
          'Tertutup dan menghambat pengembangan jejaring kerja profesional.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-JEJ-04',
    category: 'TKP',
    subTopicCode: 'TKP_JEJARING_KERJA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Terjadi kesalahpahaman komunikasi antara dua rekan kerja di tim Anda terkait pembagian tugas publikasi acara sehingga suasana diskusi memanas dan pekerjaan terhambat. Peran Anda dalam menjaga kekompakan tim adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Memelihara jejaring kerja internal mencakup kemampuan menjadi penengah yang objektif, meredakan ketegangan secara bijak, dan mengembalikan fokus pada pembagian peran yang adil demi keberhasilan acara.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menengahi dengan tenang dan objektif, mendengarkan perspektif kedua pihak, lalu membantu merumuskan kembali pembagian tugas yang jelas dan disepakati bersama',
        scoreWeight: 5,
        rationale:
          'Menjadi mediator konstruktif yang memulihkan hubungan kerja sekaligus melancarkan tugas tim.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengajak keduanya beristirahat sejenak agar emosi mereda sebelum melanjutkan pembagian tugas',
        scoreWeight: 4,
        rationale:
          'Bijak meredakan situasi, meski belum langsung menyelesaikan kejelasan pembagian tugasnya.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Melaporkan perselisihan kepada ketua panitia agar ketua yang mengambil keputusan',
        scoreWeight: 3,
        rationale:
          'Cukup aman secara struktural, tetapi kurang inisiatif meredakan konflik ringan di tingkat rekan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Memilih diam dan fokus mengerjakan bagian sendiri seolah tidak terjadi apa-apa',
        scoreWeight: 2,
        rationale:
          'Pasif dan membiarkan hambatan tim berlarut.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membela rekan yang paling dekat dengan Anda dan menyalahkan pihak lainnya di depan tim',
        scoreWeight: 1,
        rationale:
          'Memperkeruh konflik dan memecah soliditas tim.',
      },
    ],
  },

  // ================= TKP_SOSIAL_BUDAYA (+5) =================
  {
    seedKey: 'TKP-EXT-SOS-01',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda baru saja dimutasi ke unit kerja di provinsi lain yang memiliki adat istiadat, logat bahasa daerah, dan kebiasaan interaksi sosial berbeda dari daerah asal Anda. Cara adaptasi terbaik yang Anda lakukan adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Kompetensi Sosial Budaya ASN menuntut kepekaan, keterbukaan belajar, dan penghormatan terhadap kearifan lokal tanpa kehilangan profesionalisme, sehingga tercipta penerimaan yang harmonis di lingkungan baru.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Aktif mempelajari tata krama dan kearifan lokal setempat, menghormati adat yang berlaku, serta membuka komunikasi hangat dengan rekan dan masyarakat sekitar',
        scoreWeight: 5,
        rationale:
          'Paling adaptif, rendah hati, menghargai keberagaman lokal, dan membangun harmoni sejak awal.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Berperilaku sopan dan mengikuti kebiasaan lingkungan kerja sedikit demi sedikit sambil mengamati dari rekan sekitar',
        scoreWeight: 4,
        rationale:
          'Baik dan menghormati budaya lokal, meski inisiatif berbaurnya sedikit lebih pelan.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Fokus bekerja sesuai aturan formal saja dan hanya bergaul akrab dengan rekan yang satu daerah asal',
        scoreWeight: 3,
        rationale:
          'Cukup profesional dalam tugas, namun cenderung eksklusif secara sosial budaya.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Sering membandingkan kebiasaan setempat dengan daerah asal Anda karena merasa kebiasaan asal lebih maju',
        scoreWeight: 2,
        rationale:
          'Menunjukkan etnosentrisme yang dapat menyinggung masyarakat setempat.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menolak menghadiri kegiatan sosial kantor dan langsung mengajukan permohonan pindah kembali',
        scoreWeight: 1,
        rationale:
          'Tidak mampu beradaptasi dan menolak keberagaman wilayah NKRI.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-SOS-02',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Dalam rapat penyusunan jadwal pelatihan tingkat kabupaten, tanggal yang diusulkan bertepatan dengan hari besar keagamaan salah satu kelompok peserta dari kecamatan setempat. Sikap Anda dalam forum rapat adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Sensitivitas sosial budaya tercermin dari perhatian terhadap hak beribadah dan tradisi seluruh kelompok masyarakat, serta mendorong kesepakatan jadwal yang inklusif bagi semua pihak.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengingatkan panitia secara santun mengenai hari besar keagamaan tersebut dan mengusulkan alternatif tanggal lain agar seluruh peserta dapat hadir tanpa terganggu ibadahnya',
        scoreWeight: 5,
        rationale:
          'Sangat peka keberagaman, inklusif, dan proaktif memberikan solusi jadwal alternatif.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menanyakan kepada perwakilan kelompok peserta terkait apakah mereka keberatan jika jadwal tetap dilaksanakan pada tanggal tersebut',
        scoreWeight: 4,
        rationale:
          'Menghargai suara pihak terkait, meski lebih baik langsung mengusulkan penjadwalan ulang yang inklusif.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengusulkan agar acara tetap berjalan tetapi peserta yang merayakan hari besar diberi izin tidak hadir',
        scoreWeight: 3,
        rationale:
          'Memberi kelonggaran, tetapi tetap membuat sebagian peserta kehilangan hak mengikuti pelatihan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Tetap menyetujui tanggal awal karena mayoritas peserta tidak merayakan hari besar tersebut',
        scoreWeight: 2,
        rationale:
          'Kurang peka terhadap hak dan kenyamanan kelompok minoritas.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menganggap urusan keagamaan adalah masalah pribadi yang tidak perlu dipertimbangkan dalam jadwal dinas',
        scoreWeight: 1,
        rationale:
          'Arogan dan tidak menghormati nilai toleransi beragama.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-SOS-03',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Saat makan siang bersama di kantin kantor, beberapa rekan melontarkan candaan yang meniru logat suku tertentu secara berlebihan sehingga seorang pegawai baru dari daerah tersebut tampak tersenyum canggung dan terdiam. Tindakan terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Menjaga ruang kerja yang inklusif berarti tidak menoleransi stereotip atau ejekan berbasis suku/budaya, sekaligus meredakan situasi secara elegan tanpa mempermalukan siapa pun.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mencairkan suasana dengan mengalihkan percakapan ke topik positif, mengajak pegawai baru terlibat obrolan secara hangat, serta mengingatkan rekan dengan sopan bahwa candaan berbasis suku dapat menyinggung',
        scoreWeight: 5,
        rationale:
          'Berani menjaga etika keberagaman secara santun, melindungi rekan baru, dan membangun suasana kerja yang saling menghormati.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Tidak ikut tertawa, segera mengalihkan topik pembicaraan ke hal lain, dan menyapa pegawai baru agar merasa nyaman',
        scoreWeight: 4,
        rationale:
          'Baik dan empatik, hanya belum memberi pengingat halus agar candaan serupa tidak terulang.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Memilih diam selama makan siang lalu menghibur pegawai baru setelah kembali ke meja kerja',
        scoreWeight: 3,
        rationale:
          'Ada kepedulian, namun belum menghentikan ketidaknyamanan saat kejadian berlangsung.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Ikut tersenyum tipis agar tidak dianggap kaku oleh rekan-rekan yang lain',
        scoreWeight: 2,
        rationale:
          'Secara tidak langsung membenarkan candaan stereotip suku.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Ikut menimpali candaan logat tersebut supaya suasana kantin semakin ramai',
        scoreWeight: 1,
        rationale:
          'Melakukan perundungan verbal berbasis suku dan merusak kerukunan lingkungan kerja.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-SOS-04',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Di tim kerja Anda terdapat kesenjangan gaya komunikasi antara pegawai senior yang terbiasa berdiskusi tatap muka formal dan pegawai muda yang lebih menyukai pesan singkat serbacepat. Akibatnya kerap terjadi salah tangkap nada bicara. Sikap Anda untuk menjembatani perbedaan generasi ini adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Keragaman sosial budaya juga mencakup keberagaman lintas generasi di tempat kerja. Membangun jembatan komunikasi yang saling menghargai pengalaman senior dan kecepatan adaptasi generasi muda menciptakan kolaborasi harmonis.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengajak tim menyepakati etika komunikasi bersama yang memadukan kesantunan lintas generasi dengan kejelasan informasi, baik saat tatap muka maupun melalui pesan digital',
        scoreWeight: 5,
        rationale:
          'Inklusif lintas generasi, konstruktif, dan menciptakan standar komunikasi yang nyaman bagi semua pihak.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menyesuaikan gaya komunikasi pribadi Anda saat berbicara dengan masing-masing kelompok agar tidak timbul salah paham',
        scoreWeight: 4,
        rationale:
          'Adaptif secara individu, meski belum membangun kesepakatan bersama untuk seluruh tim.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menyarankan pegawai muda agar selalu mengikuti cara komunikasi pegawai senior tanpa pengecualian',
        scoreWeight: 3,
        rationale:
          'Menghormati senioritas, tetapi kurang mendorong adaptasi dua arah.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Meminta kelompok yang berbeda generasi dipisahkan saja ke tim proyek yang berbeda',
        scoreWeight: 2,
        rationale:
          'Menghindari kolaborasi lintas generasi alih-alih mengelola keberagaman.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menganggap wajar jika generasi berbeda selalu berselisih sehingga tidak perlu dijembatani',
        scoreWeight: 1,
        rationale:
          'Apatis terhadap iklim kerja yang harmonis.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-SOS-05',
    category: 'TKP',
    subTopicCode: 'TKP_SOSIAL_BUDAYA',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Program penyuluhan kesehatan lingkungan dari dinas Anda sempat mendapat keraguan dari sebagian warga desa karena dianggap kurang sejalan dengan tradisi turun-temurun mereka. Pendekatan sosial budaya paling tepat yang Anda pilih adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pelaksanaan kebijakan publik di masyarakat majemuk akan berhasil apabila melibatkan tokoh adat/masyarakat setempat secara dialogis, menghormati kearifan lokal, dan menjelaskan manfaat program dengan bahasa yang mudah diterima.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Berdialog terbuka bersama tokoh adat dan masyarakat, mendengarkan kekhawatiran mereka, lalu mengemas pesan kesehatan secara selaras dengan nilai kearifan lokal tanpa menggurui',
        scoreWeight: 5,
        rationale:
          'Partisipatif, menghormati budaya lokal, persuasif, dan efektif menjembatani tujuan program dengan masyarakat.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mengadakan sosialisasi ulang dengan contoh nyata keberhasilan program dari desa tetangga yang sudah menjalankannya',
        scoreWeight: 4,
        rationale:
          'Cukup persuasif, namun akan jauh lebih kuat jika terlebih dahulu menggandeng tokoh adat setempat.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Membagikan selebaran materi penyuluhan dan menyerahkan keputusannya sepenuhnya kepada warga',
        scoreWeight: 3,
        rationale:
          'Menghindari paksaan, tetapi kurang membangun dialog untuk meluruskan keraguan warga.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Tetap memaksakan penerapan aturan dengan ancaman sanksi administratif agar warga segera patuh',
        scoreWeight: 2,
        rationale:
          'Otoriter dan berpotensi memicu resistensi sosial lebih besar.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menghentikan program di desa tersebut dan melabeli warganya sulit diajak maju',
        scoreWeight: 1,
        rationale:
          'Menyerah terlalu cepat dan bersikap merendahkan budaya masyarakat.',
      },
    ],
  },

  // ================= TKP_TIK (+5) =================
  {
    seedKey: 'TKP-EXT-TIK-01',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Instansi Anda mulai menerapkan aplikasi persuratan dan disposisi elektronik (e-Office) untuk menggantikan surat kertas. Beberapa rekan di unit Anda mengeluh alurnya terasa asing dan ingin kembali memakai buku agenda manual. Sikap Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Adaptasi TIK yang unggul ditunjukkan dengan cepat mempelajari sistem baru, aktif membantu rekan yang kesulitan melalui panduan praktis, dan mendorong pemanfaatan teknologi demi efisiensi kerja unit.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Segera mempelajari seluruh fitur e-Office, menggunakannya secara konsisten, serta membantu membimbing rekan dan membuat ringkasan panduan singkat agar satu unit lancar beradaptasi',
        scoreWeight: 5,
        rationale:
          'Adaptif terhadap transformasi digital sekaligus memberdayakan tim agar perubahan berjalan mulus.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mempelajari dan memakai aplikasi tersebut untuk seluruh tugas pribadi Anda serta membantu rekan jika mereka bertanya',
        scoreWeight: 4,
        rationale:
          'Sudah adaptif dan suportif, meski inisiatif pendampingan kolektifnya masih bisa ditingkatkan.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menggunakan aplikasi e-Office untuk surat penting saja sambil tetap mencatat ulang di buku manual',
        scoreWeight: 3,
        rationale:
          'Setengah hati dan justru menimbulkan pekerjaan ganda yang tidak efisien.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menunda penggunaan aplikasi hingga atasan melakukan pemeriksaan mendadak',
        scoreWeight: 2,
        rationale:
          'Lamban beradaptasi dan bekerja hanya karena pengawasan.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Ikut menolak sistem baru dan meminta pimpinan kembali ke cara manual seperti dulu',
        scoreWeight: 1,
        rationale:
          'Resisten terhadap kemajuan teknologi dan efisiensi pelayanan.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-TIK-02',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda menerima surel (email) yang mengatasnamakan admin sistem kepegawaian meminta Anda segera mengklik tautan eksternal dan memasukkan kata sandi akun dinas beserta kode OTP agar akun tidak terblokir dalam 1 jam. Tindakan keamanan TIK yang paling tepat adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pesan mendesak yang meminta kata sandi dan kode OTP melalui tautan eksternal merupakan ciri klasik serangan phishing. ASN wajib tidak mengklik tautan, memverifikasi ke tim TI resmi, dan melaporkan upaya phishing agar pegawai lain terlindungi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Tidak mengklik tautan maupun memberikan kata sandi/OTP, memeriksa alamat pengirim, lalu segera melaporkan surel mencurigakan tersebut ke tim keamanan TI resmi untuk peringatan seluruh pegawai',
        scoreWeight: 5,
        rationale:
          'Sangat waspada keamanan siber, melindungi akun pribadi sekaligus mencegah rekan lain menjadi korban phishing.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Langsung menghapus surel tersebut dan menanyakan kebenarannya ke bagian TI melalui saluran resmi',
        scoreWeight: 4,
        rationale:
          'Aman bagi diri sendiri dan memverifikasi ke TI, hanya belum melaporkan sampel email untuk ditindaklanjuti.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengabaikan surel tersebut tanpa mengklik apa pun dan tidak memberitahukan siapa pun',
        scoreWeight: 3,
        rationale:
          'Aman secara pribadi, tetapi rekan lain yang kurang teliti berisiko tertipu oleh email serupa.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Membuka tautannya dulu sekadar melihat tampilannya, baru memutuskan apakah akan memasukkan kata sandi',
        scoreWeight: 2,
        rationale:
          'Berisiko memicu unduhan berbahaya (malware) atau pelacakan kredensial.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Segera memasukkan kata sandi dan kode OTP sesuai petunjuk surel karena takut akun dinas terblokir',
        scoreWeight: 1,
        rationale:
          'Menyerahkan akses sistem negara kepada peretas dan sangat membahayakan keamanan data instansi.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-TIK-03',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Komputer bersama di ruang kerja menyimpan banyak arsip data layanan penting yang sebelumnya belum pernah dicadangkan (backup) dan sering diakses menggunakan satu akun tanpa kata sandi. Inisiatif perbaikan tata kelola TIK terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Pengelolaan TIK yang profesional menjamin ketersediaan (availability) dan keamanan (security) data melalui pencadangan berkala di penyimpanan resmi instansi serta pengaturan hak akses akun terpisah yang aman.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Berkoordinasi dengan atasan dan tim TI untuk menerapkan pencadangan berkala ke penyimpanan resmi instansi, mengatur akun akses terpisah berkode sandi aman, serta menata struktur folder arsip',
        scoreWeight: 5,
        rationale:
          'Menyeluruh — mengatasi risiko kehilangan data, celah keamanan akses, sekaligus kerapian arsip secara resmi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Membuat salinan cadangan rutin ke server internal unit dan mengusulkan pemasangan kata sandi pada komputer tersebut',
        scoreWeight: 4,
        rationale:
          'Sangat baik dalam melindungi data, tinggal dilengkapi pemisahan hak akses dan tata kelola bersama tim TI.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menyalin file pekerjaan bagian Anda sendiri ke flashdisk pribadi sebagai cadangan jaga-jaga',
        scoreWeight: 3,
        rationale:
          'Melindungi file pribadi saja, namun membawa data dinas di flashdisk pribadi rawan hilang atau bocor.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Mengingatkan rekan secara lisan agar berhati-hati supaya komputer tidak terkena virus',
        scoreWeight: 2,
        rationale:
          'Tidak menyelesaikan kerentanan teknis penyimpanan dan akses data.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membiarkan kondisinya karena hingga sekarang belum pernah terjadi kerusakan komputer',
        scoreWeight: 1,
        rationale:
          'Abaikan risiko fatal kehilangan data publik sewaktu-waktu.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-TIK-04',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Untuk menyusun rekapitulasi laporan bulanan dari 25 kecamatan, selama ini tim Anda menyalin angka satu per satu secara manual dari pesan chat sehingga memakan waktu dua hari dan sering salah ketik. Langkah pemanfaatan TIK paling efektif adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Literasi TIK bukan sekadar memakai komputer, melainkan merancang alur kerja digital yang efisien, minim kesalahan manusia, dan terstandar melalui formulir daring atau templat spreadsheet tervalidasi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Merancang templat formulir daring atau spreadsheet terstandar dengan validasi rumus otomatis di platform resmi instansi, mengujicobakannya, dan membimbing operator kecamatan menggunakannya',
        scoreWeight: 5,
        rationale:
          'Inovatif, memangkas waktu kerja, menekan kesalahan input, dan memastikan adopsi berjalan lancar di semua kecamatan.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Membuat templat file Excel baku untuk dikirim ke tiap kecamatan lalu menggabungkannya dengan rumus rekap',
        scoreWeight: 4,
        rationale:
          'Sudah jauh lebih rapi dan akurat dibanding menyalin dari chat, meski masih perlu pengumpulan file satu per satu.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Meminta operator kecamatan mengirim foto tabel tulisan tangan yang rapi agar lebih mudah Anda salin ulang',
        scoreWeight: 3,
        rationale:
          'Sedikit membantu pembacaan, tetapi tetap lambat dan rawan salah ketik.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Tetap menyalin manual dari pesan chat dan meminta tambahan lembur setiap akhir bulan',
        scoreWeight: 2,
        rationale:
          'Tidak efisien dan gagal memanfaatkan teknologi sederhana yang sudah tersedia.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menyerahkan pekerjaan rekap kepada rekan baru karena Anda enggan berurusan dengan angka yang banyak',
        scoreWeight: 1,
        rationale:
          'Menghindari tanggung jawab dan tidak membawa perbaikan sistem kerja.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-TIK-05',
    category: 'TKP',
    subTopicCode: 'TKP_TIK',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Ketika Anda sedang cuti, seorang rekan kerja meminta kata sandi akun sistem keuangan milik Anda melalui pesan singkat agar ia bisa segera menyetujui transaksi mendesak. Sikap profesional Anda terkait keamanan TIK adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Kredensial akun sistem pemerintahan bersifat personal dan melekat pada pertanggungjawaban hukum (audit trail). Berbagi kata sandi dilarang keras; persetujuan saat cuti wajib menggunakan mekanisme pelimpahan wewenang resmi (Plh/delegasi sistem).',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menolak membagikan kata sandi secara sopan karena melanggar keamanan akun dan audit trail, lalu mengarahkan penggunaan mekanisme delegasi/Plh resmi atau memverifikasi sendiri melalui akses resmi jika memang mendesak dan berwenang',
        scoreWeight: 5,
        rationale:
          'Menjaga keamanan kredensial dan akuntabilitas hukum sekaligus tetap memberi solusi prosedural agar layanan tidak macet.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menolak memberikan kata sandi dan meminta rekan menghubungi atasan untuk penunjukan pelaksana harian sementara',
        scoreWeight: 4,
        rationale:
          'Taat pada aturan keamanan akun dan prosedur organisasi.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Meminta transaksi ditunda sepenuhnya hingga masa cuti Anda berakhir minggu depan tanpa mencari alternatif delegasi',
        scoreWeight: 3,
        rationale:
          'Aman bagi akun, tetapi berpotensi menghambat kelancaran operasional mendesak.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Memberikan kata sandi sementara dengan syarat ia berjanji tidak memberi tahu orang lain lalu Anda ganti nanti',
        scoreWeight: 2,
        rationale:
          'Melanggar prinsip keamanan informasi dan mengaburkan jejak audit pertanggungjawaban.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Langsung mengirim nama pengguna, kata sandi, dan kode OTP melalui grup tim agar siapa saja bisa membantu',
        scoreWeight: 1,
        rationale:
          'Sangat fatal bagi keamanan sistem keuangan negara.',
      },
    ],
  },

  // ================= TKP_PROFESIONALISME (+5) =================
  {
    seedKey: 'TKP-EXT-PRO-01',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Pada hari yang sama, Anda menerima dua tugas penting dengan tenggat berdekatan: laporan evaluasi triwulan untuk pimpinan dan persiapan bahan paparan rapat lintas instansi besok pagi. Langkah manajemen prioritas paling profesional adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Profesionalisme tercermin dari kemampuan menyusun skala prioritas berdasarkan urgensi dan dampak, mengelola waktu secara disiplin, berkomunikasi transparan dengan pimpinan, serta menjaga mutu kedua hasil kerja.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Memetakan rincian tenggat dan bobot urgensi kedua tugas, menyusun jadwal pengerjaan terfokus dimulai dari bahan rapat besok pagi tanpa mengabaikan kualitas laporan triwulan, serta mengonfirmasi prioritas kepada atasan bila perlu',
        scoreWeight: 5,
        rationale:
          'Terencana, strategis dalam manajemen waktu, komunikatif, dan menjaga kualitas semua target.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menyelesaikan bahan paparan rapat terlebih dahulu sampai tuntas, lalu melanjutkan laporan evaluasi hingga selesai tepat waktu',
        scoreWeight: 4,
        rationale:
          'Prioritasnya sudah tepat, tinggal dilengkapi pemetaan waktu dan komunikasi progres ke atasan.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengerjakan kedua tugas secara bergantian tiap setengah jam agar keduanya terlihat berjalan bersamaan',
        scoreWeight: 3,
        rationale:
          'Multitasking berlebihan justru menurunkan fokus dan kualitas penyelesaian.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Meminta rekan kerja mengerjakan salah satu tugas secara penuh agar Anda bisa santai mengerjakan sisanya',
        scoreWeight: 2,
        rationale:
          'Melempar tanggung jawab pribadi tanpa alasan kapasitas yang objektif.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menunda laporan evaluasi hingga minggu depan tanpa memberi tahu atasan karena merasa beban terlalu banyak',
        scoreWeight: 1,
        rationale:
          'Tidak disiplin tenggat dan gagal berkomunikasi secara profesional.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PRO-02',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Lima menit setelah Anda mengirimkan file rekap anggaran ke pimpinan, Anda baru menyadari terdapat satu kesalahan rumus penjumlahan yang mengubah total akhir pada halaman lampiran. Sikap profesional Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Akuntabilitas profesional menuntut keberanian mengakui kekeliruan secara cepat, langsung memperbaiki dengan teliti, dan memastikan penerima menggunakan versi dokumen yang sudah benar sebelum keputusan diambil.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Segera memperbaiki kesalahan rumus, memeriksa ulang seluruh lembar perhitungan secara menyeluruh, lalu langsung menghubungi pimpinan untuk menyampaikan koreksi dan mengirim versi revisi yang jelas',
        scoreWeight: 5,
        rationale:
          'Jujur, cepat tanggap, teliti memeriksa ulang keseluruhan dokumen, dan mencegah kesalahan keputusan pimpinan.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Langsung mengirim ulang file revisi lewat surel dengan subjek "Revisi Lampiran" agar pimpinan tahu ada pembaruan',
        scoreWeight: 4,
        rationale:
          'Bertanggung jawab memperbaiki segera, namun lebih baik juga mengonfirmasi langsung poin yang dikoreksi.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Menyiapkan versi perbaikan di komputer dan menunggu sampai pimpinan menanyakan angkanya',
        scoreWeight: 3,
        rationale:
          'Pasif dan berisiko membuat pimpinan telanjur memakai angka keliru dalam rapat.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Berharap pimpinan tidak memperhatikan halaman lampiran karena selisihnya tidak terlalu mencolok',
        scoreWeight: 2,
        rationale:
          'Mengabaikan akurasi data dan tidak bertanggung jawab atas kualitas kerja.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menyalahkan format file dari unit lain apabila kesalahan tersebut nanti ditemukan saat rapat',
        scoreWeight: 1,
        rationale:
          'Menghindari tanggung jawab pribadi dan mencederai etika profesi.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PRO-03',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Unit kerja Anda mendapat penugasan menyusun analisis kebijakan baru menggunakan metode evaluasi yang belum pernah Anda kuasai sebelumnya. Waktu persiapan tersedia selama dua minggu. Sikap terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'ASN profesional memiliki pola pikir bertumbuh (growth mindset): proaktif belajar mandiri, berdiskusi dengan narasumber kompeten, dan berupaya menghasilkan kualitas kerja terbaik meski menghadapi tantangan baru.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Segera mempelajari panduan dan literatur metode tersebut secara terstruktur, berkonsultasi dengan rekan atau praktisi yang berpengalaman, dan menyusun draf awal lebih cepat agar ada ruang penyempurnaan',
        scoreWeight: 5,
        rationale:
          'Sangat proaktif belajar, terbuka berdiskusi, terencana, dan berorientasi pada mutu hasil.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Mempelajari metode baru tersebut secara mandiri sambil menyusun analisis sesuai pemahaman terbaik Anda',
        scoreWeight: 4,
        rationale:
          'Mandiri dan mau belajar, hanya akan lebih akurat jika diperkuat konsultasi dan ulasan sejawat.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Tetap menggunakan metode lama yang sudah Anda kuasai lalu menyesuaikan judulnya agar tampak baru',
        scoreWeight: 3,
        rationale:
          'Menyelesaikan tugas, namun tidak memenuhi standar metode yang diminta.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Meminta pimpinan mengalihkan tugas kepada pegawai lain dengan alasan Anda belum pernah ikut diklat metode tersebut',
        scoreWeight: 2,
        rationale:
          'Menghindari tantangan pengembangan kompetensi diri.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Menyalin laporan kebijakan instansi lain dari internet dan hanya mengganti nama daerahnya',
        scoreWeight: 1,
        rationale:
          'Plagiarisme, tidak akurat secara kontekstual, dan sangat tidak profesional.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PRO-04',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Anda diminta menjadi narasumber sosialisasi peraturan baru di hadapan 100 peserta dari berbagai kelurahan. Saat sesi tanya jawab, seorang peserta mengajukan pertanyaan teknis mendetail yang kebetulan belum Anda hafal rujukan pasalnya. Sikap profesional Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Kejujuran intelektual dan keakuratan informasi jauh lebih penting daripada berpura-pura tahu. Mengakui perlu verifikasi rujukan resmi dan berkomitmen memberi jawaban akurat secara tertulis mencerminkan integritas dan profesionalisme tinggi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menyampaikan prinsip umumnya secara jujur, mencatat detail pertanyaan dan kontak peserta, lalu memastikan mengirimkan jawaban akurat beserta rujukan pasal resminya setelah memeriksa dokumen peraturan',
        scoreWeight: 5,
        rationale:
          'Jujur, menjaga akurasi informasi publik, tidak mengarang jawaban, dan bertanggung jawab menindaklanjuti.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Meminta waktu sebentar saat itu juga untuk mengecek dokumen peraturan resmi di perangkat Anda sebelum menjawabnya secara tepat',
        scoreWeight: 4,
        rationale:
          'Sangat menjaga akurasi, meski perlu memastikan jeda tidak mengganggu kelancaran sesi jika pencarian lama.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Meminta peserta menanyakan langsung pertanyaan teknis tersebut ke bagian hukum kantor Anda di lain waktu',
        scoreWeight: 3,
        rationale:
          'Jujur tidak mengarang, tetapi kurang mengambil inisiatif membantu menindaklanjuti.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menjawab berdasarkan perkiraan pribadi dengan penuh percaya diri agar tidak terlihat kurang menguasai materi',
        scoreWeight: 2,
        rationale:
          'Berisiko menyebarkan tafsir peraturan yang keliru kepada masyarakat luas.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Mengabaikan pertanyaan tersebut dan langsung menutup sesi tanya jawab dengan alasan waktu habis',
        scoreWeight: 1,
        rationale:
          'Tidak menghargai peserta dan mencerminkan sikap tidak profesional.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-PRO-05',
    category: 'TKP',
    subTopicCode: 'TKP_PROFESIONALISME',
    applicableEditions: ['2019', '2024', '2026'],
    stem: 'Urusan pribadi keluarga yang cukup menguras pikiran sedang Anda hadapi di rumah, sementara hari ini Anda memiliki jadwal pemeriksaan dokumen layanan masyarakat yang membutuhkan ketelitian tinggi. Sikap profesional Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Kematangan profesional tampak dari kemampuan mengelola emosi pribadi, memisahkan urusan personal dari pelayanan publik, dan menjaga standar ketelitian dengan prosedur verifikasi yang rapi.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengelola emosi dengan tenang, memisahkan urusan pribadi dari jam tugas, menggunakan daftar periksa (checklist) agar ketelitian pemeriksaan tetap terjaga, dan mengurus persoalan keluarga secara terukur di luar jam kerja atau via izin resmi bila mendesak',
        scoreWeight: 5,
        rationale:
          'Matang secara emosional, menjaga kualitas pekerjaan tetap prima, dan tertib aturan kepegawaian.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Tetap berusaha fokus menyelesaikan pemeriksaan dokumen di meja kerja sambil memeriksa kembali hasilnya sebelum disetujui',
        scoreWeight: 4,
        rationale:
          'Menjaga profesionalisme dan ketelitian dengan baik.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Meminta rekan membantu mengecek ulang beberapa berkas yang rumit sambil tetap mengerjakan bagian Anda',
        scoreWeight: 3,
        rationale:
          'Cukup berhati-hati menjaga akurasi, meski masih bergantung pada bantuan rekan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Mengerjakan pemeriksaan sekadar cepat selesai sambil sering menelepon urusan keluarga di ruang pelayanan',
        scoreWeight: 2,
        rationale:
          'Menurunkan kualitas ketelitian dan kurang menjaga etika ruang kerja.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Melampiaskan kekesalan pribadi kepada warga atau rekan yang bertanya di kantor',
        scoreWeight: 1,
        rationale:
          'Tidak profesional dan merusak kenyamanan lingkungan kerja serta layanan publik.',
      },
    ],
  },

  // ================= TKP_ANTI_RADIKALISME (+3, 2024 & 2026 ONLY) =================
  {
    seedKey: 'TKP-EXT-AR-01',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Di grup percakapan informal sesama pegawai kantor, seorang rekan berulang kali membagikan tautan video ceramah yang merendahkan keyakinan kelompok lain dan mengajak tidak mengakui konstitusi negara. Sikap paling tepat Anda sebagai ASN adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'ASN wajib setia pada Pancasila dan UUD 1945 serta aktif menjaga netralitas dan kerukunan. Mengingatkan secara bijak dan santun, menegaskan etika ruang komunikasi aparatur, serta melaporkan ke atasan/pembina kepegawaian bila perilaku berlanjut merupakan langkah preventif yang tegas sekaligus elegan.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengingatkan secara santun dan objektif agar tidak menyebarkan konten intoleran atau bertentangan dengan Pancasila dan etika ASN, serta meneruskannya kepada atasan atau unit pembinaan kepegawaian jika terus berulang',
        scoreWeight: 5,
        rationale:
          'Tegas menjaga ideologi Pancasila dan kerukunan tim dengan cara santun, terukur, dan sesuai jalur pembinaan resmi.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Menghubungi rekan tersebut secara pribadi untuk menasihatinya dengan baik agar menghapus tautan dan menjaga suasana harmonis di grup',
        scoreWeight: 4,
        rationale:
          'Persuasif dan menjaga etika, namun perlu disertai kesiapan melapor ke jalur pembinaan bila muatannya sudah mengarah pada penolakan konstitusi secara berulang.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Mengajak admin grup menghapus tautan tersebut dan menetapkan aturan agar grup hanya membahas urusan kantor',
        scoreWeight: 3,
        rationale:
          'Mencegah penyebaran di grup, tetapi belum menyentuh pembinaan terhadap rekan yang bersangkutan.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Keluar diam-diam dari grup tanpa menyampaikan tanggapan apa pun agar tidak terlibat',
        scoreWeight: 2,
        rationale:
          'Membiarkan konten intoleran dan anti-konstitusi tetap beredar di lingkungan ASN.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Mendukung unggahan tersebut dengan alasan kebebasan berpendapat setiap individu',
        scoreWeight: 1,
        rationale:
          'Bertentangan dengan sumpah setia ASN pada Pancasila, UUD 1945, dan NKRI.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-AR-02',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Seorang rekan kerja yang biasanya terbuka belakangan mulai menarik diri dari seluruh kegiatan kebangsaan seperti upacara bendera, menolak bekerja sama dengan rekan berbeda agama, dan menyebarkan ajakan mengucilkan kelompok tertentu. Tindakan terbaik Anda adalah...',
    shuffleOptions: true,
    difficulty: 'medium',
    explanation:
      'Deteksi dini potensi paparan paham intoleran/radikal di lingkungan kerja menuntut pendekatan humanis-dialogis yang dipadukan dengan koordinasi terukur bersama pimpinan/unit pembinaan kepegawaian agar penanganan tepat sasaran dan tidak menimbulkan stigmatisasi liar.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Mengajak berdialog secara empatik dan tenang untuk memahami situasinya, menguatkan nilai kebersamaan dan komitmen kebangsaan ASN, serta berkoordinasi secara rahasia dengan pimpinan/unit pembinaan untuk pendampingan lebih lanjut',
        scoreWeight: 5,
        rationale:
          'Memadukan empati dialogis, keteguhan nilai kebangsaan, dan prosedur pembinaan resmi tanpa memicu kegaduhan.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Melaporkan gejala perubahan perilaku tersebut secara objektif dan tertutup kepada atasan langsung agar segera mendapat pembinaan resmi',
        scoreWeight: 4,
        rationale:
          'Bertanggung jawab menggunakan jalur resmi secara objektif, meski pendekatan dialog awal secara personal juga sangat membantu.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Tetap mengajaknya bergabung dalam kegiatan tim dan berharap sikapnya perlahan melunak dengan sendirinya',
        scoreWeight: 3,
        rationale:
          'Berniat baik menjaga inklusivitas, namun kurang memadai jika sudah ada ajakan mengucilkan kelompok lain.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Balik mengucilkannya dari seluruh interaksi kantor dan membicarakannya di belakang',
        scoreWeight: 2,
        rationale:
          'Pengucilan justru memperdalam keterasingan dan memperparah ekstremisme.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membiarkannya saja selama pekerjaan teknisnya di meja kerja masih selesai',
        scoreWeight: 1,
        rationale:
          'Mengabaikan ancaman intoleransi dan pengingkaran nilai kebangsaan di tubuh birokrasi.',
      },
    ],
  },
  {
    seedKey: 'TKP-EXT-AR-03',
    category: 'TKP',
    subTopicCode: 'TKP_ANTI_RADIKALISME',
    applicableEditions: ['2024', '2026'],
    stem: 'Sebagai panitia kegiatan pembinaan generasi muda di kecamatan, Anda menerima usulan materi dari sebuah kelompok eksternal yang sebagian isinya mendorong sikap eksklusif dan menyalahkan kelompok masyarakat lain secara sepihak. Sikap tegas namun bijak Anda adalah...',
    shuffleOptions: true,
    difficulty: 'easy',
    explanation:
      'Pencegahan radikalisme pada program publik dimulai dari kurasi materi dan narasumber yang kredibel, berwawasan kebangsaan, moderat, serta mengedepankan persatuan dan dialog damai.',
    options: [
      {
        canonicalLabel: 'A',
        optionText:
          'Menolak materi yang bernuansa eksklusif/provokatif secara profesional berdasarkan pedoman moderasi dan kebangsaan, lalu menyusun ulang materi bersama narasumber kredibel yang menumbuhkan toleransi dan persatuan',
        scoreWeight: 5,
        rationale:
          'Tegas menjaga kegiatan publik dari muatan intoleran sekaligus menghadirkan alternatif edukasi kebangsaan yang konstruktif.',
      },
      {
        canonicalLabel: 'B',
        optionText:
          'Meminta kelompok pengusul menghapus seluruh bagian provokatif dan meninjau ulang kelayakannya bersama pimpinan sebelum disetujui',
        scoreWeight: 4,
        rationale:
          'Waspada dan terukur, tinggal memastikan standar kurasi narasumbernya juga terverifikasi.',
      },
      {
        canonicalLabel: 'C',
        optionText:
          'Membiarkan materi tersebut tetap masuk tetapi menambahkan catatan penyeimbang singkat di akhir acara',
        scoreWeight: 3,
        rationale:
          'Berisiko memberi panggung pada narasi pemecah belah dalam forum resmi pemerintah.',
      },
      {
        canonicalLabel: 'D',
        optionText:
          'Menyetujuinya saja agar panitia tidak perlu repot mencari narasumber pengganti',
        scoreWeight: 2,
        rationale:
          'Lalai menjaga ruang publik dari benih intoleransi.',
      },
      {
        canonicalLabel: 'E',
        optionText:
          'Membatalkan seluruh acara pembinaan pemuda secara sepihak tanpa mencari solusi materi yang tepat',
        scoreWeight: 1,
        rationale:
          'Tidak solutif dan menghilangkan manfaat kegiatan positif bagi generasi muda.',
      },
    ],
  },
];
