import type { StudyExampleItem } from './study-modules-skd';

export const SKD_EXTRA_SUBMATERIAL_QUIZZES: Record<string, StudyExampleItem[]> = {
  // =========================================================================
  // TWK (5 MODUL × 2 SOAL = 10 SOAL)
  // =========================================================================
  TWK_NASIONALISME: [
    {
      question:
        'Dalam sebuah forum diplomasi kebudayaan internasional, delegasi Indonesia menampilkan ragam seni tradisi kepulauan sebagai cerminan kemajemukan Nusantara, mengibarkan Bendera Merah Putih serta mengumandangkan Lagu Kebangsaan Indonesia Raya pada upacara pembukaan, dan menegaskan Pancasila sebagai landasan moral kerja sama antarbangsa. Pemetaan unsur Identitas Nasional yang paling tepat untuk ketiga elemen tersebut secara berurutan adalah...',
      options: [
        {
          label: 'A',
          text: 'Identitas Alamiah, Identitas Instrumental, dan Identitas Fundamental.',
        },
        {
          label: 'B',
          text: 'Identitas Instrumental, Identitas Fundamental, dan Identitas Alamiah.',
        },
        {
          label: 'C',
          text: 'Identitas Fundamental, Identitas Alamiah, dan Identitas Instrumental.',
        },
        {
          label: 'D',
          text: 'Identitas Alamiah, Identitas Fundamental, dan Identitas Instrumental.',
        },
        {
          label: 'E',
          text: 'Identitas Instrumental, Identitas Alamiah, dan Identitas Fundamental.',
        },
      ],
      bestLabel: 'A',
      explanation:
        'Jawaban tepat adalah **A**. Identitas Nasional terbagi ke dalam tiga unsur: (1) **Identitas Alamiah**, yaitu ciri geografis negara kepulauan beserta kemajemukan suku, bahasa daerah, agama, dan budaya Nusantara; (2) **Identitas Instrumental**, yaitu alat pemersatu bangsa yang diatur dalam Pasal 35–36C UUD NRI 1945 dan UU No. 24 Tahun 2009 meliputi UUD 1945, Bahasa Indonesia, Bendera Merah Putih, Lagu Kebangsaan Indonesia Raya, dan Lambang Negara Garuda Pancasila; serta (3) **Identitas Fundamental**, yakni Pancasila sebagai dasar falsafah dan pandangan hidup bangsa.',
    },
    {
      question:
        'Tonggak Kebangkitan Nasional (20 Mei 1908) hingga Sumpah Pemuda (28 Oktober 1928) menandai pergeseran perjuangan dari pola kedaerahan menuju kesadaran persatuan modern lintas etnis. Apabila semangat kebangsaan tersebut diwujudkan oleh seorang kepala instansi vertikal di daerah dalam menyelenggarakan seleksi penerimaan pegawai, sikap yang paling mencerminkan nasionalisme sejati sekaligus menghindari primordialisme adalah...',
      options: [
        {
          label: 'A',
          text: 'Memprioritaskan pelamar dari suku mayoritas setempat agar proses adaptasi di lingkungan kantor berlangsung lebih cepat.',
        },
        {
          label: 'B',
          text: 'Mengutamakan lulusan perguruan tinggi dari kota asal pimpinan instansi karena mutu akademiknya dianggap lebih mudah dikenal.',
        },
        {
          label: 'C',
          text: 'Membuka kesempatan secara setara bagi seluruh warga negara Indonesia berdasarkan standar kompetensi objektif tanpa bias daerah asal, suku, maupun golongan.',
        },
        {
          label: 'D',
          text: 'Menyediakan kuota khusus bagi kerabat pegawai senior sebagai bentuk penghormatan atas jasa pengabdian mereka terdahulu.',
        },
        {
          label: 'E',
          text: 'Melarang seluruh pegawai berbicara menggunakan bahasa daerah bahkan dalam percakapan informal di luar rapat resmi.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Jawaban tepat adalah **C**. Nasionalisme modern menempatkan kepentingan persatuan bangsa dan kesetaraan warga negara di atas ikatan sempit asal daerah, suku, atau kerabat (**primordialisme**). Opsi A, B, dan D merupakan contoh primordialisme yang merusak integrasi dan sistem merit. Sementara itu, opsi E keliru karena menjunjung Bahasa Indonesia sebagai bahasa persatuan tidak berarti melarang bahasa daerah dalam percakapan informal—sebab Pasal 32 ayat (2) UUD NRI 1945 justru menjamin penghormatan dan pemeliharaan bahasa daerah sebagai kekayaan budaya nasional.',
    },
  ],

  TWK_INTEGRITAS: [
    {
      question:
        'Anda ditunjuk menjadi anggota tim verifikasi akhir pengadaan perangkat jaringan kantor senilai Rp1,8 miliar. Saat membuka berkas peserta lelang yang lolos tahap administrasi, Anda mengetahui bahwa direktur salah satu perusahaan peserta adalah kakak kandung Anda sendiri. Rekan panitia menyarankan Anda tetap ikut menilai asalkan berusaha objektif agar jadwal lelang tidak mundur. Langkah paling berintegritas untuk mencegah konflik kepentingan adalah...',
      options: [
        {
          label: 'A',
          text: 'Tetap duduk dalam tim verifikasi sambil berjanji secara lisan kepada ketua panitia untuk memberi nilai lebih rendah kepada perusahaan kakak kandung agar tidak dicurigai.',
        },
        {
          label: 'B',
          text: 'Meminta kakak kandung mengganti nama direktur pada dokumen penawaran dengan nama mitra usahanya agar proses lelang tetap berjalan lancar.',
        },
        {
          label: 'C',
          text: 'Memilih tidak menghadiri rapat penentuan pemenang dengan alasan keperluan pribadi tanpa menjelaskan hubungan kekeluargaan tersebut.',
        },
        {
          label: 'D',
          text: 'Tetap menjalankan tugas penilaian seperti biasa karena hubungan keluarga tidak melanggar hukum selama tidak ada aliran uang suap.',
        },
        {
          label: 'E',
          text: 'Membuat deklarasi konflik kepentingan secara tertulis kepada pimpinan atau unit kepatuhan dan mengajukan penarikan diri (recusal) dari keanggotaan tim verifikasi lelang.',
        },
      ],
      bestLabel: 'E',
      explanation:
        'Jawaban tepat adalah **E**. Kehadiran keluarga inti sebagai peserta lelang menciptakan **konflik kepentingan (conflict of interest)** yang berpotensi mengganggu objektivitas sekaligus kepercayaan publik. Penanganan paling berintegritas bukan sekadar "berjanji objektif" atau menghindar diam-diam, melainkan membuat **deklarasi tertulis** kepada pimpinan/unit kepatuhan dan mengajukan **penarikan diri (recusal)** dari proses penilaian. Opsi A justru menciptakan bias baru, opsi B merupakan manipulasi dokumen, opsi C tidak transparan, dan opsi D mengabaikan prinsip pencegahan konflik kepentingan.',
    },
    {
      question:
        'Dalam pengurusan izin operasional klinik, seorang kepala seksi secara aktif menekan pemohon dengan menyatakan bahwa berkas izin yang sebenarnya sudah lengkap tidak akan ditandatangani kecuali pemohon menyerahkan uang "biaya koordinasi" sebesar Rp15 juta. Mengetahui praktik itu, seorang staf verifikator menolak perintah mengubah status berkas menjadi tidak lengkap meski diancam mutasi, lalu melaporkannya melalui saluran pengaduan internal resmi (whistleblowing system). Klasifikasi delik korupsi oleh kepala seksi dan nilai integritas KPK paling menonjol dari sikap staf verifikator secara berurutan adalah...',
      options: [
        {
          label: 'A',
          text: 'Gratifikasi dan nilai Sederhana.',
        },
        {
          label: 'B',
          text: 'Pemerasan dalam jabatan dan nilai Berani.',
        },
        {
          label: 'C',
          text: 'Suap aktif dan nilai Mandiri.',
        },
        {
          label: 'D',
          text: 'Penggelapan dalam jabatan dan nilai Kerja Keras.',
        },
        {
          label: 'E',
          text: 'Gratifikasi terselubung dan nilai Peduli.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Jawaban tepat adalah **B**. Tindakan kepala seksi yang secara aktif menyalahgunakan wewenang untuk memaksa pemohon menyerahkan uang agar izin yang sah ditandatangani termasuk **pemerasan dalam jabatan** (Pasal 12 huruf e UU No. 20 Tahun 2001), berbeda dengan suap (kesepakatan transaksional sukarela dua pihak) maupun gratifikasi (pemberian sepihak tanpa paksaan). Sementara itu, keteguhan staf menolak perintah melanggar hukum di bawah ancaman mutasi serta melaporkan lewat jalur resmi mencerminkan nilai **Berani** dalam 9 Nilai Integritas KPK.',
    },
  ],

  TWK_BELA_NEGARA: [
    {
      question:
        'Berdasarkan Pasal 30 ayat (2) UUD NRI Tahun 1945 dan UU No. 23 Tahun 2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara (PSDN), pertahanan negara diselenggarakan melalui Sistem Pertahanan dan Keamanan Rakyat Semesta (Sishankamrata). Manakah pernyataan yang paling tepat mengenai pembagian komponen dalam sistem tersebut?',
      options: [
        {
          label: 'A',
          text: 'Kepolisian Negara Republik Indonesia merupakan Komponen Cadangan yang baru bertugas membantu negara setelah ditetapkan status darurat militer.',
        },
        {
          label: 'B',
          text: 'Seluruh aparatur sipil negara secara otomatis berstatus sebagai Komponen Utama bersama prajurit TNI dalam pelaksanaan operasi tempur.',
        },
        {
          label: 'C',
          text: 'TNI merupakan Komponen Utama pertahanan negara, Komponen Cadangan terdiri atas warga negara sukarela terlatih dan sumber daya nasional terdaftar untuk memperkuat Komponen Utama saat mobilisasi, sedangkan Komponen Pendukung meningkatkan daya dukung keduanya.',
        },
        {
          label: 'D',
          text: 'Komponen Cadangan bersifat wajib militer mutlak bagi seluruh lulusan perguruan tinggi dan berada di bawah komando pemerintah kabupaten/kota.',
        },
        {
          label: 'E',
          text: 'Sumber daya alam, sarana prasarana nasional, dan profesi strategis sipil tidak termasuk unsur Sishankamrata karena pertahanan hanya melibatkan kekuatan bersenjata.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Jawaban tepat adalah **C**. Dalam Sishankamrata (Pasal 30 UUD 1945 dan UU No. 23 Tahun 2019), **TNI** adalah **Komponen Utama** pertahanan negara (sedangkan Polri merupakan kekuatan utama di bidang keamanan dan ketertiban masyarakat). **Komponen Cadangan (Komcad)** dibentuk secara sukarela melalui seleksi dan pelatihan untuk memperbesar serta memperkuat Komponen Utama saat mobilisasi. Sementara itu, **Komponen Pendukung** mencakup warga negara non-Komcad, profesi strategis, serta sumber daya alam/buatan dan sarana prasarana yang meningkatkan daya dukung langsung maupun tidak langsung.',
    },
    {
      question:
        'Seorang dokter ASN mengajukan diri bertugas selama tiga tahun di puskesmas pulau terluar Indonesia yang minim akses transportasi dan sinyal komunikasi demi memastikan masyarakat perbatasan memperoleh layanan kesehatan dasar yang layak. Di luar jam praktik, ia rutin melatih kesiapsiagaan pertolongan pertama bagi pemuda setempat serta menjaga kebugaran fisiknya agar selalu siap melayani saat cuaca ekstrem. Dua nilai dasar Bela Negara yang paling menonjol dari rangkaian pengabdian dokter tersebut adalah...',
      options: [
        {
          label: 'A',
          text: 'Cinta Tanah Air dan Ketahanan Ekonomi Daerah.',
        },
        {
          label: 'B',
          text: 'Sadar Berbangsa dan Bernegara serta Kemandirian Politik.',
        },
        {
          label: 'C',
          text: 'Setia pada Pancasila dan Pelestarian Kearifan Lokal.',
        },
        {
          label: 'D',
          text: 'Cinta Tanah Air dan Netralitas Birokrasi.',
        },
        {
          label: 'E',
          text: 'Rela Berkorban untuk Bangsa dan Negara serta Memiliki Kemampuan Awal Bela Negara.',
        },
      ],
      bestLabel: 'E',
      explanation:
        'Jawaban tepat adalah **E**. Kesediaan dokter mengabdi di wilayah 3T/pulau terluar dengan mengesampingkan kenyamanan pribadi demi pelayanan warga perbatasan mencerminkan nilai **Rela Berkorban untuk Bangsa dan Negara**. Adapun kebiasaannya menjaga kebugaran jasmani, melatih kesiapsiagaan darurat, dan ketangguhan mental di medan sulit mencerminkan nilai **Memiliki Kemampuan Awal Bela Negara**. Keempat opsi lain juga memuat istilah yang bukan bagian dari 5 Nilai Dasar Bela Negara resmi.',
    },
  ],

  TWK_PILAR_NEGARA: [
    {
      question:
        'Sekelompok organisasi masyarakat menghadapi dua persoalan hukum sekaligus: pertama, sebuah **Peraturan Pemerintah** dinilai bertentangan dengan Undang-Undang di atasnya; kedua, sebuah pasal dalam **Undang-Undang** dinilai bertentangan dengan UUD NRI Tahun 1945. Sesuai kewenangan lembaga peradilan dalam Pasal 24A dan Pasal 24C UUD NRI Tahun 1945, jalur pengujian (judicial review) yang tepat untuk kedua persoalan tersebut secara berurutan adalah...',
      options: [
        {
          label: 'A',
          text: 'Kedua permohonan diajukan sekaligus kepada Mahkamah Konstitusi karena sama-sama menyangkut pengujian peraturan nasional.',
        },
        {
          label: 'B',
          text: 'Peraturan Pemerintah diuji oleh Mahkamah Konstitusi, sedangkan Undang-Undang diuji oleh Mahkamah Agung.',
        },
        {
          label: 'C',
          text: 'Peraturan Pemerintah diuji oleh Komisi Yudisial, sedangkan Undang-Undang diuji oleh Majelis Permusyawaratan Rakyat.',
        },
        {
          label: 'D',
          text: 'Peraturan Pemerintah diuji oleh Mahkamah Agung terhadap Undang-Undang, sedangkan Undang-Undang diuji oleh Mahkamah Konstitusi terhadap UUD NRI Tahun 1945.',
        },
        {
          label: 'E',
          text: 'Kedua permohonan harus diajukan terlebih dahulu kepada Dewan Perwakilan Rakyat untuk dicabut sebelum dapat disidangkan di lembaga peradilan.',
        },
      ],
      bestLabel: 'D',
      explanation:
        'Jawaban tepat adalah **D**. Berdasarkan **Pasal 24A ayat (1) UUD NRI Tahun 1945**, **Mahkamah Agung (MA)** berwenang menguji peraturan perundang-undangan di bawah undang-undang (seperti PP, Perpres, dan Perda) terhadap undang-undang. Sementara itu, berdasarkan **Pasal 24C ayat (1) UUD NRI Tahun 1945**, **Mahkamah Konstitusi (MK)** berwenang menguji undang-undang terhadap UUD NRI Tahun 1945 pada tingkat pertama dan terakhir yang putusannya bersifat final. Adapun Komisi Yudisial berperan menjaga kehormatan dan perilaku hakim, bukan menguji peraturan.',
    },
    {
      question:
        'Sila kelima Pancasila memuat prinsip universal "Keadilan sosial bagi seluruh rakyat Indonesia". Prinsip tersebut dijabarkan oleh negara ke dalam Undang-Undang Sistem Jaminan Sosial Nasional beserta peraturan pelaksananya, lalu diwujudkan sehari-hari oleh aparatur desa melalui pendataan penerima bantuan sosial yang jujur, transparan, dan tepat sasaran. Dalam kerangka tiga tingkatan nilai Pancasila, urutan prinsip sila kelima, peraturan perundang-undangan jaminan sosial, dan tindakan transparan aparatur desa berturut-turut merupakan perwujudan dari...',
      options: [
        {
          label: 'A',
          text: 'Nilai Dasar, Nilai Instrumental, dan Nilai Praksis.',
        },
        {
          label: 'B',
          text: 'Nilai Instrumental, Nilai Dasar, dan Nilai Praksis.',
        },
        {
          label: 'C',
          text: 'Nilai Praksis, Nilai Instrumental, dan Nilai Dasar.',
        },
        {
          label: 'D',
          text: 'Kausa Materialis, Kausa Formalis, dan Kausa Finalis.',
        },
        {
          label: 'E',
          text: 'Dimensi Idealitas, Dimensi Realitas, dan Dimensi Fleksibilitas.',
        },
      ],
      bestLabel: 'A',
      explanation:
        'Jawaban tepat adalah **A**. Dalam struktur nilai Pancasila: (1) **Nilai Dasar** adalah hakikat prinsip universal lima sila yang tetap dan tidak berubah; (2) **Nilai Instrumental** adalah penjabaran nilai dasar ke dalam norma hukum tertulis dan kebijakan publik (UUD, UU, PP, Perda) yang dinamis mengikuti kebutuhan zaman; dan (3) **Nilai Praksis** adalah implementasi nyata dalam sikap serta perilaku keseharian warga negara dan penyelenggara negara. Opsi D membahas empat asal mula (kausa) Pancasila, sedangkan opsi E membahas tiga dimensi ideologi terbuka.',
    },
  ],

  TWK_BAHASA_INDONESIA: [
    {
      question:
        'Perhatikan penggunaan huruf kapital, kata depan, imbuhan, serta tanda baca sesuai **EYD Edisi V** pada kalimat-kalimat berikut. Manakah kalimat yang seluruh penulisannya **paling tepat**?',
      options: [
        {
          label: 'A',
          text: 'Pada rapat koordinasi kemarin, gubernur Jawa Tengah menegaskan bahwa pembangunan jembatan di atas sungai Serayu akan segera dipercepat.',
        },
        {
          label: 'B',
          text: 'Karena curah hujan meningkat sejak pagi hari maka kegiatan pelantikan pejabat di halaman kantor di tunda hingga siang.',
        },
        {
          label: 'C',
          text: 'Oleh karena itu setiap pegawai yang akan berkunjung ke daerah perlu membawa Surat Tugas, sedangkan laporan perjalanan diserahkan sepekan kemudian.',
        },
        {
          label: 'D',
          text: 'Ibu membawa oleh-oleh Gula Jawa dan Jeruk Bali dari kunjungan kerja ke Kabupaten Banyumas, namun sebagian buahnya belum matang.',
        },
        {
          label: 'E',
          text: 'Surat Saudara telah kami terima di kantor pusat. Oleh karena itu, berkas usulan tersebut akan segera diproses sesuai ketentuan, sedangkan salinannya disimpan sebagai arsip.',
        },
      ],
      bestLabel: 'E',
      explanation:
        'Jawaban tepat adalah **E**. Seluruh kaidah EYD Edisi V terpenuhi: kata sapaan/pengacuan **Saudara** memakai huruf kapital, kata depan tempat **di kantor pusat** ditulis terpisah, konjungsi antarkalimat **Oleh karena itu,** di awal kalimat diikuti koma, imbuhan pasif **diproses** dan **disimpan** ditulis serangkai, serta tanda koma diletakkan sebelum konjungsi intrakalimat **sedangkan**. Kesalahan opsi lain: **A** seharusnya **Gubernur Jawa Tengah** dan **Sungai Serayu**; **B** memakai konjungsi ganda **Karena ... maka** tanpa koma serta salah tulis **di tunda** (seharusnya **ditunda**); **C** kehilangan koma setelah **Oleh karena itu** dan salah mengkapitalkan **surat tugas**; **D** mengkapitalkan nama jenis makanan/buah (**gula jawa**, **jeruk bali**) serta memakai **namun** di tengah kalimat (seharusnya **tetapi**).',
    },
    {
      question: `Bacalah paragraf berikut dengan saksama!

"Selama tiga tahun terakhir, sejumlah pemerintah daerah mulai memindahkan layanan pengurusan akta kependudukan dari loket tatap muka ke aplikasi daring. Warga yang sebelumnya harus menempuh perjalanan puluhan kilometer kini cukup mengunggah berkas dari rumah dan memantau status verifikasi secara waktu nyata. Di sisi lain, bagi kelompok lansia dan warga di wilayah minim jaringan internet, petugas kelurahan tetap menyediakan gerai bantuan terpadu agar tidak seorang pun tertinggal. Dengan demikian, transformasi layanan publik digital baru dapat disebut berhasil apabila efisiensi teknologi berjalan seiring dengan jaminan akses inklusif bagi seluruh lapisan masyarakat."

Gagasan utama paragraf tersebut dan jenis paragraf berdasarkan letak kalimat utamanya adalah...`,
      options: [
        {
          label: 'A',
          text: 'Pemindahan layanan pengurusan akta kependudukan ke aplikasi daring di sejumlah pemerintah daerah; paragraf deduktif.',
        },
        {
          label: 'B',
          text: 'Keberhasilan transformasi layanan publik digital menuntut keseimbangan antara efisiensi teknologi dan jaminan akses inklusif bagi seluruh masyarakat; paragraf induktif.',
        },
        {
          label: 'C',
          text: 'Penyediaan gerai bantuan terpadu di kelurahan khusus bagi warga lanjut usia di daerah terpencil; paragraf campuran.',
        },
        {
          label: 'D',
          text: 'Kemudahan warga mengunggah berkas kependudukan dari rumah tanpa harus datang ke loket tatap muka; paragraf deduktif.',
        },
        {
          label: 'E',
          text: 'Penghapusan penuh seluruh loket pelayanan tatap muka oleh pemerintah daerah selama tiga tahun terakhir; paragraf induktif.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Jawaban tepat adalah **B**. Tiga kalimat pertama memaparkan fakta dan rincian khusus mengenai digitalisasi akta kependudukan, efisiensi akses daring, serta penyediaan gerai bantuan bagi kelompok rentan. Kalimat terakhir yang diawali penanda simpulan **"Dengan demikian,"** merangkum seluruh uraian menjadi kalimat utama di akhir paragraf (**paragraf induktif**). Opsi A, C, dan D hanya mengambil rincian sebagian kalimat penjelas, sedangkan opsi E bertentangan dengan isi teks.',
    },
  ],

  // =========================================================================
  // TIU (3 MODUL × 2 SOAL = 6 SOAL)
  // =========================================================================
  TIU_VERBAL: [
    {
      question: `Perhatikan tiga premis berikut secara cermat:
- Semua pegawai yang terpilih menjadi auditor internal telah lulus sertifikasi kompetensi.
- Semua pegawai yang telah lulus sertifikasi kompetensi mendapatkan akses ke sistem arsip audit terenkripsi.
- Dimas adalah pegawai yang tidak mendapatkan akses ke sistem arsip audit terenkripsi.

Kesimpulan yang paling sah secara logis berdasarkan ketiga premis tersebut adalah...`,
      options: [
        {
          label: 'A',
          text: 'Dimas belum lulus sertifikasi kompetensi dan tidak terpilih menjadi auditor internal.',
        },
        {
          label: 'B',
          text: 'Dimas terpilih menjadi auditor internal, tetapi belum lulus sertifikasi kompetensi.',
        },
        {
          label: 'C',
          text: 'Semua pegawai yang tidak terpilih menjadi auditor internal tidak mendapatkan akses ke sistem arsip audit terenkripsi.',
        },
        {
          label: 'D',
          text: 'Semua pegawai yang mendapatkan akses ke sistem arsip audit terenkripsi pasti terpilih menjadi auditor internal.',
        },
        {
          label: 'E',
          text: 'Dimas telah lulus sertifikasi kompetensi, tetapi belum memperoleh aktivasi akses arsip audit terenkripsi.',
        },
      ],
      bestLabel: 'A',
      explanation:
        'Jawaban tepat adalah **A**. Misalkan $P$: terpilih menjadi auditor internal, $Q$: telah lulus sertifikasi kompetensi, dan $R$: mendapatkan akses arsip audit terenkripsi. Dari premis diperoleh $P \\Rightarrow Q$ dan $Q \\Rightarrow R$ (sehingga berlaku silogisme hipotetis $P \\Rightarrow R$), serta fakta $\\sim R$ untuk Dimas. Dengan **Modus Tollens** pada $Q \\Rightarrow R$ dan $\\sim R$, disimpulkan $\\sim Q$ (Dimas belum lulus sertifikasi kompetensi). Selanjutnya dengan Modus Tollens pada $P \\Rightarrow Q$ dan $\\sim Q$, disimpulkan $\\sim P$ (Dimas tidak terpilih menjadi auditor internal). Opsi B dan E menyalahi premis, sedangkan opsi C (invers $\\sim P \\Rightarrow \\sim R$) dan opsi D (konvers $R \\Rightarrow P$) merupakan sesat pikir logika.',
    },
    {
      question: `Enam peserta seleksi—**Andi, Budi, Citra, Dedi, Eka, dan Fajar**—akan mempresentasikan makalah secara bergiliran pada **urutan ke-1 sampai ke-6** dengan ketentuan berikut:
- Andi tampil pada urutan ke-3.
- Fajar tampil tepat setelah Andi.
- Citra tampil tepat sebelum Budi.
- Dedi tampil lebih awal daripada Eka, dan Dedi tidak tampil pada urutan ke-1.

Berdasarkan seluruh ketentuan tersebut, siapakah peserta yang tampil pada **urutan ke-2** dan **urutan ke-5** secara berurutan?`,
      options: [
        {
          label: 'A',
          text: 'Citra dan Dedi',
        },
        {
          label: 'B',
          text: 'Budi dan Eka',
        },
        {
          label: 'C',
          text: 'Citra dan Fajar',
        },
        {
          label: 'D',
          text: 'Budi dan Dedi',
        },
        {
          label: 'E',
          text: 'Dedi dan Eka',
        },
      ],
      bestLabel: 'D',
      explanation:
        'Jawaban tepat adalah **D (Budi dan Dedi)**. Mulai dari syarat paling ketat (anchor): (1) Andi di posisi **3**, sehingga Fajar tepat setelahnya di posisi **4**. (2) Slot kosong tersisa adalah pasangan bersebelahan **(1, 2)** dan **(5, 6)**. Karena Citra tepat sebelum Budi (**[Citra - Budi]**), keduanya hanya dapat menempati (1, 2) atau (5, 6). (3) Jika **[Citra - Budi]** di (5, 6), maka Dedi dan Eka harus mengisi (1, 2) dengan Dedi lebih awal daripada Eka—sehingga Dedi berada di posisi 1, melanggar syarat **Dedi $\\neq 1$**. (4) Oleh karena itu, **[Citra - Budi]** wajib menempati **(1, 2)**, dan **[Dedi - Eka]** menempati **(5, 6)**. Susunan lengkap yang tunggal adalah: **1. Citra, 2. Budi, 3. Andi, 4. Fajar, 5. Dedi, 6. Eka**. Maka urutan ke-2 adalah **Budi** dan urutan ke-5 adalah **Dedi**.',
    },
  ],

  TIU_NUMERIK: [
    {
      question: `Hitunglah nilai dari operasi bilangan berikut dengan cermat:

$$N = 37{,}5\\% \\times 64 + \\frac{57^2 - 43^2}{28} - 16\\% \\times 25$$`,
      options: [
        { label: 'A', text: '$66$' },
        { label: 'B', text: '$70$' },
        { label: 'C', text: '$74$' },
        { label: 'D', text: '$78$' },
        { label: 'E', text: '$82$' },
      ],
      bestLabel: 'B',
      explanation:
        'Jawaban tepat adalah **B ($70$)**. Pecah menjadi tiga suku menggunakan trik berhitung cepat: (1) Ubah persen istimewa $37{,}5\\% = \\frac{3}{8}$, sehingga $\\frac{3}{8} \\times 64 = 3 \\times 8 = 24$. (2) Gunakan identitas selisih kuadrat $a^2 - b^2 = (a - b)(a + b)$: $\\frac{57^2 - 43^2}{28} = \\frac{(57 - 43)(57 + 43)}{28} = \\frac{14 \\times 100}{28} = \\frac{100}{2} = 50$. (3) Terapkan sifat komutatif persen: $16\\% \\times 25 = 25\\% \\times 16 = \\frac{1}{4} \\times 16 = 4$. Gabungkan hasilnya: $N = 24 + 50 - 4 = 70$.',
    },
    {
      question: `Diketahui $a$ adalah bilangan real positif ($a > 0$). Didefinisikan dua kuantitas $X$ dan $Y$ sebagai berikut:

$$X = \\frac{3}{4}a^2 \\quad \\text{dan} \\quad Y = \\frac{3}{4}a$$

Manakah pernyataan yang paling tepat mengenai hubungan antara kuantitas $X$ dan $Y$?`,
      options: [
        { label: 'A', text: '$X > Y$' },
        { label: 'B', text: '$X < Y$' },
        { label: 'C', text: '$X = Y$' },
        { label: 'D', text: '$X = 2Y$' },
        {
          label: 'E',
          text: 'Hubungan antara $X$ dan $Y$ tidak dapat ditentukan berdasarkan informasi yang diberikan.',
        },
      ],
      bestLabel: 'E',
      explanation:
        'Jawaban tepat adalah **E**. Uji nilai batas bilangan real positif ($a > 0$) untuk melihat selisih $X - Y = \\frac{3}{4}a(a - 1)$: (1) Jika $a = \\frac{1}{2}$ (pecahan $0 < a < 1$), maka $X = \\frac{3}{4} \\times \\frac{1}{4} = \\frac{3}{16}$ dan $Y = \\frac{3}{4} \\times \\frac{1}{2} = \\frac{3}{8} = \\frac{6}{16}$, sehingga $X < Y$. (2) Jika $a = 1$, maka $X = \\frac{3}{4}$ dan $Y = \\frac{3}{4}$, sehingga $X = Y$. (3) Jika $a = 2$, maka $X = \\frac{3}{4} \\times 4 = 3$ dan $Y = \\frac{3}{4} \\times 2 = \\frac{3}{2}$, sehingga $X > Y$. Karena hubungan $X$ dan $Y$ berubah-ubah bergantung pada nilai $a$, hubungannya **tidak dapat ditentukan secara tunggal**.',
    },
  ],

  TIU_FIGURAL: [
    {
      question: `Perhatikan pola serial lima kotak berikut, lalu tentukan isi simbol yang tepat untuk menggantikan tanda tanya (**?**) pada **Kotak 5**:

| Kotak 1 | Kotak 2 | Kotak 3 | Kotak 4 | Kotak 5 |
| :---: | :---: | :---: | :---: | :---: |
| ↑ ● | ↗ ○○ | → ●●● | ↘ ○○○○ | **?** |`,
      options: [
        { label: 'A', text: '↓ ○○○○○' },
        { label: 'B', text: '↙ ●●●●●' },
        { label: 'C', text: '↓ ●●●●●' },
        { label: 'D', text: '↓ ●●●●' },
        { label: 'E', text: '→ ●●●●●' },
      ],
      bestLabel: 'C',
      explanation:
        'Jawaban tepat adalah **C (↓ ●●●●●)**. Uraikan perubahan per atribut dari Kotak 1 hingga Kotak 5: (1) **Arah panah** berputar konsisten sebesar $45^\\circ$ searah jarum jam (CW) di setiap langkah: ↑ ($0^\\circ$) → ↗ ($45^\\circ$) → → ($90^\\circ$) → ↘ ($135^\\circ$) → **↓ ($180^\\circ$)**. (2) **Warna titik** mengalami inversi selang-seling: hitam (●), putih (○), hitam (●), putih (○), maka Kotak 5 berwarna **hitam (●)**. (3) **Jumlah titik** bertambah $+1$ pada tiap kotak: 1, 2, 3, 4, maka Kotak 5 memuat **5 titik**. Gabungan ketiga aturan menghasilkan **↓ ●●●●●**.',
    },
    {
      question: `Perhatikan matriks 3×3 berikut yang tersusun atas empat kotak kecil sejajar di tiap sel (■ = terisi hitam, □ = kosong). Tentukan pola yang tepat untuk mengisi sel bertanda tanya (**?**):

| Kolom 1 | Kolom 2 | Kolom 3 |
| :---: | :---: | :---: |
| ■ ■ □ □ | ■ □ ■ □ | □ ■ ■ □ |
| □ ■ □ ■ | ■ ■ □ ■ | ■ □ □ □ |
| ■ □ □ ■ | □ ■ ■ ■ | **?** |`,
      options: [
        { label: 'A', text: '■ ■ ■ ■' },
        { label: 'B', text: '□ □ □ ■' },
        { label: 'C', text: '■ □ ■ □' },
        { label: 'D', text: '■ ■ ■ □' },
        { label: 'E', text: '□ ■ ■ □' },
      ],
      bestLabel: 'D',
      explanation:
        'Jawaban tepat adalah **D (■ ■ ■ □)**. Matriks 3×3 ini menggunakan operasi logika **XOR** per posisi (baik dibaca per baris dari Kolom 1 dan 2 menjadi Kolom 3, maupun per kolom dari Baris 1 dan 2 menjadi Baris 3): posisi yang **sama** (■ dengan ■, atau □ dengan □) menghasilkan kosong **□**, sedangkan posisi yang **berbeda** (■ dengan □) menghasilkan terisi **■**. Cek Baris 1: posisi ke-1 (■ & ■ → □), ke-2 (■ & □ → ■), ke-3 (□ & ■ → ■), ke-4 (□ & □ → □) menghasilkan **□ ■ ■ □**. Terapkan pada Baris 3 (**■ □ □ ■** XOR **□ ■ ■ ■**): posisi ke-1 (■ & □ → **■**), ke-2 (□ & ■ → **■**), ke-3 (□ & ■ → **■**), ke-4 (■ & ■ → **□**), sehingga hasilnya **■ ■ ■ □** (terverifikasi identik secara vertikal pada Kolom 3: **□ ■ ■ □** XOR **■ □ □ □** = **■ ■ ■ □**). Opsi A adalah jebakan operasi OR dan opsi B adalah jebakan operasi AND.',
    },
  ],

  // =========================================================================
  // TKP (6 MODUL × 2 SOAL = 12 SOAL)
  // =========================================================================
  TKP_PELAYANAN_PUBLIK: [
    {
      question:
        'Anda bertugas sebagai petugas layanan pengaduan di mal pelayanan publik. Pada pagi hari, antrean membludak akibat pembaruan sistem verifikasi pusat yang memperlambat pemrosesan berkas hampir dua kali lipat. Seorang pemohon yang sudah menunggu lebih dari satu jam maju ke meja Anda dengan nada kesal dan mempertanyakan kejelasan layanan di hadapan pemohon lain. Tindakan paling tepat yang Anda lakukan adalah...',
      options: [
        {
          label: 'A',
          text: 'Tetap tenang menerima keluhannya, menyampaikan permohonan maaf secara tulus atas keterlambatan sistem, menjelaskan estimasi layanan secara transparan, serta segera berkoordinasi dengan koordinator layanan untuk membuka jalur pra-pemeriksaan berkas agar pemohon di antrean tidak menunggu sia-sia.',
        },
        {
          label: 'B',
          text: 'Mendengarkan keluhannya dengan sopan, meminta maaf atas gangguan teknis dari pusat, lalu mengarahkannya kembali ke kursi tunggu sambil memastikan nomornya segera dipanggil setelah sistem stabil.',
        },
        {
          label: 'C',
          text: 'Menjelaskan secara rinci bahwa keterlambatan bukan kesalahan petugas loket melainkan pembaruan server pusat, dan memintanya bersabar mengikuti antrean seperti pemohon lainnya.',
        },
        {
          label: 'D',
          text: 'Mempersilakannya menuliskan keluhan pada formulir pengaduan resmi agar suasana ruang tunggu tetap tenang, lalu segera melanjutkan pemanggilan nomor antrean berikutnya.',
        },
        {
          label: 'E',
          text: 'Memproses berkas pemohon tersebut lebih dulu di luar urutan antrean demi segera meredakan ketegangan di hadapan pemohon lain.',
        },
      ],
      bestLabel: 'A',
      explanation:
        'Opsi **A mendapat skor 5** karena mencerminkan nilai **Berorientasi Pelayanan** secara paripurna: tetap tenang dan empatik menghadapi komplain, transparan mengenai kendala dan estimasi, menjaga keadilan urutan antrean, sekaligus **proaktif mencari solusi operasional** (koordinasi membuka pra-pemeriksaan kelengkapan berkas). Opsi B ramah tetapi belum mengurai hambatan antrean (skor 4); opsi C terdengar defensif; opsi D terlalu birokratis tanpa solusi langsung; opsi E melanggar prinsip keadilan antrean (SOP).',
    },
    {
      question:
        'Unit layanan pajak daerah tempat Anda bekerja baru saja menata ulang ruang tunggu. Pada pekan pertama operasional, Anda memperhatikan seorang wajib pajak pengguna kursi roda kesulitan menjangkau meja pengisian formulir yang terlalu tinggi dan belum menemukan petunjuk jalur layanan prioritas yang jelas. Sebagai staf layanan di unit tersebut, langkah paling tepat yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Menunggu wajib pajak tersebut meminta bantuan petugas keamanan agar tidak terkesan mengurangi kemandiriannya.',
        },
        {
          label: 'B',
          text: 'Langsung membantu mengisikan formulirnya di loket reguler saat itu saja tanpa perlu mengusulkan perubahan fasilitas yang baru selesai direnovasi.',
        },
        {
          label: 'C',
          text: 'Mencatat keluhan fasilitas tersebut untuk disampaikan pada rapat evaluasi triwulan mendatang sambil tetap melayani wajib pajak sesuai alur standar.',
        },
        {
          label: 'D',
          text: 'Mengarahkannya menunggu di dekat pintu masuk yang lebih lega sampai petugas loket memanggil nomor antreannya.',
        },
        {
          label: 'E',
          text: 'Segera menghampiri dengan ramah, menawarkan pendampingan pengisian formulir di area yang nyaman dan dapat dijangkau sesuai prosedur layanan prioritas, sekaligus mengusulkan tertulis kepada atasan penyediaan meja aksesibel dan penanda jalur prioritas sebagai perbaikan permanen.',
        },
      ],
      bestLabel: 'E',
      explanation:
        'Opsi **E mendapat skor 5** karena memadukan dua dimensi kunci **Berorientasi Pelayanan**: respons cekatan-inklusif terhadap kebutuhan kelompok rentan saat itu juga tanpa melanggar ketertiban layanan, serta komitmen **melakukan perbaikan tiada henti** melalui usulan pembenahan fasilitas aksesibel dan penanda jalur prioritas. Opsi B membantu sesaat tetapi mengabaikan perbaikan sistemik (skor 4); opsi C terlalu lambat menangani kebutuhan langsung; opsi A dan D kurang proaktif dalam menghadirkan layanan inklusif.',
    },
  ],

  TKP_JEJARING_KERJA: [
    {
      question:
        'Anda baru dimutasi ke bidang perencanaan yang menangani program lintas seksi. Pada dua pekan pertama, Anda merasakan komunikasi antarseksi cenderung berjalan sendiri-sendiri sehingga pembaruan jadwal kegiatan sering terlambat diterima bagian lain. Sebagai pegawai baru di unit tersebut, langkah paling konstruktif yang Anda lakukan adalah...',
      options: [
        {
          label: 'A',
          text: 'Memfokuskan seluruh waktu untuk menuntaskan tugas pribadi di seksi sendiri terlebih dahulu hingga masa adaptasi selesai baru mulai membangun komunikasi lintas seksi.',
        },
        {
          label: 'B',
          text: 'Mengikuti pola kerja yang sudah berlangsung agar tidak dianggap mengganggu kebiasaan kerja pegawai yang lebih lama berada di unit tersebut.',
        },
        {
          label: 'C',
          text: 'Menyampaikan kritik tertulis dalam rapat perdana mengenai lemahnya koordinasi antarseksi supaya pimpinan segera menegur para koordinator.',
        },
        {
          label: 'D',
          text: 'Proaktif memperkenalkan diri dan menjalin komunikasi hangat dengan rekan lintas seksi, mempelajari alur kerja tiap bagian, lalu mengusulkan secara santun pemanfaatan kalender atau kanal pembaruan bersama untuk memperlancar pertukaran informasi.',
        },
        {
          label: 'E',
          text: 'Membangun kedekatan terutama dengan rekan yang seangkatan agar lebih leluasa bertukar informasi informal mengenai perkembangan jadwal kegiatan.',
        },
      ],
      bestLabel: 'D',
      explanation:
        'Opsi **D mendapat skor 5** karena mencerminkan nilai **Kolaboratif** dan **Harmonis**: tidak menunggu diajak, rendah hati mempelajari pola kerja tiap seksi terlebih dahulu, lalu menghadirkan usulan mekanisme koordinasi bersama secara santun untuk mengatasi sekat ego sektoral. Opsi A dan B terlalu pasif; opsi C berisiko memicu resistensi karena langsung mengkritik tanpa membangun kepercayaan; opsi E cenderung membentuk kelompok eksklusif.',
    },
    {
      question:
        'Tim proyek Anda yang beranggotakan empat orang sedang menyiapkan bahan paparan kebijakan untuk rapat pimpinan empat hari lagi. Seorang anggota tim yang memegang bagian analisis data tampak kesulitan mengolah data terbaru karena baru pertama kali memakai format pelaporan tersebut, sehingga progres bagiannya tertinggal dan berpotensi menghambat finalisasi tim. Tindakan terbaik Anda sebagai sesama anggota tim adalah...',
      options: [
        {
          label: 'A',
          text: 'Mengambil alih seluruh bagian analisis data tersebut dan mengerjakannya sendiri hingga malam agar mutu paparan terjamin tanpa merepotkan rekan tersebut.',
        },
        {
          label: 'B',
          text: 'Mengajak rekan tersebut berdiskusi untuk memetakan kendala teknisnya, berbagi panduan pengolahan format yang Anda kuasai, lalu menyepakati pembagian dukungan kerja bersama seluruh tim agar target selesai tepat waktu sekaligus meningkatkan kemampuannya.',
        },
        {
          label: 'C',
          text: 'Mengingatkannya melalui grup proyek mengenai batas waktu pengumpulan data dan menyarankan agar ia mempelajari contoh laporan tahun sebelumnya secara mandiri.',
        },
        {
          label: 'D',
          text: 'Menyelesaikan bagian Anda terlebih dahulu lalu melaporkan potensi keterlambatan bagian rekan tersebut kepada ketua tim agar segera dialihkan ke anggota lain.',
        },
        {
          label: 'E',
          text: 'Menunggu hingga sehari sebelum rapat pimpinan untuk melihat apakah ia mampu menuntaskan tugasnya sendiri sebelum memutuskan menawarkan bantuan.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Opsi **B mendapat skor 5** karena mewujudkan esensi nilai **Kolaboratif** sekaligus **Kompeten** (membantu rekan lain belajar): berdialog mencari akar hambatan, berbagi pengetahuan teknis, dan menggerakkan dukungan tim agar target tercapai bersama. Opsi A adalah jebakan "pahlawan tunggal" (solo hero) yang mematikan kolaborasi dan tidak memberdayakan rekan (skor 3–4); opsi C kurang suportif; opsi D dan E justru memperbesar risiko kegagalan tim.',
    },
  ],

  TKP_SOSIAL_BUDAYA: [
    {
      question:
        'Dalam satu tim evaluasi layanan publik, Anda bekerja bersama seorang pegawai senior yang berpengalaman panjang di lapangan dan terbiasa berdiskusi tatap muka serta mencatat manual, serta seorang rekan muda yang terbiasa bekerja cepat melalui dokumen kolaboratif daring. Perbedaan gaya kerja itu mulai menimbulkan ketegangan karena masing-masing merasa cara pihak lain memperlambat pekerjaan tim. Sikap paling tepat yang Anda tunjukkan adalah...',
      options: [
        {
          label: 'A',
          text: 'Mendukung sepenuhnya metode dokumen kolaboratif daring dan meminta pegawai senior segera menyesuaikan diri demi tuntutan efisiensi kerja.',
        },
        {
          label: 'B',
          text: 'Mengikuti pola pencatatan manual milik pegawai senior agar suasana rapat tetap nyaman dan tidak menyinggung perasaan beliau.',
        },
        {
          label: 'C',
          text: 'Menghargai pengalaman pegawai senior maupun inovasi rekan muda, lalu menjembatani keduanya dengan menyepakati alur kerja hibrida—diskusi singkat tatap muka untuk menyerap wawasan lapangan sekaligus pendampingan santun dalam pembaruan ringkasan bersama di dokumen daring.',
        },
        {
          label: 'D',
          text: 'Mengusulkan pembagian tugas tim menjadi dua bagian yang benar-benar terpisah agar keduanya tidak perlu sering berinteraksi dalam satu alur kerja.',
        },
        {
          label: 'E',
          text: 'Menyerahkan penetapan metode kerja sepenuhnya kepada keputusan atasan supaya Anda tidak terkesan memihak salah satu generasi.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Opsi **C mendapat skor 5** karena memadukan nilai **Harmonis** dan **Adaptif** dalam menyikapi keberagaman lintas generasi: menghormati keunggulan pengalaman senior sekaligus keterbukaan teknologi rekan muda, lalu membangun jembatan alur kerja hibrida secara santun. Opsi A dan B memihak satu sisi sehingga memperlebar jarak; opsi D menghindari sinergi; opsi E bersikap pasif tanpa inisiatif meredakan ketegangan tim.',
    },
    {
      question:
        'Anda baru ditempatkan di kantor cabang daerah yang masyarakatnya memiliki tradisi keramahan berupa pemberian bingkisan hasil bumi kepada pejabat atau pegawai baru saat silaturahmi awal. Dalam sebuah forum sosialisasi program, tokoh warga menyerahkan bingkisan bernilai cukup besar khusus untuk Anda sebagai bentuk penghormatan, padahal pekan depan instansi Anda akan melakukan verifikasi penerima bantuan di desa tersebut. Sikap paling tepat yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Menyambut keramahan masyarakat dengan penuh hormat dan menjelaskan secara santun menggunakan bahasa yang hangat bahwa demi menjaga netralitas serta kepatuhan aturan ASN selama proses verifikasi bantuan, Anda tidak dapat menerima bingkisan pribadi tersebut.',
        },
        {
          label: 'B',
          text: 'Menerima bingkisan tersebut sementara waktu agar tidak menyinggung perasaan tokoh warga di hadapan forum, lalu menyimpannya tanpa membahasnya kembali.',
        },
        {
          label: 'C',
          text: 'Menolak bingkisan secara singkat sambil menegaskan bahwa tradisi pemberian semacam itu sudah tidak cocok dengan tata kelola pemerintahan modern.',
        },
        {
          label: 'D',
          text: 'Meminta staf lokal yang berasal dari daerah tersebut mewakili Anda menerima bingkisan agar warga tetap merasa dihargai tanpa tercatat atas nama Anda.',
        },
        {
          label: 'E',
          text: 'Menyarankan tokoh warga menunda penyerahan bingkisan sampai seluruh tahapan verifikasi penerima bantuan selesai diumumkan.',
        },
      ],
      bestLabel: 'A',
      explanation:
        'Opsi **A mendapat skor 5** karena berhasil menyeimbangkan kepekaan sosial budaya (**Harmonis**) dengan kepatuhan etika dan aturan anti-gratifikasi (**Akuntabel**): tetap menghormati niat baik dan adat keramahan warga, tetapi menolak pemberian secara santun, edukatif, dan berprinsip. Opsi C menolak secara kaku hingga berpotensi menyinggung kearifan lokal (skor 3–4); opsi B, D, dan E berkompromi dengan pelanggaran integritas demi alasan menjaga perasaan.',
    },
  ],

  TKP_TIK: [
    {
      question:
        'Di tengah jam kerja yang padat, Anda menerima surel yang tampilannya sangat menyerupai portal kepegawaian instansi, meminta pegawai segera memverifikasi akun dengan memasukkan kata sandi dan kode OTP melalui tautan eksternal sebelum pukul 15.00 agar data tunjangan tidak terhapus. Beberapa rekan seruangan tampak panik dan bersiap mengeklik tautan tersebut. Langkah paling tepat yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Membuka tautan tersebut terlebih dahulu melalui peramban pribadi untuk memeriksa keaslian tampilannya sebelum memberi tahu rekan lain.',
        },
        {
          label: 'B',
          text: 'Segera menghapus surel tersebut dari kotak masuk Anda sendiri agar akun pribadi tetap aman tanpa mencampuri keputusan rekan seruangan.',
        },
        {
          label: 'C',
          text: 'Meneruskan surel itu ke grup percakapan besar instansi sambil menanyakan apakah ada pegawai lain yang sudah berhasil melakukan verifikasi.',
        },
        {
          label: 'D',
          text: 'Mengganti kata sandi akun kepegawaian melalui tautan yang tertera sebagai bentuk kepatuhan sebelum melewati batas waktu pukul 15.00.',
        },
        {
          label: 'E',
          text: 'Tidak mengeklik tautan tersebut, segera mengingatkan rekan seruangan agar tidak memasukkan kredensial apa pun, memverifikasi kebenaran pengumuman lewat kanal resmi instansi, dan melaporkan indikasi phishing tersebut kepada tim IT/keamanan informasi.',
        },
      ],
      bestLabel: 'E',
      explanation:
        'Opsi **E mendapat skor 5** karena menunjukkan literasi **keamanan siber (cyber hygiene)** ASN yang lengkap selaras nilai **Adaptif**, **Kompeten**, dan **Loyal**: waspada terhadap ciri phishing (tautan eksternal, urgensi palsu, permintaan password dan OTP), langsung melindungi rekan kerja, melakukan verifikasi lewat kanal resmi, serta melapor ke tim IT/CSIRT. Opsi A dan D justru membahayakan perangkat dan kredensial; opsi C berisiko memperluas penyebaran tautan berbahaya; opsi B hanya melindungi diri sendiri.',
    },
    {
      question:
        'Instansi Anda baru menerapkan sistem persuratan elektronik terintegrasi untuk menggantikan disposisi kertas. Setelah sebulan berjalan, sebagian pegawai masih ragu menggunakannya karena merasa menu aplikasi cukup rumit dan takut salah mengirim surat, sehingga proses kerja menjadi dua jalur dan lambat. Sebagai pegawai yang sudah cukup menguasai sistem tersebut, tindakan terbaik Anda adalah...',
      options: [
        {
          label: 'A',
          text: 'Tetap konsisten menggunakan sistem elektronik untuk seluruh surat yang menjadi tugas Anda sendiri sambil menunggu jadwal pelatihan lanjutan dari unit IT.',
        },
        {
          label: 'B',
          text: 'Menawarkan diri menginputkan seluruh surat milik rekan-rekan yang kesulitan agar capaian penggunaan sistem di unit kerja cepat memenuhi target.',
        },
        {
          label: 'C',
          text: 'Mengusulkan kepada pimpinan agar sistem disposisi kertas tetap dipertahankan berdampingan dalam jangka panjang demi kenyamanan semua pegawai.',
        },
        {
          label: 'D',
          text: 'Menyusun panduan ringkas langkah demi langkah yang mudah dipahami, mengusulkan sesi pendampingan praktik singkat bagi rekan kerja yang kesulitan, dan menghimpun kendala teknis mereka sebagai masukan penyempurnaan kepada tim pengelola sistem.',
        },
        {
          label: 'E',
          text: 'Mengingatkan rekan-rekan secara berkala melalui grup kerja bahwa kepatuhan penggunaan sistem elektronik akan dievaluasi pimpinan pada akhir bulan.',
        },
      ],
      bestLabel: 'D',
      explanation:
        'Opsi **D mendapat skor 5** karena memadukan nilai **Adaptif**, **Kompeten**, dan **Kolaboratif**: mendorong transformasi digital secara memberdayakan (membuat panduan ringkas dan mendampingi praktik agar rekan menjadi mandiri) sekaligus menyalurkan umpan balik konstruktif ke pengelola sistem. Opsi B membuat rekan terus bergantung dan melanggar akuntabilitas akun (skor 3); opsi A hanya fokus pada diri sendiri (skor 3–4); opsi E sekadar mengingatkan administratif; opsi C menghambat transformasi digital.',
    },
  ],

  TKP_PROFESIONALISME: [
    {
      question:
        'Pada Kamis pagi, Anda menghadapi tiga tugas dengan tenggat berdekatan: (1) laporan realisasi anggaran bulanan yang wajib diunggah ke sistem kementerian pukul 15.00 hari ini; (2) permintaan atasan langsung untuk menyiapkan draf bahan paparan rapat koordinasi hari Jumat siang; dan (3) rekapitulasi usulan kegiatan rutin bulan depan yang tenggatnya masih lima hari kerja lagi. Langkah paling profesional yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Menyelesaikan rekapitulasi usulan kegiatan rutin terlebih dahulu karena formatnya paling ringkas sehingga daftar tugas segera berkurang.',
        },
        {
          label: 'B',
          text: 'Mengerjakan ketiga tugas secara bergantian setiap satu jam agar seluruh pekerjaan terlihat berjalan serentak.',
        },
        {
          label: 'C',
          text: 'Menetapkan skala prioritas berdasarkan urgensi dan dampak—menuntaskan serta memverifikasi laporan realisasi anggaran hari ini lebih dulu, segera menyusun draf paparan untuk rapat Jumat, mengomunikasikan jadwal pengerjaan secara jelas kepada atasan, lalu mengerjakan rekapitulasi rutin berikutnya.',
        },
        {
          label: 'D',
          text: 'Meminta penundaan pengunggahan laporan realisasi anggaran agar Anda dapat langsung mendahulukan permintaan draf paparan dari atasan.',
        },
        {
          label: 'E',
          text: 'Menyerahkan penyusunan laporan realisasi anggaran kepada rekan sebidang tanpa persetujuan atasan agar dua tugas lainnya cepat terselesaikan.',
        },
      ],
      bestLabel: 'C',
      explanation:
        'Opsi **C mendapat skor 5** karena mencerminkan **Akuntabel** dan **Kompeten** melalui manajemen prioritas yang tepat: mendahulukan tugas **penting dan mendesak** hari ini beserta verifikasi mutunya, mengatur urutan tugas berikutnya secara terukur, serta mengomunikasikan linimasa secara profesional kepada atasan. Opsi A memilih berdasarkan kemudahan bukan urgensi; opsi B memecah fokus sehingga rawan keliru; opsi D dan E berisiko mengabaikan tenggat wajib sistem dan tanggung jawab jabatan.',
    },
    {
      question:
        'Anda telah merencanakan acara makan malam keluarga pada akhir pekan untuk merayakan ulang tahun kerabat. Namun, pada Jumat sore muncul kendala teknis mendadak pada data penerima bantuan sosial yang menjadi tanggung jawab utama Anda, sehingga verifikasi akhir wajib dituntaskan Sabtu pagi sebelum jadwal penyaluran nasional hari Senin. Sikap paling profesional yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Memprioritaskan penyelesaian dan verifikasi data penerima bantuan pada Sabtu pagi secara cermat hingga tuntas demi kepentingan masyarakat, sambil mengomunikasikan penyesuaian waktu secara baik kepada keluarga agar tetap dapat bergabung setelah tugas selesai.',
        },
        {
          label: 'B',
          text: 'Memverifikasi sebagian data yang bernilai paling besar pada Jumat sore saja agar Sabtu pagi tetap bisa digunakan sepenuhnya untuk persiapan acara keluarga.',
        },
        {
          label: 'C',
          text: 'Menuntaskan verifikasi secara cepat pada Jumat malam dengan melewati tahap pengecekan silang supaya akhir pekan terbebas dari urusan pekerjaan.',
        },
        {
          label: 'D',
          text: 'Mengajukan permohonan agar verifikasi akhir digeser ke Senin pagi karena gangguan teknis terjadi menjelang akhir jam kerja.',
        },
        {
          label: 'E',
          text: 'Menyerahkan proses verifikasi akhir tersebut kepada staf magang di unit Anda agar kewajiban dinas tetap berjalan tanpa mengubah rencana keluarga.',
        },
      ],
      bestLabel: 'A',
      explanation:
        'Opsi **A mendapat skor 5** karena menegaskan nilai **Akuntabel** dan **Loyal** seorang ASN: mendahulukan tanggung jawab dinas yang berdampak luas bagi penerima bantuan sosial tanpa mengorbankan ketelitian, sekaligus menjaga komunikasi harmonis dengan keluarga untuk acara yang tidak bersifat darurat. Opsi B dan C mengorbankan kelengkapan serta mutu verifikasi; opsi D menghambat penyaluran nasional; opsi E melimpahkan tanggung jawab kritikal kepada pihak yang tidak berwenang.',
    },
  ],

  TKP_ANTI_RADIKALISME: [
    {
      question:
        'Anda memperhatikan seorang rekan kerja satu tim belakangan mulai menarik diri dari kegiatan kebersamaan kantor, menolak mengikuti upacara peringatan hari besar nasional dengan alasan tidak sesuai keyakinannya, serta sempat menyampaikan kepada Anda secara pribadi bahwa ia enggan bekerja dalam satu tim dengan pegawai berbeda agama. Sikap paling tepat yang Anda lakukan adalah...',
      options: [
        {
          label: 'A',
          text: 'Menghormati pilihannya selama ia tetap menyelesaikan bagian pekerjaan administratifnya sendiri agar tidak memicu konflik di ruang kerja.',
        },
        {
          label: 'B',
          text: 'Mengajaknya berdialog secara tenang, terbuka, dan humanis mengenai komitmen kebangsaan serta kewajiban toleransi ASN dalam pelayanan publik, merangkulnya dalam kolaborasi tim yang inklusif, sekaligus berkoordinasi secara objektif dengan atasan atau unit pembina kepegawaian untuk pendampingan lebih lanjut.',
        },
        {
          label: 'C',
          text: 'Menyampaikan keberatan secara terbuka dalam rapat besar bidang agar seluruh pegawai mengetahui sikap eksklusifnya dan berhati-hati dalam bergaul dengannya.',
        },
        {
          label: 'D',
          text: 'Mengusulkan kepada ketua tim agar pegawai tersebut ditempatkan pada tugas individual yang terpisah dari anggota tim lain demi menjaga kenyamanan kerja.',
        },
        {
          label: 'E',
          text: 'Menunggu hingga muncul penolakan nyata terhadap masyarakat pengguna layanan terlebih dahulu sebelum melaporkannya kepada pimpinan.',
        },
      ],
      bestLabel: 'B',
      explanation:
        'Opsi **B mendapat skor 5** karena menerapkan prinsip **deteksi dini, moderasi beragama, Loyal, dan Harmonis** secara tepat: tidak bersikap permisif terhadap gejala intoleransi dan penolakan simbol kebangsaan, menempuh pendekatan **dialog persuasif-humanis** dan merangkul dalam lingkungan inklusif, sekaligus menempuh **koordinasi pembinaan resmi** bersama atasan/unit kepegawaian. Opsi A dan E pasif terhadap gejala radikalisme; opsi C mempermalukan di forum umum; opsi D justru memperkuat isolasi dan eksklusivisme.',
    },
    {
      question:
        'Sebagai pegawai ASN yang aktif di lingkungan perumahan dan media sosial, Anda diundang oleh seorang kenalan lama untuk bergabung dalam forum diskusi daring tertutup yang materinya secara terang-terangan mengajak mengganti dasar negara Pancasila serta menggalang penolakan terhadap perayaan budaya lokal yang dianggap menyimpang. Respons paling tepat yang Anda ambil adalah...',
      options: [
        {
          label: 'A',
          text: 'Tetap masuk sebentar ke dalam forum tersebut tanpa berkomentar untuk sekadar mengetahui isi pembahasan mereka secara diam-diam.',
        },
        {
          label: 'B',
          text: 'Menolak undangan dengan alasan sibuk pekerjaan tanpa menyatakan sikap apa pun agar hubungan pertemanan lama tidak terganggu.',
        },
        {
          label: 'C',
          text: 'Menerima undangan dan langsung berdebat keras dengan nada menyudutkan di dalam forum agar peserta lain menyadari kekeliruannya.',
        },
        {
          label: 'D',
          text: 'Menolak undangan tersebut secara tegas namun santun dengan menegaskan komitmen pada Pancasila, UUD 1945, dan moderasi beragama, mengingatkan kenalan Anda secara persuasif tentang bahaya paham intoleran bagi persatuan bangsa, serta melaporkan lewat kanal resmi apabila terindikasi perekrutan atau penyebaran paham radikal yang melanggar hukum.',
        },
        {
          label: 'E',
          text: 'Mengabaikan pesan undangan lalu langsung memblokir kontak kenalan tersebut tanpa penjelasan dan menganggap urusan itu bukan tanggung jawab Anda.',
        },
      ],
      bestLabel: 'D',
      explanation:
        'Opsi **D mendapat skor 5** karena mencerminkan keteguhan nilai **Loyal** pada Pancasila dan empat indikator **Moderasi Beragama** (komitmen kebangsaan, toleransi, anti-kekerasan, dan ramah tradisi lokal): menolak tanpa kompromi secara santun, memberi edukasi persuasif, serta menggunakan kanal pelaporan resmi bila terdapat indikasi pelanggaran hukum atau perekrutan paham ekstrem. Opsi A berisiko membuka celah paparan paham radikal; opsi B dan E pasif/menghindar dari peran edukatif ASN; opsi C memicu konflik emosional yang tidak produktif.',
    },
  ],
};
