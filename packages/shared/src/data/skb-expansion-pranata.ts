export interface SkbExpansionQuestionItem {
  id: string;
  positionId:
    | 'kemenkum-pranata-komputer-ahli-pertama'
    | 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama';
  moduleId: string;
  tryoutNumber: 1 | 2 | 3;
  question: string;
  options: [string, string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3 | 4;
  explanation: string;
  origin: 'original_practice';
}

export const SKB_EXPANSION_PRANATA_QUESTIONS: SkbExpansionQuestionItem[] = [
  // =========================================================================
  // MODUL 1: skb-it-01 — IT Enterprise dan Tata Kelola TI
  // =========================================================================
  // Tryout 1 (Fondasi & Konsep Inti): q03, q04, q05
  {
    id: 'skb-it-01-q03',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 1,
    question:
      'Dalam Peraturan Presiden Nomor 95 Tahun 2018 tentang SPBE, aplikasi yang dibangun dengan standar sama dan digunakan secara bagi pakai oleh instansi pusat maupun pemerintah daerah disebut...',
    options: [
      'Aplikasi Umum SPBE',
      'Aplikasi Khusus SPBE',
      'Aplikasi Layanan Mandiri',
      'Aplikasi Infrastruktur Dasar',
      'Aplikasi Transaksional Instansi',
    ],
    correctIndex: 0,
    explanation:
      'Menurut Perpres 95/2018, Aplikasi Umum SPBE adalah aplikasi yang sama, standar, dan digunakan secara bagi pakai oleh instansi pusat dan/atau pemerintah daerah, sedangkan Aplikasi Khusus SPBE digunakan untuk kebutuhan spesifik instansi tertentu.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q04',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 1,
    question:
      'Pada kerangka COBIT 2019, domain yang secara khusus memayungi objektif tata kelola (governance) melalui fungsi mengevaluasi, mengarahkan, dan memantau adalah...',
    options: [
      'APO (Align, Plan, and Organize)',
      'BAI (Build, Acquire, and Implement)',
      'EDM (Evaluate, Direct, and Monitor)',
      'DSS (Deliver, Service, and Support)',
      'MEA (Monitor, Evaluate, and Assess)',
    ],
    correctIndex: 2,
    explanation:
      'COBIT 2019 memisahkan tata kelola dan manajemen secara tegas: EDM merupakan satu-satunya domain tata kelola (governance), sedangkan APO, BAI, DSS, dan MEA adalah empat domain manajemen.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q05',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 1,
    question:
      'Seorang Pranata Komputer menyusun model entitas utama, standar pertukaran metadata, serta penetapan pemilik data resmi lintas unit di Kementerian Hukum. Dalam kerangka TOGAF, aktivitas tersebut termasuk domain...',
    options: [
      'Arsitektur Bisnis',
      'Arsitektur Aplikasi',
      'Arsitektur Teknologi',
      'Arsitektur Infrastruktur Fisik',
      'Arsitektur Data',
    ],
    correctIndex: 4,
    explanation:
      'Dalam empat domain TOGAF (Business, Data, Application, Technology), perancangan struktur data logis maupun fisik, metadata, dan kepemilikan data termasuk dalam Arsitektur Data.',
    origin: 'original_practice',
  },
  // Tryout 2 (Studi Kasus Operasional & Implementasi): q06..q10
  {
    id: 'skb-it-01-q06',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 2,
    question:
      'Sebuah direktorat jenderal merancang ulang peta layanan hukum daring untuk lima tahun ke depan. Agar selaras dengan Perpres Nomor 132 Tahun 2022 tentang Arsitektur SPBE Nasional, acuan utama yang wajib dijadikan pedoman penyusunan arsitektur instansi tersebut adalah...',
    options: [
      'Daftar spesifikasi perangkat keras terbaru dari penyedia pusat data komersial di pasar domestik',
      'Referensi dan Domain Arsitektur SPBE Nasional yang terhubung dengan Peta Rencana SPBE',
      'Panduan desain antarmuka aplikasi swasta populer yang paling banyak diunduh masyarakat umum',
      'Jadwal peremajaan komputer kerja pegawai pada seluruh kantor wilayah dan unit pelaksana teknis',
      'Kumpulan usulan fitur mandiri setiap unit tanpa memetakan keterkaitan proses bisnis lintas instansi',
    ],
    correctIndex: 1,
    explanation:
      'Perpres 132/2022 menetapkan Referensi Arsitektur dan Domain Arsitektur SPBE Nasional sebagai pedoman penyusunan Arsitektur SPBE Instansi Pusat dan Daerah yang diselaraskan dengan Peta Rencana SPBE.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q07',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 2,
    question:
      'Aplikasi layanan badan hukum perlu memverifikasi data kependudukan dan perpajakan secara otomatis dari instansi lain tanpa membangun koneksi titik-ke-titik terpisah untuk setiap layanan. Komponen SPBE yang paling tepat dimanfaatkan adalah...',
    options: [
      'Pusat Pemulihan Bencana Mandiri milik satuan kerja pelaksana',
      'Aplikasi Khusus Pengolah Dokumen Administrasi Internal',
      'Layanan Direktori Pengguna Lokal pada tiap kantor wilayah',
      'Sistem Penghubung Layanan Pemerintah (SPLP)',
      'Sistem Penyimpanan Arsip Elektronik Luring terpisah',
    ],
    correctIndex: 3,
    explanation:
      'Sistem Penghubung Layanan Pemerintah (SPLP) berfungsi sebagai perangkat integrasi dan pertukaran layanan antar-instansi dalam SPBE agar integrasi terstandar dan tidak membentuk koneksi titik-ke-titik yang rumit.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q08',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 2,
    question:
      'Tim arsitektur telah mendokumentasikan kondisi sistem saat ini (baseline architecture) dan kondisi sasaran (target architecture) untuk integrasi layanan publik. Langkah berikutnya dalam TOGAF ADM untuk menentukan komponen yang dipertahankan, ditingkatkan, diganti, atau dipensiunkan adalah...',
    options: [
      'Menjalankan Gap Analysis sebagai dasar penyusunan peta jalan migrasi sistem',
      'Memulai penulisan kode aplikasi baru secara langsung sebelum memetakan ketergantungan lama',
      'Menonaktifkan seluruh aplikasi operasional warisan terlebih dahulu sebelum rencana transisi jadi',
      'Menetapkan pagu pengadaan server produksi tanpa membandingkan kesenjangan kapabilitas layanan',
      'Mengonversi seluruh skema basis data menjadi berkas teks sementara selama masa transisi',
    ],
    correctIndex: 0,
    explanation:
      'Gap Analysis membandingkan baseline architecture dengan target architecture untuk mengidentifikasi celah kapabilitas, komponen yang dibuang, dan komponen baru sebelum menyusun migration planning.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q09',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 2,
    question:
      'Sesuai ruang lingkup peran Jabatan Fungsional Pranata Komputer Ahli Pertama dalam PermenPANRB Nomor 32 Tahun 2020, manakah penugasan operasional yang paling sesuai dengan jenjang jabatan tersebut?',
    options: [
      'Menetapkan peraturan menteri mengenai kebijakan strategis tata kelola SPBE lintas kementerian',
      'Mengesahkan dokumen pelaksanaan anggaran belanja modal TI tingkat eselon I selaku KPA',
      'Menandatangani perjanjian kerja sama pertukaran data lintas negara atas nama pimpinan kementerian',
      'Menjatuhkan sanksi disiplin kepegawaian bagi kepala satuan kerja yang menunda pelaporan aset TI',
      'Menyusun analisis kebutuhan teknis, desain basis data dasar, dan layanan TI operasional',
    ],
    correctIndex: 4,
    explanation:
      'Pranata Komputer Ahli Pertama menjalankan tugas teknis fungsional tingkat pertama pada tata kelola/tata laksana TI, infrastruktur TI, serta sistem informasi dan multimedia, bukan kewenangan penetapan regulasi atau otoritas struktural/anggaran.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q10',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 2,
    question:
      'Pimpinan instansi menetapkan sasaran strategis berupa percepatan waktu layanan publik sebesar 40% dan transparansi status permohonan. Dalam mekanisme Goals Cascade COBIT 2019, alur penurunan yang tepat agar inisiatif TI selaras dengan tujuan organisasi adalah...',
    options: [
      'Pengadaan perangkat lunak -> Governance Objectives -> Alignment Goals -> Kebutuhan pemangku kepentingan',
      'Alignment Goals -> Spesifikasi infrastruktur jaringan -> Enterprise Goals -> Kebutuhan pemangku kepentingan',
      'Kebutuhan pemangku kepentingan -> Enterprise Goals -> Alignment Goals -> Governance/Management Objectives',
      'Management Objectives -> Enterprise Goals -> Kebutuhan pemangku kepentingan -> Alignment Goals',
      'Kebutuhan pemangku kepentingan -> Spesifikasi perangkat keras -> Management Objectives -> Enterprise Goals',
    ],
    correctIndex: 2,
    explanation:
      'Goals Cascade pada COBIT 2019 mengalir secara berurutan dari Stakeholder Drivers & Needs ke Enterprise Goals, diterjemahkan menjadi Alignment Goals, lalu dipetakan ke Governance dan Management Objectives.',
    origin: 'original_practice',
  },
  // Tryout 3 (Analisis HOTS, Audit & Optimasi): q11..q15
  {
    id: 'skb-it-01-q11',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 3,
    question:
      'Hasil evaluasi SPBE menunjukkan indeks domain Layanan tinggi, tetapi domain Tata Kelola rendah karena setiap unit kerja membangun aplikasi sendiri tanpa reviu arsitektur dan tim koordinasi SPBE tidak berjalan efektif. Intervensi paling strategis untuk memperbaiki kematangan tata kelola adalah...',
    options: [
      'Menambah jumlah aplikasi publik baru agar skor domain Layanan menutup kekurangan pada domain Tata Kelola',
      'Menyerahkan pengelolaan server mandiri ke tiap direktorat agar keputusan pengadaan perangkat berjalan lebih cepat',
      'Menghilangkan tahapan dokumentasi dan reviu arsitektur karena dinilai memperlambat jadwal rilis fitur aplikasi',
      'Membatasi sementara akses masyarakat pada portal layanan daring sampai seluruh perangkat komputer pegawai diperbarui',
      'Mengaktifkan tim koordinasi SPBE dengan mekanisme kliring arsitektur wajib sebelum pembangunan aplikasi',
    ],
    correctIndex: 4,
    explanation:
      'Rendahnya skor tata kelola akibat pembangunan aplikasi sporadis harus diatasi melalui penguatan tim koordinasi SPBE dan mekanisme kliring/reviu arsitektur agar setiap inisiatif selaras dengan Arsitektur dan Peta Rencana SPBE.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q12',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 3,
    question:
      'Suatu instansi memiliki profil ancaman siber tinggi, layanan publik daring 24/7 yang sangat kritis, serta kewajiban ketat kepatuhan pelindungan data pribadi. Pendekatan paling tepat saat merancang sistem tata kelola berbasis COBIT 2019 adalah...',
    options: [
      'Menyesuaikan prioritas dan target kapabilitas objektif memakai Design Factors sesuai profil risiko instansi',
      'Mewajibkan seluruh 40 objektif COBIT mencapai capability level 5 secara bersamaan tanpa membedakan urgensi risiko',
      'Menerapkan domain BAI secara eksklusif karena seluruh isu kepatuhan regulasi dinilai selesai di fase pengembangan',
      'Menunda penerapan objektif kepatuhan pelindungan data selama angka ketersediaan portal layanan masih melampaui 95%',
      'Menghapus pemisahan peran antara tata kelola dan manajemen operasional agar pengambilan keputusan jauh lebih ringkas',
    ],
    correctIndex: 0,
    explanation:
      'COBIT 2019 menganut prinsip Tailored to Enterprise Needs melalui Design Factors (profil risiko, lanskap ancaman, persyaratan kepatuhan, peran TI) sehingga prioritas dan target kapabilitas ditetapkan secara proporsional, bukan memukul rata seluruh 40 objektif.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q13',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 3,
    question:
      'Audit TI menemukan 14 aplikasi pencatatan surat dan pelaporan internal berbeda (shadow IT) yang dikembangkan terpisah oleh satuan kerja daerah dengan basis data terisolasi serta biaya pemeliharaan tinggi. Rekomendasi arsitektur enterprise yang paling efektif dan berkelanjutan adalah...',
    options: [
      'Mempertahankan seluruh 14 aplikasi secara paralel sambil menambah anggaran tenaga operator di setiap kantor wilayah',
      'Mewajibkan penyalinan manual data dari 14 aplikasi setiap akhir bulan ke dalam lembar kerja rekapitulasi terpusat',
      'Merasionalisasi portofolio aplikasi, migrasi ke Aplikasi Umum SPBE, serta menetapkan standar API terpadu',
      'Menghentikan seluruh pemanfaatan aplikasi elektronik di satuan kerja daerah dan kembali ke pencatatan kertas penuh',
      'Membeli perangkat pemantau lalu lintas jaringan berkapasitas tinggi agar seluruh 14 aplikasi tetap berjalan terpisah',
    ],
    correctIndex: 2,
    explanation:
      'Rasionalisasi portofolio aplikasi menghilangkan redundansi shadow IT, menekan biaya pemeliharaan, serta menyatukan data melalui pemanfaatan Aplikasi Umum SPBE atau sistem terintegrasi berbasis standar API.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q14',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 3,
    question:
      'Kepala unit operasional TI merangkap sebagai penilai tunggal efektivitas tata kelola TI sekaligus menyetujui sendiri perubahan kebijakan toleransi risiko tanpa pelaporan ke komite pengarah TI. Kelemahan mendasar yang teridentifikasi dari perspektif tata kelola TI adalah...',
    options: [
      'Terlalu banyaknya jenjang otorisasi formal sehingga memperlambat kapasitas baca-tulis server basis data produksi',
      'Pelanggaran pemisahan governance dan management yang merusak independensi pengawasan risiko',
      'Ketidaksesuaian bahasa pemrograman aplikasi operasional dengan standar topologi jaringan lokal kementerian',
      'Kurangnya fitur otomatisasi pengujian dan penyebaran kode pada lingkungan uji coba sebelum pindah ke produksi',
      'Ketidakmampuan perangkat lunak server web menerapkan protokol enkripsi transport standar pada portal publik',
    ],
    correctIndex: 1,
    explanation:
      'Tata kelola (evaluasi, arahan, pemantauan independen) harus dipisahkan dari manajemen operasional agar tidak terjadi konflik kepentingan saat menilai kinerja sendiri maupun mengubah selera risiko.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-01-q15',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-01',
    tryoutNumber: 3,
    question:
      'Meskipun cetak biru Arsitektur SPBE telah disahkan, proyek pengembangan layanan baru tetap menyimpang dari standar integrasi data karena vendor memakai skema basis data tertutup demi mengejar tenggat. Mekanisme TOGAF ADM yang seharusnya mengendalikan kepatuhan selama pelaksanaan proyek adalah...',
    options: [
      'Penulisan ulang prinsip organisasi pada fase Preliminary setelah aplikasi selesai dipakai oleh masyarakat luas',
      'Pendataan ulang spesifikasi komputer pribadi pegawai pada jadwal inventarisasi aset barang milik negara tahunan',
      'Penghapusan proses Requirements Management agar tim pelaksana vendor lebih leluasa memodifikasi skema data',
      'Pelaksanaan Architecture Compliance Review dan kontrak arsitektur pada Fase G (Implementation Governance)',
      'Pengujian beban trafik jaringan semata di lingkungan uji coba tanpa memverifikasi kontrak antarmuka integrasi',
    ],
    correctIndex: 3,
    explanation:
      'Fase G (Implementation Governance) dalam TOGAF ADM memastikan proyek implementasi mematuhi target arsitektur melalui Architecture Contract dan Architecture Compliance Review secara berkala.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 2: skb-it-02 — Manajemen Layanan TI
  // =========================================================================
  // Tryout 1 (Fondasi & Konsep Inti): q03, q04, q05
  {
    id: 'skb-it-02-q03',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 1,
    question:
      'Dalam kerangka ITIL 4, penciptaan nilai layanan TI yang holistik bertumpu pada keseimbangan Four Dimensions of Service Management, yaitu...',
    options: [
      'Hardware and Network Infrastructure; Software and Code; Budget and Procurement; Security and Audit Controls',
      'Organizations and People; Information and Technology; Partners and Suppliers; Value Streams and Processes',
      'Incident Management Practice; Problem Management Practice; Change Enablement Practice; Service Desk Practice',
      'Service Strategy Lifecycle; Service Design Lifecycle; Service Transition Lifecycle; Service Operation Lifecycle',
      'Align, Plan, and Organize; Build, Acquire, and Implement; Deliver, Service, and Support; Monitor and Evaluate',
    ],
    correctIndex: 1,
    explanation:
      'ITIL 4 mendefinisikan empat dimensi manajemen layanan: Organizations and People, Information and Technology, Partners and Suppliers, serta Value Streams and Processes.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q04',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 1,
    question:
      'Unit pengelola TI menyusun kesepakatan target waktu penyelesaian gangguan antara tim Service Desk dengan tim internal jaringan dan basis data guna menopang pemenuhan SLA kepada unit layanan publik. Dokumen kesepakatan internal tersebut adalah...',
    options: [
      'Service Level Agreement (SLA)',
      'Underpinning Contract (UC)',
      'Request for Change (RFC)',
      'Operational Level Agreement (OLA)',
      'Service Continuity Charter (SCC)',
    ],
    correctIndex: 3,
    explanation:
      'OLA mengatur komitmen tingkat layanan antar-tim internal penyedia TI, sedangkan SLA berlaku antara penyedia TI dan pelanggan/unit bisnis, dan UC mengikat vendor atau pihak ketiga eksternal.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q05',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 1,
    question:
      'Seorang pegawai baru mengajukan tiket melalui portal layanan TI untuk pembuatan akun surel dinas dan aktivasi akses aplikasi persuratan sesuai prosedur standar yang telah disetujui. Permintaan tersebut diklasifikasikan sebagai...',
    options: [
      'Service Request',
      'Major Incident',
      'Problem Record',
      'Emergency Change',
      'Known Error',
    ],
    correctIndex: 0,
    explanation:
      'Permintaan pengguna atas layanan rutin yang telah didefinisikan dan disetujui sebelumnya (seperti pembuatan akun atau reset akses standar) termasuk Service Request, bukan gangguan layanan (Incident).',
    origin: 'original_practice',
  },
  // Tryout 2 (Studi Kasus Operasional & Implementasi): q06..q10
  {
    id: 'skb-it-02-q06',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 2,
    question:
      'Pada jam sibuk pagi, Service Desk menerima dua laporan bersamaan: satu pegawai mengeluhkan tampilan ikon desktop tidak rapi, dan portal layanan publik yang diakses ribuan pemohon gagal memproses verifikasi berkas. Penentuan prioritas yang tepat menurut ITSM adalah...',
    options: [
      'Menangani tiket murni berdasarkan urutan waktu kedatangan (FIFO) tanpa menilai luas dampak layanan publik',
      'Mendahulukan laporan pegawai internal karena lokasi perangkatnya berada di gedung yang sama dengan petugas',
      'Menetapkan prioritas berdasarkan dampak dan urgensi sehingga gangguan portal publik ditangani pertama',
      'Menahan kedua tiket hingga akhir jam kerja agar dapat digabungkan ke dalam satu catatan problem tunggal',
      'Menutup tiket portal publik secara otomatis lalu membuka ulang keesokan hari demi menjaga metrik harian',
    ],
    correctIndex: 2,
    explanation:
      'Dalam Incident Management, prioritas ditentukan dari kombinasi impact (luasnya dampak bisnis/pengguna) dan urgency (seberapa cepat pemulihan dibutuhkan), sehingga gangguan portal publik berprioritas kritis.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q07',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 2,
    question:
      'Ditemukan kerentanan kritis zero-day yang sedang dieksploitasi aktif pada server web layanan publik sehingga pembaruan keamanan harus segera diterapkan malam ini. Jenis perubahan dan mekanisme otorisasi yang tepat menurut ITIL 4 Change Enablement adalah...',
    options: [
      'Standard Change karena seluruh pembaruan keamanan boleh langsung dipasang tanpa penilaian risiko maupun persetujuan',
      'Normal Change yang wajib ditunda hingga jadwal rapat rutin Change Advisory Board (CAB) pada bulan berikutnya',
      'Service Request biasa yang langsung dikerjakan operator meja layanan tanpa rencana pemulihan balik',
      'Perubahan ad-hoc tanpa pencatatan tiket supaya proses penambalan cepat dan tidak menambah catatan audit',
      'Emergency Change dengan otorisasi dipercepat oleh otoritas darurat disertai rencana mitigasi dan rollback',
    ],
    correctIndex: 4,
    explanation:
      'Perubahan mendesak untuk memulihkan insiden kritis atau menutup kerentanan aktif ditangani sebagai Emergency Change dengan otorisasi dipercepat oleh Change Authority darurat, tetap terdokumentasi, dan memiliki rencana rollback.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q08',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 2,
    question:
      'Selama satu bulan operasional, sistem informasi layanan publik mengalami 4 insiden gangguan tak terencana dengan durasi pemulihan masing-masing 30 menit, 45 menit, 15 menit, dan 70 menit. Berapakah nilai Mean Time to Restore (MTTR) sistem tersebut?',
    options: ['30 menit', '40 menit', '45 menit', '50 menit', '160 menit'],
    correctIndex: 1,
    explanation:
      'Total waktu gangguan = 30 + 45 + 15 + 70 = 160 menit. Dengan 4 kali insiden, MTTR = 160 menit / 4 = 40 menit.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q09',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 2,
    question:
      'Gangguan lonjakan memori pada modul cetak sertifikat berulang tiga kali dalam dua minggu. Tim telah menemukan langkah pemulihan sementara berupa daur ulang layanan antrean cetak agar layanan cepat kembali normal, sementara akar kerusakan pustaka PDF masih dianalisis. Praktik pencatatan ITSM yang tepat adalah...',
    options: [
      'Mencatat akar masalah di Problem Record dan menyimpan workaround teruji di Known Error Database',
      'Menghapus seluruh tiket insiden sebelumnya agar tren gangguan berulang tidak menurunkan laporan kinerja',
      'Menutup kasus secara permanen karena langkah pemulihan sementara sudah cukup meredakan keluhan pengguna',
      'Menonaktifkan layanan cetak sertifikat hingga jadwal penggantian server produksi tahun anggaran mendatang',
      'Menginstruksikan pengguna akhir melakukan pemuatan ulang server secara mandiri setiap proses cetak terhenti',
    ],
    correctIndex: 0,
    explanation:
      'Problem Management menangani akar masalah secara permanen sambil menyimpan workaround teruji dalam KEDB agar Service Desk dapat memulihkan insiden serupa jauh lebih cepat.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q10',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 2,
    question:
      'Pegawai di berbagai satuan kerja sering keliru mengirimkan permohonan layanan TI karena tidak mengetahui daftar layanan aktif, syarat pengajuan, dan estimasi waktu layanan. Komponen manajemen layanan yang tepat dipublikasikan adalah...',
    options: [
      'Configuration Management Database mentah berisi nomor seri seluruh kabel dan perangkat jaringan',
      'Daftar Retired Services yang merinci seluruh aplikasi warisan yang telah dinonaktifkan instansi',
      'Berkas log firewall mentah yang mencatat seluruh paket jaringan masuk dan keluar pusat data',
      'Service Catalog berisi daftar layanan aktif, syarat pengajuan, serta target SLA',
      'Daftar gagasan proyek TI jangka panjang yang belum disetujui pada Service Pipeline',
    ],
    correctIndex: 3,
    explanation:
      'Service Catalog adalah bagian dari Service Portfolio yang tampak bagi pengguna, menyajikan daftar layanan aktif yang dapat diminta lengkap dengan deskripsi, prosedur, dan komitmen tingkat layanan.',
    origin: 'original_practice',
  },
  // Tryout 3 (Analisis HOTS, Audit & Optimasi): q11..q15
  {
    id: 'skb-it-02-q11',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 3,
    question:
      'Sebuah layanan daring menetapkan SLA ketersediaan minimal 99,5% dalam periode 720 jam. Data pemantauan menunjukkan rata-rata waktu operasi normal sebelum gangguan berikutnya (MTBF) adalah 198 jam dan rata-rata waktu pemulihan (MTTR) adalah 2 jam. Evaluasi yang tepat terhadap kinerja ketersediaan layanan tersebut adalah...',
    options: [
      'Ketersediaan sebesar 99,0%, belum memenuhi SLA 99,5% sehingga butuh perbaikan keandalan atau MTTR',
      'Ketersediaan sebesar 99,5%, tepat memenuhi batas minimum SLA pada seluruh periode operasional berjalan',
      'Ketersediaan sebesar 98,0%, menunjukkan waktu henti layanan melebihi 14 jam dalam satu siklus pengamatan',
      'Ketersediaan sebesar 99,9%, menunjukkan margin keandalan layanan jauh melampaui target SLA yang disepakati',
      'Ketersediaan tidak dapat dihitung dari MTBF dan MTTR karena keduanya hanya mengukur kapasitas penyimpanan',
    ],
    correctIndex: 0,
    explanation:
      'Availability = MTBF / (MTBF + MTTR) × 100% = 198 / (198 + 2) × 100% = 198 / 200 × 100% = 99,0%. Nilai ini di bawah target SLA 99,5% (batas downtime maks 3,6 jam dari 720 jam), sehingga perlu optimasi.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q12',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 3,
    question:
      'Unit TI menyepakati SLA pemulihan layanan publik maksimal 4 jam kepada unit bisnis, tetapi hasil audit menemukan Underpinning Contract (UC) dengan vendor perangkat keras pusat data menetapkan waktu perbaikan maksimal 12 jam tanpa perangkat cadangan. Risiko manajemen layanan paling kritis dari temuan ini adalah...',
    options: [
      'Pemborosan lisensi perangkat lunak aplikasi karena vendor menyelesaikan perawatan perangkat terlalu cepat',
      'Kelebihan kapasitas bandwidth tautan jaringan pusat data yang tidak dimanfaatkan selama jam kerja sibuk',
      'Hilangnya kewajiban pencatatan tiket Service Desk karena seluruh gangguan otomatis diselesaikan pengguna',
      'Ketidaksejajaran SLA dan UC membuat target pemulihan 4 jam tidak terjamin saat perangkat rusak',
      'Penurunan integritas referensial tabel basis data akibat perbedaan jadwal kontrak pemeliharaan perangkat',
    ],
    correctIndex: 3,
    explanation:
      'Target SLA ke pelanggan harus ditopang oleh OLA internal dan UC vendor yang setara atau lebih ketat (atau ditambah redundansi perangkat). Kesenjangan UC 12 jam terhadap SLA 4 jam menciptakan risiko pelanggaran SLA.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q13',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 3,
    question:
      'Laporan Service Desk menunjukkan 96% tiket ditutup di bawah 30 menit, melampaui target kecepatan, tetapi survei kepuasan pengguna merosot dan tingkat tiket dibuka kembali (reopen rate) mencapai 38%. Diagnosis dan perbaikan metrik yang paling tepat adalah...',
    options: [
      'Kinerja Service Desk sudah sangat prima sehingga pelaksanaan survei kepuasan pengguna dapat dihentikan sementara waktu',
      'Target waktu penutupan tiket perlu diperketat menjadi 5 menit agar volume tiket selesai meningkat lebih tinggi lagi',
      'Penutupan tiket prematur demi metrik kecepatan; tambahkan indikator FCR, reopen rate, dan kepuasan pengguna',
      'Pengguna akhir perlu dibatasi haknya agar tidak dapat membuka kembali tiket sama supaya angka reopen rate turun',
      'Seluruh permintaan pengguna harus dialihkan langsung ke pengembang tingkat lanjut tanpa melewati penyaringan Service Desk',
    ],
    correctIndex: 2,
    explanation:
      'Kondisi metrik internal tampak hijau sementara pengalaman pengguna buruk (watermelon effect) menunjukkan penutupan tiket prematur. Metrik kecepatan wajib diimbangi kualitas penyelesaian seperti FCR, reopen rate, dan CSAT.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q14',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 3,
    question:
      'Dalam tiga bulan terakhir, 40% insiden mayor muncul tepat setelah rilis perubahan aplikasi karena tim tidak menyadari adanya layanan lain yang berbagi pustaka dan tabel basis data yang sama. Tindakan perbaikan sistemik yang paling tepat adalah...',
    options: [
      'Membekukan seluruh pembaruan fitur aplikasi secara permanen agar konfigurasi produksi tidak pernah berubah lagi',
      'Menghapus kewajiban pengajuan Request for Change karena prosedur persetujuan dinilai tidak menjaga kestabilan sistem',
      'Mengubah seluruh perubahan rutin menjadi Emergency Change agar pembaruan dapat diterapkan jauh lebih cepat',
      'Memindahkan seluruh layanan instansi ke satu server fisik tunggal supaya pemetaan dependensi tidak lagi diperlukan',
      'Memutakhirkan relasi CI pada CMDB serta mewajibkan analisis dampak lintas layanan dan uji regresi',
    ],
    correctIndex: 4,
    explanation:
      'CMDB yang akurat memetakan keterkaitan antar-CI (aplikasi, pustaka, basis data, server) sehingga tim Change Enablement dapat menilai dampak lintas layanan dan menjalankan uji regresi sebelum rilis.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-02-q15',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-02',
    tryoutNumber: 3,
    question:
      'Layanan strategis instansi telah memiliki dokumen rencana kontinuitas layanan TI (ITSCM), tetapi rencana tersebut belum pernah diuji selama dua tahun padahal aplikasi telah bermigrasi ke container dan cloud hibrida. Temuan audit utama dan rekomendasi prioritasnya adalah...',
    options: [
      'Dokumen ITSCM tetap dianggap memadai selama tersimpan rapi dalam format PDF pada server produksi yang sama',
      'Prosedur berisiko usang; perbarui rencana sesuai arsitektur terbaru lalu uji failover secara berkala',
      'Migrasi menuju platform cloud hibrida secara otomatis meniadakan kebutuhan dokumen maupun pengujian kontinuitas layanan',
      'Pengujian prosedur pemulihan layanan sebaiknya hanya dijalankan saat bencana sungguhan terjadi agar hasilnya autentik',
      'Cukup memperbarui tanggal pengesahan pada halaman sampul dokumen agar memenuhi persyaratan pemeriksaan audit tahunan',
    ],
    correctIndex: 1,
    explanation:
      'Rencana kontinuitas layanan harus selalu diperbarui mengikuti perubahan arsitektur (seperti migrasi ke container/cloud) dan diuji secara berkala untuk memvalidasi efektivitas pemulihan nyata.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 3: skb-it-03 — Pengelolaan Data dan Database
  // =========================================================================
  // Tryout 1 (Fondasi & Konsep Inti): q03, q04, q05
  {
    id: 'skb-it-03-q03',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 1,
    question:
      'Pada tabel Permohonan(no_permohonan, kode_layanan, nama_layanan, tarif_layanan) dengan kunci utama no_permohonan, atribut nama_layanan dan tarif_layanan bergantung pada kode_layanan, bukan langsung pada no_permohonan. Kondisi dan perbaikan normalisasi yang tepat adalah...',
    options: [
      'Melanggar 1NF karena setiap sel berisi nilai atomik; gabungkan seluruh atribut layanan ke dalam satu kolom teks',
      'Melanggar 2NF karena primary key terdiri atas satu kolom tunggal; tambahkan duplikat kolom tanggal pada tabel',
      'Melanggar 3NF akibat ketergantungan transitif; pecah atribut layanan ke tabel Layanan ber-PK kode_layanan',
      'Sudah memenuhi syarat BCNF sepenuhnya karena tidak terdapat kunci kandidat komposit pada rancangan tabel tersebut',
      'Melanggar integritas domain karena kolom tarif_layanan seharusnya bertipe teks bebas tanpa batasan numerik',
    ],
    correctIndex: 2,
    explanation:
      'Ketergantungan atribut non-kunci (nama_layanan, tarif_layanan) pada atribut non-kunci lain (kode_layanan) adalah ketergantungan transitif yang melanggar 3NF dan diselesaikan dengan memecahnya ke tabel Layanan terpisah.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q04',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 1,
    question:
      'Saat transaksi pembayaran PNBP baru mencatat pemotongan saldo lalu server mati mendadak sebelum pembuatan nomor bukti bayar selesai, DBMS otomatis membatalkan seluruh perubahan parsial tersebut. Properti ACID yang menjamin mekanisme all-or-nothing ini adalah...',
    options: ['Consistency', 'Isolation', 'Durability', 'Concurrency', 'Atomicity'],
    correctIndex: 4,
    explanation:
      'Atomicity memastikan transaksi diperlakukan sebagai satu kesatuan tak terpisahkan: seluruh operasi berhasil di-commit bersama atau seluruhnya dibatalkan (rollback) bila terjadi kegagalan di tengah proses.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q05',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 1,
    question:
      'Dalam Peraturan Presiden Nomor 39 Tahun 2019 tentang Satu Data Indonesia, empat prinsip utama agar data pemerintah akurat, mutakhir, terpadu, dan dapat dibagipakaikan adalah Standar Data, Metadata, Interoperabilitas Data, serta...',
    options: [
      'Kompresi Berkas Multimedia Terbuka',
      'Kode Referensi dan/atau Data Induk',
      'Enkripsi Kunci Simetris Lokal',
      'Replikasi Basis Data Berkas Datar',
      'Lisensi Perangkat Lunak Tertutup',
    ],
    correctIndex: 1,
    explanation:
      'Empat prinsip Satu Data Indonesia menurut Perpres 39/2019 adalah Standar Data, Metadata, Interoperabilitas Data, serta Kode Referensi dan/atau Data Induk.',
    origin: 'original_practice',
  },
  // Tryout 2 (Studi Kasus Operasional & Implementasi): q06..q10
  {
    id: 'skb-it-03-q06',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 2,
    question:
      'Dalam sistem pelatihan pegawai, satu pegawai dapat mengikuti banyak pelatihan dan satu pelatihan dapat diikuti banyak pegawai, sekaligus harus dicatat nilai kelulusan tiap peserta. Implementasi relasi M:N yang benar pada basis data relasional adalah...',
    options: [
      'Menyimpan daftar seluruh id_pelatihan dalam satu kolom teks dipisahkan tanda koma pada tabel pegawai',
      'Menambahkan sepuluh kolom tetap pelatihan_1 hingga pelatihan_10 langsung ke dalam struktur tabel pegawai',
      'Menghapus primary key dari kedua tabel utama agar data peserta yang sama dapat dimasukkan berulang',
      'Membuat tabel penghubung berisi foreign key id_pegawai, id_pelatihan, dan kolom nilai_kelulusan',
      'Menggabungkan seluruh atribut pegawai dan jadwal pelatihan ke satu tabel datar tanpa kunci relasi',
    ],
    correctIndex: 3,
    explanation:
      'Relasi many-to-many (M:N) pada basis data relasional dipecah menggunakan tabel penghubung (junction/associative table) yang menyimpan pasangan foreign key kedua tabel beserta atribut relasinya seperti nilai kelulusan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q07',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 2,
    question:
      "Diketahui tabel permohonan(id, unit_id, status) berisi 6 baris: (1, 10, 'SELESAI'), (2, 10, 'SELESAI'), (3, 10, 'PROSES'), (4, 20, 'SELESAI'), (5, 20, 'BATAL'), dan (6, 30, 'SELESAI'). Jika dijalankan kueri SELECT unit_id, COUNT(*) AS jml FROM permohonan WHERE status = 'SELESAI' GROUP BY unit_id HAVING COUNT(*) >= 2;, hasil yang dikembalikan adalah...",
    options: [
      'Satu baris: unit_id = 10 dengan jml = 2',
      'Dua baris: unit_id = 10 (jml = 3) dan unit_id = 20 (jml = 2)',
      'Tiga baris: unit_id = 10 (jml = 2), unit_id = 20 (jml = 1), dan unit_id = 30 (jml = 1)',
      'Satu baris: unit_id = 10 dengan jml = 3',
      'Kosong karena klausa WHERE tidak dapat dipakai bersama klausa HAVING dalam satu kueri',
    ],
    correctIndex: 0,
    explanation:
      "Klausa WHERE status = 'SELESAI' menyaring baris menjadi 4 data: unit 10 (2 baris), unit 20 (1 baris), dan unit 30 (1 baris). Setelah GROUP BY unit_id, hanya unit_id = 10 yang memenuhi HAVING COUNT(*) >= 2 dengan jml = 2.",
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q08',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 2,
    question:
      'Seorang Pranata Komputer menggabungkan arsip transaksi tahun 2025 dan tahun 2026 dari dua tabel berstruktur identik yang dipastikan tidak memiliki baris tumpang tindih, dengan prioritas kecepatan eksekusi tinggi. Operator SQL yang paling tepat adalah...',
    options: [
      'UNION karena secara otomatis melewati pengecekan baris duplikat sehingga eksekusinya selalu paling cepat',
      'CROSS JOIN karena melakukan penggabungan vertikal dua tabel dengan jumlah serta tipe kolom yang sama',
      'INTERSECT karena mengembalikan seluruh baris gabungan dari kedua tabel periode transaksi tanpa penyaringan',
      'FULL OUTER JOIN karena menyatukan seluruh baris kedua tabel secara vertikal tanpa membutuhkan kondisi kunci',
      'UNION ALL karena langsung menggabungkan seluruh baris tanpa beban pengurutan maupun deduplikasi',
    ],
    correctIndex: 4,
    explanation:
      'UNION melakukan operasi deduplikasi (sort/hash) yang memakan CPU dan memori, sedangkan UNION ALL langsung menggabungkan hasil kedua kueri sehingga jauh lebih efisien ketika data sudah dijamin saling lepas.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q09',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 2,
    question:
      'Tabel log_layanan memiliki 50 juta baris dan dilengkapi composite B-Tree index pada pasangan kolom (unit_id, tanggal_buat). Kondisi penyaringan WHERE manakah yang paling optimal memanfaatkan indeks tersebut sesuai prinsip leftmost prefix?',
    options: [
      'WHERE YEAR(tanggal_buat) = 2026 AND MONTH(tanggal_buat) = 5',
      "WHERE tanggal_buat >= '2026-01-01' AND status_dokumen = 'SAH'",
      "WHERE unit_id = 12 AND tanggal_buat >= '2026-01-01'",
      "WHERE status_dokumen LIKE '%DISETUJUI%' AND tanggal_buat IS NOT NULL",
      "WHERE unit_id + 1 = 13 AND tanggal_buat >= '2026-01-01'",
    ],
    correctIndex: 2,
    explanation:
      'Composite B-Tree index (unit_id, tanggal_buat) optimal digunakan bila kolom paling kiri (unit_id) dibandingkan langsung tanpa dibungkus fungsi/ekspresi aritmetika, diikuti penyaringan rentang pada kolom kedua (tanggal_buat).',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q10',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 2,
    question:
      'Pimpinan memerlukan dasbor analitik tren permohonan layanan hukum lintas provinsi selama lima tahun terakhir dengan agregasi cepat tanpa membebani performa aplikasi transaksi harian. Arsitektur pengelolaan data yang paling tepat diterapkan adalah...',
    options: [
      'Menjalankan kueri agregasi berat lintas sepuluh tabel langsung pada basis data OLTP produksi setiap menit',
      'Membangun pipeline ETL berkala dari OLTP ke Data Warehouse berpola Star Schema (fakta dan dimensi)',
      'Menghapus seluruh indeks pada basis data OLTP produksi supaya proses pemuatan grafik dasbor lebih ringan',
      'Menyalin berkas fisik basis data produksi secara rutin ke komputer masing-masing pimpinan untuk diolah manual',
      'Menormalkan seluruh tabel analitik hingga 5NF agar setiap kueri dasbor menjalankan lebih banyak operasi JOIN',
    ],
    correctIndex: 1,
    explanation:
      'Memisahkan beban analitik (OLAP) ke Data Warehouse berpola Star Schema melalui pipeline ETL menjaga stabilitas basis data transaksi harian (OLTP) sekaligus mempercepat kueri agregasi multidimensi.',
    origin: 'original_practice',
  },
  // Tryout 3 (Analisis HOTS, Audit & Optimasi): q11..q15
  {
    id: 'skb-it-03-q11',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 3,
    question:
      'Pada sistem antrean kuota layanan, dua transaksi berjalan bersamaan: Transaksi A membaca sisa kuota = 1, dan sebelum Transaksi A selesai mengurangi kuota serta commit, Transaksi B juga membaca kuota = 1 sehingga keduanya lolos dan sisa kuota menjadi -1. Diagnosis serta mitigasi DBMS yang tepat adalah...',
    options: [
      'Anomali normalisasi 1NF; ubah tipe kolom kuota menjadi teks karakter agar angka negatif tidak terbentuk',
      'Kegagalan durability; nonaktifkan write-ahead log (WAL) supaya penulisan transaksi paralel jauh lebih cepat',
      'Dirty read akibat isolasi terlalu ketat; turunkan tingkat isolasi transaksi menjadi READ UNCOMMITTED',
      'Race condition/lost update; terapkan penguncian baris (FOR UPDATE) serta constraint CHECK (kuota >= 0)',
      'Kesalahan foreign key; hapus seluruh constraint integritas tabel agar transaksi konkuren tidak saling menunggu',
    ],
    correctIndex: 3,
    explanation:
      'Pembacaan dan pembaruan simultan tanpa sinkronisasi memicu race condition/lost update. Penguncian baris pesimistis (FOR UPDATE) atau kontrol konkurensi atomik disertai CHECK constraint (kuota >= 0) mencegah kuota menjadi negatif.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q12',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 3,
    question:
      'Halaman daftar 500 permohonan terbaru melambat hingga 12 detik. Hasil penelusuran log SQL menunjukkan aplikasi mengeksekusi 1 kueri untuk mengambil 500 permohonan, diikuti 500 kueri terpisah untuk mengambil profil pemohon masing-masing baris. Masalah performa dan solusi optimasinya adalah...',
    options: [
      'Deadlock transaksi; naikkan batas koneksi maksimum basis data menjadi 10.000 tanpa mengubah kode aplikasi',
      'Fragmentasi penyimpanan disk; kompres seluruh isi tabel menjadi berkas arsip sebelum dibaca oleh aplikasi web',
      'Kelebihan jumlah kolom primary key; ganti kunci utama menjadi deret karakter acak panjang tanpa indeks',
      'Keterlambatan resolusi DNS internal; pindahkan server basis data langsung ke segmen jaringan publik eksternal',
      'N+1 query problem; gabungkan pengambilan data via JOIN atau batch query (IN) dengan indeks relasi',
    ],
    correctIndex: 4,
    explanation:
      'Menjalankan 1 kueri induk diikuti N kueri anak per baris menimbulkan latensi round-trip berulang (N+1 query problem). Menggabungkannya via JOIN atau eager loading batch (IN) memangkas ratusan kueri menjadi 1–2 kueri efisien.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q13',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 3,
    question:
      'Tabel transaksi pendaftaran mengalami perlambatan parah pada operasi INSERT dan UPDATE di jam sibuk. Audit skema menemukan 18 indeks terpisah pada tabel tersebut, 10 di antaranya tidak pernah digunakan kueri mana pun selama 6 bulan. Evaluasi dan tindakan optimasi yang tepat adalah...',
    options: [
      'Over-indexing membebani setiap operasi tulis; audit statistik indeks lalu hapus indeks tak terpakai',
      'Semakin banyak indeks selalu mempercepat operasi INSERT dan UPDATE; tambahkan indeks baru pada kolom tersisa',
      'Indeks tidak berpengaruh terhadap beban penulisan disk karena hanya digunakan saat kueri SELECT dieksekusi',
      'Hapus primary key dari tabel transaksi utama agar mesin basis data tidak memeriksa keunikan identitas baris',
      'Ubah seluruh perintah INSERT menjadi rangkaian DELETE lalu SELECT untuk meringankan beban penulisan tabel',
    ],
    correctIndex: 0,
    explanation:
      'Indeks mempercepat pembacaan tetapi menambah biaya pemeliharaan struktur pohon pada setiap INSERT, UPDATE, dan DELETE. Menghapus indeks redundan atau tak terpakai secara signifikan meningkatkan throughput tulis.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q14',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 3,
    question:
      'Saat mengintegrasikan data badan hukum dari tiga direktorat, ditemukan satu perusahaan tercatat dengan tiga ejaan nama berbeda, dua format tanggal tak seragam, dan 8% baris memiliki NPWP kosong. Tahap perbaikan paling tepat sebelum data dimuat ke Data Warehouse adalah...',
    options: [
      'Langsung memuat seluruh data mentah ke tabel fakta produksi lalu menyerahkan koreksi kepada pembaca laporan',
      'Lakukan profiling, cleansing, standardisasi, dan deduplikasi berbasis data induk pada tahap Transform',
      'Menghapus seluruh baris transaksi dari dua direktorat lain agar sumber data hanya berasal dari satu unit',
      'Menyembunyikan baris data bermasalah pada antarmuka dasbor pimpinan tanpa memperbaiki integritas data dasar',
      'Mengisi seluruh kolom NPWP yang kosong dengan deret angka acak unik agar validasi panjang karakter lolos',
    ],
    correctIndex: 1,
    explanation:
      'Staging area pada tahap Transform dalam proses ETL berfungsi membersihkan, menstandardisasi, memvalidasi, dan menduplikasi entitas berdasarkan Master Data Management agar kualitas data analitik terjaga.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-03-q15',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-03',
    tryoutNumber: 3,
    question:
      'Pada pukul 14.15 WIB, seorang operator keliru menjalankan perintah DELETE tanpa klausa WHERE pada tabel master referensi di produksi. Backup penuh terakhir dibuat pukul 00.00 WIB, sedangkan arsip Write-Ahead Log (WAL) tersimpan kontinyu tiap menit. Metode pemulihan terbaik agar kehilangan data seminimal mungkin adalah...',
    options: [
      'Memulihkan backup penuh pukul 00.00 saja dan merelakan seluruh transaksi sah sepanjang 00.00–14.14 WIB hilang',
      'Menjalankan perintah ROLLBACK dari sesi terminal baru meskipun transaksi DELETE telah selesai di-commit sistem',
      'Jalankan Point-in-Time Recovery dengan memulihkan full backup 00.00 lalu memutar ulang WAL hingga 14.14',
      'Menghapus seluruh berkas arsip WAL terlebih dahulu agar kapasitas disk lega sebelum memulai ulang server',
      'Mengetik ulang seluruh data referensi secara manual berdasarkan tangkapan layar aplikasi milik pengguna',
    ],
    correctIndex: 2,
    explanation:
      'Point-in-Time Recovery (PITR) menggabungkan full backup terakhir dengan replay Write-Ahead Log (transaction log) sampai detik tepat sebelum kesalahan terjadi, sehingga transaksi sah antara 00.00 dan 14.14 tetap selamat.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 4: skb-it-04 — Manajemen Risiko dan Keamanan TI
  // =========================================================================
  // Tryout 1 (Fondasi & Konsep Inti): q03, q04, q05
  {
    id: 'skb-it-04-q03',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 1,
    question:
      'Perubahan tidak sah terhadap nilai denda atau status pengesahan berkas di dalam basis data layanan publik tanpa terdeteksi merupakan pelanggaran utama terhadap pilar keamanan informasi...',
    options: ['Confidentiality', 'Availability', 'Scalability', 'Integrity', 'Portability'],
    correctIndex: 3,
    explanation:
      'Integrity menjamin keakuratan, kelengkapan, dan keutuhan data dari modifikasi tidak sah; Confidentiality melindungi kerahasiaan dari akses tak berwenang, sedangkan Availability menjaga ketersediaan akses layanan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q04',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 1,
    question:
      'Untuk menjamin keutuhan (integrity) sekaligus sifat nir-sangkal (non-repudiation) pada surat keputusan elektronik yang diterbitkan pejabat berwenang, mekanisme tanda tangan digital bekerja dengan cara...',
    options: [
      'Menghitung hash dokumen dan menandatanganinya dengan kunci privat, lalu diverifikasi memakai kunci publik',
      'Mengenkripsi seluruh isi dokumen memakai kunci publik pengirim lalu mendekripsinya memakai fungsi hash satu arah',
      'Menyandikan isi surat keputusan ke dalam format Base64 agar tidak dapat dibuka pihak di luar jaringan internal',
      'Menggunakan satu kunci simetris rahasia yang dipublikasikan secara terbuka pada portal resmi kepada semua pemohon',
      'Menyimpan kata sandi login pejabat berwenang dalam teks polos pada bagian metadata dokumen PDF yang diterbitkan',
    ],
    correctIndex: 0,
    explanation:
      'Tanda tangan digital menggabungkan fungsi hash kriptografis dan kriptografi asimetris: hanya pemilik kunci privat yang dapat menandatangani hash dokumen, sementara siapa pun dapat memverifikasi keasliannya dengan kunci publik.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q05',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 1,
    question:
      "Seorang penguji keamanan memasukkan string ' OR '1'='1 pada kolom pencarian nomor berkas dan aplikasi langsung menampilkan seluruh data pemohon dari basis data. Kerentanan dan pencegahan utama yang paling efektif adalah...",
    options: [
      'Cross-Site Scripting (XSS); aktifkan kompresi GZIP dan caching agresif pada seluruh respons server web',
      'Cross-Site Request Forgery (CSRF); perbesar panjang maksimum kolom teks pada tabel berkas basis data',
      'SQL Injection; gunakan parameterized query agar input pengguna diperlakukan sebagai data, bukan perintah',
      'Distributed Denial of Service (DDoS); tambahkan alamat IP publik cadangan pada kartu jaringan server utama',
      'Man-in-the-Middle (MitM); nonaktifkan pencatatan log kesalahan pada seluruh layanan aplikasi web produksi',
    ],
    correctIndex: 2,
    explanation:
      'Input yang memanipulasi logika kueri basis data adalah ciri SQL Injection. Parameterized query / prepared statement memisahkan struktur perintah SQL dari nilai data sehingga payload tidak pernah dieksekusi sebagai sintaks SQL.',
    origin: 'original_practice',
  },
  // Tryout 2 (Studi Kasus Operasional & Implementasi): q06..q10
  {
    id: 'skb-it-04-q06',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 2,
    question:
      'Tim pengembang merancang mekanisme penyimpanan kata sandi pengguna pada portal layanan hukum. Praktik terbaik untuk melindungi kredensial pengguna apabila suatu saat tabel basis data bocor adalah...',
    options: [
      'Menyandikan kata sandi memakai Base64 agar tim layanan bantuan dapat memulihkan sandi pengguna yang lupa',
      'Menyimpan nilai hash SHA-256 tunggal tanpa salt agar dua pengguna bersandi sama memiliki hash identik',
      'Menyimpan kata sandi dalam bentuk teks polos pada kolom terpisah dengan nama tabel yang disamarkan',
      'Mengenkripsi kata sandi dengan kunci AES statis yang ditulis langsung (hardcoded) di dalam kode sumber',
      'Menyimpan hash kata sandi dengan algoritma adaptif lambat (Argon2id/bcrypt) disertai salt acak unik',
    ],
    correctIndex: 4,
    explanation:
      'Argon2id atau bcrypt dirancang lambat (memory/work-factor intensive) untuk menahan brute force, sedangkan salt acak unik per pengguna menggagalkan serangan rainbow table dan menyembunyikan kesamaan sandi.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q07',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 2,
    question:
      'Pada forum konsultasi layanan daring, penyerang menyisipkan tag <script> pada kolom komentar yang tersimpan di basis data sehingga setiap kali admin membuka halaman tersebut, skrip berjalan di peramban admin untuk mencuri sesi. Serangan dan kombinasi mitigasi yang paling tepat adalah...',
    options: [
      'SQL Injection; pasang indeks B-Tree pada kolom isi komentar untuk mencegah eksekusi teks di server',
      'Stored XSS; terapkan contextual output encoding, sanitasi input, CSP, serta flag HttpOnly pada cookie',
      'Cross-Site Request Forgery (CSRF); ubah seluruh metode pengiriman komentar web dari POST menjadi GET',
      'DNS Cache Poisoning; turunkan nilai Time-to-Live pada seluruh catatan DNS internal menjadi satu detik',
      'ARP Spoofing; aktifkan enkripsi volume disk penuh pada seluruh partisi server basis data aplikasi forum',
    ],
    correctIndex: 1,
    explanation:
      'Skrip berbahaya yang tersimpan di server dan dieksekusi di peramban korban adalah Stored XSS. Mitigasinya meliputi output encoding sesuai konteks HTML/JS, sanitasi, CSP, serta flag HttpOnly agar cookie sesi tidak dapat dibaca JavaScript.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q08',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 2,
    question:
      'Portal layanan publik mengintegrasikan login tunggal (Single Sign-On) dengan penyedia identitas pemerintah berbasis REST/JSON agar aplikasi dapat memverifikasi identitas pengguna sekaligus memperoleh otorisasi akses API terbatas. Kombinasi standar yang paling tepat adalah...',
    options: [
      'FTP anonim dengan pengiriman nama pengguna dan sandi melalui parameter URL HTTP standar',
      'SNMPv1 untuk validasi identitas pemohon serta penerbitan token sesi peramban aplikasi web',
      'Telnet terowongan statis tanpa sertifikat digital pada port komunikasi jaringan standar',
      'OpenID Connect (OIDC) di atas OAuth 2.0 melalui kanal terenkripsi HTTPS (TLS)',
      'DHCP relay untuk menerbitkan klaim otorisasi peran pengguna pada seluruh aplikasi web',
    ],
    correctIndex: 3,
    explanation:
      'OAuth 2.0 menangani delegasi otorisasi akses API, sementara OpenID Connect (OIDC) menambahkan lapisan autentikasi identitas (ID Token/JWT) di atas OAuth 2.0, yang wajib berjalan di atas HTTPS (TLS).',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q09',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 2,
    question:
      'Berdasarkan analisis risiko ISO 31000/27005, ruang server berisiko mengalami pemadaman listrik berkepanjangan. Instansi memasang UPS dan generator cadangan untuk menekan dampak layanan, serta mengasuransikan kerusakan fisik perangkat keras bernilai tinggi. Dua opsi perlakuan risiko yang diterapkan secara berurutan adalah...',
    options: [
      'Penghindaran (avoid) risiko dan penerimaan (accept) risiko tanpa kontrol teknis tambahan',
      'Penerimaan (accept) risiko dan penonaktifan seluruh aset perangkat server secara permanen',
      'Pengurangan/mitigasi (reduce) risiko dan pengalihan/berbagi (transfer) risiko',
      'Pengalihan (transfer) risiko dan pengabaian kerentanan pasokan daya ruang server operasional',
      'Penghindaran (avoid) risiko dan penutupan portal layanan elektronik sepanjang jam kerja aktif',
    ],
    correctIndex: 2,
    explanation:
      'Pemasangan UPS dan generator merupakan kontrol mitigasi (reduce) untuk menurunkan dampak/kemungkinan gangguan, sedangkan asuransi merupakan pengalihan sebagian dampak finansial risiko (transfer/share).',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q10',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 2,
    question:
      'Tim CSIRT mendeteksi satu server aplikasi web terinfeksi ransomware yang mulai mengenkripsi berkas lokal dan memindai jaringan internal. Langkah containment pertama yang paling tepat agar penyebaran berhenti namun bukti forensik volatil tetap terjaga adalah...',
    options: [
      'Isolasi jaringan (putus port/VLAN) tanpa mematikan daya agar bukti volatil di RAM tetap dapat diakuisisi',
      'Memformat ulang seluruh partisi disk server seketika agar berkas ransomware terhapus sebelum menyebar luas',
      'Membayar tebusan secepatnya menggunakan kas operasional tanpa melakukan investigasi jalur masuk serangan',
      'Membiarkan server tetap terhubung ke jaringan produksi selama 24 jam agar pola serangan teramati lengkap',
      'Menyalin berkas yang telah terenkripsi langsung ke server cadangan untuk menimpa salinan backup terakhir',
    ],
    correctIndex: 0,
    explanation:
      'Pada tahap Containment, isolasi jaringan segera menghentikan pergerakan lateral ransomware, sedangkan mempertahankan daya sementara memungkinkan tim forensik mengambil dump RAM (bukti volatil seperti proses dan kunci sementara).',
    origin: 'original_practice',
  },
  // Tryout 3 (Analisis HOTS, Audit & Optimasi): q11..q15
  {
    id: 'skb-it-04-q11',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 3,
    question:
      'Pada uji penetrasi aplikasi permohonan, pengguna A yang sah login dengan id_permohonan=1042 mengubah URL menjadi /api/permohonan/1043/dokumen dan berhasil mengunduh dokumen milik pengguna B meskipun token autentikasinya valid. Akar kerentanan dan perbaikan arsitektural yang tepat adalah...',
    options: [
      'Kegagalan versi enkripsi transport; tingkatkan protokol ke TLS 1.3 tanpa mengubah logika kendali akses API',
      'Kelemahan tampilan antarmuka peramban; sembunyikan bilah alamat URL aplikasi dari layar pengguna akhir',
      'Broken Access Control (IDOR); wajibkan pemeriksaan otorisasi kepemilikan objek di sisi server tiap request',
      'Kerentanan kompresi dokumen lampiran; konversi seluruh berkas PDF permohonan menjadi format gambar raster',
      'Celah pembatasan kuota bandwidth; aktifkan caching publik di CDN untuk seluruh berkas lampiran pemohon',
    ],
    correctIndex: 2,
    explanation:
      'Autentikasi valid tidak otomatis berarti pengguna berwenang mengakses objek milik orang lain. IDOR/Broken Access Control dicegah dengan pengecekan otorisasi tingkat objek di sisi server pada tiap request.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q12',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 3,
    question:
      'Suatu instansi menilai risiko memakai skala Likelihood (1–5) × Impact (1–5). Risiko X (kebocoran data via API tanpa rate limit) berskor inheren 4 × 5 = 20, lalu setelah kontrol dipasang turun menjadi 2 × 4 = 8. Risiko Y (gangguan printer ruang rapat) berskor inheren 3 × 1 = 3. Interpretasi evaluasi risiko yang paling tepat adalah...',
    options: [
      'Kontrol membuat Risiko X menjadi nol sehingga seluruh anggaran keamanan selanjutnya harus dipusatkan ke Risiko Y',
      'Skor residual 8 membuktikan kontrol keamanan yang diterapkan tidak mengurangi paparan Risiko X sama sekali',
      'Risiko Y jauh lebih mendesak dibanding Risiko X karena nilai likelihood inherennya lebih besar daripada residual X',
      'Risiko residual tidak perlu dicatat dalam risk register selama nilai risiko inheren telah disusun di awal tahun',
      'Risiko X masih menyisakan risiko residual 8 yang melampaui Risiko Y dan tetap dipantau terhadap risk appetite',
    ],
    correctIndex: 4,
    explanation:
      'Kontrol keamanan menekan Risiko X dari 20 menjadi risiko residual 8 (penurunan signifikan, namun tidak nol). Nilai residual 8 tetap melampaui Risiko Y (3) sehingga wajib dievaluasi terhadap risk appetite dan dipantau berkala.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q13',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 3,
    question:
      'Sistem inti menjadwalkan Full Backup setiap hari Minggu pukul 00.00 WIB, dan mempertimbangkan dua skema backup harian (Senin–Sabtu): Skema A memakai Incremental Backup, sedangkan Skema B memakai Differential Backup. Jika disk rusak pada Jumat pagi, perbandingan pemulihan yang benar adalah...',
    options: [
      'Incremental pulih paling cepat karena cukup membaca satu berkas backup hari Jumat tanpa membutuhkan Full Backup Minggu',
      'Differential pulih lebih cepat (butuh Full Minggu + 1 Diff Jumat), sedangkan Incremental butuh Full + seluruh set harian',
      'Differential selalu menggunakan kapasitas penyimpanan harian lebih kecil daripada Incremental sepanjang hari Senin hingga Sabtu',
      'Kedua skema memerlukan jumlah set berkas pemulihan yang persis sama pada hari Jumat karena jadwal Full Backup identik',
      'Incremental otomatis meniadakan kebutuhan penyimpanan salinan backup di lokasi terpisah (off-site) untuk bencana gedung',
    ],
    correctIndex: 1,
    explanation:
      'Differential Backup menyimpan seluruh perubahan sejak Full Backup terakhir sehingga pemulihan hanya memerlukan 2 set (Full Minggu + Differential Jumat). Incremental lebih hemat ruang harian tetapi butuh memulihkan Full + seluruh rantai harian Senin–Jumat.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q14',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 3,
    question:
      'Layanan pengesahan dokumen hukum berstatus sangat kritis memiliki Maximum Tolerable Period of Disruption (MTPD) 30 menit, RTO 15 menit, dan RPO maksimal 1 menit. Strategi situs pemulihan bencana yang secara teknis mampu memenuhi target tersebut adalah...',
    options: [
      'Cold site berupa ruang kosong berpendingin udara disertai proses pengadaan server baru saat bencana terjadi',
      'Warm site berisi rak perangkat kosong tanpa replikasi basis data maupun konfigurasi layanan yang mutakhir',
      'Pengiriman media pita backup fisik mingguan melalui layanan kurir darat menuju lokasi kantor cabang lain',
      'Hot site atau arsitektur active-active lintas lokasi dengan replikasi nyaris waktu nyata dan failover teruji',
      'Penyimpanan salinan berkas backup pada partisi disk kedua di dalam perangkat server fisik produksi yang sama',
    ],
    correctIndex: 3,
    explanation:
      'RTO 15 menit dan RPO 1 menit tidak mungkin dipenuhi oleh cold site maupun warm site manual. Diperlukan hot site atau arsitektur active-active lintas lokasi dengan replikasi data sinkron/nyaris real-time.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-04-q15',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-04',
    tryoutNumber: 3,
    question:
      'Audit keamanan menemukan seluruh pengembang memiliki akses root langsung ke server basis data produksi, memakai satu akun admin_db secara bersama-sama, dan tidak ada pengiriman log audit terpusat. Paket rekomendasi perbaikan dengan dampak pengurangan risiko paling besar adalah...',
    options: [
      'Terapkan pemisahan tugas dev-produksi, hapus akun bersama menuju akun individual ber-MFA, dan kirim log ke SIEM',
      'Mengganti kata sandi akun bersama admin_db setiap enam bulan sambil tetap membagikannya kepada seluruh pengembang',
      'Memindahkan perangkat laptop pengembang ke jaringan nirkabel tamu tanpa mengubah hak akses akun bersama produksi',
      'Menonaktifkan pencatatan log basis data agar performa kueri meningkat saat pengembang memodifikasi data produksi',
      'Membuat salinan penuh basis data produksi pada laptop tiap pengembang agar perubahan dapat dikerjakan secara luring',
    ],
    correctIndex: 0,
    explanation:
      'Pemisahan tugas (Separation of Duties) mencegah perubahan tak terkendali di produksi, akun individual + MFA/PAM mengembalikan akuntabilitas (non-repudiation), dan log terpusat (SIEM) mencegah penghapusan jejak audit.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 5: skb-it-05 — Infrastruktur TI dan Jaringan
  // =========================================================================
  // Tryout 1 (Fondasi & Konsep Inti): q03, q04, q05
  {
    id: 'skb-it-05-q03',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 1,
    question:
      'Dalam model referensi OSI 7 lapisan, lapisan yang bertugas menentukan rute pengiriman antarjaringan berdasarkan pengalamatan logis (IPv4/IPv6) serta memproses unit data berupa paket (packet) adalah...',
    options: [
      'Layer 1 — Physical Layer',
      'Layer 2 — Data Link Layer',
      'Layer 4 — Transport Layer',
      'Layer 7 — Application Layer',
      'Layer 3 — Network Layer',
    ],
    correctIndex: 4,
    explanation:
      'Network Layer (Layer 3) menangani pengalamatan logis (IP) dan routing antarjaringan dengan unit data berupa packet; Data Link (Layer 2) memproses frame berbasis MAC, sedangkan Transport (Layer 4) memproses segment/datagram.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q04',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 1,
    question:
      'Perbedaan arsitektural mendasar antara menjalankan aplikasi di dalam container (misalnya Docker) dibandingkan di dalam Virtual Machine (VM) tradisional adalah...',
    options: [
      'Container mewajibkan perangkat keras fisik terpisah per aplikasi, sedangkan VM dapat beroperasi tanpa sistem operasi sama sekali',
      'Container berbagi kernel OS host dengan isolasi proses sehingga ringan, sedangkan tiap VM memakai kernel OS tamu sendiri',
      'VM selalu memiliki waktu penyalaan jauh lebih singkat serta konsumsi memori fisik lebih rendah daripada container',
      'Container tidak dapat dijalankan di atas sistem operasi server Linux karena hanya dirancang untuk aplikasi desktop',
      'VM bekerja tanpa membutuhkan lapisan hypervisor, sedangkan container mutlak mewajibkan Hypervisor Type 1 khusus',
    ],
    correctIndex: 1,
    explanation:
      'Container mengisolasi ruang proses (namespace/cgroups) sambil berbagi kernel OS host sehingga ringan dan cepat dijalankan, sedangkan setiap VM mengemulasi perangkat keras dan menjalankan OS tamu penuh beserta kernelnya sendiri.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q05',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 1,
    question:
      'Suatu instansi menyewa layanan cloud yang menyediakan runtime aplikasi, basis data terkelola, serta penskalaan otomatis sehingga tim TI cukup mengelola kode dan data aplikasi tanpa mengurus pembaruan sistem operasi server. Model layanan cloud tersebut adalah...',
    options: [
      'Infrastructure as a Service (IaaS)',
      'Software as a Service (SaaS)',
      'Colocation Bare-Metal On-Premise',
      'Platform as a Service (PaaS)',
      'Hardware as a Service (HaaS)',
    ],
    correctIndex: 3,
    explanation:
      'Pada PaaS, penyedia cloud mengelola infrastruktur, sistem operasi, dan runtime platform, sedangkan pelanggan berfokus pada pengembangan, penyebaran, dan data aplikasi.',
    origin: 'original_practice',
  },
  // Tryout 2 (Studi Kasus Operasional & Implementasi): q06..q10
  {
    id: 'skb-it-05-q06',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 2,
    question:
      'Seorang administrator jaringan mengonfigurasi server internal dengan alamat IPv4 192.168.40.75/27. Alamat jaringan (network address) dan alamat broadcast yang benar untuk subnet tersebut adalah...',
    options: [
      'Network 192.168.40.64 dan Broadcast 192.168.40.95',
      'Network 192.168.40.64 dan Broadcast 192.168.40.127',
      'Network 192.168.40.32 dan Broadcast 192.168.40.95',
      'Network 192.168.40.72 dan Broadcast 192.168.40.79',
      'Network 192.168.40.0 dan Broadcast 192.168.40.255',
    ],
    correctIndex: 0,
    explanation:
      'Prefix /27 menyisakan 5 bit host sehingga ukuran blok subnet adalah 2^5 = 32 alamat (0–31, 32–63, 64–95, dst.). Alamat .75 berada pada blok 64–95, jadi Network = 192.168.40.64 dan Broadcast = 192.168.40.95.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q07',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 2,
    question:
      'Jaringan kantor wilayah memisahkan VLAN 10 (Pegawai), VLAN 20 (Server Aplikasi), dan VLAN 30 (Tamu) pada dua switch yang dihubungkan oleh satu tautan serat optik. Konfigurasi port penghubung antar-switch agar ketiga VLAN melintas terpisah secara benar adalah...',
    options: [
      'Mengatur port penghubung sebagai Access Port khusus VLAN 1 agar ketiga VLAN bergabung secara otomatis',
      'Menonaktifkan penandaan VLAN pada kedua switch lalu mengganti perangkat jaringan dengan hub Layer 1',
      'Mengatur port antar-switch sebagai Trunk Port ber-tagging IEEE 802.1Q untuk VLAN 10, 20, dan 30',
      'Menyamakan alamat MAC seluruh antarmuka switch supaya frame langsung diteruskan melintasi semua segmen',
      'Menggunakan kabel konsol serial sebagai jalur utama pengiriman lalu lintas data operasional antar-VLAN',
    ],
    correctIndex: 2,
    explanation:
      'Trunk Port dengan standar IEEE 802.1Q menyisipkan tag ID VLAN pada header frame Ethernet sehingga beberapa VLAN dapat melintasi satu tautan fisik antar-switch tanpa bercampur.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q08',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 2,
    question:
      'Sejumlah komputer pegawai di lantai 3 tiba-tiba memperoleh alamat IP 169.254.x.x (APIPA) dan gagal mengakses aplikasi internal maupun internet, padahal kabel jaringan dan lampu indikator port switch menyala normal. Penyebab paling mungkin dan pemeriksaan awal yang tepat adalah...',
    options: [
      'Server DNS eksternal mengalami kelebihan beban; periksa seluruh catatan MX dan TXT pada zona domain instansi',
      'Sertifikat TLS portal layanan telah kedaluwarsa; pasang ulang rantai sertifikat HTTPS pada peramban pegawai',
      'Protokol SMTP terblokir firewall tepi; buka port TCP 25 dari segmen lantai 3 menuju jaringan internet publik',
      'Kapasitas penyimpanan lokal komputer penuh sehingga kartu jaringan gagal membaca alamat MAC perangkat keras',
      'Klien gagal mendapat sewa IP dari DHCP; periksa layanan DHCP, kapasitas pool, dan DHCP Relay VLAN lantai 3',
    ],
    correctIndex: 4,
    explanation:
      'Alamat APIPA (169.254.0.0/16) diberikan otomatis oleh sistem operasi ketika proses DHCP (DORA) gagal menghubungi server DHCP atau pool IP habis, sehingga pemeriksaan difokuskan pada layanan DHCP dan DHCP Relay.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q09',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 2,
    question:
      'Portal pendaftaran daring berjalan di tiga server aplikasi di belakang sebuah load balancer. Salah satu server masih membalas ping ICMP, tetapi proses aplikasi webnya macet dan mengembalikan galat HTTP 503. Konfigurasi load balancer paling tepat agar trafik pengguna tidak diarahkan ke server bermasalah tersebut adalah...',
    options: [
      'Mengandalkan pemeriksaan ping ICMP saja karena setiap gangguan aplikasi selalu mematikan antarmuka jaringan',
      'Aktifkan health check Layer 7 (endpoint HTTP /healthz) agar node gagal otomatis dikeluarkan dari pool',
      'Menggunakan penjadwalan DNS round-robin statis tanpa mekanisme pengecekan status kesehatan layanan backend',
      'Menonaktifkan terminasi TLS pada load balancer supaya server aplikasi yang macet dapat kembali responsif',
      'Memperpanjang batas timeout koneksi klien menjadi 10 menit agar permintaan tetap menunggu di server macet',
    ],
    correctIndex: 1,
    explanation:
      'Ping ICMP hanya memverifikasi konektivitas Layer 3. Health check Layer 7 (HTTP/HTTPS) memeriksa kesehatan aplikasi secara langsung sehingga node yang mengembalikan 503 segera dikeluarkan dari rotasi trafik.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q10',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 2,
    question:
      'Dari server aplikasi 10.10.2.5, perintah ping ke server basis data 10.10.5.10 berhasil dengan latensi 1 ms, namun koneksi aplikasi menuju PostgreSQL port TCP 5432 selalu mengalami connection timed out. Akar masalah jaringan yang paling mungkin adalah...',
    options: [
      'Kabel jaringan server aplikasi terlepas sehingga tidak ada satu pun paket yang keluar dari kartu jaringan',
      'Server DNS gagal menerjemahkan nama host walaupun koneksi aplikasi sudah menggunakan alamat IP langsung',
      'Alamat 10.10.5.10 bukan merupakan alamat IPv4 privat RFC 1918 sehingga ditolak protokol routing internal',
      'Aturan firewall atau network ACL menjatuhkan (drop) paket TCP menuju port 5432 dari segmen 10.10.2.0/24',
      'Port UDP 53 pada server aplikasi belum dibuka untuk menerima tabel routing dinamis dari basis data',
    ],
    correctIndex: 3,
    explanation:
      'Keberhasilan ping membuktikan konektivitas Layer 3 dan routing dua arah berjalan. Connection timed out spesifik pada port TCP 5432 (bukan connection refused yang instan) kuat mengindikasikan paket dijatuhkan (drop) oleh firewall atau ACL.',
    origin: 'original_practice',
  },
  // Tryout 3 (Analisis HOTS, Audit & Optimasi): q11..q15
  {
    id: 'skb-it-05-q11',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 3,
    question:
      'Unit TI memperoleh blok jaringan 10.25.8.0/24 untuk dibagi secara efisien memakai VLSM bagi tiga segmen: Segmen A (100 host), Segmen B (50 host), dan Segmen C (20 host). Rancangan kombinasi prefix paling efisien tanpa tumpang tindih adalah...',
    options: [
      'Segmen A /26 (62 host), Segmen B /27 (30 host), dan Segmen C /28 (14 host) dalam satu blok jaringan',
      'Ketiga segmen masing-masing memakai /26 sehingga seluruh kebutuhan 170 host langsung terbagi rata di /24',
      'Segmen A /25 (126 host), Segmen B /26 (62 host), dan Segmen C /27 (30 host), tersisa 32 alamat ekspansi',
      'Segmen A /25, Segmen B /25, dan Segmen C /27 secara bersamaan di dalam blok 10.25.8.0/24 yang sama',
      'Segmen A /24, Segmen B /26, dan Segmen C /28 tanpa bentrok rentang alamat jaringan di dalam satu /24',
    ],
    correctIndex: 2,
    explanation:
      'Perhitungan VLSM dari kebutuhan terbesar: 100 host butuh /25 (128 alamat: .0–.127, 126 host); 50 host butuh /26 (64 alamat: .128–.191, 62 host); 20 host butuh /27 (32 alamat: .192–.223, 30 host). Total 224 alamat terpakai dari 256, tersisa 32 alamat (.224–.255).',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q12',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 3,
    question:
      'Arsitektur portal layanan nasional memiliki 4 server web di belakang 1 unit load balancer tunggal, terhubung ke 2 node basis data primary-replica, seluruhnya diletakkan pada 1 rak pusat data dengan 1 sumber listrik tunggal. Audit infrastruktur menyimpulkan High Availability belum terpenuhi karena...',
    options: [
      'Masih ada Single Point of Failure pada load balancer tunggal dan jalur listrik tunggal yang melumpuhkan layanan',
      'Jumlah server web yang bernilai genap (4 unit) tidak kompatibel dengan algoritma pembagian beban aktif modern',
      'Replikasi basis data primary-replica secara otomatis menurunkan ketersediaan di bawah satu server basis data tunggal',
      'Seluruh layanan seharusnya disatukan ke dalam satu mesin virtual besar supaya tidak lagi membutuhkan load balancer',
      'Protokol HTTPS pada portal publik hanya dapat beroperasi optimal apabila seluruh perangkat rak memakai satu jalur daya',
    ],
    correctIndex: 0,
    explanation:
      'Redundansi pada server web dan basis data menjadi tidak efektif selama masih ada komponen tunggal tanpa cadangan (SPOF) seperti satu load balancer dan satu jalur daya/rak.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q13',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 3,
    question:
      'Setelah aplikasi dipecah menjadi 8 layanan mikro (microservices), waktu respons pendaftaran melonjak dari 300 ms menjadi 6 detik hanya pada sebagian permintaan, sementara metrik CPU dan memori semua container berada di bawah 30%. Pilar observabilitas yang paling menentukan untuk melacak di titik mana latensi terjadi sepanjang transaksi adalah...',
    options: [
      'Meningkatkan frekuensi pemantauan kapasitas ruang kosong hard disk pada host fisik setiap satu detik penuh',
      'Menghapus seluruh berkas log terstruktur pada setiap container untuk mengurangi beban penulisan penyimpanan disk',
      'Mengganti seluruh orkestrasi container dengan satu server fisik tunggal tanpa mengumpulkan data telemetri',
      'Distributed Tracing berbasis trace ID lintas layanan untuk memetakan durasi tiap span panggilan dan kueri',
      'Memantau tingkat pemakaian bandwidth jaringan nirkabel Wi-Fi di ruangan administrator pusat data instansi',
    ],
    correctIndex: 3,
    explanation:
      'Dalam arsitektur microservices, Distributed Tracing melacak satu permintaan dari hulu ke hilir melalui trace ID dan span sehingga hambatan latensi pada layanan atau panggilan eksternal tertentu langsung teridentifikasi.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q14',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 3,
    question:
      'Sebuah instansi memigrasikan server web lama ke layanan cloud IaaS, lalu terjadi insiden kebocoran data karena sistem operasi VM tidak pernah di-patch selama 14 bulan dan port SSH (22) dibiarkan terbuka ke 0.0.0.0/0. Berdasarkan Shared Responsibility Model, pihak yang bertanggung jawab utama atas kelalaian tersebut adalah...',
    options: [
      'Penyedia layanan cloud secara penuh karena pelanggan IaaS tidak berwenang mengatur firewall maupun sistem operasi tamu',
      'Penyedia jasa internet (ISP) karena seluruh penyaringan port administrasi server cloud menjadi kewajiban operasional ISP',
      'Masyarakat pengguna layanan publik karena mengakses portal melalui perangkat lunak peramban internet standar tanpa VPN',
      'Produsen perangkat keras prosesor dan penyimpanan pusat data karena celah selalu berasal dari lapisan firmware perangkat',
      'Instansi pelanggan cloud, karena pada model IaaS patching OS tamu, security group, dan aplikasi menjadi tugas pelanggan',
    ],
    correctIndex: 4,
    explanation:
      'Pada model IaaS, penyedia cloud bertanggung jawab atas keamanan fisik, jaringan dasar, dan lapisan hypervisor, sedangkan pelanggan bertanggung jawab penuh atas patching OS tamu, aturan firewall/security group, aplikasi, dan data.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-05-q15',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-05',
    tryoutNumber: 3,
    question:
      'Tim infrastruktur akan memigrasikan alamat IP portal publik layanan.instansi.go.id ke pusat data baru pada Sabtu pukul 22.00 WIB. Saat ini catatan DNS record A memiliki TTL 86.400 detik (24 jam). Strategi optimasi terbaik agar perpindahan trafik berlangsung cepat tanpa jeda panjang akibat cache DNS lama adalah...',
    options: [
      'Menurunkan TTL menjadi 300 detik tepat 5 menit sebelum cutover agar seluruh resolver publik seketika membuang cache lama',
      'Turunkan TTL menjadi rendah (300 detik) minimal 24 jam sebelum cutover, ubah IP saat migrasi, lalu kembalikan TTL',
      'Menaikkan TTL menjadi 7 hari penuh sebelum jadwal migrasi supaya server DNS otoritatif tidak terbebani kueri pengguna',
      'Menghapus catatan record A selama 24 jam menjelang cutover agar tidak terjadi bentrok entri cache pada resolver ISP',
      'Mengganti record A menjadi record MX sementara karena perubahan catatan MX selalu menyebar secara instan ke seluruh dunia',
    ],
    correctIndex: 1,
    explanation:
      'Resolver menyimpan cache sesuai TTL sebelumnya (24 jam). Menurunkan TTL setidaknya 1× masa TTL lama (minimal 24 jam sebelum cutover) memastikan cache lama kedaluwarsa terlebih dahulu sehingga perubahan IP cepat terpropagasi saat migrasi.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 6: skb-it-06 — Sistem Informasi, Pemrograman dan Multimedia
  // =========================================================================
  // Tryout 1 (Fondasi & Konsep Inti): q03, q04, q05
  {
    id: 'skb-it-06-q03',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 1,
    question:
      'Dalam spesifikasi kebutuhan perangkat lunak (SRS) aplikasi layanan hukum, persyaratan "sistem mampu melayani minimal 2.000 pengguna konkuren dengan waktu respons di bawah 2 detik dan mematuhi standar aksesibilitas WCAG 2.1 AA" termasuk kategori...',
    options: [
      'Non-Functional Requirements',
      'Functional Requirements',
      'Entity Relationship Constraints',
      'Business Process Specifications',
      'Automated Unit Test Assertions',
    ],
    correctIndex: 0,
    explanation:
      'Atribut kualitas sistem seperti kinerja, skalabilitas, keamanan, ketersediaan, dan aksesibilitas termasuk Non-Functional Requirements, sedangkan fitur atau fungsi spesifik yang dilakukan sistem merupakan Functional Requirements.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q04',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 1,
    question:
      'Diagram UML yang paling tepat untuk memodelkan urutan pertukaran pesan berdasarkan garis waktu (lifeline) antara pemohon, API Gateway, layanan verifikasi, dan basis data dalam satu skenario transaksi adalah...',
    options: [
      'Class Diagram',
      'Use Case Diagram',
      'Sequence Diagram',
      'Deployment Diagram',
      'Component Diagram',
    ],
    correctIndex: 2,
    explanation:
      'Sequence Diagram menggambarkan interaksi antar-objek atau komponen secara kronologis melalui lifeline dan urutan pesan, berbeda dari Class Diagram (struktur statis) maupun Use Case Diagram (fungsionalitas aktor).',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q05',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 1,
    question:
      'Tim desain membutuhkan format berkas logo resmi instansi yang tetap tajam tanpa pecah baik saat dicetak besar pada spanduk maupun ditampilkan kecil pada antarmuka portal web. Format multimedia yang paling tepat dipilih adalah...',
    options: [
      'JPEG karena kompresi lossy mampu mempertahankan ketajaman tak terbatas saat gambar diperbesar',
      'SVG karena berbasis vektor matematis sehingga tetap tajam pada berbagai skala ukuran',
      'BMP karena merupakan format gambar terkompresi paling ringan untuk halaman web seluler modern',
      'GIF 256 warna karena secara khusus dirancang sebagai standar vektor cetak beresolusi tinggi',
      'MP4 karena merupakan kontainer grafik vektor statis yang didukung langsung oleh seluruh peramban',
    ],
    correctIndex: 1,
    explanation:
      'SVG (Scalable Vector Graphics) menyimpan bentuk secara matematis sehingga bebas pikselasi saat diperbesar maupun diperkecil, berbeda dari format raster (JPEG, BMP, GIF) yang bergantung pada jumlah piksel.',
    origin: 'original_practice',
  },
  // Tryout 2 (Studi Kasus Operasional & Implementasi): q06..q10
  {
    id: 'skb-it-06-q06',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 2,
    question:
      'Seorang pengguna telah berhasil login dengan token autentikasi yang valid, namun mencoba memanggil endpoint DELETE /api/v1/users/55 yang khusus diperuntukkan bagi peran Administrator Sistem. Kode status HTTP yang paling tepat dikembalikan oleh REST API adalah...',
    options: [
      '401 Unauthorized',
      '404 Not Found',
      '400 Bad Request',
      '403 Forbidden',
      '500 Internal Server Error',
    ],
    correctIndex: 3,
    explanation:
      'Status 401 digunakan bila kredensial autentikasi tidak ada atau tidak valid, sedangkan 403 Forbidden menandakan identitas pengguna dikenali (terautentikasi) tetapi tidak memiliki hak otorisasi untuk operasi tersebut.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q07',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 2,
    question:
      'Pada array terurut menaik A = [4, 9, 15, 22, 31, 40, 56] (indeks 0 sampai 6), algoritma Binary Search standar dengan rumus mid = floor((low + high) / 2) mencari target x = 31. Berapa kali perbandingan A[mid] terhadap x dilakukan sampai target ditemukan?',
    options: [
      '1 kali perbandingan (langsung memeriksa elemen pada indeks 4 di iterasi pertama)',
      '3 kali perbandingan (memeriksa indeks 3, lalu indeks 5, kemudian indeks 4)',
      '2 kali perbandingan (memeriksa indeks 3, lalu langsung menemukan di indeks 4)',
      '5 kali perbandingan (memeriksa elemen secara berurutan dari indeks 0 hingga 4)',
      '4 kali perbandingan (memeriksa indeks 3, indeks 6, indeks 5, lalu indeks 4)',
    ],
    correctIndex: 1,
    explanation:
      'Iterasi 1: low=0, high=6 -> mid=3, A[3]=22 < 31 sehingga low=4. Iterasi 2: low=4, high=6 -> mid=5, A[5]=40 > 31 sehingga high=4. Iterasi 3: low=4, high=4 -> mid=4, A[4]=31 cocok. Total 3 kali perbandingan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q08',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 2,
    question:
      'Pada akhir Sprint dua minggu, tim Scrum mengadakan pertemuan internal guna mengevaluasi hambatan kolaborasi, efektivitas proses pengujian otomatis, dan menyepakati perbaikan cara kerja untuk Sprint berikutnya. Acara Scrum tersebut adalah...',
    options: [
      'Sprint Review',
      'Daily Scrum',
      'Sprint Planning',
      'Product Backlog Refinement',
      'Sprint Retrospective',
    ],
    correctIndex: 4,
    explanation:
      'Sprint Retrospective berfokus pada inspeksi dan adaptasi proses kerja tim, alat, dan kolaborasi; sementara Sprint Review berfokus pada inspeksi hasil produk (increment) bersama pemangku kepentingan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q09',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 2,
    question:
      'Agar perubahan kode yang merusak fungsi lama tidak masuk ke cabang utama (main), praktik Continuous Integration (CI) yang paling tepat dijalankan otomatis pada setiap Pull Request adalah...',
    options: [
      'Jalankan build otomatis, linter, serta unit dan integration test sebagai syarat wajib sebelum merge',
      'Menyalin berkas kode langsung dari laptop pengembang ke server produksi melalui FTP tanpa version control',
      'Menonaktifkan seluruh pengujian otomatis agar waktu penggabungan cabang selalu selesai dalam beberapa detik',
      'Mengumpulkan seluruh perubahan kode tim dalam satu commit tahunan besar di akhir periode proyek',
      'Menyimpan seluruh kata sandi produksi di repositori Git terbuka agar skrip otomatisasi mudah berjalan',
    ],
    correctIndex: 0,
    explanation:
      'Continuous Integration memverifikasi setiap perubahan kode sedini mungkin melalui pipeline otomatis (build, lint/keamanan statis, unit dan integration test) sebelum kode digabung ke cabang utama.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q10',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 2,
    question:
      'Formulir layanan memvalidasi input usia pemohon berupa bilangan bulat pada rentang sah 17 sampai dengan 65 tahun (inklusif). Menggunakan teknik pengujian Black-Box Boundary Value Analysis (BVA) standar pada batas bawah dan atas, himpunan nilai uji yang paling tepat mencakup nilai batas valid dan tepat di luar batas adalah...',
    options: [
      '0, 10, 20, 30, 40, dan 50',
      '17, 25, 35, 45, 55, dan 65',
      '16, 17, 18, 64, 65, dan 66',
      '1, 5, 10, 70, 80, dan 100',
      '17, 18, 19, 20, 21, dan 22',
    ],
    correctIndex: 2,
    explanation:
      'Boundary Value Analysis menguji titik batas valid serta nilai tepat satu satuan di luar dan di dalam batas (min-1, min, min+1, max-1, max, max+1), yakni 16, 17, 18, 64, 65, dan 66 karena kesalahan off-by-one paling sering terjadi di tepi rentang.',
    origin: 'original_practice',
  },
  // Tryout 3 (Analisis HOTS, Audit & Optimasi): q11..q15
  {
    id: 'skb-it-06-q11',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 3,
    question:
      'Sebuah skrip membandingkan daftar 50.000 nomor permohonan dengan daftar 50.000 nomor daftar hitam (blacklist) memakai dua perulangan bersarang (nested loop) sehingga berjalan sangat lambat. Bila daftar hitam dimuat ke struktur data HashSet terlebih dahulu sebelum pencocokan, perubahan kompleksitas waktu rata-ratanya (untuk masing-masing n elemen) adalah...',
    options: [
      'Meningkat dari O(n) menjadi O(n²) karena penyisipan seluruh elemen ke tabel hash berbiaya kuadratik penuh',
      'Tetap O(n²) karena seluruh elemen pada daftar permohonan tetap harus ditelusuri satu per satu hingga selesai',
      'Turun dari O(n log n) menjadi O(1) konstan tanpa perlu memeriksa seluruh elemen pada daftar permohonan',
      'Berubah menjadi O(2^n) eksponensial sehingga hanya efektif dipakai untuk jumlah data di bawah 20 baris',
      'Turun dari O(n²) menjadi rata-rata O(n) karena pencarian tiap elemen pada HashSet berbiaya rata-rata O(1)',
    ],
    correctIndex: 4,
    explanation:
      'Nested loop memerlukan n × n = O(n²) perbandingan. Membangun HashSet membutuhkan rata-rata O(n), diikuti n kali pencarian berbiaya rata-rata O(1), sehingga total kompleksitas waktu rata-rata turun menjadi O(n).',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q12',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 3,
    question:
      'Akibat koneksi seluler tidak stabil, aplikasi klien melakukan pengiriman ulang (retry) permintaan POST /api/v1/pembayaran dua kali beruntun sehingga sistem menerbitkan dua tagihan PNBP ganda bagi satu permohonan yang sama. Perbaikan desain REST API yang paling tepat adalah...',
    options: [
      'Mengubah endpoint pembuatan tagihan menjadi HTTP GET dengan nominal di URL agar mudah di-cache oleh peramban',
      'Melarang mekanisme retry di aplikasi klien sehingga pemohon wajib mengisi ulang seluruh formulir bila sinyal putus',
      'Wajibkan header Idempotency-Key unik ber-constraint di server agar retry mengembalikan hasil transaksi pertama',
      'Menghapus validasi status tagihan di layanan backend supaya waktu respons server menjadi jauh lebih singkat',
      'Menambahkan jeda acak 30 detik pada tiap respons API tanpa menyimpan jejak status permintaan yang sudah masuk',
    ],
    correctIndex: 2,
    explanation:
      'Karena HTTP POST secara bawaan tidak idempoten, penerapan Idempotency-Key unik yang disimpan secara atomik di server membuat retry jaringan aman dan mencegah pembuatan transaksi/tagihan ganda.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q13',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 3,
    question:
      'Layanan pengesahan daring beroperasi 24 jam penuh dan akan merilis pembaruan besar. Tim ingin mengarahkan 5% trafik pengguna nyata terlebih dahulu ke versi baru untuk memantau galat dan latensi sebelum memperluasnya bertahap ke 100%, serta dapat langsung memutar balik bila muncul anomali. Strategi deployment yang paling tepat adalah...',
    options: [
      'Canary Release',
      'Big-Bang Cutover',
      'Recreate Deployment',
      'Manual Cold Cutover',
      'Waterfall Single Release',
    ],
    correctIndex: 0,
    explanation:
      'Canary Release memindahkan sebagian kecil trafik nyata (misalnya 5%) ke versi baru secara bertahap sambil memantau metrik kesehatan sistem, sehingga risiko dampak luas ditekan dan rollback berlangsung cepat.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q14',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 3,
    question:
      'Audit aksesibilitas portal layanan publik menemukan: validasi galat formulir hanya ditandai warna merah tanpa teks, tombol ikon tidak memiliki label teks/ARIA, dan menu dropdown tidak dapat diakses memakai tombol Tab/Enter pada papan ketik. Prinsip WCAG yang dilanggar serta dampak utamanya adalah...',
    options: [
      'Hanya berkaitan dengan selera estetika grafis semata tanpa menghambat kemampuan masyarakat menyelesaikan layanan',
      'Melanggar standar codec video H.264 sehingga seluruh halaman formulir publik gagal dibuka melalui protokol HTTPS',
      'Hanya berpengaruh pada layar monitor beresolusi 4K dan otomatis terselesaikan dengan mengaktifkan tema mode gelap',
      'Melanggar Perceivable dan Operable sehingga pengguna buta warna, screen reader, dan navigasi keyboard terhambat',
      'Melanggar aturan normalisasi 3NF pada tabel akun pengguna di sisi basis data backend aplikasi layanan publik',
    ],
    correctIndex: 3,
    explanation:
      'Indikator warna tanpa teks dan ikon tanpa label melanggar prinsip Perceivable (dapat dipersepsi), sedangkan menu yang tidak bisa diakses via keyboard melanggar prinsip Operable (dapat dioperasikan) pada standar WCAG.',
    origin: 'original_practice',
  },
  {
    id: 'skb-it-06-q15',
    positionId: 'kemenkum-pranata-komputer-ahli-pertama',
    moduleId: 'skb-it-06',
    tryoutNumber: 3,
    question:
      'Unit humas mengunggah video panduan layanan berdurasi 5 menit (300 detik) dengan bitrate total 4 Mbps (1 byte = 8 bit; 1 MB = 1.000.000 byte). Berapakah perkiraan ukuran berkas video tersebut, dan strategi optimasi terbaik agar tetap lancar diakses pengguna dengan koneksi bervariasi?',
    options: [
      '1.200 MB; mewajibkan pengguna mengunduh berkas video mentah tak terkompresi penuh sebelum dapat mulai diputar',
      '150 MB; terapkan Adaptive Bitrate Streaming (HLS/DASH) multi-resolusi via CDN mengikuti kecepatan koneksi',
      '75 MB; mengonversi seluruh video panduan menjadi gambar GIF animasi beresolusi penuh di halaman utama portal',
      '300 MB; menaikkan bitrate video menjadi 16 Mbps agar proses buffering hilang pada seluruh jaringan seluler',
      '600 MB; menonaktifkan caching CDN supaya setiap permintaan video langsung dialirkan dari server aplikasi inti',
    ],
    correctIndex: 1,
    explanation:
      'Bitrate 4 Mbps = 4.000.000 bit/detik = 500.000 byte/detik = 0,5 MB/detik. Untuk 300 detik, ukuran berkas = 0,5 MB/detik × 300 detik = 150 MB. Adaptive Bitrate Streaming (HLS/DASH) via CDN menyesuaikan resolusi dan bitrate secara dinamis agar pemutaran tetap lancar.',
    origin: 'original_practice',
  },
];
