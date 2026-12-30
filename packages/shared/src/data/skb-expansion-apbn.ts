export interface SkbExpansionApbnItem {
  id: string;
  positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama';
  moduleId: string;
  tryoutNumber: 1 | 2 | 3;
  question: string;
  options: [string, string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3 | 4;
  explanation: string;
  origin: 'original_practice';
}

export const SKB_EXPANSION_APBN_QUESTIONS: SkbExpansionApbnItem[] = [
  // =========================================================================
  // MODUL 1: skb-apbn-01 — Keuangan Negara dan Struktur APBN (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-01-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 1,
    question:
      'Dalam prinsip klasik penyusunan APBN menurut UU Nomor 17 Tahun 2003, asas yang mensyaratkan bahwa setiap jenis pengeluaran negara harus ditetapkan kredit anggarannya secara tersendiri dan jelas peruntukannya disebut asas...',
    options: [
      'Tahunan, karena membatasi masa berlakunya anggaran pada satu tahun takwim',
      'Universalitas, karena seluruh transaksi keuangan dicatat secara bruto dalam anggaran',
      'Spesialitas, karena setiap pengeluaran wajib memiliki pos dan batas pagu yang spesifik',
      'Kesatuan, karena seluruh pendapatan dan belanja disajikan dalam satu dokumen anggaran',
      'Proporsionalitas, karena pembagian hak dan kewajiban pengelola anggaran harus seimbang',
    ],
    correctIndex: 2,
    explanation:
      'UU Nomor 17 Tahun 2003 mengenal empat asas klasik APBN: tahunan, universalitas, kesatuan, dan spesialitas. Asas spesialitas mewajibkan setiap jenis pengeluaran memiliki kredit anggaran yang disediakan secara tersendiri dan terperinci peruntukannya.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 1,
    question:
      'Berdasarkan Pasal 6 UU Nomor 17 Tahun 2003 tentang Keuangan Negara, Presiden selaku pemegang kekuasaan pengelolaan keuangan negara menguasakan kewenangan selaku pengelola fiskal dan wakil pemerintah dalam kepemilikan kekayaan negara yang dipisahkan kepada...',
    options: [
      'Menteri Keuangan selaku Chief Financial Officer (CFO)',
      'Menteri/Pimpinan Lembaga selaku Pengguna Anggaran dan Pengguna Barang',
      'Badan Pemeriksa Keuangan selaku lembaga pemeriksa eksternal negara',
      'Menteri Perencanaan Pembangunan Nasional selaku koordinator rencana kerja',
      'Dewan Perwakilan Rakyat selaku pemegang fungsi anggaran legislatif',
    ],
    correctIndex: 0,
    explanation:
      'Pasal 6 ayat (2) huruf a UU Nomor 17 Tahun 2003 menetapkan bahwa Presiden menguasakan pengelolaan keuangan negara kepada Menteri Keuangan selaku pengelola fiskal (CFO) dan Wakil Pemerintah dalam kepemilikan kekayaan negara yang dipisahkan, sedangkan Menteri/Pimpinan Lembaga bertindak selaku Pengguna Anggaran/Barang (COO).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 2,
    question:
      'Dalam rancangan APBN suatu tahun anggaran, Pendapatan Negara ditargetkan Rp2.850 triliun, Belanja Negara direncanakan Rp3.450 triliun, dan proyeksi Produk Domestik Bruto (PDB) nasional sebesar Rp24.000 triliun. Berapakah rasio defisit APBN terhadap PDB dan bagaimana statusnya terhadap batas UU Nomor 17 Tahun 2003?',
    options: [
      '1,75% terhadap PDB dan masih berada di bawah batas maksimal 3% PDB',
      '2,00% terhadap PDB dan telah mencapai batas minimal keseimbangan fiskal',
      '2,25% terhadap PDB dan melebihi batas toleransi pinjaman tahunan',
      '2,50% terhadap PDB dan masih sesuai batas maksimal 3% PDB',
      '3,10% terhadap PDB dan melampaui batas maksimal 3% PDB',
    ],
    correctIndex: 3,
    explanation:
      'Defisit anggaran = Rp3.450 T − Rp2.850 T = Rp600 T. Rasio defisit terhadap PDB = (Rp600 T ÷ Rp24.000 T) × 100% = 2,50%. Sesuai Penjelasan Pasal 12 ayat (3) UU Nomor 17 Tahun 2003, defisit APBN dibatasi maksimal 3% dari PDB sehingga posisi 2,50% masih memenuhi koridor fiskal.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 2,
    question:
      'Postur APBN format I-Account menunjukkan Pendapatan Negara sebesar Rp2.900 triliun dan Belanja Negara sebesar Rp3.500 triliun, yang di dalamnya mencakup Pembayaran Bunga Utang sebesar Rp520 triliun. Berapakah nilai Keseimbangan Primer APBN tersebut?',
    options: [
      'Surplus Rp80 triliun',
      'Defisit Rp80 triliun',
      'Defisit Rp520 triliun',
      'Defisit Rp600 triliun',
      'Surplus Rp600 triliun',
    ],
    correctIndex: 1,
    explanation:
      'Keseimbangan Primer adalah selisih antara Pendapatan Negara dan Belanja Negara di luar pembayaran bunga utang. Belanja di luar bunga utang = Rp3.500 T − Rp520 T = Rp2.980 T, sehingga Keseimbangan Primer = Rp2.900 T − Rp2.980 T = −Rp80 triliun (defisit Rp80 triliun). Dapat pula dihitung dari Defisit Anggaran (−Rp600 T) + Pembayaran Bunga Utang (Rp520 T) = −Rp80 triliun.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 2,
    question:
      'Dalam siklus APBN menurut UU Nomor 17 Tahun 2003, Presiden wajib menyampaikan Rancangan Undang-Undang tentang Pertanggungjawaban Pelaksanaan APBN kepada DPR berupa laporan keuangan yang telah diperiksa oleh BPK selambat-lambatnya...',
    options: [
      '2 bulan setelah tahun anggaran berakhir',
      '3 bulan setelah tahun anggaran berakhir',
      '4 bulan setelah tahun anggaran berakhir',
      '5 bulan setelah tahun anggaran berakhir',
      '6 bulan setelah tahun anggaran berakhir',
    ],
    correctIndex: 4,
    explanation:
      'Sesuai Pasal 30 ayat (1) UU Nomor 17 Tahun 2003, Presiden menyampaikan RUU tentang Pertanggungjawaban Pelaksanaan APBN kepada DPR berupa laporan keuangan yang telah diperiksa BPK selambat-lambatnya 6 (enam) bulan setelah tahun anggaran berakhir (akhir Juni tahun berikutnya).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 2,
    question:
      'Dalam struktur I-Account APBN, pemerintah menerbitkan Surat Berharga Negara (SBN) neto sebesar Rp500 triliun dan menyalurkan Penyertaan Modal Negara (PMN) kepada lembaga pengelola dana bergulir koperasi sebesar Rp10 triliun. Kedua pos transaksi tersebut dicatat pada kelompok...',
    options: [
      'Pendapatan Negara untuk SBN dan Belanja Modal untuk PMN',
      'Belanja Non-K/L untuk PMN dan Penerimaan Hibah untuk SBN',
      'Pembiayaan Anggaran, masing-masing sebagai Pembiayaan Utang dan Pembiayaan Investasi',
      'Transfer ke Daerah untuk PMN dan PNBP Lainnya untuk penerbitan SBN',
      'Keseimbangan Primer untuk SBN dan Belanja Bantuan Sosial untuk PMN',
    ],
    correctIndex: 2,
    explanation:
      'Dalam postur I-Account APBN, penerbitan SBN neto merupakan Pembiayaan Utang dan PMN merupakan Pembiayaan Investasi. Keduanya berada dalam kelompok Pembiayaan Anggaran, bukan Pendapatan Negara maupun Belanja Negara.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 3,
    question:
      'Apabila hingga batas waktu pembahasan di DPR Rancangan Undang-Undang APBN tahun anggaran berikutnya tidak disetujui oleh DPR, ketentuan hukum konstitusional dan Pasal 15 ayat (5) UU Nomor 17 Tahun 2003 menetapkan bahwa Pemerintah Pusat...',
    options: [
      'Dapat melaksanakan pengeluaran setinggi-tingginya sebesar angka APBN tahun anggaran sebelumnya',
      'Wajib menghentikan seluruh pembayaran belanja pegawai dan operasional satuan kerja sampai RUU disahkan',
      'Dapat menetapkan pagu belanja baru sebesar kenaikan inflasi tahunan melalui Peraturan Menteri Keuangan',
      'Hanya diperbolehkan membiayai pengeluaran dari sisa kas bendahara satuan kerja tanpa pencairan RKUN',
      'Dapat menggunakan seluruh pembiayaan utang baru untuk menaikkan pagu belanja kementerian di atas tahun lalu',
    ],
    correctIndex: 0,
    explanation:
      'Pasal 23 ayat (3) UUD 1945 dan Pasal 15 ayat (5) UU Nomor 17 Tahun 2003 menegaskan bahwa apabila DPR tidak menyetujui RUU APBN, Pemerintah Pusat dapat melakukan pengeluaran setinggi-tingginya sebesar angka APBN tahun anggaran sebelumnya agar pelayanan publik tetap berjalan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 3,
    question:
      'Ketika gejolak harga komoditas global memicu lonjakan inflasi dan perlambatan ekonomi domestik, pemerintah menyesuaikan postur APBN dengan menahan belanja nonprioritas serta memperkuat instrumen subsidi dan perlindungan daya beli untuk menjaga keseimbangan makroekonomi. Kebijakan tersebut terutama mencerminkan penerapan fungsi APBN sebagai fungsi...',
    options: [
      'Otorisasi, karena menjadi dasar hukum sahnya pendapatan dan belanja tahun berjalan',
      'Pengawasan, karena menjadi pedoman menilai kepatuhan unit kerja terhadap aturan',
      'Alokasi, karena semata-mata diarahkan untuk membangun infrastruktur jangka panjang',
      'Stabilisasi, karena anggaran digunakan sebagai instrumen memelihara keseimbangan perekonomian',
      'Perencanaan, karena menetapkan target keluaran setiap kementerian dalam dokumen DIPA',
    ],
    correctIndex: 3,
    explanation:
      'Fungsi stabilisasi APBN (Pasal 3 ayat (4) UU Nomor 17 Tahun 2003) berarti anggaran pemerintah menjadi alat untuk memelihara dan mengupayakan keseimbangan fundamental perekonomian, seperti meredam inflasi dan menjaga momentum pertumbuhan saat terjadi guncangan ekonomi.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 3,
    question:
      'Pada evaluasi semester I, proyeksi PDB nasional sebesar Rp22.000 triliun dan defisit awal APBN sebesar Rp540 triliun. Akibat perlambatan ekonomi, penerimaan perpajakan diperkirakan turun Rp180 triliun dari target. Jika belanja tidak disesuaikan, defisit akan mencapai 3,27% PDB. Langkah kebijakan fiskal yang paling selaras dengan UU Nomor 17 Tahun 2003 adalah...',
    options: [
      'Mengklasifikasikan penerbitan SBN tambahan Rp180 triliun ke dalam pos Pendapatan Negara agar defisit tetap 2,45%',
      'Melakukan pengendalian, penghematan, atau realokasi belanja serta optimalisasi PNBP melalui mekanisme perubahan APBN agar defisit tetap maksimal 3% PDB',
      'Menunda pencatatan realisasi belanja kementerian sebesar Rp180 triliun ke tahun anggaran berikutnya meskipun kas sudah keluar',
      'Memerintahkan seluruh satuan kerja kementerian menahan penyetoran PNBP ke Kas Negara untuk dipakai langsung menutupi biaya operasional',
      'Membiarkan defisit mencapai 3,27% PDB karena batas maksimal 3% hanya berlaku pada saat pengesahan awal RUU APBN',
    ],
    correctIndex: 1,
    explanation:
      'Defisit Rp540 T + shortfall Rp180 T = Rp720 T (720 ÷ 22.000 = 3,27% PDB), melampaui batas maksimal 3% PDB dalam UU Nomor 17 Tahun 2003. Pengendalian yang sah adalah melakukan penghematan/realokasi belanja dan optimalisasi pendapatan melalui mekanisme perubahan APBN, bukan manipulasi klasifikasi utang atau penundaan pencatatan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-01-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-01',
    tryoutNumber: 3,
    question:
      'Sebuah unit pelaksana teknis di lingkungan Kementerian Koperasi yang bukan berstatus Badan Layanan Umum (BLU) memperoleh penerimaan sewa ruang pelatihan sebesar Rp45 juta. Kepala unit mengusulkan agar uang tersebut langsung dipakai membayar konsumsi rapat tanpa disetor ke Kas Negara demi efisiensi. Mengapa usulan tersebut harus ditolak oleh Analis Pengelolaan Keuangan APBN?',
    options: [
      'Karena penerimaan sewa fasilitas kementerian harus diperlakukan sebagai sisa hasil usaha koperasi pegawai',
      'Karena satuan kerja kementerian tidak diperbolehkan menerima pembayaran sewa dalam bentuk uang rupiah',
      'Karena setiap penerimaan negara wajib dicatat sebagai pembiayaan utang sebelum dapat dibelanjakan',
      'Karena dana sewa hanya dapat dibelanjakan setelah mendapat persetujuan langsung dari Badan Pemeriksa Keuangan',
      'Karena melanggar asas universalitas (asas bruto) dan larangan penggunaan langsung penerimaan negara untuk membiayai pengeluaran',
    ],
    correctIndex: 4,
    explanation:
      'Asas universalitas (bruto) dalam UU Nomor 17 Tahun 2003 dan Pasal 16 ayat (3) UU Nomor 1 Tahun 2004 menegaskan bahwa penerimaan negara wajib disetor utuh ke Kas Negara dan tidak boleh digunakan langsung untuk membiayai pengeluaran, kecuali diatur khusus seperti pada satker BLU atau skema penggunaan PNBP melalui mekanisme APBN.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 2: skb-apbn-02 — Perbendaharaan Negara dan Pejabat Keuangan (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-02-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 1,
    question:
      'Menurut UU Nomor 1 Tahun 2004 tentang Perbendaharaan Negara, Rekening Kas Umum Negara (RKUN) tempat menyimpan seluruh uang negara berada di bawah pengelolaan Bendahara Umum Negara dan disimpan pada...',
    options: [
      'Kantor Pelayanan Perbendaharaan Negara setempat',
      'Bank Sentral, yakni Bank Indonesia',
      'Bank Umum Milik Negara secara terpisah per kementerian',
      'Kementerian Koordinator Bidang Perekonomian',
      'Bendahara Pengeluaran masing-masing satuan kerja',
    ],
    correctIndex: 1,
    explanation:
      'Pasal 22 ayat (1) dan (2) UU Nomor 1 Tahun 2004 menetapkan bahwa Menteri Keuangan selaku Bendahara Umum Negara berwenang menempatkan uang negara dan mengelola Rekening Kas Umum Negara (RKUN) pada Bank Sentral (Bank Indonesia).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 1,
    question:
      'Berdasarkan Pasal 10 ayat (3) UU Nomor 1 Tahun 2004 dan ketentuan pejabat perbendaharaan dalam PMK Nomor 62 Tahun 2023 beserta perubahannya, pejabat yang dilarang merangkap jabatan sebagai Kuasa Pengguna Anggaran, PPK, maupun PPSPM sekaligus dilarang melakukan usaha perdagangan/pemborongan atas beban anggaran satker adalah...',
    options: [
      'Pejabat Pengadaan Barang dan Jasa',
      'Auditor pada Inspektorat Jenderal',
      'Pejabat Fungsional Analis Anggaran',
      'Bendahara Penerimaan dan Bendahara Pengeluaran',
      'Ketua Kelompok Kerja Pemilihan UKPBJ',
    ],
    correctIndex: 3,
    explanation:
      'Pasal 10 ayat (3) UU Nomor 1 Tahun 2004 menegaskan bahwa Bendahara Penerimaan dan Bendahara Pengeluaran adalah pejabat fungsional yang tidak boleh dirangkap oleh KPA atau Kuasa BUN, tidak merangkap PPK/PPSPM, serta dilarang melakukan kegiatan perdagangan, pekerjaan pemborongan, dan penjualan jasa atau bertindak sebagai penjamin atas kegiatan yang dibiayai satker.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 2,
    question:
      'Dalam mekanisme pengujian tagihan belanja negara menurut PMK Nomor 62 Tahun 2023, ruang lingkup tanggung jawab utama Pejabat Pembuat Komitmen (PPK) yang membedakannya dari PPSPM adalah...',
    options: [
      'Pengujian kebenaran materiil atas hak tagih, pemenuhan prestasi pekerjaan, spesifikasi barang/jasa, dan keabsahan bukti transaksi',
      'Penerbitan Surat Perintah Pencairan Dana (SP2D) berdasarkan validasi ketersediaan saldo RKUN',
      'Penyimpanan fisik uang persediaan di brankas serta pembukuan Buku Kas Umum harian',
      'Pengujian administratif terakhir dan penandatanganan Surat Perintah Membayar (SPM) untuk dikirim ke KPPN',
      'Penetapan kebijakan akuntansi pemerintah pusat dan penyusunan Laporan Keuangan Pemerintah Pusat',
    ],
    correctIndex: 0,
    explanation:
      'Sesuai UU Nomor 1 Tahun 2004 dan PMK Nomor 62 Tahun 2023, PPK bertanggung jawab atas kebenaran materiil dan akibat yang timbul dari penggunaan bukti mengenai hak tagih (prestasi, volume, spesifikasi, kontrak), sedangkan PPSPM melakukan pengujian formil/administratif SPP dan menerbitkan SPM.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 2,
    question:
      'Kepala Biro Umum dan Keuangan Kementerian Koperasi selaku Kuasa Pengguna Anggaran (KPA) sedang menjalankan tugas belajar selama 6 bulan sehingga Menteri menunjuk seorang Pelaksana Tugas (Plt.) Kepala Biro. Berdasarkan PMK Nomor 62 Tahun 2023 jo. PMK Nomor 41 Tahun 2026, kedudukan kewenangan KPA selama masa tersebut adalah...',
    options: [
      'Dipegang secara otomatis oleh Bendahara Pengeluaran hingga Kepala Biro definitif kembali bertugas',
      'Dialihkan sementara kepada Kepala KPPN mitra kerja sampai ada penetapan DIPA revisi',
      'Dibekukan seluruhnya sehingga satuan kerja tidak dapat melakukan pencairan anggaran',
      'Dirangkap langsung oleh PPK senior tanpa memerlukan penunjukan pejabat pengganti kepala satker',
      'Secara otomatis dilaksanakan oleh pejabat yang ditunjuk sebagai Plt. atau Plh. Kepala Satuan Kerja',
    ],
    correctIndex: 4,
    explanation:
      'Sesuai ketentuan pelaksanaan anggaran dalam PMK Nomor 62 Tahun 2023 jo. PMK Nomor 41 Tahun 2026, apabila Kepala Satuan Kerja selaku KPA berhalangan, pejabat yang ditunjuk sebagai Pelaksana Tugas (Plt.) atau Pelaksana Harian (Plh.) Kepala Satuan Kerja secara otomatis (ex-officio) bertindak sebagai KPA.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 2,
    question:
      'Seorang penyedia jasa cetak mengajukan surat tagihan pada Maret 2026 atas sisa pekerjaan yang telah jatuh tempo pembayaran sejak Desember 2019 tanpa adanya pengajuan tagihan sebelumnya atau alasan hukum yang menangguhkan kedaluwarsa. Mengacu pada Pasal 40 ayat (1) UU Nomor 1 Tahun 2004, status hak tagih tersebut adalah...',
    options: [
      'Masih sah dan wajib dibayar segera menggunakan Uang Persediaan tahun anggaran berjalan',
      'Belum kedaluwarsa karena batas waktu kedaluwarsa hak tagih terhadap negara adalah 10 tahun',
      'Telah kedaluwarsa karena melampaui batas waktu 5 tahun sejak utang tersebut jatuh tempo',
      'Tetap wajib dibayar setelah dikurangi denda administrasi sebesar 10% dari nilai tagihan',
      'Dialihkan menjadi kewajiban pribadi PPK yang menandatangani kontrak pada tahun 2019',
    ],
    correctIndex: 2,
    explanation:
      'Pasal 40 ayat (1) UU Nomor 1 Tahun 2004 menetapkan bahwa hak tagih mengenai utang atas beban negara/daerah kedaluwarsa setelah 5 (lima) tahun sejak utang tersebut jatuh tempo, kecuali ditetapkan lain oleh undang-undang.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 2,
    question:
      'Dalam suatu sengketa perdata yang telah berkekuatan hukum tetap, pihak pemohon eksekusi mengajukan permohonan penyitaan terhadap saldo rekening Bendahara Pengeluaran dan kendaraan dinas operasional milik satuan kerja Kementerian Koperasi. Berdasarkan Pasal 50 UU Nomor 1 Tahun 2004, tindakan penyitaan tersebut...',
    options: [
      'Dapat dilaksanakan langsung terhadap kendaraan dinas namun dilarang terhadap rekening bank',
      'Dilarang karena pihak mana pun dilarang menyita uang, surat berharga, maupun barang milik negara',
      'Diperbolehkan sepanjang nilai aset yang disita tidak melebihi 25% dari pagu DIPA tahun berjalan',
      'Dapat dilakukan setelah mendapat surat persetujuan tertulis dari PPSPM dan Bendahara Pengeluaran',
      'Wajib dilaksanakan KPPN melalui pemblokiran langsung pagu belanja pegawai satuan kerja terkait',
    ],
    correctIndex: 1,
    explanation:
      'Pasal 50 UU Nomor 1 Tahun 2004 melarang pihak mana pun melakukan penyitaan terhadap uang atau surat berharga milik negara/daerah maupun barang bergerak dan tidak bergerak milik negara/daerah. Pemenuhan kewajiban negara berdasarkan putusan pengadilan tetap diproses melalui mekanisme penganggaran APBN.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 3,
    question:
      'Sebuah satuan kerja baru di lingkungan Kementerian Koperasi mengalami keterbatasan pegawai bersertifikat perbendaharaan. Kepala Satker berencana menetapkan satu orang pegawai merangkap jabatan PPK sekaligus PPSPM agar pencairan anggaran cepat berjalan. Sebagai Analis Pengelolaan Keuangan APBN, rekomendasi yang paling tepat sesuai PMK Nomor 62 Tahun 2023 jo. PMK Nomor 41 Tahun 2026 adalah...',
    options: [
      'Menyetujui perangkapan PPK dan PPSPM selama masih dalam triwulan pertama tahun anggaran',
      'Mengalihkan tugas PPSPM kepada Bendahara Pengeluaran agar PPK fokus pada kontrak pengadaan',
      'Menyarankan KPA merangkap PPK sekaligus PPSPM secara bersamaan agar tanggung jawab terpusat',
      'Menolak perangkapan PPK dan PPSPM serta mengajukan penunjukan pejabat terpisah dari unit K/L induk',
      'Membiarkan jabatan PPSPM kosong dan mengirimkan SPP dari PPK secara langsung ke KPPN tanpa SPM',
    ],
    correctIndex: 3,
    explanation:
      'PMK Nomor 62 Tahun 2023 jo. PMK Nomor 41 Tahun 2026 secara tegas melarang perangkapan jabatan antara PPK dan PPSPM (bahkan menegaskan PPK tidak boleh dirangkap oleh KPA maupun PPSPM) serta melarang Bendahara merangkap PPK/PPSPM demi menjaga pemisahan fungsi maker dan checker. Jika SDM satker terbatas, solusinya adalah penugasan/penunjukan pegawai memenuhi syarat dari unit K/L induk atau percepatan sertifikasi pejabat perbendaharaan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 3,
    question:
      'Uang persediaan tunai sebesar Rp35 juta di ruang kerja satuan kerja hilang setelah Bendahara Pengeluaran meninggalkan kunci brankas di laci meja tidak terkunci saat makan siang. Sesuai prinsip tanggung jawab bendahara dalam UU Nomor 1 Tahun 2004, konsekuensi hukum dan mekanisme penyelesaian yang tepat adalah...',
    options: [
      'Bendahara bertanggung jawab secara pribadi atas kerugian keuangan negara dalam pengurusannya dan diselesaikan melalui mekanisme Tuntutan Perbendaharaan (TP) yang ditetapkan BPK',
      'Kerugian otomatis dihapusbukukan sebagai beban luar biasa pada Laporan Operasional tanpa kewajiban penggantian',
      'Tanggung jawab penggantian kerugian dialihkan sepenuhnya kepada PPK karena PPK yang menerbitkan SPP-UP',
      'Kekurangan kas ditutup dengan mengajukan Tambahan Uang Persediaan (TUP) baru ke KPPN agar saldo kembali utuh',
      'Penyelesaian dilakukan melalui Tuntutan Ganti Rugi (TGR) oleh PPSPM tanpa melibatkan pemeriksaan BPK',
    ],
    correctIndex: 0,
    explanation:
      'Berdasarkan Pasal 53 dan Pasal 59–63 UU Nomor 1 Tahun 2004, Bendahara bertanggung jawab secara pribadi atas kerugian keuangan negara yang berada dalam pengurusannya kecuali dapat membuktikan bahwa kerugian bukan karena kesalahan atau kelalaiannya. Pengenaan ganti kerugian negara terhadap bendahara ditetapkan oleh BPK melalui mekanisme Tuntutan Perbendaharaan (TP), sedangkan TGR berlaku bagi pegawai negeri bukan bendahara.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 3,
    question:
      'Saat menguji SPP-LS pengadaan 10 unit server senilai total Rp450 juta yang telah ditandatangani PPK, PPSPM menemukan pembebanan akun keliru menggunakan Belanja Barang (521211) padahal semestinya Belanja Modal (532111), serta faktur pajak penyedia mencantumkan NPWP kementerian lain. Tindakan yang tepat dilakukan PPSPM adalah...',
    options: [
      'Tetap menerbitkan SPM agar tidak terkena penalti batas waktu 17 hari kerja lalu memperbaikinya lewat jurnal koreksi akhir tahun',
      'Mengubah langsung kode akun dan nomor NPWP pada dokumen SPP menggunakan kewenangan PPSPM tanpa mengembalikan berkas ke PPK',
      'Memotong pembayaran sebesar nilai PPN saja dan menerbitkan SPM dengan akun Belanja Barang yang tersedia',
      'Menyimpan berkas SPP tanpa memberi keterangan apa pun hingga PPK menanyakan status pencairannya',
      'Menolak dan mengembalikan SPP kepada PPK secara tertulis disertai rincian kesalahan pembebanan akun dan dokumen pajak untuk diperbaiki sesuai ketentuan',
    ],
    correctIndex: 4,
    explanation:
      'Pengujian ketepatan pembebanan akun (BAS) dan kelengkapan/kebenaran dokumen perpajakan merupakan tugas pengujian formil PPSPM menurut PMK Nomor 62 Tahun 2023. Bila tidak memenuhi syarat, PPSPM wajib menolak dan mengembalikan SPP secara tertulis kepada PPK untuk diperbaiki, bukan memaksakan penerbitan SPM atau mengubah SPP secara sepihak.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-02-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-02',
    tryoutNumber: 3,
    question:
      'Seorang pejabat struktural di satuan kerja memerintahkan secara lisan kepada Bendahara Pengeluaran agar meminjamkan sementara uang persediaan sebesar Rp25 juta sebagai dana talangan acara koperasi pegawai dan berjanji mengembalikannya pekan depan. Sikap profesional dan akuntabel yang wajib diambil Bendahara adalah...',
    options: [
      'Menyerahkan uang tersebut dengan meminta tanda terima pribadi agar hubungan kerja tetap harmonis',
      'Mengeluarkan uang dari kas brankas dan mencatatnya sementara sebagai belanja ATK hingga dana dikembalikan',
      'Menolak perintah tersebut secara sopan dan terdokumentasi karena UP hanya boleh dibayarkan berdasarkan bukti hak tagih yang sah atas beban DIPA',
      'Mencairkan dana melalui Kartu Kredit Pemerintah agar tidak mengurangi saldo kas tunai di brankas',
      'Memenuhi permintaan tersebut asalkan pejabat yang bersangkutan juga menjabat sebagai ketua panitia acara',
    ],
    correctIndex: 2,
    explanation:
      'UU Nomor 1 Tahun 2004 menegaskan bahwa setiap pengeluaran atas beban APBN harus didasarkan pada ketersediaan anggaran dalam DIPA dan bukti hak tagih yang sah. Bendahara wajib menolak perintah pembayaran yang tidak memenuhi persyaratan dan bertanggung jawab secara pribadi atas setiap pengeluaran kas yang dikelolanya.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 3: skb-apbn-03 — Pemeriksaan dan Pertanggungjawaban Keuangan (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-03-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 1,
    question:
      'Berdasarkan Pasal 4 UU Nomor 15 Tahun 2004 tentang Pemeriksaan Pengelolaan dan Tanggung Jawab Keuangan Negara, jenis pemeriksaan BPK yang menilai aspek ekonomi, efisiensi, dan efektivitas pengelolaan keuangan negara serta menghasilkan temuan, kesimpulan, dan rekomendasi adalah...',
    options: [
      'Pemeriksaan keuangan',
      'Pemeriksaan investigatif pendahuluan',
      'Reviu laporan keuangan semesteran',
      'Pemeriksaan kepatuhan internal',
      'Pemeriksaan kinerja',
    ],
    correctIndex: 4,
    explanation:
      'Pasal 4 ayat (3) UU Nomor 15 Tahun 2004 menyatakan bahwa pemeriksaan kinerja adalah pemeriksaan atas pengelolaan keuangan negara yang terdiri atas pemeriksaan aspek ekonomi dan efisiensi serta pemeriksaan aspek efektivitas (3E), yang menghasilkan temuan, kesimpulan, dan rekomendasi (bukan opini).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 1,
    question:
      'Penjelasan Pasal 16 ayat (1) UU Nomor 15 Tahun 2004 menetapkan empat kriteria yang digunakan BPK dalam merumuskan opini atas kewajaran informasi keuangan dalam laporan keuangan pemerintah. Berikut yang BUKAN termasuk keempat kriteria tersebut adalah...',
    options: [
      'Kesesuaian penyajian laporan keuangan dengan Standar Akuntansi Pemerintahan (SAP)',
      'Persentase serapan anggaran belanja modal yang melampaui 95% dari total pagu DIPA',
      'Kecukupan pengungkapan (adequate disclosures) atas informasi keuangan yang relevan',
      'Kepatuhan entitas terhadap ketentuan peraturan perundang-undangan',
      'Efektivitas sistem pengendalian intern (SPI) pada entitas pelaporan',
    ],
    correctIndex: 1,
    explanation:
      'Empat kriteria pemberian opini BPK menurut Penjelasan Pasal 16 ayat (1) UU Nomor 15 Tahun 2004 adalah: (1) kesesuaian dengan SAP, (2) kecukupan pengungkapan, (3) kepatuhan terhadap peraturan perundang-undangan, dan (4) efektivitas sistem pengendalian intern. Besaran persentase serapan anggaran tidak termasuk kriteria opini laporan keuangan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 2,
    question:
      'Kementerian Koperasi menerima Laporan Hasil Pemeriksaan (LHP) BPK atas laporan keuangan pada tanggal 30 Mei. Sesuai Pasal 20 ayat (3) UU Nomor 15 Tahun 2004, pejabat yang bertanggung jawab wajib menyampaikan jawaban atau penjelasan kepada BPK mengenai tindak lanjut rekomendasi selambat-lambatnya...',
    options: [
      '14 hari kalender sejak LHP diterima',
      '30 hari kerja sejak LHP diterima',
      '60 hari setelah LHP diterima',
      '90 hari setelah akhir tahun anggaran',
      '6 bulan setelah LHP diserahkan kepada DPR',
    ],
    correctIndex: 2,
    explanation:
      'Pasal 20 ayat (3) UU Nomor 15 Tahun 2004 mengatur bahwa jawaban atau penjelasan kepada BPK tentang tindak lanjut atas rekomendasi dalam LHP disampaikan selambat-lambatnya 60 (enam puluh) hari setelah laporan hasil pemeriksaan diterima.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 2,
    question:
      'Dalam pemeriksaan atas laporan keuangan suatu entitas, auditor BPK menghadapi pembatasan lingkup pemeriksaan yang sangat signifikan karena sebagian besar dokumen sumber transaksi belanja dan aset tidak dapat ditunjukkan sehingga auditor tidak memperoleh bukti pemeriksaan yang cukup dan tepat serta dampaknya bersifat material dan pervasif. Opini yang tepat diterbitkan BPK adalah...',
    options: [
      'Wajar Tanpa Pengecualian (WTP)',
      'Wajar Dengan Pengecualian (WDP)',
      'Tidak Wajar (TW)',
      'Tidak Menyatakan Pendapat (TMP / Disclaimer)',
      'Wajar Tanpa Pengecualian Dengan Paragraf Penjelasan',
    ],
    correctIndex: 3,
    explanation:
      'Opini Tidak Menyatakan Pendapat (TMP / Disclaimer of Opinion) diberikan apabila terdapat pembatasan lingkup pemeriksaan yang sangat signifikan atau ketidakcukupan bukti yang dampaknya material dan pervasif sehingga auditor tidak dapat merumuskan keyakinan atas laporan keuangan secara keseluruhan. Sebaliknya, opini Tidak Wajar diberikan jika auditor memperoleh bukti cukup bahwa salah saji memang material dan pervasif.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 2,
    question:
      'Sebelum memasuki tahun anggaran baru, Tim Pengelola Keuangan Kementerian Koperasi mengidentifikasi potensi kegagalan tender, risiko kesalahan akun belanja, serta kemungkinan keterlambatan pelaporan capaian output, lalu menetapkan tingkat dampak dan kemungkinannya. Dalam PP Nomor 60 Tahun 2008 tentang SPIP, aktivitas tersebut merupakan penerapan unsur...',
    options: [
      'Penilaian Risiko',
      'Lingkungan Pengendalian',
      'Kegiatan Pengendalian',
      'Informasi dan Komunikasi',
      'Pemantauan Pengendalian Intern',
    ],
    correctIndex: 0,
    explanation:
      'Menurut PP Nomor 60 Tahun 2008 tentang SPIP, Penilaian Risiko terdiri atas identifikasi risiko dan analisis risiko (tingkat kemungkinan dan dampaknya) terhadap pencapaian tujuan instansi pemerintah.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 2,
    question:
      'Sebelum Laporan Keuangan Kementerian Koperasi disampaikan kepada Menteri Keuangan, Inspektorat Jenderal selaku Aparat Pengawasan Intern Pemerintah (APIP) melaksanakan reviu laporan keuangan. Karakteristik utama hasil reviu APIP tersebut adalah...',
    options: [
      'Menghasilkan opini WTP atau WDP yang menggantikan kewajiban audit eksternal BPK',
      'Berfokus pada penyelidikan tindak pidana korupsi dengan kewenangan penyitaan dokumen',
      'Menetapkan besarnya ganti kerugian negara secara final terhadap bendahara satker',
      'Menyusun ulang seluruh jurnal transaksi SAKTI atas nama Kuasa Pengguna Anggaran',
      'Memberikan keyakinan terbatas bahwa laporan keuangan disusun berdasarkan SPI yang memadai dan sesuai SAP',
    ],
    correctIndex: 4,
    explanation:
      'Berdasarkan PP Nomor 60 Tahun 2008 dan ketentuan reviu laporan keuangan K/L, APIP melakukan reviu untuk memberikan keyakinan terbatas (limited assurance) bahwa laporan keuangan telah disusun berdasarkan sistem pengendalian intern yang memadai dan disajikan sesuai Standar Akuntansi Pemerintahan sebelum disampaikan kepada Menteri Keuangan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 3,
    question:
      'Dalam Pemeriksaan Dengan Tujuan Tertentu (PDTT) atas pengadaan sarana pemasaran koperasi, tim pemeriksa BPK menemukan indikasi kuat penggelembungan harga terstruktur dan Berita Acara Serah Terima (BAST) fiktif yang mengarah pada unsur tindak pidana korupsi. Sesuai UU Nomor 15 Tahun 2004 dan UU Nomor 15 Tahun 2006, kewajiban hukum BPK adalah...',
    options: [
      'Menunda pelaporan temuan sampai seluruh pegawai terkait memasuki masa pensiun',
      'Segera melaporkan unsur pidana yang ditemukan kepada instansi penegak hukum yang berwenang sesuai ketentuan perundang-undangan',
      'Menyelesaikan perkara secara tertutup melalui kesepakatan damai dengan penyedia barang/jasa',
      'Mengubah jenis pemeriksaan menjadi audit internal yang sepenuhnya diserahkan kepada PPK satker',
      'Menahan penerbitan seluruh SP2D kementerian pada KPPN tanpa menyerahkan data kepada aparat penegak hukum',
    ],
    correctIndex: 1,
    explanation:
      'UU Nomor 15 Tahun 2004 dan Pasal 8 ayat (3) UU Nomor 15 Tahun 2006 mewajibkan BPK segera melaporkan apabila dalam pemeriksaan ditemukan unsur pidana kepada instansi yang berwenang (aparat penegak hukum) sesuai ketentuan peraturan perundang-undangan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 3,
    question:
      'LHP BPK merekomendasikan penyetoran kembali kelebihan pembayaran belanja perjalanan dinas tahun anggaran lalu sebesar Rp18.500.000 oleh empat pegawai. Agar tindak lanjut rekomendasi dinilai "Sesuai dengan Rekomendasi" oleh BPK dalam tenggat 60 hari, bukti penyelesaian yang sah adalah...',
    options: [
      'Surat pernyataan kesanggupan mengangsur dari keempat pegawai tanpa adanya bukti penyetoran kas',
      'Pemotongan saldo Uang Persediaan tahun anggaran berjalan senilai Rp18.500.000 oleh Bendahara Pengeluaran',
      'Bukti Penerimaan Negara (BPN) ber-NTPN atas penyetoran Rp18.500.000 ke Kas Negara sebagai pengembalian belanja tahun anggaran yang lalu melalui MPN/SIMPONI',
      'Nota dinas permintaan maaf dari KPA yang ditembuskan kepada Inspektorat Jenderal tanpa setoran kas',
      'Penyesuaian nilai pagu DIPA tahun berjalan sebesar Rp18.500.000 agar kelebihan pembayaran tahun lalu dianggap impas',
    ],
    correctIndex: 2,
    explanation:
      'Pengembalian kelebihan pembayaran belanja tahun anggaran yang lalu harus disetor ke Kas Negara melalui mekanisme MPN/SIMPONI (akun penerimaan kembali belanja tahun anggaran yang lalu) dan dibuktikan dengan Bukti Penerimaan Negara (BPN) yang memuat NTPN sah serta diverifikasi sebagai bukti tindak lanjut LHP BPK.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 3,
    question:
      'Hasil audit BPK atas Laporan Keuangan suatu kementerian menunjukkan akun kas, belanja pegawai, belanja modal, aset tetap, dan kewajiban telah disajikan wajar sesuai SAP. Namun, pos persediaan barang untuk diserahkan kepada masyarakat senilai 8% dari total aset tidak didukung berita acara inventarisasi fisik dan salah dinilai secara material, meski dampaknya terisolasi (tidak pervasif) pada pos tersebut. Opini BPK yang paling tepat adalah...',
    options: [
      'Wajar Tanpa Pengecualian (WTP) karena 92% aset lainnya telah disajikan sesuai SAP',
      'Tidak Menyatakan Pendapat (TMP) karena setiap kekurangan stock opname otomatis menghalangi opini',
      'Tidak Wajar (TW) karena nilai kesalahan 8% otomatis menyebabkan seluruh laporan menyesatkan',
      'Wajar Dengan Pengecualian (WDP) karena terdapat salah saji atau ketidakcukupan bukti yang material namun tidak pervasif',
      'Opini Kinerja Efektif karena tujuan penyaluran bantuan kepada masyarakat telah terpenuhi',
    ],
    correctIndex: 3,
    explanation:
      'Opini Wajar Dengan Pengecualian (WDP / Qualified Opinion) diberikan apabila laporan keuangan menyajikan secara wajar sesuai SAP, kecuali untuk dampak hal-hal yang berhubungan dengan akun yang dikecualikan—yaitu ketika salah saji atau pembatasan bukti bersifat material tetapi tidak pervasif terhadap keseluruhan laporan keuangan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-03-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-03',
    tryoutNumber: 3,
    question:
      'Selama dua tahun berturut-turut, Inspektorat Jenderal dan BPK menemukan kelemahan berulang berupa keterlambatan penyetoran pajak hasil pemungutan UP dan adanya duplikasi kuitansi rapat pada satuan kerja. Rencana perbaikan paling komprehensif berbasis kerangka SPIP (PP Nomor 60 Tahun 2008) yang harus disusun Analis Pengelolaan Keuangan APBN adalah...',
    options: [
      'Memetakan risiko UP, menerapkan daftar periksa verifikasi dan cap lunas bukti asli, serta evaluasi berkala bersama APIP',
      'Menghapus seluruh mekanisme Uang Persediaan dan mengganti semua pengeluaran operasional kecil dengan mekanisme Tender terbuka',
      'Mengganti Bendahara Pengeluaran setiap dua bulan sekali tanpa mengubah prosedur verifikasi dokumen dan pencatatan pajak',
      'Meminta APIP mengambil alih penyusunan seluruh SPP dan penyetoran pajak satker agar tidak lagi muncul temuan audit',
      'Mengungkapkan kelemahan pengendalian pada CaLK tanpa melakukan perubahan prosedur operasional agar opini tetap WTP',
    ],
    correctIndex: 0,
    explanation:
      'Perbaikan temuan berulang membutuhkan penguatan unsur SPIP secara terintegrasi (PP Nomor 60 Tahun 2008): mengidentifikasi akar penyebab/risiko, memperbaiki kegiatan pengendalian (daftar periksa, pembatalan/cap bukti asli agar tidak diajukan ulang, rekonsiliasi pajak), serta pemantauan berkelanjutan untuk memastikan efektivitasnya.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 4: skb-apbn-04 — Penyelesaian Pembayaran APBN (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-04-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 1,
    question:
      'Berdasarkan PMK Nomor 62 Tahun 2023 tentang Perencanaan Anggaran, Pelaksanaan Anggaran, serta Akuntansi dan Pelaporan Keuangan, batas waktu paling lama bagi PPSPM untuk melakukan pengujian SPP beserta kelengkapannya hingga menerbitkan SPM-LS adalah...',
    options: [
      '2 hari kerja sejak SPP dan dokumen pendukung diterima lengkap',
      '3 hari kerja sejak SPP dan dokumen pendukung diterima lengkap',
      '4 hari kerja sejak SPP dan dokumen pendukung diterima lengkap',
      '5 hari kerja sejak SPP dan dokumen pendukung diterima lengkap',
      '10 hari kerja sejak SPP dan dokumen pendukung diterima lengkap',
    ],
    correctIndex: 3,
    explanation:
      'Menurut PMK Nomor 62 Tahun 2023, jangka waktu pengujian SPP dan penerbitan SPM oleh PPSPM paling lama: 2 hari kerja untuk SPM-UP/TUP, 3 hari kerja untuk SPM-PTUP, 4 hari kerja untuk SPM-GUP/GUP Nihil, dan 5 hari kerja untuk SPM-LS.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 1,
    question:
      'Dalam mekanisme pengelolaan Uang Persediaan pada akhir tahun anggaran atau ketika satuan kerja mempertanggungjawabkan realisasi belanja UP tanpa meminta pengisian kembali saldo kas UP ke rekening Bendahara Pengeluaran, dokumen pembayaran yang diterbitkan adalah...',
    options: [
      'SPM-GUP Nihil',
      'SPM-GUP Isi',
      'SPM-TUP Tunai',
      'SPM-LS Bendahara',
      'SPM-UP Awal Tahun',
    ],
    correctIndex: 0,
    explanation:
      'SPM-GUP Nihil diterbitkan untuk mempertanggungjawabkan/mengesahkan penggunaan Uang Persediaan yang telah dibelanjakan tanpa disertai pencairan dana pengisian kembali ke rekening Bendahara Pengeluaran, misalnya pada akhir tahun anggaran atau saat UP tidak lagi digulirkan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 2,
    question:
      'Satuan kerja Kementerian Koperasi membeli peralatan dokumentasi dari rekanan Pengusaha Kena Pajak (PKP) ber-NPWP melalui mekanisme SPM-LS dengan harga barang sebelum pajak (DPP) sebesar Rp40.000.000. Jika tarif PPN efektif sebesar 11% dan tarif PPh Pasal 22 atas pembelian barang sebesar 1,5% (PMK 59/PMK.03/2022), berapakah nilai bersih (netto) yang ditransfer ke rekening rekanan?',
    options: [
      'Rp38.800.000',
      'Rp39.400.000',
      'Rp40.000.000',
      'Rp43.800.000',
      'Rp44.400.000',
    ],
    correctIndex: 1,
    explanation:
      'Harga sebelum pajak (DPP) = Rp40.000.000. PPN (11% × Rp40.000.000) = Rp4.400.000, sehingga nilai tagihan bruto = Rp44.400.000. PPh Pasal 22 (1,5% × Rp40.000.000) = Rp600.000. Total pajak dipungut melalui SPM = Rp4.400.000 + Rp600.000 = Rp5.000.000. Nilai bersih diterima rekanan = Rp44.400.000 − Rp5.000.000 = Rp39.400.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 2,
    question:
      'Sebuah perusahaan penyelenggara acara (PT, berstatus PKP dan memiliki NPWP) menagih pembayaran jasa penyelenggaraan sosialisasi perkoperasian dengan nilai kontrak SUDAH TERMASUK PPN efektif 11% sebesar Rp55.500.000. Sesuai PMK 59/PMK.03/2022, jasa tersebut dikenai pemotongan PPh Pasal 23 sebesar 2% dari jumlah bruto tidak termasuk PPN. Berapakah jumlah PPh Pasal 23 yang dipotong dan nilai bersih yang diterima perusahaan?',
    options: [
      'PPh Pasal 23 sebesar Rp1.110.000 dan nilai bersih Rp48.890.000',
      'PPh Pasal 23 sebesar Rp1.000.000 dan nilai bersih Rp54.500.000',
      'PPh Pasal 23 sebesar Rp1.000.000 dan nilai bersih Rp49.000.000',
      'PPh Pasal 23 sebesar Rp750.000 dan nilai bersih Rp49.250.000',
      'PPh Pasal 23 sebesar Rp832.500 dan nilai bersih Rp49.167.500',
    ],
    correctIndex: 2,
    explanation:
      'Karena Rp55.500.000 sudah termasuk PPN 11%, maka DPP = (100 ÷ 111) × Rp55.500.000 = Rp50.000.000 dan PPN = Rp5.500.000. PPh Pasal 23 = 2% × Rp50.000.000 = Rp1.000.000. Nilai bersih yang diterima penyedia = Rp55.500.000 − Rp5.500.000 − Rp1.000.000 = Rp49.000.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 2,
    question:
      'Berdasarkan PMK Nomor 59/PMK.03/2022 mengenai tata cara perpajakan bagi Instansi Pemerintah, pernyataan yang paling akurat mengenai pengecualian pemungutan pajak pada belanja satuan kerja adalah...',
    options: [
      'Pembayaran jasa konsultan kepada PT sebesar Rp1.500.000 dibebaskan dari pemotongan PPh Pasal 23 karena di bawah batas Rp2.000.000',
      'Pembelian barang hingga Rp2.000.000 tidak termasuk PPN berarti transaksi tersebut bebas PPN sehingga PKP tidak perlu menerbitkan faktur pajak',
      'Pembelian barang menggunakan Kartu Kredit Pemerintah (KKP) tetap wajib dipungut PPN dan PPh Pasal 22 oleh Bendahara Pengeluaran',
      'Tarif PPh Pasal 22 atas belanja barang pemerintah dihitung dari total nilai transaksi sesudah ditambahkan PPN',
      'Pembayaran pengadaan barang menggunakan KKP atau pembayaran barang maksimal Rp2.000.000 tidak termasuk PPN (bukan terpecah) dikecualikan dari pemungutan PPN dan PPh Pasal 22 oleh Instansi Pemerintah',
    ],
    correctIndex: 4,
    explanation:
      'Sesuai PMK 59/PMK.03/2022, Instansi Pemerintah tidak memungut PPN dan PPh Pasal 22 atas pembayaran dengan Kartu Kredit Pemerintah (KKP) maupun pembayaran paling banyak Rp2.000.000 tidak termasuk PPN dan bukan pembayaran terpecah (PKP tetap memungut/menyetor PPN sendiri). Sebaliknya, PPh Pasal 23 tidak mengenal batas minimum Rp2.000.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 2,
    question:
      'Dalam ketentuan pengelolaan Uang Persediaan dan Tambahan Uang Persediaan pada PMK Nomor 62 Tahun 2023, syarat utama revolving GUP serta jangka waktu pertanggungjawaban TUP adalah...',
    options: [
      'GUP diajukan setelah UP terpakai minimal 80% setiap triwulan dan TUP dipertanggungjawabkan paling lama 3 bulan',
      'GUP diajukan kapan saja tanpa batas minimal pemakaian dan TUP boleh digulirkan otomatis setiap bulan tanpa setoran sisa',
      'GUP diajukan setelah UP terpakai minimal 25% dan sisa TUP wajib disetor paling lambat 14 hari kerja setelah kegiatan',
      'GUP diajukan apabila UP telah dipergunakan minimal 50% (minimal sekali sebulan) dan TUP dipertanggungjawabkan paling lama 1 bulan sejak SP2D TUP terbit',
      'GUP hanya dapat diajukan sekali pada akhir tahun dan TUP dipertanggungjawabkan bersamaan dengan penyusunan LKPP',
    ],
    correctIndex: 3,
    explanation:
      'Berdasarkan PMK Nomor 62 Tahun 2023, penggantian UP (GUP revolving) diajukan apabila dana UP telah dipergunakan paling sedikit 50% dan minimal 1 kali dalam 1 bulan, sedangkan TUP harus digunakan dan dipertanggungjawabkan paling lama 1 (satu) bulan sejak tanggal SP2D TUP diterbitkan (sisa TUP disetor maksimal 2 hari kerja setelah 1 bulan berakhir).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 3,
    question:
      'Dua hari setelah KPPN menerbitkan SP2D-LS untuk pembayaran pengadaan jasa desain publikasi senilai Rp65 juta, KPPN memberitahukan terjadinya Retur SP2D karena rekening bank penyedia berstatus pasif (dormant) sehingga dana kembali ke rekening penampungan retur. Langkah penyelesaian yang benar oleh satuan kerja adalah...',
    options: [
      'Menerbitkan SPP-LS dan SPM-LS baru dengan nomor tagihan berbeda agar dana segera cair ke rekening baru penyedia',
      'Membayarkan tagihan Rp65 juta tersebut menggunakan kas tunai Uang Persediaan lalu membiarkan dana retur mengendap di KPPN',
      'Meminta data rekening aktif yang sah dari penyedia, memperbaiki data supplier pada aplikasi SAKTI, lalu mengajukan permohonan pembayaran kembali retur SP2D ke KPPN beserta dokumen pendukung',
      'Menghapus catatan realisasi belanja pada modul GLP SAKTI dan meminta penyedia menagih ulang pada tahun anggaran berikutnya',
      'Memindahkan sementara dana retur dari KPPN ke rekening pribadi PPK untuk selanjutnya diserahkan tunai kepada penyedia',
    ],
    correctIndex: 2,
    explanation:
      'Saat terjadi Retur SP2D, dana berada di rekening penampungan retur BUN/KPPN dan belanja sudah tercatat. Satker dilarang menerbitkan SPM-LS baru untuk tagihan yang sama karena menimbulkan pembayaran ganda; satker wajib memperbaiki data rekening supplier yang aktif dan mengajukan surat permohonan pembayaran kembali (penyelesaian retur SP2D) ke KPPN.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 3,
    question:
      'Seorang pelaksana kegiatan membeli perlengkapan alat tulis kantor senilai Rp4.500.000 (sebelum PPN) dari satu toko PKP pada hari yang sama, lalu meminta pemilik toko menerbitkan tiga kuitansi terpisah masing-masing Rp1.500.000 agar tidak dikenai pemungutan PPN dan PPh Pasal 22 oleh Bendahara Pengeluaran. Mengapa Bendahara wajib menolak permintaan tersebut?',
    options: [
      'Karena seluruh transaksi pembelian ATK di atas Rp500.000 wajib diproses melalui mekanisme tender terbuka',
      'Karena kuitansi di bawah Rp2.000.000 tidak boleh dibiayai menggunakan dana Uang Persediaan satuan kerja',
      'Karena toko PKP dilarang menerbitkan lebih dari satu kuitansi kepada instansi pemerintah dalam satu bulan',
      'Karena pemungutan PPh Pasal 22 atas pembelian barang tidak memiliki batas pengecualian nominal sama sekali',
      'Karena pengecualian pajak maksimal Rp2.000.000 tidak berlaku bagi pembayaran yang dipecah-pecah dari satu transaksi',
    ],
    correctIndex: 4,
    explanation:
      'PMK Nomor 59/PMK.03/2022 secara tegas mensyaratkan bahwa pengecualian pemungutan PPN dan PPh Pasal 22 atas pembayaran paling banyak Rp2.000.000 tidak termasuk PPN hanya berlaku sepanjang bukan merupakan pembayaran yang dipecah-pecah dari suatu transaksi yang nilai sebenarnya lebih dari Rp2.000.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 3,
    question:
      'Pada hari kerja ke-15 sejak tanggal BAST, PPSPM menerima berkas SPP-LS pengadaan paket seminar kit senilai Rp85 juta. Saat pengujian kelengkapan bukti, PPSPM mendeteksi nomor faktur dan rincian item pada SPP-LS tersebut tumpang tindih dengan sebagian kuitansi yang telah masuk dalam pengajuan SPP-GUP pekan lalu. Keputusan yang paling tepat diambil PPSPM adalah...',
    options: [
      'Menolak dan mengembalikan SPP-LS kepada PPK untuk dilakukan verifikasi tuntas guna mencegah pembayaran ganda atas hak tagih yang sama',
      'Tetap menerbitkan SPM-LS pada hari itu juga agar batas waktu 17 hari kerja pada indikator IKPA tidak terlewati',
      'Memotong secara sepihak separuh nilai SPP-LS tanpa konfirmasi tertulis kepada PPK dan menerbitkan SPM-LS sisanya',
      'Menyetujui SPM-LS penuh dan meminta penyedia mengembalikan kelebihan dana secara tunai ke kas panitia acara',
      'Mengganti tanggal BAST menjadi dua minggu lebih lambat agar PPSPM memiliki waktu tambahan untuk memeriksa bukti',
    ],
    correctIndex: 0,
    explanation:
      'Pencegahan pembayaran ganda (double payment) merupakan pengendalian krusial dalam pengujian SPP oleh PPSPM sesuai PMK Nomor 62 Tahun 2023. Kepatuhan terhadap keabsahan hak tagih dan akuntabilitas keuangan negara wajib diprioritaskan di atas target kecepatan waktu 17 hari kerja, dan manipulasi tanggal BAST merupakan pelanggaran serius.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-04-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-04',
    tryoutNumber: 3,
    question:
      'Satuan kerja mencairkan SP2D-TUP sebesar Rp120 juta pada 4 Mei untuk membiayai bimbingan teknis koperasi di tiga kabupaten. Menjelang batas waktu 1 bulan pada 4 Juni, kegiatan di satu kabupaten batal akibat bencana alam sehingga realisasi yang sah hanya Rp95 juta dan tersisa Rp25 juta. Tindakan yang tepat dilakukan Bendahara Pengeluaran dan KPA adalah...',
    options: [
      'Menggunakan sisa Rp25 juta untuk membeli peralatan kantor yang belum direncanakan agar TUP terserap 100%',
      'Menyetorkan sisa TUP Rp25 juta ke Kas Negara paling lambat 2 hari kerja setelah batas 1 bulan berakhir dan mengajukan SPP/SPM-PTUP sebesar Rp95 juta',
      'Menggabungkan sisa Rp25 juta ke dalam saldo UP reguler tanpa menyetorkannya ke Kas Negara maupun melapor ke KPPN',
      'Menyimpan sisa Rp25 juta di brankas hingga bulan Agustus sambil menunggu penjadwalan ulang tanpa izin perpanjangan KPPN',
      'Mengajukan SPM-PTUP fiktif sebesar Rp120 juta terlebih dahulu agar terhindar dari surat teguran Kepala KPPN',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai PMK Nomor 62 Tahun 2023, dana TUP hanya boleh digunakan sesuai rincian rencana kegiatan yang disetujui KPPN dan dipertanggungjawabkan paling lama 1 bulan sejak SP2D TUP melalui SPM-PTUP. Sisa TUP yang tidak digunakan wajib disetor kembali ke Kas Negara paling lambat 2 hari kerja setelah batas 1 bulan berakhir.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 5: skb-apbn-05 — Analisis Kinerja Pelaksanaan Anggaran (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-05-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 1,
    question:
      'Berdasarkan Peraturan Direktur Jenderal Perbendaharaan Nomor PER-5/PB/2024 tentang Petunjuk Teknis Penilaian IKPA Belanja K/L, indikator yang termasuk dalam Aspek Kualitas Hasil Pelaksanaan Anggaran sekaligus memiliki bobot penilaian terbesar (25%) adalah...',
    options: [
      'Capaian Output',
      'Penyerapan Anggaran',
      'Deviasi Halaman III DIPA',
      'Belanja Kontraktual',
      'Pengelolaan UP dan TUP',
    ],
    correctIndex: 0,
    explanation:
      'Dalam PER-5/PB/2024, 8 indikator IKPA dibagi menjadi 3 aspek: Kualitas Perencanaan (Revisi DIPA 10%, Deviasi Halaman III DIPA 15%), Kualitas Implementasi (Penyerapan Anggaran 20%, Belanja Kontraktual 10%, Penyelesaian Tagihan 10%, Pengelolaan UP/TUP 10%, Dispensasi SPM sebagai pengurang), dan Kualitas Hasil yaitu Capaian Output dengan bobot terbesar 25%.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 1,
    question:
      'Dalam reformulasi penilaian Indikator Kinerja Pelaksanaan Anggaran (IKPA) berdasarkan PER-5/PB/2024, bagaimana perlakuan indikator Dispensasi SPM dalam perhitungan nilai akhir IKPA satuan kerja?',
    options: [
      'Diberikan bobot positif sebesar 5% apabila satuan kerja mengajukan dispensasi tepat pada bulan Desember',
      'Digabungkan dengan indikator Revisi DIPA sehingga keduanya memiliki total bobot positif 15%',
      'Tidak memiliki bobot penambah positif, melainkan berfungsi sebagai faktor pengurang nilai akhir IKPA apabila terdapat SPM yang mendapat dispensasi',
      'Hanya dihitung bagi satuan kerja yang memiliki pagu Belanja Modal di atas Rp10 miliar per tahun',
      'Otomatis menggugurkan seluruh nilai Capaian Output menjadi nol jika terdapat satu kali pengajuan dispensasi',
    ],
    correctIndex: 2,
    explanation:
      'Sesuai PER-5/PB/2024, tujuh indikator IKPA lainnya membentuk total bobot positif 100%, sedangkan indikator Dispensasi SPM tidak memiliki bobot positif (0%) dan berperan sebagai faktor pengurang nilai akhir IKPA ketika satuan kerja mengajukan dispensasi keterlambatan penyampaian SPM.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 2,
    question:
      'Hasil evaluasi IKPA suatu satuan kerja menurut bobot PER-5/PB/2024 menunjukkan skor: Revisi DIPA (10%) = 100; Deviasi Hal III DIPA (15%) = 80; Penyerapan Anggaran (20%) = 90; Belanja Kontraktual (10%) = 90; Penyelesaian Tagihan (10%) = 100; Pengelolaan UP/TUP (10%) = 80; dan Capaian Output (25%) = 96. Selain itu, satker dikenai pengurang indikator Dispensasi SPM sebesar 1,50 poin. Berapakah nilai akhir IKPA satker tersebut?',
    options: [
      '87,50',
      '88,00',
      '90,50',
      '91,00',
      '89,50',
    ],
    correctIndex: 4,
    explanation:
      'Nilai tertimbang 7 indikator: (10%×100) + (15%×80) + (20%×90) + (10%×90) + (10%×100) + (10%×80) + (25%×96) = 10,0 + 12,0 + 18,0 + 9,0 + 10,0 + 8,0 + 24,0 = 91,00. Setelah dikurangi faktor pengurang Dispensasi SPM sebesar 1,50 poin, nilai akhir IKPA = 91,00 − 1,50 = 89,50.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 2,
    question:
      'Pada bulan Agustus, Rencana Penarikan Dana (RPD) Belanja Barang pada Halaman III DIPA suatu satuan kerja ditetapkan sebesar Rp800.000.000, sedangkan realisasi penarikan aktual pada bulan tersebut sebesar Rp680.000.000. Berapakah besaran persentase deviasi relatif realisasi terhadap RPD pada jenis belanja tersebut?',
    options: [
      '12,0%',
      '15,0%',
      '17,6%',
      '20,0%',
      '85,0%',
    ],
    correctIndex: 1,
    explanation:
      'Selisih absolut antara realisasi dan RPD = |Rp680.000.000 − Rp800.000.000| = Rp120.000.000. Persentase deviasi relatif terhadap RPD = (Rp120.000.000 ÷ Rp800.000.000) × 100% = 15,0%. Deviasi yang tinggi di atas ambang batas toleransi (umumnya 5%) akan menurunkan skor indikator Deviasi Halaman III DIPA.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 2,
    question:
      'Selama satu semester, satuan kerja mengajukan 20 SPM-LS kontraktual non-belanja pegawai ke KPPN. Sebanyak 17 SPM disampaikan dalam rentang waktu paling lama 17 hari kerja sejak tanggal BAST/BAPP, sedangkan 3 SPM lainnya disampaikan pada hari kerja ke-19, ke-21, dan ke-24. Berapakah rasio ketepatan waktu pada indikator Penyelesaian Tagihan IKPA satker tersebut?',
    options: [
      '70%',
      '75%',
      '80%',
      '85%',
      '90%',
    ],
    correctIndex: 3,
    explanation:
      'Indikator Penyelesaian Tagihan mengukur rasio SPM-LS kontraktual non-belanja pegawai yang disampaikan tepat waktu (maksimal 17 hari kerja sejak tanggal BAST/BAPP) terhadap total SPM-LS kontraktual. Rasio tepat waktu = (17 ÷ 20) × 100% = 85%.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 2,
    question:
      'Dalam program penguatan koperasi modern di Kementerian Koperasi, ditetapkan dua ukuran kinerja: (1) terselenggaranya bimbingan teknis digitalisasi tata kelola bagi 150 koperasi, dan (2) meningkatnya rata-rata omzet usaha serta rasio kesehatan koperasi binaan sebesar 20% dalam dua tahun. Klasifikasi yang tepat atas kedua ukuran kinerja tersebut adalah...',
    options: [
      'Ukuran (1) adalah Output (Keluaran) yang dipantau pada Capaian RO IKPA, sedangkan ukuran (2) adalah Outcome (Hasil/Manfaat)',
      'Ukuran (1) adalah Input (Masukan), sedangkan ukuran (2) adalah Output (Keluaran) bulanan satker',
      'Keduanya merupakan indikator Penyerapan Anggaran karena diukur secara langsung dari nilai SP2D',
      'Ukuran (1) adalah Outcome jangka pendek, sedangkan ukuran (2) adalah Output operasional DIPA',
      'Keduanya termasuk komponen Deviasi Halaman III DIPA pada Aspek Kualitas Perencanaan',
    ],
    correctIndex: 0,
    explanation:
      'Output (Keluaran/Rincian Output) adalah barang atau jasa langsung yang dihasilkan dari pelaksanaan kegiatan anggaran (150 koperasi mengikuti bimtek), sedangkan Outcome (Hasil) adalah manfaat atau perubahan kondisi yang terwujud setelah output dimanfaatkan (kenaikan omzet dan rasio kesehatan koperasi).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 3,
    question:
      'Pada akhir Triwulan III, suatu satuan kerja mencatat penyerapan anggaran sebesar 88% (melampaui target triwulanan), tetapi Progres Capaian Rincian Output (PCRO) fisik baru mencapai 42% karena sebagian besar realisasi kas masih berupa pembayaran uang muka kontrak yang pekerjaannya tersendat. Simpulan analisis dan tindak lanjut paling tepat bagi Analis Pengelolaan Keuangan APBN adalah...',
    options: [
      'Kinerja pelaksanaan anggaran sudah sangat baik karena penyerapan 88% menandakan target program hampir selesai',
      'Melaporkan PCRO sebesar 88% mengikuti persentase realisasi kas agar skor Capaian Output tidak anomali',
      'Menghentikan seluruh pengawasan proyek karena kas sudah terserap dan risiko kini sepenuhnya milik KPPN',
      'Menyarankan pengurangan target volume output secara sepihak pada akhir tahun tanpa revisi resmi agar capaian menjadi 100%',
      'Mengidentifikasi kesenjangan antara serapan kas dan progres fisik, memantau ketat risiko wanprestasi/pekerjaan lintas tahun bersama PPK, serta memverifikasi progres fisik secara objektif',
    ],
    correctIndex: 4,
    explanation:
      'Penyerapan kas yang tinggi belum tentu mencerminkan efektivitas kinerja bila tidak diikuti capaian fisik/output yang sepadan. Analis Pengelolaan Keuangan APBN harus mendeteksi anomali realisasi vs output, mendorong percepatan penyelesaian kontrak serta mitigasi risiko wanprestasi bersama PPK, dan menjaga integritas pelaporan PCRO berdasarkan bukti fisik aktual.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 3,
    question:
      'Selama tiga tahun anggaran terakhir, sekitar 55% belanja barang kontraktual dan belanja modal satuan kerja baru cair pada bulan November–Desember (pola penumpukan akhir tahun/back-loading), sehingga skor Penyerapan Anggaran, Belanja Kontraktual, dan Deviasi Halaman III DIPA selalu rendah. Strategi perbaikan struktural paling efektif adalah...',
    options: [
      'Mengalihkan seluruh pengadaan paket besar menjadi pembelian tunai melalui Uang Persediaan pada bulan Januari',
      'Melaksanakan proses pengadaan dini/pra-DIPA sebelum tahun anggaran berjalan, menyusun RPD Halaman III DIPA selaras jadwal pengadaan, serta memantau akselerasi pendaftaran kontrak sejak Triwulan I',
      'Menetapkan RPD Halaman III DIPA nol rupiah pada Triwulan I hingga III dan menumpuk seluruh rencana penarikan di bulan Desember',
      'Mengajukan dispensasi penyampaian SPM ke Kementerian Keuangan setiap bulan Desember agar seluruh tagihan tetap terbayar',
      'Menunda seluruh pembayaran gaji pegawai hingga akhir tahun untuk menyeimbangkan kurva penyerapan anggaran',
    ],
    correctIndex: 1,
    explanation:
      'Penumpukan belanja di akhir tahun (back-loading) diatasi secara struktural dengan pengadaan dini/pra-DIPA (segera setelah pagu alokasi/DIPA diterima), pendaftaran kontrak di awal tahun untuk mendongkrak indikator Belanja Kontraktual dan Penyerapan Anggaran, serta menyelaraskan RPD Halaman III DIPA dengan kalender pelaksanaan riil.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 3,
    question:
      'Pada awal Triwulan II, jadwal pelaksanaan pelatihan koperasi senilai Rp900 juta bergeser dari Mei ke Agustus karena penyesuaian kalender daerah. Pimpinan unit ragu melakukan pemutakhiran RPD pada Halaman III DIPA di awal triwulan karena khawatir memperburuk skor indikator Revisi DIPA. Penjelasan teknis yang benar berdasarkan petunjuk teknis IKPA adalah...',
    options: [
      'Kekhawatiran pimpinan benar karena setiap pemutakhiran Halaman III DIPA langsung memotong skor Revisi DIPA sebesar 50%',
      'Halaman III DIPA tidak boleh diubah sepanjang tahun anggaran setelah disahkan pada bulan Desember tahun sebelumnya',
      'Pemutakhiran RPD awal triwulan tidak menjadi penalti Revisi DIPA dan justru menjaga skor Deviasi Halaman III DIPA',
      'Sebaiknya kegiatan tetap dipaksakan dibayar pada bulan Mei meski pelatihan baru dilaksanakan pada bulan Agustus',
      'Pemutakhiran Halaman III DIPA hanya dapat dilakukan oleh BPK setelah hasil pemeriksaan semester I diterbitkan',
    ],
    correctIndex: 2,
    explanation:
      'Sesuai ketentuan IKPA (PER-5/PB/2024), pemutakhiran RPD Halaman III DIPA pada periode pemutakhiran awal triwulan yang diperkenankan (10 hari kerja pertama awal triwulan) bukan merupakan objek penalti indikator Revisi DIPA, melainkan instrumen resmi untuk meminimalkan deviasi kas dan mengamankan indikator Deviasi Halaman III DIPA yang berbobot 15%.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-05-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-05',
    tryoutNumber: 3,
    question:
      'Kegiatan sertifikasi kompetensi pengawas koperasi memiliki pagu Rp500 juta dengan target 100 peserta. Melalui metode blended learning dan e-purchasing, seluruh 100 peserta berhasil tersertifikasi (output 100%) dengan realisasi biaya hanya Rp440 juta sehingga terdapat sisa efisiensi Rp60 juta. Analisis kinerja dan pengelolaan sisa pagu yang paling akuntabel adalah...',
    options: [
      'Kinerja dinilai gagal karena penyerapan hanya 88% sehingga sisa Rp60 juta harus segera dibelanjakan untuk jamuan rapat nonprioritas',
      'Sisa Rp60 juta langsung ditarik tunai oleh Bendahara sebagai insentif tambahan panitia tanpa dasar DIPA',
      'Target output dilaporkan hanya 88 peserta agar persentase output selaras secara matematis dengan persentase penyerapan 88%',
      'Kegiatan dinilai efektif dan efisien; sisa pagu Rp60 juta dilaporkan sebagai efisiensi anggaran atau direalokasi melalui revisi anggaran resmi untuk mendukung keluaran prioritas lain yang sah',
      'Sisa pagu Rp60 juta wajib dipindahkan ke rekening koperasi peserta sebagai hibah langsung tanpa melalui mekanisme revisi',
    ],
    correctIndex: 3,
    explanation:
      'Tercapainya 100% target output dengan biaya 12% lebih rendah menunjukkan efektivitas dan efisiensi pelaksanaan anggaran. Sisa pagu efisiensi tidak boleh dihabiskan secara dipaksakan (spending for the sake of spending), melainkan dicatat sebagai efisiensi atau direalokasi secara sah melalui mekanisme revisi anggaran sesuai kewenangan.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 6: skb-apbn-06 — Perencanaan Pelaksanaan Anggaran (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-06-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 1,
    question:
      'Dalam Bagan Akun Standar (BAS) pengelolaan anggaran belanja pemerintah pusat pada satuan kerja Kementerian/Lembaga, kelompok akun 2 digit yang secara berturut-turut menunjukkan Belanja Pegawai, Belanja Barang, Belanja Modal, dan Belanja Bantuan Sosial adalah...',
    options: [
      '41, 42, 43, dan 47',
      '50, 51, 52, dan 55',
      '51, 52, 53, dan 57',
      '52, 53, 54, dan 58',
      '61, 62, 63, dan 67',
    ],
    correctIndex: 2,
    explanation:
      'Dalam Bagan Akun Standar (BAS) APBN, kode kelompok akun belanja K/L meliputi: 51 (Belanja Pegawai), 52 (Belanja Barang), 53 (Belanja Modal), dan 57 (Belanja Bantuan Sosial). Kode kepala 4 merupakan Pendapatan, sedangkan kepala 6 merupakan Transfer ke Daerah.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 1,
    question:
      'Dokumen penjabaran rinci dari Daftar Isian Pelaksanaan Anggaran (DIPA) hingga tingkat komponen, subkomponen, akun, dan detail biaya yang ditetapkan oleh Kuasa Pengguna Anggaran (KPA) sebagai pedoman operasional pelaksanaan kegiatan harian satuan kerja disebut...',
    options: [
      'Kerangka Ekonomi Makro dan Pokok-Pokok Kebijakan Fiskal (KEM-PPKF)',
      'Rencana Pembangunan Jangka Menengah Nasional (RPJMN)',
      'Laporan Pertanggungjawaban (LPJ) Bendahara',
      'Surat Perintah Pencairan Dana (SP2D)',
      'Petunjuk Operasional Kegiatan (POK)',
    ],
    correctIndex: 4,
    explanation:
      'Petunjuk Operasional Kegiatan (POK) adalah dokumen yang memuat uraian rencana kerja dan biaya secara detail sampai tingkat item kegiatan/akun sebagai penjabaran DIPA yang ditetapkan oleh KPA sebagai pedoman operasional pelaksanaan anggaran di satuan kerja.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 2,
    question:
      'Mengacu pada pembagian kewenangan revisi anggaran dalam PMK Nomor 62 Tahun 2023, jenis perubahan anggaran yang termasuk kewenangan Kuasa Pengguna Anggaran (KPA) melalui mekanisme revisi POK tanpa harus diajukan ke Direktorat Jenderal Anggaran (DJA) adalah...',
    options: [
      'Penambahan pagu total anggaran kementerian akibat Anggaran Belanja Tambahan (ABT)',
      'Pergeseran pagu anggaran antar-unit eselon I atau antar-program dalam satu kementerian',
      'Pembukaan blokir anggaran yang kewenangan pencantuman catatannya ditetapkan oleh DJA pusat',
      'Pergeseran rincian biaya dalam satu Rincian Output dan satu jenis belanja yang tidak mengubah pagu jenis belanja DIPA',
      'Pergeseran pagu dari Belanja Modal (53) menjadi Belanja Pegawai (51) lintas satuan kerja',
    ],
    correctIndex: 3,
    explanation:
      'Sesuai PMK Nomor 62 Tahun 2023, KPA berwenang melakukan revisi POK untuk pergeseran anggaran pada tingkat detail/komponen dalam satu output (RO) dan satu jenis belanja yang tidak mengakibatkan perubahan pagu jenis belanja maupun substansi yang dikunci dalam DIPA. Perubahan pagu total, lintas program/eselon I, atau pembukaan blokir pusat merupakan kewenangan DJA.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 2,
    question:
      'Pada Halaman IV.A DIPA suatu satuan kerja terdapat catatan blokir (tanda bintang) senilai Rp350 juta pada kegiatan pengembangan sistem informasi koperasi karena dokumen TOR, RAB, dan hasil reviu APIP belum lengkap. Konsekuensi hukum dan operasional dari catatan blokir tersebut adalah...',
    options: [
      'Dana Rp350 juta tersebut tidak dapat dicairkan/dibebankan sebelum syarat kelengkapan dipenuhi dan revisi pembukaan blokir disahkan pejabat berwenang',
      'Satker tetap dapat mencairkan maksimal 50% dari dana Rp350 juta menggunakan UP sambil melengkapi dokumen',
      'Dana Rp350 juta otomatis hangus pada akhir Triwulan I apabila TOR belum ditandatangani KPA',
      'KPPN berwenang langsung memindahkan dana yang diblokir ke akun belanja pegawai tanpa usulan revisi satker',
      'PPK boleh langsung menandatangani kontrak dan menerbitkan SPP-LS karena pagu total DIPA sudah tercantum',
    ],
    correctIndex: 0,
    explanation:
      'Anggaran yang dicantumkan catatan blokir pada Halaman IV.A DIPA belum dapat direalisasikan/dicairkan hingga satuan kerja melengkapi persyaratan yang diminta dan mengajukan revisi pembukaan blokir sesuai kewenangan (DJA/Kanwil DJPb sesuai ketentuan PMK Nomor 62 Tahun 2023).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 2,
    question:
      'Pagu Belanja Barang (52) suatu satuan kerja sebesar Rp1.200.000.000 direncanakan dalam Halaman III DIPA untuk: (a) operasional rutin Rp40.000.000 per bulan (Januari–Desember); (b) Diklat Koperasi Tahap I pada Maret Rp180.000.000; (c) Diklat Koperasi Tahap II pada Juni Rp240.000.000; (d) Rapat Koordinasi Nasional pada September Rp180.000.000; dan (e) Evaluasi Akhir Tahun pada November Rp120.000.000. Berapakah rencana penarikan dana (RPD) kumulatif Belanja Barang sampai akhir Triwulan II (Januari–Juni) dan persentasenya terhadap total pagu?',
    options: [
      'Rp600.000.000 atau 50,0%',
      'Rp660.000.000 atau 55,0%',
      'Rp540.000.000 atau 45,0%',
      'Rp720.000.000 atau 60,0%',
      'Rp420.000.000 atau 35,0%',
    ],
    correctIndex: 1,
    explanation:
      'RPD kumulatif Januari–Juni (Triwulan II) terdiri atas: operasional rutin 6 bulan (6 × Rp40.000.000 = Rp240.000.000) + Diklat Tahap I Maret (Rp180.000.000) + Diklat Tahap II Juni (Rp240.000.000) = Rp660.000.000. Persentase terhadap total pagu = (Rp660.000.000 ÷ Rp1.200.000.000) × 100% = 55,0%.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 2,
    question:
      'Dalam penyusunan Rencana Anggaran Biaya (RAB) dan pelaksanaan kegiatan mengacu pada Peraturan Menteri Keuangan tentang Standar Biaya Masukan (SBM), perbedaan prinsip antara satuan biaya yang berfungsi sebagai "batas tertinggi" dan yang berfungsi sebagai "estimasi" adalah...',
    options: [
      'Satuan biaya batas tertinggi boleh dilampaui dengan izin KPA, sedangkan satuan biaya estimasi tidak pernah boleh dilampaui',
      'Satuan biaya batas tertinggi hanya berlaku bagi belanja modal, sedangkan estimasi khusus untuk gaji pokok ASN',
      'Batas tertinggi tidak boleh dilampaui, sedangkan estimasi boleh dilampaui sesuai harga pasar wajar dan bukti riil',
      'Keduanya bersifat indikatif semata sehingga pelaksana kegiatan bebas menetapkan tarif honorarium di atas standar SBM',
      'Satuan biaya estimasi tidak memerlukan bukti pertanggungjawaban kuitansi karena sudah disetujui dalam DIPA',
    ],
    correctIndex: 2,
    explanation:
      'Dalam PMK tentang Standar Biaya Masukan (SBM), satuan biaya yang berfungsi sebagai batas tertinggi (misalnya honorarium narasumber dan uang harian perjalanan dinas) tidak dapat dilampaui, sedangkan satuan biaya yang berfungsi sebagai estimasi dapat dilampaui apabila harga pasar/kebutuhan riil lebih tinggi dengan prinsip kewajaran, ketersediaan pagu, dan pertanggungjawaban sesuai ketentuan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 3,
    question:
      'Kementerian Koperasi merencanakan pengadaan 200 unit mesin pengolah biji kopi seharga Rp15 juta per unit (total Rp3 miliar) yang sejak perencanaan memang ditujukan untuk diserahkan kepemilikannya kepada koperasi produsen binaan, bukan digunakan atau dicatat sebagai aset tetap/BMN kementerian. Penganggaran yang tepat menurut Bagan Akun Standar adalah...',
    options: [
      'Belanja Barang untuk Diserahkan kepada Masyarakat/Pemda (kelompok akun 526xxx pada Belanja Barang)',
      'Belanja Modal Peralatan dan Mesin (kelompok akun 532xxx) karena harga satuannya melampaui batas kapitalisasi aset tetap',
      'Belanja Pegawai (kelompok akun 512xxx) karena pengadaan dilakukan oleh tim pendamping ASN kementerian',
      'Pembiayaan Investasi Permanen (kelompok akun 72xxxx) karena mesin bersifat produktif bagi koperasi',
      'Belanja Pemeliharaan Gedung dan Bangunan (kelompok akun 523xxx) karena mesin dipasang di gudang koperasi',
    ],
    correctIndex: 0,
    explanation:
      'Berdasarkan ketentuan klasifikasi akun BAS dan SAP, pengadaan barang yang sejak awal direncanakan untuk diserahkan kepada masyarakat/koperasi (bukan menjadi Aset Tetap/BMN pemerintah) dianggarkan pada Belanja Barang untuk Diserahkan kepada Masyarakat/Pemda (akun 526xxx), bukan Belanja Modal (53).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 3,
    question:
      'Pada awal tahun anggaran, Kementerian Keuangan menerapkan kebijakan pencadangan anggaran (automatic adjustment) sebesar 5% dari pagu belanja non-pegawai suatu satuan kerja (Rp200 juta dari pagu Rp4 miliar). Manakah jenis kegiatan yang paling tepat diusulkan Analis Pengelolaan Keuangan APBN sebagai objek blokir automatic adjustment?',
    options: [
      'Tagihan langganan listrik, air, dan internet operasional gedung pelayanan publik',
      'Kontrak pengadaan perangkat jaringan yang telah ditandatangani dan sedang berjalan sejak Januari',
      'Pembayaran gaji dan tunjangan kinerja aparatur sipil negara pada satuan kerja tersebut',
      'Belanja perjalanan dinas, rapat koordinasi, atau paket kegiatan nonprioritas yang belum berkontrak dan bukan belanja mengikat',
      'Belanja bantuan operasional mendesak yang menjadi prioritas langsung arahan Presiden dan sedang disalurkan',
    ],
    correctIndex: 3,
    explanation:
      'Dalam kebijakan automatic adjustment (pencadangan blokir anggaran sementara), satuan kerja diarahkan memprioritaskan pemblokiran pada belanja nonprioritas yang belum berkontrak/belum direalisasikan (seperti perjalanan dinas, paket rapat, honorarium non-esensial) serta menghindari pemblokiran belanja pegawai, belanja operasional mengikat, dan komitmen yang sudah berkontrak.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 3,
    question:
      'Pada awal Oktober, satuan kerja memiliki sisa pagu Belanja Modal (53) Rp150 juta hasil efisiensi tender, sementara Belanja Barang (52) untuk perbaikan darurat atap ruang arsip kekurangan Rp100 juta. Kepala Bagian meminta KPA langsung menggeser Rp100 juta dari akun 53 ke akun 52 melalui revisi POK internal hari itu juga. Mengapa permintaan tersebut tidak dapat langsung dilakukan melalui revisi POK KPA?',
    options: [
      'Karena seluruh sisa efisiensi tender Belanja Modal wajib ditarik tunai oleh Bendahara sebagai dana cadangan kantor',
      'Karena revisi anggaran pada bulan Oktober dilarang sama sekali dalam seluruh ketentuan APBN',
      'Karena perbaikan atap gedung arsip selalu diklasifikasikan sebagai Belanja Bantuan Sosial (57)',
      'Karena KPA hanya berwenang melakukan revisi apabila pagu total kementerian bertambah',
      'Karena pergeseran antar-jenis belanja mengubah struktur DIPA sehingga wajib melalui revisi DIPA sesuai kewenangan',
    ],
    correctIndex: 4,
    explanation:
      'Revisi POK kewenangan KPA hanya berlaku untuk pergeseran dalam satu jenis belanja dan tidak mengubah pagu jenis belanja di DIPA. Pergeseran lintas jenis belanja (dari Belanja Modal 53 ke Belanja Barang 52) wajib melalui prosedur revisi DIPA ke Kanwil DJPb atau DJA sesuai kewenangan pada PMK Nomor 62 Tahun 2023 sebelum batas akhir revisi anggaran.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-06-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-06',
    tryoutNumber: 3,
    question:
      'DIPA tahun anggaran berikutnya telah diterima satuan kerja pada awal Desember tahun berjalan. Untuk mempercepat kinerja penyerapan Triwulan I tanpa melanggar asas tahunan APBN, tindakan persiapan yang SAH dilakukan satuan kerja pada bulan Desember tersebut adalah...',
    options: [
      'Mencairkan Uang Persediaan tahun anggaran berikutnya pada pertengahan Desember agar siap dibelanjakan pada 2 Januari',
      'Menetapkan pejabat perbendaharaan, menyusun POK/RPD, mengumumkan RUP, dan melaksanakan tender dini pra-DIPA',
      'Membayar uang muka kepada penyedia menggunakan DIPA tahun anggaran berikutnya sebelum tanggal 1 Januari',
      'Memindahkan seluruh sisa kas UP tahun berjalan ke tahun anggaran berikutnya agar tidak perlu menyetor ke Kas Negara',
      'Menerbitkan BAST lebih awal di bulan Desember atas pekerjaan yang baru akan dimulai pada bulan Februari tahun depan',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai kalender perencanaan pelaksanaan anggaran dalam PMK Nomor 62 Tahun 2023 dan regulasi PBJ, pada bulan Desember setelah DIPA diterima, satker sah menetapkan pejabat perbendaharaan, menyusun POK/RPD, mengumumkan RUP, dan menyelenggarakan tender dini (pra-DIPA), namun pengikatan/pencairan dana beban DIPA baru tetap mematuhi asas tahunan (mulai 1 Januari tahun anggaran berkenaan).',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 7: skb-apbn-07 — Penatausahaan Penerimaan dan Pengeluaran Negara (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-07-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 1,
    question:
      'Dalam penatausahaan pembukuan Bendahara Pengeluaran menurut PMK Nomor 162/PMK.05/2013 jo. PMK Nomor 230/PMK.05/2016, fungsi utama Buku Kas Umum (BKU) dibandingkan Buku-Buku Pembantu adalah...',
    options: [
      'Mencatat khusus transaksi pemungutan dan penyetoran pajak negara saja tanpa mencatat belanja UP',
      'Mencatat seluruh transaksi penerimaan dan pengeluaran kas yang dikelola bendahara secara kronologis sebelum dirinci menurut jenisnya pada buku-buku pembantu',
      'Menggantikan fungsi Neraca dan Laporan Operasional dalam Laporan Keuangan Kementerian/Lembaga',
      'Mencatat daftar aset tetap milik negara beserta perhitungan penyusutannya setiap semester',
      'Menjadi dokumen tunggal untuk melakukan penarikan dana langsung dari Rekening Kas Umum Negara di Bank Indonesia',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai PMK 162/PMK.05/2013 jo. PMK 230/PMK.05/2016, Buku Kas Umum (BKU) mencatat seluruh transaksi penerimaan dan pengeluaran yang melalui bendahara secara kronologis, kemudian dirinci lebih lanjut ke dalam buku-buku pembantu (seperti Buku Pembantu Kas Tunai, Bank, UP, TUP, LS Bendahara, dan Pajak).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 1,
    question:
      'Pada saat Bendahara menyetorkan Penerimaan Negara Bukan Pajak (PNBP) atau pengembalian belanja ke Kas Negara melalui sistem billing SIMPONI dan Modul Penerimaan Negara (MPN) pada bank/pos persepsi, kode unik yang tercantum pada Bukti Penerimaan Negara (BPN) sebagai tanda sah dana telah masuk ke Kas Negara adalah...',
    options: [
      'Nomor Registrasi Kontrak (NRK)',
      'Nomor Pokok Wajib Pajak (NPWP)',
      'Nomor Induk Berusaha (NIB)',
      'Nomor Surat Perintah Membayar (SPM)',
      'Nomor Transaksi Penerimaan Negara (NTPN)',
    ],
    correctIndex: 4,
    explanation:
      'Setiap penyetoran penerimaan negara melalui SIMPONI/MPN pada bank/pos persepsi yang berhasil divalidasi oleh sistem perbendaharaan negara menghasilkan Nomor Transaksi Penerimaan Negara (NTPN) pada Bukti Penerimaan Negara (BPN) sebagai bukti sah pelunasan ke Kas Negara.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 2,
    question:
      'Mengacu pada ketentuan penatausahaan bendahara dalam PMK Nomor 162/PMK.05/2013 jo. PMK Nomor 230/PMK.05/2016, frekuensi minimal pemeriksaan kas oleh KPA (atau PPK atas nama KPA) dan tenggat waktu penyampaian LPJ Bendahara bulanan ke KPPN adalah...',
    options: [
      'Pemeriksaan kas minimal sekali setiap triwulan dan LPJ disampaikan paling lambat akhir bulan berikutnya',
      'Pemeriksaan kas minimal sekali setahun dan LPJ disampaikan paling lambat tanggal 15 bulan berikutnya',
      'Pemeriksaan kas minimal sekali dalam satu bulan dan LPJ disampaikan paling lambat tanggal 10 bulan berikutnya (atau hari kerja sebelumnya jika libur)',
      'Pemeriksaan kas minimal dua kali sepekan dan LPJ disampaikan paling lambat tanggal 5 bulan berikutnya',
      'Pemeriksaan kas hanya dilakukan saat pergantian bendahara dan LPJ disampaikan setiap semester',
    ],
    correctIndex: 2,
    explanation:
      'PMK Nomor 162/PMK.05/2013 menetapkan bahwa KPA (atau PPK atas nama KPA) wajib melakukan pemeriksaan kas kepada Bendahara paling sedikit 1 (satu) kali dalam 1 (satu) bulan (serta saat pergantian bendahara) yang dituangkan dalam Berita Acara Pemeriksaan Kas dan Register Penutupan Kas, dan LPJ Bendahara wajib disampaikan ke KPPN paling lambat tanggal 10 bulan berikutnya (hari kerja sebelumnya bila libur).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 2,
    question:
      'Saldo awal UP Bendahara Pengeluaran pada 1 April sebesar Rp100.000.000 (terdiri atas saldo bank Rp85.000.000 dan kas tunai di brankas Rp15.000.000). Selama April terjadi transaksi: (1) penarikan tunai dari bank ke brankas Rp20.000.000; (2) pembayaran tunai ATK dan konsumsi rapat Rp22.000.000; (3) pembayaran tunai jasa perbaikan komputer bruto Rp10.000.000 dengan pemotongan PPh Pasal 23 sebesar 2% (Rp200.000) yang hingga akhir April belum disetor ke Kas Negara. Berapakah saldo kas tunai yang seharusnya ada di brankas dan total saldo BKU pada 30 April?',
    options: [
      'Kas tunai Rp3.200.000 dan total saldo BKU Rp68.200.000',
      'Kas tunai Rp3.000.000 dan total saldo BKU Rp68.000.000',
      'Kas tunai Rp3.200.000 dan total saldo BKU Rp68.000.000',
      'Kas tunai Rp13.000.000 dan total saldo BKU Rp78.000.000',
      'Kas tunai Rp2.800.000 dan total saldo BKU Rp67.800.000',
    ],
    correctIndex: 0,
    explanation:
      'Penarikan tunai Rp20.000.000 adalah mutasi internal (bank turun menjadi Rp65.000.000; tunai naik menjadi Rp35.000.000; saldo BKU tetap). Setelah bayar tunai ATK Rp22.000.000 dan jasa bruto Rp10.000.000 dengan pungutan PPh 23 Rp200.000 (kas tunai keluar bersih Rp9.800.000): saldo kas tunai = Rp35.000.000 − Rp22.000.000 − Rp9.800.000 = Rp3.200.000. Total saldo BKU = Bank Rp65.000.000 + Tunai Rp3.200.000 = Rp68.200.000 (terdiri atas sisa UP Rp68.000.000 dan saldo Buku Pembantu Pajak Rp200.000).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 2,
    question:
      'Per 30 Juni, Buku Pembantu Bank Bendahara Pengeluaran menunjukkan saldo Rp54.500.000, sedangkan rekening koran bank menunjukkan saldo Rp59.750.000. Hasil penelusuran menemukan: (1) terdapat pembayaran transfer ATK kepada rekanan sebesar Rp5.000.000 yang telah dicatat keluar di BKU pada 30 Juni namun baru didebet oleh bank pada 1 Juli; dan (2) terdapat jasa giro bank sebesar Rp250.000 yang masuk pada 30 Juni dan belum dibukukan Bendahara. Berapakah saldo bank yang benar setelah rekonsiliasi dan bagaimana perlakuan jasa giro tersebut?',
    options: [
      'Saldo benar Rp59.500.000 dan jasa giro Rp250.000 ditambahkan ke saldo Uang Persediaan satker',
      'Saldo benar Rp54.250.000 dan jasa giro Rp250.000 dibagikan sebagai tambahan kas operasional bendahara',
      'Saldo benar Rp59.750.000 dan transaksi transfer Rp5.000.000 dihapus dari pembukuan bulan Juni',
      'Saldo benar Rp54.750.000 dan jasa giro Rp250.000 dibukukan lalu disetor ke Kas Negara sebagai PNBP',
      'Saldo benar Rp49.500.000 dan jasa giro Rp250.000 dibiarkan di rekening bank untuk menutup biaya administrasi',
    ],
    correctIndex: 3,
    explanation:
      'Rekonsiliasi sisi Buku Bank: Rp54.500.000 + jasa giro Rp250.000 = Rp54.750.000. Rekonsiliasi sisi Rekening Koran: Rp59.750.000 − transfer dalam proses kliring Rp5.000.000 = Rp54.750.000. Jasa giro dari rekening pemerintah merupakan PNBP yang wajib dibukukan dan disetor ke Kas Negara.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 2,
    question:
      'Bendahara Penerimaan pada unit pelayanan Kementerian Koperasi memungut PNBP sesuai tarif peraturan pemerintah. Prinsip penatausahaan dan penyetoran yang wajib dipatuhi Bendahara Penerimaan adalah...',
    options: [
      'Menyimpan seluruh penerimaan PNBP pada rekening pribadi terlebih dahulu hingga mencapai Rp50 juta baru disetor',
      'Menyetorkan penuh seluruh PNBP ke Kas Negara paling lambat hari kerja berikutnya, membukukan di BKU, dan melaporkan LPJ',
      'Memotong langsung 20% dari setiap penerimaan PNBP untuk membiayai honorarium tim pemungut sebelum disetor',
      'Menunda penyetoran PNBP hingga akhir tahun anggaran agar tidak menambah frekuensi transaksi pada MPN',
      'Mencatat penerimaan PNBP sebagai pengurang akun Belanja Barang pada DIPA satuan kerja',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai UU Nomor 1 Tahun 2004, UU Nomor 9 Tahun 2018 tentang PNBP, dan PMK 162/PMK.05/2013, Bendahara Penerimaan wajib menyetor penuh seluruh penerimaan negara ke Kas Negara segera (hari yang sama atau paling lambat hari kerja berikutnya sesuai ketentuan), tidak menampungnya di rekening pribadi, serta membukukan dan melaporkannya melalui LPJ Bendahara Penerimaan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 3,
    question:
      'Pada Jumat pukul 15.00, Bendahara Pengeluaran masih memegang uang tunai Uang Persediaan sebesar Rp72 juta di brankas kantor karena kegiatan bimbingan teknis yang direncanakan hari itu ditunda ke pekan depan. Mengacu pada ketentuan pengendalian kas tunai bendahara (batas maksimal kas tunai di brankas akhir hari kerja sebesar Rp50 juta), tindakan yang paling tepat dilakukan adalah...',
    options: [
      'Membawa pulang kelebihan uang tunai Rp22 juta ke rumah Bendahara agar saldo di brankas kantor tepat Rp50 juta',
      'Menitipkan kelebihan Rp22 juta ke rekening tabungan pribadi Kepala Bagian Keuangan sampai hari Senin',
      'Membagi uang tunai Rp72 juta ke dalam dua laci meja pegawai yang berbeda agar tampak di bawah Rp50 juta',
      'Membelanjakan segera Rp22 juta untuk membeli persediaan ATK tanpa permintaan PPK agar kas tunai berkurang',
      'Menyetorkan kelebihan kas tunai ke rekening resmi Bendahara di bank agar saldo brankas akhir hari tidak melebihi Rp50 juta',
    ],
    correctIndex: 4,
    explanation:
      'PMK Nomor 62 Tahun 2023 dan ketentuan pengelolaan kas bendahara membatasi uang tunai di brankas Bendahara Pengeluaran pada akhir hari kerja paling banyak Rp50.000.000 untuk meminimalkan risiko kehilangan. Kelebihan kas harus disetor kembali ke rekening resmi Bendahara Pengeluaran di bank, bukan dibawa pulang atau dititipkan di rekening pribadi.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 3,
    question:
      'Saat melakukan pemeriksaan kas rutin akhir Mei, KPA menemukan saldo pada Buku Pembantu Pajak sebesar Rp4.800.000 yang berasal dari pemotongan PPh Pasal 21 dan PPh Pasal 23 atas transaksi UP bulan April, namun hingga akhir Mei belum disetor ke Kas Negara karena kelalaian Bendahara. Langkah korektif dan pengendalian yang tepat adalah...',
    options: [
      'Menghapus saldo pajak Rp4.800.000 dari Buku Pembantu Pajak dan mengembalikannya kepada rekanan agar laporan bersih',
      'Menunggu sampai akhir Desember agar seluruh potongan pajak setahun disetor sekaligus dalam satu kode billing',
      'Memerintahkan penyetoran segera Rp4.800.000 via kode billing, membukukan NTPN, dan mencatat temuan pada BAPK',
      'Mengajukan revisi DIPA sebesar Rp4.800.000 untuk menghapus kewajiban penyetoran pajak bulan April',
      'Melaporkan saldo pajak nihil pada LPJ bulan Mei agar tidak mendapat teguran dari KPPN mitra kerja',
    ],
    correctIndex: 2,
    explanation:
      'Pajak yang telah dipungut/dipotong Bendahara merupakan uang negara yang wajib segera disetor sesuai tenggat perpajakan; keterlambatan berisiko menimbulkan sanksi administrasi dan temuan audit. KPA wajib memerintahkan penyetoran segera via kode billing hingga terbit NTPN, mencatat fakta dalam BAPK, dan menertibkan pengendalian jadwal setor pajak.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 3,
    question:
      'Dalam pemeriksaan kas mendadak oleh KPA, saldo Buku Pembantu Kas Tunai menunjukkan Rp14.500.000. Namun, hasil perhitungan fisik di brankas hanya menemukan uang tunai Rp11.000.000, dua nota pembelian konsumsi dan BBM senilai Rp2.000.000 yang belum disahkan PPK dan belum dibukukan, serta kekurangan Rp1.500.000 tanpa bukti apa pun. Penyajian dalam Berita Acara Pemeriksaan Kas (BAPK) dan tindak lanjut yang benar adalah...',
    options: [
      'Mencatat saldo kas sesuai buku Rp14.500.000 dengan syarat Bendahara mengganti selisihnya secara diam-diam keesokan hari',
      'Mengakui langsung nota Rp2.000.000 dan kekurangan Rp1.500.000 sebagai belanja operasional sah agar tidak ada selisih kas',
      'Menunda penandatanganan BAPK selama sebulan sampai Bendahara mencari bukti kuitansi tambahan senilai Rp1.500.000',
      'Mencatat kondisi riil dalam BAPK, memverifikasi nota Rp2 juta ke PPK, dan memproses pertanggungjawaban selisih Rp1,5 juta',
      'Menghapus akun Buku Pembantu Kas Tunai sebesar Rp3.500.000 agar saldo pembukuan langsung menyamai fisik uang tunai',
    ],
    correctIndex: 3,
    explanation:
      'Pemeriksaan kas dan Register Penutupan Kas harus mencerminkan fakta fisik dan pembukuan secara objektif. Bukti pengeluaran yang belum disahkan PPK wajib diverifikasi keabsahannya terlebih dahulu, sedangkan selisih kurang kas tanpa bukti (Rp1.500.000) wajib dicatat dalam BAPK dan ditindaklanjuti sesuai mekanisme pertanggungjawaban kerugian negara oleh bendahara.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-07-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-07',
    tryoutNumber: 3,
    question:
      'Seorang pelaksana kegiatan bimbingan teknis mengambil uang muka kerja (panjar) UP sebesar Rp30 juta untuk kegiatan tiga hari di daerah, tetapi hingga dua minggu setelah kegiatan berakhir ia belum menyerahkan kuitansi pertanggungjawaban maupun sisa uangnya. Cara penatausahaan dan pengendalian yang benar oleh Bendahara Pengeluaran adalah...',
    options: [
      'Mencatat panjar di buku pembantu uang muka kerja (bukan belanja definitif) dan menagih pertanggungjawaban tertulis lewat PPK/KPA',
      'Langsung membebankan Rp30 juta sebagai realisasi belanja definitif pada SPP-GUP menggunakan surat tanda terima panjar saja',
      'Membiarkan uang muka kerja tersebut tetap terbuka hingga akhir tahun anggaran karena masih berada pada pegawai internal',
      'Mengajukan TUP baru sebesar Rp30 juta ke KPPN untuk menggantikan dana panjar yang belum dipertanggungjawabkan',
      'Memotong gaji pokok pegawai bersangkutan secara sepihak melalui SPM gaji induk bulan berikutnya tanpa prosedur hukum',
    ],
    correctIndex: 0,
    explanation:
      'Pemberian uang muka kerja (panjar) kepada pelaksana kegiatan belum merupakan belanja definitif sebelum didukung bukti pengeluaran yang sah dan disahkan PPK. Bendahara wajib menatausahakannya sebagai uang muka kerja pada buku pembantu terkait serta menagih pertanggungjawaban tertulis melalui PPK/KPA agar batas waktu pertanggungjawaban, GUP, dan LPJ terjaga.',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 8: skb-apbn-08 — Akuntansi Pemerintahan dan Pelaporan Keuangan (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-08-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 1,
    question:
      'Menurut PP Nomor 71 Tahun 2010 tentang Standar Akuntansi Pemerintahan (SAP) berbasis akrual, terdapat 7 komponen Laporan Keuangan Pemerintah (LRA, LPSAL, Neraca, LO, LAK, LPE, dan CaLK). Pada tingkat satuan kerja Kementerian/Lembaga (LKKL), dua komponen laporan yang umumnya TIDAK disusun oleh satuan kerja K/L melainkan disusun pada entitas perbendaharaan umum (BUN/LKPP) adalah...',
    options: [
      'Neraca dan Laporan Operasional (LO)',
      'Laporan Realisasi Anggaran (LRA) dan Laporan Perubahan Ekuitas (LPE)',
      'Laporan Operasional (LO) dan Catatan atas Laporan Keuangan (CaLK)',
      'Laporan Perubahan Saldo Anggaran Lebih (LPSAL) dan Laporan Arus Kas (LAK)',
      'Laporan Realisasi Anggaran (LRA) dan Catatan atas Laporan Keuangan (CaLK)',
    ],
    correctIndex: 3,
    explanation:
      'Berdasarkan PP Nomor 71 Tahun 2010 dan ketentuan pelaporan keuangan pemerintah pusat, satuan kerja/Kementerian/Lembaga menyusun 5 komponen utama (LRA, Neraca, LO, LPE, dan CaLK), sedangkan LPSAL dan LAK hanya disusun oleh entitas yang menjalankan fungsi perbendaharaan umum (BUN/LKPP serta Pemerintah Daerah).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 1,
    question:
      'Perbedaan mendasar antara pengakuan Belanja pada Laporan Realisasi Anggaran (LRA) dan pengakuan Beban pada Laporan Operasional (LO) menurut PP Nomor 71 Tahun 2010 adalah...',
    options: [
      'Belanja diakui menggunakan basis akrual saat barang diterima, sedangkan Beban diakui menggunakan basis kas saat SP2D cair',
      'Belanja dan Beban selalu bernilai sama persis setiap tahun karena keduanya hanya mencatat transaksi pengeluaran uang tunai',
      'Belanja diakui basis kas saat keluar dari RKUN, sedangkan Beban diakui basis akrual saat kewajiban atau konsumsi aset timbul',
      'Beban hanya mencatat pengeluaran Belanja Modal saja, sedangkan Belanja hanya mencatat pembayaran gaji pegawai',
      'Belanja dicatat pada Neraca sebagai pengurang aset tetap, sedangkan Beban dicatat pada LRA sebagai realisasi anggaran',
    ],
    correctIndex: 2,
    explanation:
      'PP Nomor 71 Tahun 2010 menetapkan LRA menggunakan basis kas (Belanja diakui saat terjadinya pengeluaran dari RKUN atau pengesahan oleh BUN), sedangkan LO menggunakan basis akrual (Beban diakui saat timbul kewajiban, konsumsi aset, atau penurunan manfaat ekonomi/potensi jasa, termasuk beban non-kas seperti penyusutan).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 2,
    question:
      'Pada awal Januari 2026, satuan kerja Kementerian Koperasi membeli peralatan komputer melalui Belanja Modal sebesar Rp120.000.000 dengan masa manfaat 4 tahun, tanpa nilai residu, dan disusutkan menggunakan metode garis lurus. Bagaimana penyajian transaksi tersebut pada LRA 2026, LO 2026, dan nilai buku neto Aset Tetap pada Neraca per 31 Desember 2026?',
    options: [
      'LRA mencatat Belanja Modal Rp120 juta; LO mencatat Beban Penyusutan Rp30 juta; Neraca menyajikan nilai buku neto Rp90 juta',
      'LRA mencatat Belanja Modal Rp30 juta; LO mencatat Beban Penyusutan Rp120 juta; Neraca menyajikan nilai buku neto Rp90 juta',
      'LRA mencatat Belanja Modal Rp120 juta; LO mencatat Beban Peralatan Rp120 juta; Neraca menyajikan nilai buku neto Rp0',
      'LRA mencatat Belanja Modal Rp120 juta; LO mencatat Beban Penyusutan Rp40 juta; Neraca menyajikan nilai buku neto Rp80 juta',
      'LRA tidak mencatat belanja apa pun; LO mencatat Beban Penyusutan Rp30 juta; Neraca menyajikan nilai buku neto Rp120 juta',
    ],
    correctIndex: 0,
    explanation:
      'Pada LRA (basis kas), pengeluaran pengadaan diakui penuh sebagai Belanja Modal Rp120.000.000. Pada LO (basis akrual), diakui Beban Penyusutan 1 tahun penuh = Rp120.000.000 ÷ 4 = Rp30.000.000. Pada Neraca per 31 Desember 2026, nilai buku neto Aset Tetap = Harga Perolehan Rp120.000.000 − Akumulasi Penyusutan Rp30.000.000 = Rp90.000.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 2,
    question:
      'Dalam sistem akuntansi pemerintah pusat berbasis dual ledger (Buku Besar Akrual dan Buku Besar Kas) pada aplikasi SAKTI, ketika SP2D-LS diterbitkan oleh KPPN untuk melunasi tagihan Belanja Modal yang sebelumnya telah diakui utang/komitmennya saat BAST, akun kredit yang dicatat satuan kerja sebagai pasangan transaksi pembayaran dari kas negara adalah...',
    options: [
      'Kas di Bendahara Pengeluaran',
      'Ditagihkan ke Entitas Lain (DKEL)',
      'Pendapatan PNBP Lainnya',
      'Beban Penyusutan Aset Tetap',
      'Utang Jangka Panjang Dalam Negeri',
    ],
    correctIndex: 1,
    explanation:
      'Karena pembayaran SP2D-LS dilakukan langsung dari RKUN (BUN), satuan kerja tidak mengurangi akun Kas di Bendahara Pengeluaran, melainkan mengkredit akun transaksi antar-entitas "Ditagihkan ke Entitas Lain (DKEL)" baik pada Buku Besar Akrual (debit Belanja Modal yang Masih Harus Dibayar / kredit DKEL) maupun Buku Besar Kas (debit Belanja Modal / kredit DKEL).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 2,
    question:
      'Data Laporan Perubahan Ekuitas (LPE) suatu satuan kerja Kementerian Koperasi tahun 2026 meliputi: Ekuitas Awal (1 Januari) Rp4.500.000.000; Defisit-LO tahun berjalan (Rp1.800.000.000); Transaksi Antar Entitas neto (selisih Ditagihkan ke Entitas Lain dan Diterima dari Entitas Lain) sebesar +Rp2.150.000.000; serta Koreksi Nilai Persediaan yang menambah ekuitas sebesar +Rp50.000.000. Berapakah Ekuitas Akhir per 31 Desember 2026?',
    options: [
      'Rp4.800.000.000',
      'Rp4.850.000.000',
      'Rp5.000.000.000',
      'Rp2.700.000.000',
      'Rp4.900.000.000',
    ],
    correctIndex: 4,
    explanation:
      'Ekuitas Akhir pada LPE = Ekuitas Awal − Defisit-LO + Transaksi Antar Entitas neto + Koreksi penambah ekuitas = Rp4.500.000.000 − Rp1.800.000.000 + Rp2.150.000.000 + Rp50.000.000 = Rp4.900.000.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 2,
    question:
      'Tujuan utama pelaksanaan rekonsiliasi eksternal antara data aplikasi SAKTI pada satuan kerja dan data aplikasi SPAN pada KPPN (melalui MonSAKTI) sehingga diterbitkan Surat Hasil Rekonsiliasi (SHR) adalah...',
    options: [
      'Mengubah nilai pagu DIPA satuan kerja agar selisih realisasi belanja menjadi nol secara otomatis',
      'Menggantikan kewajiban pemeriksaan laporan keuangan tahunan yang dilaksanakan oleh BPK',
      'Menetapkan tarif penyusutan aset tetap dan nilai wajar barang milik negara di tingkat kementerian',
      'Memastikan kesesuaian dan akurasi catatan transaksi keuangan satker dengan data perbendaharaan Kuasa BUN',
      'Memproses penerbitan SP2D baru bagi tagihan pihak ketiga yang terlambat diajukan melewati batas 17 hari kerja',
    ],
    correctIndex: 3,
    explanation:
      'Rekonsiliasi eksternal SAKTI–SPAN bertujuan menguji kesesuaian dan akurasi data keuangan yang dicatat satker (UAKPA) dengan data perbendaharaan Kuasa BUN/KPPN (belanja, pendapatan, pengembalian belanja, mutasi UP/TUP) sebelum penyusunan laporan keuangan; hasil yang telah bersih dari selisih (TDK = 0) dibuktikan dengan penerbitan Surat Hasil Rekonsiliasi (SHR).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 3,
    question:
      'Jasa pemeliharaan jaringan teknologi informasi bulan Desember 2026 senilai Rp35.000.000 telah selesai dilaksanakan dan diterima BAST-nya pada 29 Desember 2026. Namun, karena batas akhir pengajuan SPM akhir tahun telah terlewati, pembayarannya baru akan dicairkan menggunakan DIPA tahun anggaran 2027. Perlakuan akuntansi yang tepat per 31 Desember 2026 menurut SAP berbasis akrual (PP Nomor 71 Tahun 2010) adalah...',
    options: [
      'Diakui sebagai Belanja Barang Rp35 juta pada LRA 2026 meskipun SP2D baru terbit pada tahun 2027',
      'Belum diakui di LRA 2026, namun diakui sebagai Beban Jasa pada LO 2026 dan Kewajiban Jangka Pendek pada Neraca 2026',
      'Tidak dicatat pada laporan keuangan 2026 mana pun dan baru diakui seluruhnya pada LRA dan LO tahun 2027',
      'Dicatat sebagai Aset Lain-lain pada Neraca 2026 karena jasa baru selesai dua hari sebelum tutup tahun',
      'Dihapuskan hak tagih penyedia karena setiap pekerjaan yang belum terbayar per 31 Desember otomatis gugur',
    ],
    correctIndex: 1,
    explanation:
      'Berdasarkan basis akrual (PP Nomor 71 Tahun 2010), karena prestasi jasa telah diterima pada 2026 (BAST 29 Desember 2026), satker wajib mengakui Beban Jasa Rp35 juta di LO 2026 dan Kewajiban Jangka Pendek (Utang kepada Pihak Ketiga/Belanja yang Masih Harus Dibayar) Rp35 juta di Neraca 31 Desember 2026 serta mengungkapkannya di CaLK. Pada LRA 2026 belum diakui sebagai Belanja karena belum terjadi pengeluaran kas dari RKUN.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 3,
    question:
      'Pada tahun 2026 ditemukan bahwa pada Laporan Keuangan tahun 2025 yang telah diaudit dan diterbitkan, terdapat satu unit kendaraan operasional hasil hibah senilai Rp250 juta yang keliru belum dicatat dalam Neraca 2025. Berdasarkan PSAP 10 PP Nomor 71 Tahun 2010 tentang Koreksi Kesalahan, perlakuan atas kesalahan tidak berulang periode sebelumnya yang tidak memengaruhi posisi kas tersebut adalah...',
    options: [
      'Mengoreksi langsung akun Aset Tetap dan Ekuitas melalui LPE 2026 tanpa memengaruhi LRA 2026 serta diungkapkan di CaLK',
      'Menerbitkan ulang Laporan Keuangan tahun 2025 yang sudah diaudit dan mengubah angka Belanja Modal pada LRA 2025',
      'Mencatatnya sebagai Realisasi Pendapatan Hibah pada LRA tahun 2026 dan Beban Lain-lain pada LO tahun 2026',
      'Membiarkan kendaraan tersebut tidak tercatat di Neraca 2026 agar tidak menimbulkan selisih dengan saldo awal tahun 2025',
      'Mencatat kendaraan tersebut senilai Rp1 saja sebagai catatan ekstra-komptabel tanpa memengaruhi Neraca maupun LPE',
    ],
    correctIndex: 0,
    explanation:
      'Sesuai PSAP 10 PP Nomor 71 Tahun 2010, koreksi kesalahan tidak berulang yang terjadi pada periode-periode sebelumnya dan tidak memengaruhi posisi kas (terkait aset non-kas/kewajiban) setelah laporan keuangan diterbitkan dilakukan dengan pembetulan pada akun aset/kewajiban terkait dan akun Ekuitas (disajikan pada LPE periode berjalan) serta diungkapkan secara memadai pada CaLK.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 3,
    question:
      'Menjelang batas waktu rekonsiliasi bulanan pada aplikasi MonSAKTI, muncul Transaksi Dalam Konfirmasi (TDK) Rupiah sebesar Rp12.400.000 pada pos Pengembalian Belanja Barang karena Bendahara telah menyetor sisa belanja ke bank persepsi dan tercatat di SPAN, tetapi operator belum menginput data setoran tersebut ke modul SAKTI. Tindakan penyelesaian yang tepat adalah...',
    options: [
      'Membuat jurnal penyesuaian manual pada modul GLP tanpa memasukkan nomor NTPN agar angka selisih segera hilang',
      'Meminta KPPN menghapus data setoran Rp12.400.000 dari sistem SPAN agar sama dengan data SAKTI satker',
      'Menginput dokumen Bukti Penerimaan Negara (SSBP/NTPN) secara tepat pada modul terkait di SAKTI agar data satker sinkron dengan SPAN sehingga TDK menjadi nol dan SHR terbit',
      'Menyetor ulang dana sebesar Rp12.400.000 ke Kas Negara pada bulan berikutnya agar saldo kembali seimbang',
      'Mengabaikan TDK Rupiah tersebut karena rekonsiliasi hanya mewajibkan penyamaan data Belanja Pegawai',
    ],
    correctIndex: 2,
    explanation:
      'TDK Rupiah yang disebabkan data setoran pengembalian belanja sudah masuk di SPAN namun belum direkam di SAKTI diselesaikan dengan merekam dokumen sumber sah (BPN/NTPN) pada modul SAKTI terkait, bukan dengan jurnal manual tanpa dokumen atau meminta KPPN menghapus data riil penerimaan negara.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-08-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-08',
    tryoutNumber: 3,
    question:
      'Saldo awal Persediaan ATK satuan kerja pada 1 Januari sebesar Rp20.000.000. Sepanjang tahun berjalan, satker melakukan pembelian ATK sebesar Rp150.000.000 yang seluruhnya telah cair melalui SP2D. Berdasarkan hasil inventarisasi fisik (stock opname) per 31 Desember, nilai sisa fisik ATK di gudang sebesar Rp35.000.000. Berapakah Beban Persediaan pada LO dan saldo Persediaan pada Neraca per 31 Desember?',
    options: [
      'Beban Persediaan Rp150.000.000 dan saldo Persediaan Neraca Rp35.000.000',
      'Beban Persediaan Rp170.000.000 dan saldo Persediaan Neraca Rp20.000.000',
      'Beban Persediaan Rp115.000.000 dan saldo Persediaan Neraca Rp55.000.000',
      'Beban Persediaan Rp135.000.000 dan saldo Persediaan Neraca Rp15.000.000',
      'Beban Persediaan Rp135.000.000 dan saldo Persediaan Neraca Rp35.000.000',
    ],
    correctIndex: 4,
    explanation:
      'Pada pendekatan aset/persediaan sesuai SAP (PP Nomor 71 Tahun 2010), Beban Persediaan (LO) = Saldo Awal + Pembelian − Saldo Akhir hasil stock opname = Rp20.000.000 + Rp150.000.000 − Rp35.000.000 = Rp135.000.000, sedangkan saldo Persediaan di Neraca per 31 Desember disajikan sebesar nilai fisik tersisa yaitu Rp35.000.000 (sementara Belanja Barang di LRA tetap Rp150.000.000).',
    origin: 'original_practice',
  },

  // =========================================================================
  // MODUL 9: skb-apbn-09 — Kontrak Pengadaan Barang/Jasa Pemerintah (q03–q12)
  // =========================================================================
  {
    id: 'skb-apbn-09-q03',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 1,
    question:
      'Berdasarkan Perpres Nomor 16 Tahun 2018 jo. Perpres Nomor 12 Tahun 2021 dan Perpres Nomor 46 Tahun 2025, jenis kontrak pengadaan dengan ruang lingkup pekerjaan dan jumlah harga yang pasti dan tetap dalam batas waktu tertentu, seluruh risiko sepenuhnya ditanggung penyedia, dan pembayaran didasarkan pada tahapan produk/keluaran yang dihasilkan adalah...',
    options: [
      'Kontrak Lumsum',
      'Kontrak Harga Satuan',
      'Kontrak Payung',
      'Kontrak Waktu Penugasan',
      'Kontrak Biaya Plus Imbalan',
    ],
    correctIndex: 0,
    explanation:
      'Pasal 27 Perpres Nomor 16 Tahun 2018 jo. perubahannya menetapkan bahwa Kontrak Lumsum adalah kontrak dengan ruang lingkup pekerjaan dan jumlah harga yang pasti dan tetap dalam batas waktu tertentu, semua risiko sepenuhnya ditanggung penyedia, berorientasi pada keluaran, dan pembayaran didasarkan pada tahapan produk/keluaran yang dihasilkan.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q04',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 1,
    question:
      'Dalam ketentuan metode pemilihan penyedia Barang/Pekerjaan Konstruksi/Jasa Lainnya menurut Perpres Nomor 16 Tahun 2018 jo. Perpres Nomor 12 Tahun 2021 dan Perpres Nomor 46 Tahun 2025, apabila barang atau jasa yang dibutuhkan telah tersedia pada Katalog Elektronik dengan spesifikasi yang memenuhi kebutuhan satker, metode pemilihan yang wajib diutamakan adalah...',
    options: [
      'Penunjukan Langsung dengan negosiasi tertutup',
      'E-Purchasing melalui Katalog Elektronik',
      'Tender ulang dengan prakualifikasi berjenjang',
      'Pengadaan Langsung secara manual tanpa SPSE',
      'Seleksi kualitas dan biaya jasa konsultansi',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai Perpres Nomor 16 Tahun 2018 beserta perubahannya (Perpres 12/2021 dan Perpres 46/2025), E-Purchasing wajib diutamakan untuk pengadaan barang/jasa yang sudah tercantum dalam Katalog Elektronik guna mendukung percepatan pengadaan, transparansi, efisiensi, dan afirmasi Produk Dalam Negeri (PDN)/UMKK.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q05',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 2,
    question:
      'Kontrak pengadaan satu sistem server terintegrasi pada Kementerian Koperasi memiliki nilai kontrak sebelum PPN sebesar Rp400.000.000 dengan ketentuan dasar pengenaan denda adalah nilai keseluruhan kontrak sebelum PPN. Apabila penyedia terlambat menyerahkan dan menguji sistem tersebut selama 12 hari kalender dari batas akhir kontrak, berapakah total denda keterlambatan (tarif 1‰ per hari) yang dikenakan PPK?',
    options: [
      'Rp400.000',
      'Rp2.400.000',
      'Rp4.000.000',
      'Rp5.280.000',
      'Rp4.800.000',
    ],
    correctIndex: 4,
    explanation:
      'Denda keterlambatan sebesar 1‰ (1/1.000) per hari dari nilai kontrak sebelum PPN. Denda per hari = (1 ÷ 1.000) × Rp400.000.000 = Rp400.000. Total denda selama 12 hari kalender = 12 × Rp400.000 = Rp4.800.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q06',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 2,
    question:
      'Suatu kontrak harga satuan renovasi gedung pusat layanan koperasi memiliki nilai kontrak awal sebesar Rp1.850.000.000. Di tengah pelaksanaan ditemukan kebutuhan pekerjaan tambah struktur akibat kondisi pondasi lapangan dan tersedia pagu anggaran yang cukup. Berdasarkan Pasal 54 Perpres Nomor 16 Tahun 2018 beserta perubahannya, berapakah batas maksimal penambahan nilai kontrak melalui adendum dan nilai kontrak akhir tertingginya?',
    options: [
      'Penambahan maksimal Rp92.500.000 dengan nilai kontrak akhir Rp1.942.500.000',
      'Penambahan maksimal Rp150.000.000 dengan nilai kontrak akhir Rp2.000.000.000',
      'Penambahan maksimal Rp277.500.000 dengan nilai kontrak akhir Rp2.127.500.000',
      'Penambahan maksimal Rp185.000.000 dengan nilai kontrak akhir Rp2.035.000.000',
      'Penambahan maksimal Rp370.000.000 dengan nilai kontrak akhir Rp2.220.000.000',
    ],
    correctIndex: 3,
    explanation:
      'Pasal 54 ayat (2) Perpres Nomor 16 Tahun 2018 jo. perubahannya menetapkan perubahan kontrak tidak boleh menambah nilai kontrak akhir melebihi 10% dari harga yang tercantum dalam kontrak awal. Penambahan maksimal = 10% × Rp1.850.000.000 = Rp185.000.000, sehingga nilai kontrak akhir maksimal = Rp1.850.000.000 + Rp185.000.000 = Rp2.035.000.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q07',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 2,
    question:
      'Penyedia non-usaha kecil menandatangani kontrak konstruksi tahun tunggal bernilai Rp2.000.000.000 (sebelum PPN) dan menerima uang muka maksimal sebesar 20% (Rp400.000.000) dengan Jaminan Uang Muka. Saat progres fisik mencapai 40% (Termin I senilai Rp800.000.000), kontrak mengatur pemotongan pengembalian uang muka secara proporsional 20% dari nilai termin dan retensi pemeliharaan 5% dari nilai termin. Berapakah nilai pembayaran Termin I sebelum PPN dan PPh?',
    options: [
      'Rp800.000.000',
      'Rp640.000.000',
      'Rp600.000.000',
      'Rp560.000.000',
      'Rp400.000.000',
    ],
    correctIndex: 2,
    explanation:
      'Nilai bruto Termin I (40% × Rp2.000.000.000) = Rp800.000.000. Potongan pengembalian uang muka proporsional (20% × Rp800.000.000) = Rp160.000.000. Potongan retensi pemeliharaan (5% × Rp800.000.000) = Rp40.000.000. Nilai tagihan Termin I sebelum pajak = Rp800.000.000 − Rp160.000.000 − Rp40.000.000 = Rp600.000.000.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q08',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 2,
    question:
      'Dalam tahapan serah terima pekerjaan konstruksi pemerintah, perbedaan mendasar antara Provisional Hand Over (PHO) dan Final Hand Over (FHO) adalah...',
    options: [
      'PHO adalah serah terima pertama saat pekerjaan selesai 100%, sedangkan FHO adalah serah terima akhir pasca pemeliharaan',
      'PHO dilakukan sebelum kontrak ditandatangani, sedangkan FHO dilakukan bersamaan dengan pencairan uang muka proyek',
      'PHO khusus untuk pengadaan barang melalui E-Purchasing, sedangkan FHO khusus untuk pembayaran belanja pegawai',
      'PHO membebaskan penyedia dari kewajiban masa pemeliharaan, sedangkan FHO dilakukan hanya jika terjadi pemutusan kontrak',
      'PHO diterbitkan oleh KPPN sebagai dasar SP2D, sedangkan FHO diterbitkan oleh BPK setelah audit laporan keuangan',
    ],
    correctIndex: 0,
    explanation:
      'Pada pekerjaan konstruksi, PHO (Serah Terima Pertama) dilakukan ketika pekerjaan fisik selesai 100% dan menandai dimulainya masa pemeliharaan (dengan retensi 5% atau Jaminan Pemeliharaan 5% bila dibayar 100%), sedangkan FHO (Serah Terima Akhir) dilakukan setelah masa pemeliharaan selesai dan seluruh cacat mutu diperbaiki oleh penyedia.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q09',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 3,
    question:
      'Pada pemeriksaan serah terima pengadaan 50 unit laptop melalui E-Purchasing, penyedia mengirimkan barang tepat waktu tetapi prosesor dan kapasitas RAM-nya lebih rendah daripada spesifikasi kontrak dengan alasan stok pabrik habis, sambil menawarkan potongan harga 10% secara informal. Tindakan yang tepat dilakukan PPK adalah...',
    options: [
      'Menandatangani BAST penuh dan menerima potongan 10% secara tunai untuk menambah kas operasional kantor',
      'Menerima barang dengan spesifikasi lebih rendah agar penyerapan anggaran triwulan tetap sesuai target RPD',
      'Mengubah dokumen spesifikasi kontrak secara surut agar sesuai dengan barang yang dikirimkan penyedia',
      'Menolak penerbitan BAST dan memerintahkan penyedia mengganti barang sesuai spesifikasi kontrak, atau mengenakan ketentuan wanprestasi/sanksi sesuai kontrak apabila tidak dipenuhi',
      'Tetap memproses pembayaran 100% terlebih dahulu dengan syarat penyedia berjanji meningkatkan RAM tahun depan',
    ],
    correctIndex: 3,
    explanation:
      'PPK wajib memverifikasi kesesuaian spesifikasi, mutu, dan volume terhadap kontrak sebelum menandatangani BAST. Barang yang tidak sesuai spesifikasi harus ditolak dan penyedia wajib menggantinya sesuai kontrak; menerima barang di bawah spesifikasi dengan diskon informal melanggar integritas kontrak dan berisiko menjadi temuan kerugian negara.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q10',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 3,
    question:
      'Penyedia pekerjaan rehabilitasi gedung balai pelatihan koperasi gagal mengejar keterlambatan kritis meskipun telah diberikan tiga kali Surat Peringatan (SP) dan Show Cause Meeting (SCM) serta dinilai tidak mampu lagi menyelesaikan pekerjaan. Rangkaian langkah kontraktual dan keuangan yang sah dilakukan PPK adalah...',
    options: [
      'Membayarkan 100% sisa nilai kontrak terlebih dahulu agar penyedia memiliki modal menyelesaikan pekerjaan',
      'Membiarkan kontrak berakhir begitu saja tanpa pemutusan resmi dan mengembalikan Jaminan Pelaksanaan kepada penyedia',
      'Mengalihkan kontrak secara lisan kepada penyedia lain tanpa proses pengadaan dan tanpa perhitungan opname prestasi',
      'Menghapus seluruh catatan denda keterlambatan dan memberikan surat keterangan kinerja baik agar tidak timbul sengketa',
      'Memutus kontrak sepihak, mencairkan Jaminan Pelaksanaan ke Kas Negara, membayar prestasi sah saja, dan mengusulkan Daftar Hitam',
    ],
    correctIndex: 4,
    explanation:
      'Sesuai Perpres Nomor 16 Tahun 2018 beserta perubahannya, pemutusan kontrak sepihak akibat kesalahan penyedia diikuti dengan pencairan Jaminan Pelaksanaan ke Kas Negara, penyelesaian/pelunasan sisa uang muka (atau pencairan Jaminan Uang Muka), pembayaran terbatas pada prestasi riil yang dapat dimanfaatkan/diterima setelah diperhitungkan denda, serta pengusulan sanksi Daftar Hitam kepada PA/KPA.',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q11',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 3,
    question:
      'Hingga 20 Desember, pekerjaan renovasi ruang layanan koperasi baru mencapai progres fisik 88% karena keterlambatan pengiriman material dari penyedia, tetapi hasil evaluasi teknis PPK menyimpulkan penyedia sanggup menuntaskan sisa 12% dalam 25 hari kalender pada awal tahun berikutnya. Langkah yang paling sesuai ketentuan PBJ dan PMK Nomor 62 Tahun 2023 adalah...',
    options: [
      'Membuat BAST 100% tertanggal 28 Desember agar seluruh anggaran tahun berjalan cair penuh sebelum tutup buku',
      'Memberi kesempatan lewat tahun via adendum dengan denda 1‰/hari, perpanjangan jaminan, dan mekanisme bayar tahun berikutnya',
      'Menarik tunai sisa 12% nilai kontrak ke brankas Bendahara pada 30 Desember untuk dibayarkan di bulan Januari',
      'Membebaskan penyedia dari denda keterlambatan karena keterlambatan terjadi menjelang pergantian tahun anggaran',
      'Memutus kontrak secara sepihak tanpa menilai kemanfaatan hasil 88% meskipun bangunan tinggal sedikit lagi selesai',
    ],
    correctIndex: 1,
    explanation:
      'Bila penyedia dinilai objektif mampu menyelesaikan sisa pekerjaan melampaui tahun anggaran, PPK dapat memberikan kesempatan penyelesaian (dituangkan dalam adendum kontrak dengan denda 1‰ per hari dan perpanjangan Jaminan Pelaksanaan) tanpa rekayasa BAST fiktif, sedangkan pembayaran atas sisa prestasi mengikuti mekanisme pekerjaan melewati tahun anggaran dalam PMK Nomor 62 Tahun 2023 (termasuk skema RPATA atau revisi DIPA tahun berikutnya).',
    origin: 'original_practice',
  },
  {
    id: 'skb-apbn-09-q12',
    positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    moduleId: 'skb-apbn-09',
    tryoutNumber: 3,
    question:
      'Demi menghindari proses tender dan mempercepat serapan anggaran, seorang pejabat unit mengusulkan agar pengadaan sistem multimedia satu gedung kantor senilai Rp540 juta dipecah menjadi tiga paket Pengadaan Langsung masing-masing Rp180 juta kepada tiga CV yang ternyata pengurusnya merupakan kerabat dekat PPK. Pelanggaran utama yang terjadi menurut Perpres Nomor 16 Tahun 2018 jo. Perpres Nomor 12 Tahun 2021 dan Perpres Nomor 46 Tahun 2025 adalah...',
    options: [
      'Kesalahan memilih jenis kontrak payung untuk pengadaan barang teknologi informasi',
      'Pelanggaran batas maksimal uang muka karena nilai paket berada di bawah Rp200 juta',
      'Pelanggaran larangan pemecahan paket menghindari tender serta pertentangan kepentingan dan persekongkolan',
      'Kesalahan teknis penggunaan akun Belanja Pegawai alih-alih Belanja Bantuan Sosial',
      'Pelanggaran kewajiban penetapan masa pemeliharaan FHO selama satu tahun untuk perangkat elektronik',
    ],
    correctIndex: 2,
    explanation:
      'Perpres Nomor 16 Tahun 2018 beserta perubahannya melarang pemecahan paket pengadaan untuk menghindari Tender/Seleksi (Pasal 20 ayat (2)) serta melarang pertentangan kepentingan pihak terkait dan praktik persekongkolan dalam etika pengadaan (Pasal 7). Pengadaan yang merupakan satu kesatuan fungsi tersebut wajib dipaketkan secara wajar (mengutamakan E-Purchasing bila tersedia di Katalog Elektronik atau Tender) tanpa konflik kepentingan.',
    origin: 'original_practice',
  },
];
