/* =========================================================================
   PUSAT DATA PORTOFOLIO — BHEKTI NUGROHO SUDYATMOKO (ID & EN)
   -------------------------------------------------------------------------
   PANDUAN EDIT MUDAH:
   1. Ganti link kontak (Email, WhatsApp, LinkedIn, Strava) di SITE_CONFIG.
   2. Efek sapuan 2 foto di bagian Tentang:
      - Foto depan (formal): images/foto-diri.jpg
      - Foto kedua (lari/alam/kasual): images/foto-diri-2.jpg
   3. Album foto kepanitiaan & destinasi alam:
      - Masukkan file fotomu ke folder images/ sesuai nama file masing-masing.
      - Mau tambah destinasi alam? Cukup copy 1 blok { type, name, date, ... }
        di bagian "destinations".
   4. Semua tanda [ISI-...] otomatis muncul sebagai label pengingat warna emas.
      Begitu kamu ganti dengan data asli, labelnya otomatis menjadi teks normal.
   ========================================================================= */

const SITE_CONFIG = {
  // Ubah ke true jika tab Sertifikat sudah siap ditampilkan
  showCertificates: true,

  // Ubah ke true jika file "images/cv.pdf" sudah kamu masukkan ke folder images/
  cvReady: false,

  // Opsional: URL Google Apps Script untuk menyimpan komentar online
  commentsApiUrl: '',

  // Ganti data kontak berikut dengan milikmu yang asli
  contacts: {
    email: 'emailkamu@gmail.com',
    whatsappNumber: '6281234567890', // Awali 62 tanpa + atau spasi
    whatsappDisplay: '+62 812-3456-7890',
    linkedin: 'https://www.linkedin.com/in/username-kamu',
    strava: 'https://www.strava.com/athletes/id-kamu'
  },

  // Lokasi file foto utama di folder "images/"
  photos: {
    portraitFront: 'images/foto-depan.jpg',   // Foto depan (formal / utama)
    portraitBack: 'images/foto-pixel.jpg',  // Foto di baliknya (muncul saat disapu kursor)
    running: 'images/lari.jpg'               // Foto aktivitas lari
  }
};

const PORTFOLIO_DATA = {
  /* =======================================================================
     BAHASA INDONESIA (ID)
     ======================================================================= */
  id: {
    metaTitle: 'BHEKTI — Portofolio | Memimpin Tim. Membangun Sistem.',
    preloader: {
      line1: 'Selamat Datang di',
      line2: 'Portofolio BHEKTI',
      loading: 'Memuat',
      skip: 'Lewati ↗'
    },

    ui: {
      'nav.home': 'Beranda',
      'nav.about': 'Tentang',
      'nav.portfolio': 'Portofolio',
      'nav.contact': 'Kontak',

      'hero.ctaProjects': 'Proyek',
      'hero.ctaContact': 'Hubungi Saya',
      'hero.findMe': 'TEMUKAN SAYA',

      'about.viewCv': 'Lihat CV',
      'about.viewProjects': 'Lihat Proyek',
      'about.eduHeading': 'Pendidikan',
      'about.expHeading': 'Pengalaman Kepemimpinan & Organisasi',

      'portfolio.title': 'Portofolio',
      'portfolio.desc': 'Mulai dari sistem yang saya kembangkan dan kepanitiaan yang saya ikuti, hingga keahlian, sertifikasi, dan kegiatan di luar organisasi, semuanya menjadi bagian dari perjalanan saya untuk terus berkembang.',

      'contact.title': 'Hubungi Saya',
      'contact.desc': 'Mau bertanya, berkolaborasi, atau sekadar menyapa? Kirim pesan atau tinggalkan komentar di bawah ya...',
      'contact.formTitle': 'Kirim Pesan',
      'contact.formSubtitle': 'Isi pesanmu lalu pilih kirim langsung lewat WhatsApp atau Email.',
      'contact.namePh': 'Nama Anda',
      'contact.emailPh': 'Email Anda',
      'contact.msgPh': 'Tulis pesan Anda di sini...',
      'contact.sendWa': 'Kirim via WhatsApp',
      'contact.sendEmail': 'Kirim via Email',

      'comments.title': 'Komentar',
      'comments.nameLabel': 'Nama',
      'comments.namePh': 'Masukkan nama kamu',
      'comments.textLabel': 'Komentar',
      'comments.textPh': 'Tulis komentar kamu di sini...',
      'comments.photoLabel': 'Foto Profil (opsional)',
      'comments.choosePhoto': 'Pilih Foto Profil',
      'comments.photoHint': 'Ukuran maksimal: 5MB',
      'comments.submit': 'Kirim Komentar',

      'footer.backTop': 'Kembali ke atas ↑'
    },

    labels: {
      cvNotReady: 'File CV (images/cv.pdf) belum dimasukkan ke folder images/.',
      photoPlaceholderTitle: 'Slot Foto Siap Dipakai',
      photoPlaceholderHint: 'Masukkan ke folder images/:',
      openCaseStudy: 'Detail Studi Kasus',
      openAlbum: 'Buka Album Foto',
      photosUnit: 'Foto',
      destinationsUnit: 'Destinasi',
      albumPlaceholderTitle: 'Slot Foto Dokumentasi',
      resultPrefix: 'Hasil:',
      challengePrefix: 'Tantangan & Solusi:',
      modalTech: 'Teknologi & Alat',
      modalNeed: 'Masalah & Kebutuhan',
      modalOwnDecision: 'Keputusan yang Saya Ambil Sendiri',
      modalAiRole: 'Peran AI (Transparan)',
      modalResult: 'Hasil & Status',
      modalFeatures: 'Fitur Utama',
      modalChallenge: 'Tantangan',
      modalLesson: 'Pelajaran',
      modalNote: 'Catatan Verifikasi',
      techStackTitle: 'Alat & Teknologi yang Digunakan',
      stravaBtn: 'Lihat Profil Strava ↗',
      pinnedBadge: 'Disematkan',
      commentsLocalMode: 'Mode Pratinjau Lokal',
      commentsOnlineMode: 'Tersimpan Online',
      formEmptyError: 'Mohon lengkapi nama, email, dan pesan terlebih dahulu.',
      commentEmptyError: 'Mohon isi nama dan komentar terlebih dahulu.',
      photoTooBigError: 'Ukuran foto maksimal 5MB.',
      commentAdded: 'Komentar berhasil ditambahkan!',
      waRedirectToast: 'Membuka WhatsApp untuk mengirim pesan...',
      emailRedirectToast: 'Membuka aplikasi Email untuk mengirim pesan...',
      footerCopy: '© 2026 Bhekti Nugroho Sudyatmoko.'
    },

    hero: {
      line1: 'Memimpin Tim.',
      line2: 'Membangun Sistem.',
      typewriter: [
        'Mahasiswa Hukum Keluarga Islam',
        'Pembangun Sistem Digital Organisasi'
      ],
      subtagline: 'Mahasiswa Hukum Keluarga Islam yang aktif berorganisasi dan membangun sistem digital untuk memudahkan kerja organisasi.',
      widgetTitle: 'Sorotan Dampak',
      widgetSubtitle: '4 fakta utama perjalanan kepemimpinan & sistem',
      widgetBannerName: 'Bhekti Nugroho Sudyatmoko',
      widgetBannerMeta: 'Hukum Keluarga Islam • STDI Imam Syafi’i Jember',
      stats: [
        {
          value: 400,
          prefix: '',
          suffix: '+',
          label: 'Peserta terdaftar pada seminar Before I Say Qobul 2026'
        },
        {
          value: 500,
          prefix: '~',
          suffix: '',
          label: 'Mahasiswa baru pada PKKMB STDIIS 2026 (Ketua Divisi Acara)'
        },
        {
          value: 11,
          prefix: '',
          suffix: '',
          label: 'Staf dipimpin di Departemen PSDM HIMA HKI [ISI-2]'
        },
        {
          value: 6,
          prefix: '',
          suffix: '',
          label: 'Program & inisiatif pengembangan di PSDM HIMA HKI'
        }
      ]
    },

    about: {
      greet: 'Halo, Saya',
      name: 'Bhekti Nugroho Sudyatmoko',
      roleNote: 'Mahasiswa Hukum Keluarga Islam — STDI Imam Syafi’i Jember',
      bio: 'Latar belakang saya bukan IT, dan saya tidak memulai dari teknologinya. Saya memulai dari masalah: mencari tahu di mana sebuah proses tersendat, lalu memikirkan cara menyelesaikannya. Dengan bantuan AI, saya membangun website dan sistem digital untuk menjawab masalah-masalah itu, yang sebagian besar saya temui di lingkungan organisasi. Tujuannya sederhana: pekerjaan yang semula tersebar di banyak tempat bisa terkumpul dalam satu sistem yang mudah digunakan.',
      portraitFrontLabel: 'Foto Utama',
      portraitFrontHint: 'foto-diri.jpg [ISI-1]',
      portraitBackLabel: 'Sisi Kedua',
      portraitBackHint: 'foto-diri-2.jpg (Lari / Alam / Kasual)',
      education: {
        levels: [
          {
            level: 'Sarjana 1 (S1)',
            year: '2024 – Sekarang',
            school: 'STDI Imam Syafi’i Jember',
            detail: 'Program Studi Hukum Keluarga Islam (Ahwal Syakhshiyyah)',
            current: true
          },
          {
            level: 'Madrasah Aliyah',
            year: '2020 - 2023',
            school: 'Islamic Centre Bin Baz',
            detail: 'Jurusan IPA · Pesantren dengan kurikulum terpadu (diniyah dan Kementerian Agama)',
            current: false
          },
          {
            level: 'Salafiyah Wustha (setara SMP)',
            year: '2017 - 2020',
            school: 'Islamic Centre Bin Baz',
            detail: 'Pendidikan menengah pertama di pondok pesantren',
            current: false
          }
        ],
        momentTitle: 'Momen yang Membentuk Cara Memimpin',
        momentText: '[ISI-12: tuliskan satu momen nyata di PKKMB 2026 dalam 3–5 kalimat — apa yang tidak sesuai rencana, keputusan yang diambil, dan akibatnya.]'
      },
      values: [
        {
          title: 'Amanah',
          desc: 'Mengelola keuangan kegiatan UKM sebagai bendahara kegiatan secara rapi dan tercatat.'
        },
        {
          title: 'Bermanfaat',
          desc: 'Membangun sistem yang aktif dipakai pengurus HIMA HKI dan mendukung 400+ peserta seminar.'
        },
        {
          title: 'Terus Belajar',
          desc: 'Membangun sistem digital tanpa latar IT lewat praktik lapangan dan bantuan AI.'
        },
        {
          title: 'Bertumbuh Bersama',
          desc: 'Menghadirkan Aspirasi Kita, Staff of the Month, dan Feedback 360 bagi anggota.'
        }
      ],
      quoteText: '“Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.”',
      quoteSource: 'Hadis rujukan [ISI-13: lengkapi lafaz, penghimpun, dan derajat hadis]'
    },

    leadership: [
      {
        role: 'Kepala Divisi Acara',
        org: 'PKKMB STDIIS 2026',
        period: '2026',
        descLabel: 'Peran:',
        desc: 'Memimpin 11 anggota Divisi Acara dalam merancang dan melaksanakan PKKMB STDIIS 2026 bagi sekitar 500 mahasiswa baru.',
        challengeLabel: 'Tantangan dan Keputusan:',
        challenge: [
          'Menyiapkan lokasi pengganti karena lokasi yang biasa digunakan tidak dapat dipakai akibat pembangunan di area kampus.',
          'Mengubah beberapa format acara dari tahun-tahun sebelumnya dan mempersingkat durasi sesi untuk menyesuaikan dengan fasilitas yang terbatas dan waktu persiapan yang singkat.',
          'Mengambil keputusan akhir atas konsep kegiatan di tengah perbedaan pendapat, dengan menjaga konsistensi arah kegiatan.'
        ],
        resultLabel: 'Hasil:',
        result: 'Kegiatan berjalan sesuai rencana dan mendapat penilaian baik. Melalui survei dan kesan pesan, peserta menilai kegiatan menyenangkan dan panitia ramah, sekaligus mencatat fasilitas yang masih kurang. Sesi yang masih perlu diperbaiki dicatat sebagai bahan evaluasi.'
      },
      {
        role: 'Kepala Departemen PSDM',
        org: 'HIMA HKI, Kabinet Al Hikam',
        period: '2026–2027',
        descLabel: 'Peran:',
        desc: 'Memimpin sekitar 11 staf Departemen PSDM dalam menjalankan program kerja departemen, antara lain TNA, PKO, Aspirasi Kita, Staff of the Month, dan Feedback 360°.',
        challengeLabel: 'Tantangan dan Solusi:',
        challenge: 'Keaktifan staf dalam menjalankan tugas perlu terus didorong. Hal ini diatasi dengan mentoring rutin untuk memantau perkembangan tugas sekaligus mendengar kendala yang dihadapi staf, didukung pembagian PIC per program dan komunikasi aktif.',
        resultLabel: 'Hasil:',
        result: 'Staf merasa terpantau dan didengar, serta menjadi lebih aktif menjalankan tugasnya. Tanggung jawab program terbagi jelas melalui PIC per program.'
      },
      {
        role: 'Staf Kementerian Kaderisasi & Pengembangan SDM',
        org: 'BEM STDIIS — Kabinet Gema Revolusi',
        period: '2025–2026',
        descLabel: 'Peran:',
        desc: 'Ketua Pelaksana Feedback 360°, memimpin tim penyelenggara beranggotakan 4 orang.',
        challengeLabel: 'Tantangan & Solusi:',
        challenge: 'Website Feedback 360° yang dibuat tim mengalami error. Atas arahan pembina, tim beralih ke Google Form agar proses evaluasi tetap berjalan.',
        resultLabel: 'Hasil:',
        result: 'Feedback 360° periode Februari 2026 diikuti 85% pengurus BEM. Setiap peserta menerima rapor pengembangan yang memuat refleksi diri, penilaian rekan, portofolio, kontribusi paling berkesan selama satu tahun di BEM, serta saran pengembangan ke depan.'
      },
      {
        role: 'Staf Divisi Acara & Bendahara Kegiatan',
        org: 'UKM Huffazhul Wahyain',
        period: '2026–sekarang',
        descLabel: 'Peran:',
        desc: 'Sebagai Bendahara Divisi Acara, memegang keuangan hampir seluruh program kerja UKM, mencakup penyusunan anggaran (RAB), pengelolaan dana, dan pelaporan keuangan; kemudian diangkat menjadi Bendahara Umum organisasi.',
        challengeLabel: 'Tantangan & Solusi:',
        challenge: 'Pada beberapa kegiatan, muncul kebutuhan tambahan di luar RAB sehingga anggaran kurang, dan kekurangan tersebut ditutup melalui kas organisasi. Langkah perbaikan: menegaskan kepatuhan tim pada RAB, mengutamakan kebutuhan yang telah direncanakan, dan terus mengingatkan pentingnya efisiensi.',
        resultLabel: 'Hasil:',
        result: 'Dana kegiatan dikelola secara transparan kepada anggota dan dipertanggungjawabkan melalui laporan pertanggungjawaban.'
      }
    ],

    glareStats: [
      {
        icon: '⚡',
        number: '3+',
        label: 'PROYEK DIGITAL',
        desc: 'Sistem nyata untuk seminar & organisasi',
        targetTab: 'projects'
      },
      {
        icon: '🧭',
        number: '10+',
        label: 'KEPANITIAAN',
        desc: 'Dari staf lapangan hingga ketua divisi',
        targetTab: 'committee'
      },
      {
        icon: '🛠',
        number: '6',
        label: 'KEMAMPUAN & ALAT',
        desc: 'Kompetensi yang langsung disertai bukti',
        targetTab: 'skills'
      }
    ],

    tabs: [
      { id: 'projects', icon: '⚡', label: 'Proyek Digital' },
      { id: 'committee', icon: '🧭', label: 'Kepanitiaan' },
      { id: 'skills', icon: '🛠', label: 'Kemampuan & Alat' },
      { id: 'personal', icon: '⛰', label: 'Di Luar Kerja' },
      { id: 'certificates', icon: '🏅', label: 'Sertifikat', requiresFlag: 'showCertificates' }
    ],

    projects: [
      {
        id: 'qobul',
        tag: 'Sistem Seminar • 400+ Peserta',
        title: 'Before I Say Qobul 2026',
        summary: 'Platform pendaftaran seminar, verifikasi pembayaran, e-ticket otomatis, dan check-in QR Code untuk target hingga 800 peserta.',
        thumb: 'images/qobul-1.jpg',
        thumbHint: 'qobul-1.jpg',
        screens: [
          { type: 'youtube', youtube: '', caption: 'Video demo alur pendaftaran, verifikasi, e-ticket, hingga check-in QR Code.' },
          { src: 'images/qobul-1.jpg', caption: 'Halaman pendaftaran peserta dengan 4 kategori tiket.' },
          { src: 'images/qobul-2.jpg', caption: 'Alur unggah bukti pembayaran & penerbitan e-ticket otomatis.' },
          { src: 'images/qobul-3.jpg', caption: 'Dashboard admin verifikasi & check-in QR Code hari-H.' }
        ],
        tech: 'Google Apps Script, Google Workspace',
        need: 'Pendaftaran seminar berkapasitas target hingga 800 peserta dengan 4 kategori tiket yang memerlukan alur verifikasi pembayaran, e-ticket, dan check-in hari-H yang rapi.',
        ownDecision: 'Menentukan kebutuhan sistem, menyusun alur pendaftaran, merancang 4 kategori tiket, mekanisme unggah & verifikasi bukti pembayaran, serta alur e-ticket QR Code.',
        aiRole: 'Membantu penulisan dan perbaikan kode, menyusun struktur sistem, mengatasi kendala teknis, serta mengembangkan tampilan website. Seluruh kebutuhan dan arah sistem ditentukan oleh saya.',
        result: 'Lebih dari 400 peserta terdaftar melalui sistem. [ISI-10: tambahkan jumlah peserta yang check-in hari-H]',
        features: 'Pendaftaran & pengelolaan data peserta; e-ticket otomatis; verifikasi pembayaran & check-in QR Code; dashboard admin.',
        challenge: 'Menghubungkan pendaftaran, pembayaran, e-ticket, dan check-in tanpa latar IT. [ISI-10: tambahkan 1 kendala spesifik + cara mengatasinya]',
        lesson: 'Membangun solusi digital dimulai dari memahami masalah, menentukan kebutuhan, berani mencoba, dan terus belajar.',
        note: '[ISI-10: konfirmasi apakah e-ticket terbit setelah pendaftaran atau setelah admin memverifikasi pembayaran]'
      },
      {
        id: 'simora',
        tag: 'Aktif Dipakai • HIMA HKI',
        title: 'SIMORA',
        summary: 'Sistem Informasi Manajemen Organisasi [ISI-5b] untuk pengajuan surat, sertifikat, pelacakan status, dan arsip dokumen HIMA HKI.',
        thumb: 'images/simora-1.jpg',
        thumbHint: 'simora-1.jpg',
        screens: [
          { type: 'youtube', youtube: '', caption: 'Video demo pengajuan surat, pelacakan status, dan dashboard admin SIMORA.' },
          { src: 'images/simora-1.jpg', caption: 'Antarmuka utama pengajuan surat & sertifikat terpusat.' },
          { src: 'images/simora-2.jpg', caption: 'Pelacakan status pengajuan secara real-time oleh pengurus.' },
          { src: 'images/simora-3.jpg', caption: 'Dashboard admin, basis data anggota, dan arsip dokumen.' }
        ],
        tech: 'Google Apps Script, Google Sheets, Bolt AI (antarmuka)',
        need: 'Pengajuan surat, sertifikat, dan administrasi sebelumnya tersebar lewat chat pribadi sehingga pemantauan status dan arsip dokumen belum terpusat.',
        ownDecision: 'Mengidentifikasi kebutuhan administrasi HIMA HKI, menentukan fitur, menyusun alur pengajuan surat dan sertifikat, pelacakan status, dan dashboard admin.',
        aiRole: 'Bolt AI membantu membangun antarmuka website; AI membantu kode, perbaikan fitur, dan kendala teknis. Konsep dan arah ditentukan oleh saya.',
        result: 'Dipakai pengurus HIMA HKI dan masih aktif digunakan; pengajuan surat menjadi fitur paling sering dipakai. [ISI-11: opsional angka pengajuan/pengguna]',
        features: 'Pengajuan surat & sertifikat terpusat; pelacakan status; dashboard admin; basis data anggota; arsip dokumen.',
        challenge: 'Menerjemahkan kebiasaan administrasi organisasi ke fitur yang mudah dipakai sambil belajar pengembangan web dan memperbaiki kendala saat pemakaian.',
        lesson: 'Membuat sistem bukan sekadar menambah fitur, melainkan memastikan setiap fitur sesuai kebutuhan penggunanya.',
        note: ''
      },
      {
        id: 'scanly',
        tag: 'Lolos Uji Fungsi • QR Scanner',
        title: 'SCANLY',
        summary: 'Sistem pemindaian dan validasi tiket berbasis QR Code yang terhubung langsung ke Google Sheets untuk check-in panitia.',
        thumb: 'images/scanly-1.jpg',
        thumbHint: 'scanly-1.jpg',
        screens: [
          { type: 'youtube', youtube: 'https://youtu.be/eoABcrUFXuk', caption: 'Video demo pemindaian QR Code dan pencatatan kehadiran ke Google Sheets.' },
          { src: 'images/scanly-1.jpg', caption: 'Antarmuka pemindaian QR Code yang praktis dipakai panitia di HP.' },
          { src: 'images/scanly-2.jpg', caption: 'Validasi status tiket otomatis saat QR Code dipindai.' },
          { src: 'images/scanly-3.jpg', caption: 'Pencatatan kehadiran langsung tersinkronisasi ke Google Sheets.' }
        ],
        tech: 'Google Apps Script, Google Sheets, VS Code',
        need: 'Pemeriksaan tiket dan validasi kehadiran manual rentan lambat; dibutuhkan alat pemindaian praktis yang langsung mencatat kehadiran secara rapi.',
        ownDecision: 'Menginisiasi sistem pemindaian tiket berbasis QR Code, menentukan alur validasi, dan menghubungkannya dengan basis data kehadiran.',
        aiRole: 'Membantu penulisan & perbaikan kode, integrasi sistem, dan penyelesaian kendala teknis.',
        result: 'Lolos uji fungsi sesuai skenario pengujian (belum dipakai di acara nyata). Direncanakan untuk kegiatan HIMA HKI atau organisasi lain.',
        features: 'Pemindaian QR Code real-time; validasi tiket otomatis; pencatatan kehadiran ke Google Sheets.',
        challenge: 'Memastikan alur pemindaian dan pencatatan tetap sinkron serta praktis dipakai panitia di lapangan.',
        lesson: 'Menyiapkan dan menguji alat sebelum hari acara membuat tim jauh lebih siap menghadapi operasional.',
        note: ''
      }
    ],

    ongoing: {
      badge: 'Sedang Dikembangkan',
      title: 'Kalender Program Kerja PSDM HIMA HKI',
      desc: 'Website pencatatan dan pemantauan agenda program kerja Departemen PSDM agar perkembangan tiap kegiatan mudah dipantau seluruh staf. [ISI-6: konfirmasi status live]'
    },

    committee: [
      {
        id: 'lomba-2024',
        year: '2024',
        role: 'Staf Divisi Acara',
        title: 'Pekan Perlombaan STDIIS 2024',
        desc: 'Membantu persiapan dan pelaksanaan rangkaian perlombaan mahasiswa, mendukung kebutuhan teknis acara, serta berkoordinasi dengan panitia lain.',
        highlight: false,
        photos: [
          { src: 'images/lomba-2024-1.jpg', caption: 'Persiapan teknis rangkaian Pekan Perlombaan STDIIS 2024.' },
          { src: 'images/lomba-2024-2.jpg', caption: 'Suasana pelaksanaan cabang perlombaan mahasiswa.' },
          { src: 'images/lomba-2024-3.jpg', caption: 'Dokumentasi bersama tim panitia Divisi Acara.' }
        ]
      },
      {
        id: 'wisuda-12',
        year: '[ISI-9: tahun]',
        role: 'Staf Divisi Acara',
        title: 'Wisuda Angkatan XII STDIIS',
        desc: 'Membantu persiapan dan pelaksanaan rangkaian wisuda, mendukung kebutuhan teknis, serta menjaga keselarasan susunan acara.',
        highlight: false,
        photos: [
          { src: 'images/wisuda-12-1.jpg', caption: 'Gladi dan persiapan teknis Wisuda Angkatan XII.' },
          { src: 'images/wisuda-12-2.jpg', caption: 'Koordinasi jalannya susunan acara di lokasi wisuda.' },
          { src: 'images/wisuda-12-3.jpg', caption: 'Momen penutupan bersama panitia Divisi Acara.' }
        ]
      },
      {
        id: 'pkkmb-2025',
        year: '2025',
        role: 'Staf Divisi Musyrif',
        title: 'PKKMB STDIIS 2025',
        desc: 'Mendampingi dan membina kelompok mahasiswa baru selama rangkaian PKKMB agar mengikuti seluruh agenda secara tertib.',
        highlight: false,
        photos: [
          { src: 'images/pkkmb-2025-1.jpg', caption: 'Pendampingan kelompok mahasiswa baru selama sesi PKKMB 2025.' },
          { src: 'images/pkkmb-2025-2.jpg', caption: 'Momen kebersamaan dan arahan kelompok bersama musyrif.' },
          { src: 'images/pkkmb-2025-3.jpg', caption: 'Penutupan rangkaian PKKMB STDIIS 2025.' }
        ]
      },
      {
        id: 'wisuda-13',
        year: '[ISI-9: tahun]',
        role: 'Staf Divisi Penata Audiens',
        title: 'Wisuda Angkatan XIII STDIIS',
        desc: 'Mengatur penempatan dan mengarahkan audiens selama rangkaian wisuda agar acara berlangsung tertib.',
        highlight: false,
        photos: [
          { src: 'images/wisuda-13-1.jpg', caption: 'Penataan alur masuk dan area tempat duduk audiens.' },
          { src: 'images/wisuda-13-2.jpg', caption: 'Pengarahan tamu undangan dan wali wisudawan.' },
          { src: 'images/wisuda-13-3.jpg', caption: 'Dokumentasi tim Divisi Penata Audiens Wisuda XIII.' }
        ]
      },
      {
        id: 'idul-adha-2026',
        year: '2026',
        role: 'Staf Divisi Salat Id',
        title: 'Kegiatan Idul Adha 2026',
        desc: 'Mempersiapkan kesiapan tempat, perlengkapan, dan kebutuhan teknis pelaksanaan salat Idul Adha.',
        highlight: false,
        photos: [
          { src: 'images/idul-adha-2026-1.jpg', caption: 'Persiapan area dan perlengkapan salat Idul Adha 2026.' },
          { src: 'images/idul-adha-2026-2.jpg', caption: 'Pelaksanaan salat Idul Adha yang berlangsung tertib.' },
          { src: 'images/idul-adha-2026-3.jpg', caption: 'Kebersamaan panitia seusai rangkaian kegiatan.' }
        ]
      },
      {
        id: 'pkkmb-2026',
        year: '2026',
        role: 'Ketua Divisi Acara',
        title: 'PKKMB STDIIS 2026',
        desc: 'Mengoordinasikan 11 anggota Divisi Acara untuk rangkaian PKKMB sekitar 500 mahasiswa baru: menyusun konsep, rundown, pembagian tugas, teknis acara, dan koordinasi lintas divisi.',
        highlight: false,
        photos: [
          { src: 'images/pkkmb-2026-1.jpg', caption: 'Koordinasi tim Divisi Acara sebelum rangkaian PKKMB 2026 dimulai.' },
          { src: 'images/pkkmb-2026-2.jpg', caption: 'Suasana utama PKKMB STDIIS 2026 bersama sekitar 500 mahasiswa baru.' },
          { src: 'images/pkkmb-2026-3.jpg', caption: 'Pengawalan rundown dan teknis panggung di lapangan.' },
          { src: 'images/pkkmb-2026-4.jpg', caption: 'Sinkronisasi lintas divisi selama rangkaian kegiatan berlangsung.' },
          { src: 'images/pkkmb-2026-5.jpg', caption: 'Dokumentasi bersama 11 anggota Divisi Acara PKKMB STDIIS 2026.' }
        ]
      },
      {
        id: 'proker-org',
        year: '2025–2026',
        role: 'Panitia & Penggerak Program',
        title: 'Kepanitiaan Program Kerja Organisasi',
        desc: 'Terlibat aktif sebagai panitia di berbagai program kerja dan agenda internal organisasi kampus — mulai dari HIMA HKI, BEM STDIIS, hingga UKM Huffazhul Wahyain — mulai dari perencanaan teknis acara, koordinasi peserta, pencatatan keuangan kegiatan, hingga evaluasi pelaksanaan.',
        highlight: false,
        photos: [
          { src: 'images/proker-org-1.jpg', caption: 'Rapat koordinasi dan persiapan program kerja organisasi.' },
          { src: 'images/proker-org-2.jpg', caption: 'Pelaksanaan kegiatan pengembangan anggota dan agenda internal.' },
          { src: 'images/proker-org-3.jpg', caption: 'Kolaborasi panitia lintas departemen di lapangan.' },
          { src: 'images/proker-org-4.jpg', caption: 'Dokumentasi dan evaluasi pasca-pelaksanaan program kerja.' }
        ]
      }
    ],
    certificates: [
      {
        id: 'cert-1',
        year: '2026',
        issuer: 'Google & Coursera',
        title: 'Profesional Google AI',
        desc: 'Menguasai penerapan AI untuk riset, komunikasi, pembuatan konten, dan analisis data, serta telah membangun 20+ artefak dan solusi AI kustom.',
        image: 'images/sertifikat-1.jpg'
      },
      {
        id: 'cert-2',
        year: '2026',
        issuer: 'Akademi OpenAI',
        title: 'Agen dan Alur Kerja',
        desc: 'Berfokus pada pengelolaan alur kerja AI secara terstruktur, mulai dari menentukan ruang lingkup tugas, mengumpulkan konteks, menetapkan batasan, hingga meninjau dan memverifikasi hasil kerja agen.',
        image: 'images/sertifikat-2.jpg'
      },
      {
        id: 'cert-3',
        year: '2026',
        issuer: 'IBM SkillsBuild',
        title: 'Build an AI Agent',
        desc: 'Sertifikat kredensial yang diterbitkan oleh IBM SkillsBuild sebagai bukti penyelesaian dan pemahaman dalam membangun agen kecerdasan buatan (AI Agent).',
        image: 'images/sertifikat-3.jpg'
      },
      {
        id: 'cert-4',
        year: '2026',
        issuer: 'Hijrah Coach (IC-Agile & ICF)',
        title: 'Agile Hijrah Coaching Fundamental Workshop',
        desc: 'Pelatihan sertifikasi kompetensi coaching berbasis prinsip Agile yang mematuhi standar internasional dari International Consortium for Agile (IC-Agile) dan International Coaching Federation (ICF).',
        image: 'images/sertifikat-4.jpg'
      },
      {
        id: 'cert-5',
        year: '2025',
        issuer: 'Akademi Maharah (أكاديمية مهارة)',
        title: 'Peserta Musabaqah Bulughul Maram (Gold Medal / Predikat الممتاز)',
        desc: 'Penghargaan atas partisipasi dan pencapaian medali emas dalam kompetisi pemahaman dan pengamalan hadis-hadis hukum Bulughul Maram bertema "إحياء السنة بفهم أحاديث الأحكام والعمل بها".',
        image: 'images/sertifikat-5.jpg'
      },
      {
        id: 'cert-6',
        year: '2025',
        issuer: 'Akademi Maharah (أكاديمية مهارة)',
        title: 'Peserta Olimpiade Bahasa Arab (Gold Medal / Predikat الممتاز)',
        desc: 'Penghargaan atas partisipasi dan pencapaian medali emas dalam kompetisi Olimpiade Bahasa Arab dalam rangka Hari Bahasa Arab Internasional.',
        image: 'images/sertifikat-6.jpg'
      }
    ],

    skills: [
      {
        title: 'Kepemimpinan Tim',
        proof: 'Ketua Divisi Acara PKKMB STDIIS 2026 (11 staf, ~500 maba) dan Kepala Departemen PSDM HIMA HKI.'
      },
      {
        title: 'Perancangan Sistem Digital',
        proof: 'Merancang alur pendaftaran, verifikasi pembayaran, e-ticket otomatis, hingga check-in QR Code pada Before I Say Qobul 2026.'
      },
      {
        title: 'Administrasi Digital',
        proof: 'Membangun SIMORA yang aktif dipakai pengurus HIMA HKI untuk surat, sertifikat, pelacakan status, dan arsip dokumen.'
      },
      {
        title: 'Pengembangan SDM',
        proof: 'Menggerakkan program PSDM HIMA HKI (TNA, PKO, Aspirasi Kita, Staff of the Month, Feedback 360) dan Feedback 360 BEM STDIIS.'
      },
      {
        title: 'Pengelolaan Keuangan Kegiatan',
        proof: 'Menjalankan amanah sebagai bendahara kegiatan UKM Huffazhul Wahyain.'
      },
      {
        title: 'Pemanfaatan AI & Teknologi',
        proof: 'Membangun tiga sistem digital organisasi dengan bantuan Bolt AI dan alat AI lain [ISI-17: sebutkan alat AI yang dipakai].'
      }
    ],

    techStack: [
      { icon: 'GS', name: 'Google Apps Script' },
      { icon: '📊', name: 'Google Sheets' },
      { icon: '☁', name: 'Google Workspace' },
      { icon: 'VS', name: 'VS Code' },
      { icon: '⚡', name: 'Bolt AI' },
      { icon: '{}', name: 'HTML / CSS / JS' },
      { icon: 'QR', name: 'QR Check-in Flow' },
      { icon: '✦', name: 'Alat AI [ISI-17]' }
    ],

    personal: {
      runningTitle: 'Lari & Menjaga Ritme',
      runningText: 'Bagi saya, berlari bukan sekadar olahraga atau tentang seberapa cepat menyelesaikan jarak tertentu. Berlari menjadi cara menjaga kebugaran, menikmati proses, dan menemukan ketenangan di tengah kesibukan.',
      runningPhotoHint: 'lari.jpg [ISI-1]',
      travelTitle: 'Menjelajahi Alam',
      travelParagraphs: [
        'Bagi saya, alam selalu punya cara tersendiri untuk menghadirkan ketenangan sekaligus pengalaman baru. Saya senang menjelajahi berbagai destinasi alam, mulai dari pegunungan yang menawarkan kesejukan dan hamparan pemandangan luas, hingga pantai yang menghadirkan suara ombak dan suasana yang menenangkan.',
        'Setiap perjalanan bukan sekadar tentang sampai di suatu tempat, melainkan juga tentang menikmati setiap prosesnya: menyusuri jalan yang belum pernah dilewati, mengagumi keindahan yang ditemui, dan memberi ruang bagi diri sendiri untuk sejenak menjauh dari rutinitas. Dari setiap perjalanan, saya menemukan cerita, sudut pandang, dan pengalaman baru yang membuat saya semakin menghargai keindahan alam serta hal-hal sederhana dalam hidup.'
      ],
      travelBtn: 'Mari Berkelana Bersamaku',
      travelModalTitle: 'Destinasi Alam yang Pernah Dikunjungi',
      travelModalDesc: 'Setiap tempat menyimpan cerita, suasana, dan pengalaman berbeda — pilih kategori di bawah untuk melihat jejak perjalanannya.',
      travelFilterAll: 'Semua',
      destinations: [
        {
          type: 'Gunung',
          name: '[ISI-15: nama gunung]',
          date: '[ISI-15: bulan/tahun]',
          story: '[ISI-15: cerita singkat 1–2 kalimat tentang pengalaman di sini]',
          image: 'images/gunung-1.jpg',
          hint: 'gunung-1.jpg'
        },
        {
          type: 'Pantai',
          name: '[ISI-15: nama pantai]',
          date: '[ISI-15: bulan/tahun]',
          story: '[ISI-15: cerita singkat 1–2 kalimat tentang pengalaman di sini]',
          image: 'images/pantai-1.jpg',
          hint: 'pantai-1.jpg'
        },
        {
          type: 'Alam Lain',
          name: '[ISI-15: destinasi alam lain]',
          date: '[ISI-15: bulan/tahun]',
          story: '[ISI-15: cerita singkat 1–2 kalimat tentang pengalaman di sini]',
          image: 'images/alam-1.jpg',
          hint: 'alam-1.jpg'
        }
      ]
    },

    pinnedComment: {
      author: 'Bhekti Nugroho',
      date: '2026',
      text: 'Terima kasih sudah mampir! Silakan tinggalkan pesan, masukan, atau sekadar menyapa di kolom komentar ini.',
      pinned: true
    }
  },

  /* =======================================================================
     ENGLISH VERSION (EN)
     ======================================================================= */
  en: {
    metaTitle: 'BHEKTI — Portfolio | Leading Teams. Building Systems.',
    preloader: {
      line1: 'Welcome To My',
      line2: 'Portfolio Website',
      loading: 'Loading',
      skip: 'Skip ↗'
    },

    ui: {
      'nav.home': 'Home',
      'nav.about': 'About',
      'nav.portfolio': 'Portfolio',
      'nav.contact': 'Contact',

      'hero.ctaProjects': 'Projects',
      'hero.ctaContact': 'Contact Me',
      'hero.findMe': 'FIND ME',

      'about.viewCv': 'View Resume',
      'about.viewProjects': 'View Projects',
      'about.eduHeading': 'Education',
      'about.expHeading': 'Leadership & Organizational Experience',

      'portfolio.title': 'Portfolio',
      'portfolio.desc': 'From the systems I\'ve built and the committees I\'ve served on, to my skills, certifications, and activities outside organizations, all of it is part of my journey of continuous growth.',

      'contact.title': 'Contact Me',
      'contact.desc': 'Have a question, want to collaborate, or just want to say hi? Send me a message or leave a comment below...',
      'contact.formTitle': 'Get in Touch',
      'contact.formSubtitle': 'Write your message and send it directly via WhatsApp or Email.',
      'contact.namePh': 'Your Name',
      'contact.emailPh': 'Your Email',
      'contact.msgPh': 'Your Message...',
      'contact.sendWa': 'Send via WhatsApp',
      'contact.sendEmail': 'Send via Email',

      'comments.title': 'Comments',
      'comments.nameLabel': 'Name',
      'comments.namePh': 'Enter your name',
      'comments.textLabel': 'Comment',
      'comments.textPh': 'Write your comment here...',
      'comments.photoLabel': 'Profile Photo (optional)',
      'comments.choosePhoto': 'Choose Profile Photo',
      'comments.photoHint': 'Max file size: 5MB',
      'comments.submit': 'Post Comment',

      'footer.backTop': 'Back to top ↑'
    },

    labels: {
      cvNotReady: 'CV file (images/cv.pdf) has not been placed in the images/ folder yet.',
      photoPlaceholderTitle: 'Photo Slot Ready',
      photoPlaceholderHint: 'Place file in images/:',
      openCaseStudy: 'Read Case Study',
      openAlbum: 'Open Photo Album',
      photosUnit: 'Photos',
      destinationsUnit: 'Destinations',
      albumPlaceholderTitle: 'Event Documentation Slot',
      resultPrefix: 'Outcome:',
      challengePrefix: 'Challenge & Solution:',
      modalTech: 'Tools & Stack',
      modalNeed: 'Problem & Need',
      modalOwnDecision: 'Decisions I Made Myself',
      modalAiRole: 'Role of AI (Transparent)',
      modalResult: 'Outcome & Status',
      modalFeatures: 'Core Features',
      modalChallenge: 'Challenge',
      modalLesson: 'Lesson Learned',
      modalNote: 'Verification Note',
      techStackTitle: 'Tools & Technology Used',
      stravaBtn: 'View Strava Profile ↗',
      pinnedBadge: 'Pinned',
      commentsLocalMode: 'Local Preview Mode',
      commentsOnlineMode: 'Saved Online',
      formEmptyError: 'Please fill in your name, email, and message first.',
      commentEmptyError: 'Please enter both your name and comment.',
      photoTooBigError: 'Maximum photo size is 5MB.',
      commentAdded: 'Your comment has been posted!',
      waRedirectToast: 'Opening WhatsApp to send your message...',
      emailRedirectToast: 'Opening your Email app to send your message...',
      footerCopy: '© 2026 Bhekti Nugroho Sudyatmoko.'
    },

    hero: {
      line1: 'Leading Teams.',
      line2: 'Building Systems.',
      typewriter: [
        'Islamic Family Law Undergraduate',
        'Organizational Digital Systems Builder'
      ],
      subtagline: 'Islamic Family Law student, active in organizations and building digital systems that make organizational work easier.',
      widgetTitle: 'Impact Snapshot',
      widgetSubtitle: '4 key milestones across leadership & systems',
      widgetBannerName: 'Bhekti Nugroho Sudyatmoko',
      widgetBannerMeta: 'Islamic Family Law • STDI Imam Syafi’i Jember',
      stats: [
        {
          value: 400,
          prefix: '',
          suffix: '+',
          label: 'Registered participants in Before I Say Qobul 2026 seminar'
        },
        {
          value: 500,
          prefix: '~',
          suffix: '',
          label: 'Incoming freshmen in PKKMB STDIIS 2026 (Event Division Head)'
        },
        {
          value: 11,
          prefix: '',
          suffix: '',
          label: 'Staff led in HRD Department, HIMA HKI [ISI-2]'
        },
        {
          value: 6,
          prefix: '',
          suffix: '',
          label: 'Development programs & initiatives at PSDM HIMA HKI'
        }
      ]
    },

    about: {
      greet: 'Hello, I’m',
      name: 'Bhekti Nugroho Sudyatmoko',
      roleNote: 'Islamic Family Law Undergraduate — STDI Imam Syafi’i Jember',
      bio: 'I don\'t have an IT background, and I didn\'t start from the technology. I started from the problem: figuring out where a process gets stuck, then thinking about how to solve it. With the help of AI, I build websites and digital systems to address those problems, most of which I encountered within organizational settings. The goal is simple: to bring work that was once scattered across many places into one easy-to-use system.',
      portraitFrontLabel: 'Main Photo',
      portraitFrontHint: 'foto-diri.jpg [ISI-1]',
      portraitBackLabel: 'Second Side',
      portraitBackHint: 'foto-diri-2.jpg (Running / Nature / Casual)',
      education: {
        levels: [
          {
            level: 'Bachelor’s Degree (S1)',
            year: '2024 – Present',
            school: 'STDI Imam Syafi’i Jember',
            detail: 'Islamic Family Law (Ahwal Syakhshiyyah)',
            current: true
          },
          {
            level: 'Islamic Senior High School (Madrasah Aliyah)',
            year: '2020 - 2023',
            school: 'Islamic Centre Bin Baz',
            detail: 'Science Track (IPA) · Pesantren with an integrated curriculum (religious studies and Ministry of Religious Affairs)',
            current: false
          },
          {
            level: 'Salafiyah Wustha (Junior High School equivalent)',
            year: '2017 - 2020',
            school: 'Islamic Centre Bin Baz',
            detail: 'Pesantren-based junior secondary education',
            current: false
          }
        ],
        momentTitle: 'A Moment That Shaped My Leadership',
        momentText: '[ISI-12: write one real moment from PKKMB 2026 in 3–5 sentences — what went off plan, what decision you made, and the outcome.]'
      },
      values: [
        {
          title: 'Trustworthy',
          desc: 'Managing UKM event finances as treasurer with clean, accountable records.'
        },
        {
          title: 'Beneficial',
          desc: 'Building systems actively used by HIMA HKI and supporting 400+ seminar attendees.'
        },
        {
          title: 'Continuous Learning',
          desc: 'Building working digital systems without an IT background through practice and AI.'
        },
        {
          title: 'Growing Together',
          desc: 'Creating Aspirasi Kita, Staff of the Month, and Feedback 360 for members.'
        }
      ],
      quoteText: '“The best of people are those who are most beneficial to others.”',
      quoteSource: 'Hadith reference [ISI-13: add verified wording, compiler, and grading]'
    },

    leadership: [
      {
        role: 'Head of the Events Division',
        org: 'PKKMB STDIIS 2026',
        period: '2026',
        descLabel: 'Role:',
        desc: 'Led an 11-member Events Division in designing and running PKKMB STDIIS 2026, the new-student orientation for around 500 students.',
        challengeLabel: 'Challenges and Decisions:',
        challenge: [
          'Arranged an alternative venue after the usual one became unavailable due to campus construction.',
          'Changed several event formats from previous years and shortened session durations to fit limited facilities and a short preparation time.',
          'Made the final decision on the program concept amid differing views, keeping the direction of the event consistent.'
        ],
        resultLabel: 'Result:',
        result: 'The event ran according to plan and was well received. In surveys and feedback messages, participants described it as enjoyable and the committee as friendly, while also noting the limited facilities. Sessions that needed improvement were recorded for evaluation.'
      },
      {
        role: 'Head of the Human Resources Development Department',
        org: 'HIMA HKI, Al Hikam Cabinet',
        period: '2026–2027',
        descLabel: 'Role:',
        desc: "Led around 11 staff members of the Human Resources Development Department in running the department's work programs, including TNA, PKO, Aspirasi Kita, Staff of the Month, and 360° Feedback.",
        challengeLabel: 'Challenges and Solutions:',
        challenge: 'Staff engagement in carrying out tasks needed continuous encouragement. This was addressed through regular mentoring sessions to monitor task progress and hear the obstacles staff faced, supported by a person-in-charge (PIC) for each program and active communication.',
        resultLabel: 'Result:',
        result: 'Staff felt monitored and heard, and became more active in carrying out their tasks. Program responsibilities were clearly assigned through a PIC for each program.'
      },
      {
        role: 'Staff, Ministry of Cadre Development & Human Resource Development',
        org: 'BEM STDIIS (Student Executive Board) — Gema Revolusi Cabinet',
        period: '2025–2026',
        descLabel: 'Role:',
        desc: 'Lead Organizer of the 360° Feedback program, heading a 4-person organizing team.',
        challengeLabel: 'Challenge & Solution:',
        challenge: "The 360° Feedback website built by the team encountered an error. On the advisor's guidance, the team switched to Google Form so the evaluation could continue.",
        resultLabel: 'Result:',
        result: 'The February 2026 360° Feedback round involved 85% of BEM members. Each participant received a development report containing self-reflection, peer assessments, a portfolio, their most memorable contributions over one year in BEM, and recommendations for future growth.'
      },
      {
        role: 'Staff, Events Division & Event Treasurer',
        org: 'Huffazhul Wahyain Student Activity Unit (UKM)',
        period: '2026–Present',
        descLabel: 'Role:',
        desc: "As Treasurer of the Events Division, handled finances for nearly all of the unit's programs, covering budget planning (RAB), fund management, and financial reporting; later appointed General Treasurer of the organization.",
        challengeLabel: 'Challenge & Solution:',
        challenge: "On several events, additional needs arose outside the budget plan (RAB), creating a shortfall that was covered through the organization's cash reserves. Corrective action: reinforced the team's adherence to the RAB, prioritized planned needs, and consistently reminded everyone to keep spending efficient.",
        resultLabel: 'Result:',
        result: 'Event funds were managed transparently for members and accounted for through formal accountability reports.'
      }
    ],

    glareStats: [
      {
        icon: '⚡',
        number: '3+',
        label: 'DIGITAL PROJECTS',
        desc: 'Working systems for events & organizations',
        targetTab: 'projects'
      },
      {
        icon: '🧭',
        number: '10+',
        label: 'COMMITTEES',
        desc: 'From field staff to event division head',
        targetTab: 'committee'
      },
      {
        icon: '🛠',
        number: '6',
        label: 'SKILLS & STACK',
        desc: 'Capabilities backed by concrete proof',
        targetTab: 'skills'
      }
    ],

    tabs: [
      { id: 'projects', icon: '⚡', label: 'Digital Projects' },
      { id: 'committee', icon: '🧭', label: 'Committees' },
      { id: 'skills', icon: '🛠', label: 'Skills & Stack' },
      { id: 'personal', icon: '⛰', label: 'Beyond Work' },
      { id: 'certificates', icon: '🏅', label: 'Certificates', requiresFlag: 'showCertificates' }
    ],

    projects: [
      {
        id: 'qobul',
        tag: 'Event System • 400+ Registrants',
        title: 'Before I Say Qobul 2026',
        summary: 'End-to-end seminar registration, payment verification, automated e-tickets, and QR check-in designed for up to 800 attendees.',
        thumb: 'images/qobul-1.jpg',
        thumbHint: 'qobul-1.jpg',
        screens: [
          { type: 'youtube', youtube: '', caption: 'Demo video of registration, payment verification, e-tickets, and QR check-in.' },
          { src: 'images/qobul-1.jpg', caption: 'Participant registration flow across 4 ticket categories.' },
          { src: 'images/qobul-2.jpg', caption: 'Payment-proof verification and automated e-ticket issuance.' },
          { src: 'images/qobul-3.jpg', caption: 'Admin dashboard and on-site QR Code check-in workflow.' }
        ],
        tech: 'Google Apps Script, Google Workspace',
        need: 'A seminar targeting up to 800 attendees across 4 ticket categories needed clean payment verification, e-ticketing, and on-site check-in.',
        ownDecision: 'Defined system requirements, registration workflow, 4 ticket categories, payment-proof verification rules, and QR check-in flow.',
        aiRole: 'Assisted with coding, debugging, system structure, and web UI development. All requirements and direction were decided by me.',
        result: 'Over 400 participants registered through the platform. [ISI-10: add on-site check-in count]',
        features: 'Participant registration & database; automated e-tickets; payment verification & QR check-in; admin dashboard.',
        challenge: 'Connecting registration, payments, ticketing, and check-in without an IT background. [ISI-10: add 1 specific issue + solution]',
        lesson: 'Building digital solutions starts with understanding the problem, defining needs, daring to try, and learning continuously.',
        note: '[ISI-10: confirm whether e-tickets are issued upon registration or after admin payment verification]'
      },
      {
        id: 'simora',
        tag: 'In Active Use • HIMA HKI',
        title: 'SIMORA',
        summary: 'Organizational Management Information System [ISI-5b] centralizing letter/certificate requests, status tracking, and archives for HIMA HKI.',
        thumb: 'images/simora-1.jpg',
        thumbHint: 'simora-1.jpg',
        screens: [
          { type: 'youtube', youtube: '', caption: 'Demo video of letter submissions, status tracking, and the SIMORA admin dashboard.' },
          { src: 'images/simora-1.jpg', caption: 'Centralized portal for letter and certificate submissions.' },
          { src: 'images/simora-2.jpg', caption: 'Real-time submission status tracking for student executives.' },
          { src: 'images/simora-3.jpg', caption: 'Admin dashboard, member directory, and document archives.' }
        ],
        tech: 'Google Apps Script, Google Sheets, Bolt AI (interface)',
        need: 'Letter and certificate requests were previously scattered across private chats without centralized tracking or document archiving.',
        ownDecision: 'Identified HIMA HKI administrative pain points, defined features, mapped submission and tracking flows, and structured the admin dashboard.',
        aiRole: 'Bolt AI helped scaffold the interface; AI assisted with code, feature updates, and troubleshooting. Concept and direction were mine.',
        result: 'Actively used by HIMA HKI executives; official letter submission is the most frequently used feature. [ISI-11: optional usage metrics]',
        features: 'Centralized letter & certificate requests; status tracking; admin dashboard; member database; document archive.',
        challenge: 'Translating daily organizational habits into usable web features while learning development and fixing live usage issues.',
        lesson: 'Good systems are not about piling up features, but making every feature fit real user needs.',
        note: ''
      },
      {
        id: 'scanly',
        tag: 'Tested & Ready • QR Scanner',
        title: 'SCANLY',
        summary: 'QR Code ticket scanner and attendance validator connected directly to Google Sheets for faster committee check-in.',
        thumb: 'images/scanly-1.jpg',
        thumbHint: 'scanly-1.jpg',
        screens: [
          { type: 'youtube', youtube: 'https://youtu.be/eoABcrUFXuk', caption: 'Demo video of QR Code scanning and direct attendance logging to Google Sheets.' },
          { src: 'images/scanly-1.jpg', caption: 'Mobile-friendly QR scanner built for committee check-in.' },
          { src: 'images/scanly-2.jpg', caption: 'Instant ticket validation as each QR Code is scanned.' },
          { src: 'images/scanly-3.jpg', caption: 'Direct attendance logging synced to Google Sheets.' }
        ],
        tech: 'Google Apps Script, Google Sheets, VS Code',
        need: 'Manual ticket checking slows down entry; a fast scanning tool was needed to validate tickets and record attendance reliably.',
        ownDecision: 'Initiated the QR ticket validation concept, mapped scanning rules, and linked ticket records to the attendance spreadsheet.',
        aiRole: 'Assisted with writing and debugging code, integration steps, and technical troubleshooting.',
        result: 'Passed functional testing across test scenarios (not yet deployed at a live event). Planned for upcoming HIMA HKI or campus events.',
        features: 'Real-time QR scanning; automated ticket validation; direct attendance logging to Google Sheets.',
        challenge: 'Keeping scanning and database logging reliable and easy for committee members on-site.',
        lesson: 'Building and testing tools ahead of time equips the team before real event pressure arrives.',
        note: ''
      }
    ],

    ongoing: {
      badge: 'In Progress',
      title: 'PSDM HIMA HKI Work Program Calendar',
      desc: 'A dedicated web tracker for logging and monitoring PSDM departmental agendas so every staff member can follow progress clearly. [ISI-6: confirm live status]'
    },

    committee: [
      {
        id: 'lomba-2024',
        year: '2024',
        role: 'Event Division Staff',
        title: 'STDIIS Competition Week 2024',
        desc: 'Supported preparation and technical execution of student competitions while coordinating with fellow committee members.',
        highlight: false,
        photos: [
          { src: 'images/lomba-2024-1.jpg', caption: 'Technical preparations for STDIIS Competition Week 2024.' },
          { src: 'images/lomba-2024-2.jpg', caption: 'Student competitions taking place on campus.' },
          { src: 'images/lomba-2024-3.jpg', caption: 'Group photo with the Event Division committee.' }
        ]
      },
      {
        id: 'wisuda-12',
        year: '[ISI-9: year]',
        role: 'Event Division Staff',
        title: 'STDIIS 12th Graduation Ceremony',
        desc: 'Assisted ceremony preparation, technical logistics, and rundown synchronization across committees.',
        highlight: false,
        photos: [
          { src: 'images/wisuda-12-1.jpg', caption: 'Rehearsal and technical setup for the 12th Graduation.' },
          { src: 'images/wisuda-12-2.jpg', caption: 'On-site rundown coordination during the ceremony.' },
          { src: 'images/wisuda-12-3.jpg', caption: 'Closing documentation with the Event Division team.' }
        ]
      },
      {
        id: 'pkkmb-2025',
        year: '2025',
        role: 'Mentor Division (Musyrif)',
        title: 'PKKMB STDIIS 2025',
        desc: 'Guided and mentored a group of incoming freshmen throughout orientation to ensure orderly participation.',
        highlight: false,
        photos: [
          { src: 'images/pkkmb-2025-1.jpg', caption: 'Mentoring incoming freshmen during PKKMB 2025 sessions.' },
          { src: 'images/pkkmb-2025-2.jpg', caption: 'Group briefing and bonding with freshmen mentees.' },
          { src: 'images/pkkmb-2025-3.jpg', caption: 'Closing ceremony of PKKMB STDIIS 2025.' }
        ]
      },
      {
        id: 'wisuda-13',
        year: '[ISI-9: year]',
        role: 'Audience Management Staff',
        title: 'STDIIS 13th Graduation Ceremony',
        desc: 'Managed seating placement and audience flow throughout the graduation ceremony.',
        highlight: false,
        photos: [
          { src: 'images/wisuda-13-1.jpg', caption: 'Organizing guest entry flow and seating zones.' },
          { src: 'images/wisuda-13-2.jpg', caption: 'Guiding guests and graduates’ families.' },
          { src: 'images/wisuda-13-3.jpg', caption: 'Audience Management Division team photo.' }
        ]
      },
      {
        id: 'idul-adha-2026',
        year: '2026',
        role: 'Eid Prayer Division Staff',
        title: 'Eid al-Adha Celebration 2026',
        desc: 'Prepared the venue, equipment, and technical needs for the congregational Eid al-Adha prayer.',
        highlight: false,
        photos: [
          { src: 'images/idul-adha-2026-1.jpg', caption: 'Setting up the venue and prayer equipment for Eid al-Adha 2026.' },
          { src: 'images/idul-adha-2026-2.jpg', caption: 'Orderly congregational Eid al-Adha prayer.' },
          { src: 'images/idul-adha-2026-3.jpg', caption: 'Committee gathering after the event concluded.' }
        ]
      },
      {
        id: 'pkkmb-2026',
        year: '2026',
        role: 'Head of Event Division',
        title: 'PKKMB STDIIS 2026',
        desc: 'Led 11 Event Division members for ~500 incoming freshmen: crafted the concept and rundown, delegated tasks, handled technical readiness, and coordinated across divisions.',
        highlight: false,
        photos: [
          { src: 'images/pkkmb-2026-1.jpg', caption: 'Pre-event briefing with the Event Division team.' },
          { src: 'images/pkkmb-2026-2.jpg', caption: 'Main PKKMB STDIIS 2026 session with ~500 incoming freshmen.' },
          { src: 'images/pkkmb-2026-3.jpg', caption: 'Managing rundown pacing and stage logistics on-site.' },
          { src: 'images/pkkmb-2026-4.jpg', caption: 'Cross-division coordination throughout the orientation.' },
          { src: 'images/pkkmb-2026-5.jpg', caption: 'Team photo with all 11 Event Division members.' }
        ]
      },
      {
        id: 'proker-org',
        year: '2025–2026',
        role: 'Program Committee & Coordinator',
        title: 'Organizational Work Program Committees',
        desc: 'Actively contributed to organizing committees across internal campus organization work programs — spanning HIMA HKI, BEM STDIIS, and UKM Huffazhul Wahyain — covering technical event planning, participant coordination, event budgeting, and post-program evaluation.',
        highlight: false,
        photos: [
          { src: 'images/proker-org-1.jpg', caption: 'Coordination meeting and preparation for organizational work programs.' },
          { src: 'images/proker-org-2.jpg', caption: 'Delivering member development agendas and internal programs.' },
          { src: 'images/proker-org-3.jpg', caption: 'Cross-department committee collaboration on-site.' },
          { src: 'images/proker-org-4.jpg', caption: 'Post-event review and documentation with the organizing team.' }
        ]
      }
    ],
    certificates: [
      {
        id: 'cert-1',
        year: '2026',
        issuer: 'Google & Coursera',
        title: 'Google AI Professional',
        desc: 'Mastered AI applications for research, communication, content creation, and data analysis, and built 20+ custom AI artifacts and solutions.',
        image: 'images/sertifikat-1.jpg'
      },
      {
        id: 'cert-2',
        year: '2026',
        issuer: 'OpenAI Academy',
        title: 'Agents and Workflows',
        desc: 'Focused on structured AI workflow management, from scoping tasks, gathering context, and setting guardrails to reviewing and verifying agent outputs.',
        image: 'images/sertifikat-2.jpg'
      },
      {
        id: 'cert-3',
        year: '2026',
        issuer: 'IBM SkillsBuild',
        title: 'Build an AI Agent',
        desc: 'Credential certificate issued by IBM SkillsBuild verifying completion and proficiency in building artificial intelligence agents (AI Agents).',
        image: 'images/sertifikat-3.jpg'
      },
      {
        id: 'cert-4',
        year: '2026',
        issuer: 'Hijrah Coach (IC-Agile & ICF)',
        title: 'Agile Hijrah Coaching Fundamental Workshop',
        desc: 'Certification training in Agile-based coaching competencies adhering to international standards from the International Consortium for Agile (IC-Agile) and the International Coaching Federation (ICF).',
        image: 'images/sertifikat-4.jpg'
      },
      {
        id: 'cert-5',
        year: '2025',
        issuer: 'Maharah Academy (أكاديمية مهارة)',
        title: 'Bulughul Maram Competition Participant (Gold Medal / Mumtaz Distinction)',
        desc: 'Award for participation and Gold Medal achievement in the Bulughul Maram legal hadith comprehension and practice competition themed "إحياء السنة بفهم أحاديث الأحكام والعمل بها".',
        image: 'images/sertifikat-5.jpg'
      },
      {
        id: 'cert-6',
        year: '2025',
        issuer: 'Maharah Academy (أكاديمية مهارة)',
        title: 'Arabic Language Olympiad Participant (Gold Medal / Mumtaz Distinction)',
        desc: 'Award for participation and Gold Medal achievement in the Arabic Language Olympiad held in commemoration of World Arabic Language Day.',
        image: 'images/sertifikat-6.jpg'
      }
    ],

    skills: [
      {
        title: 'Team Leadership',
        proof: 'Head of Event Division at PKKMB STDIIS 2026 (11 staff, ~500 freshmen) and Head of PSDM Department at HIMA HKI.'
      },
      {
        title: 'Digital System Design',
        proof: 'Designed registration, payment verification, automated e-tickets, and QR check-in for Before I Say Qobul 2026.'
      },
      {
        title: 'Digital Administration',
        proof: 'Built SIMORA, actively used by HIMA HKI executives for letters, certificates, status tracking, and archives.'
      },
      {
        title: 'Human Resource Development',
        proof: 'Led PSDM HIMA HKI programs (TNA, PKO, Aspirasi Kita, Staff of the Month, Feedback 360) and Feedback 360 at BEM STDIIS.'
      },
      {
        title: 'Event Financial Management',
        proof: 'Served as event treasurer at UKM Huffazhul Wahyain, managing budgets and financial records.'
      },
      {
        title: 'AI & Technology Utilization',
        proof: 'Built three organizational digital systems with Bolt AI and other AI tools [ISI-17: list AI tools used].'
      }
    ],

    techStack: [
      { icon: 'GS', name: 'Google Apps Script' },
      { icon: '📊', name: 'Google Sheets' },
      { icon: '☁', name: 'Google Workspace' },
      { icon: 'VS', name: 'VS Code' },
      { icon: '⚡', name: 'Bolt AI' },
      { icon: '{}', name: 'HTML / CSS / JS' },
      { icon: 'QR', name: 'QR Check-in Flow' },
      { icon: '✦', name: 'AI Tools [ISI-17]' }
    ],

    personal: {
      runningTitle: 'Running & Keeping Rhythm',
      runningText: 'For me, running is not just exercise or about speed. It is how I stay fit, enjoy the process, and find calm amid busy academic and organizational schedules.',
      runningPhotoHint: 'lari.jpg [ISI-1]',
      travelTitle: 'Exploring Nature',
      travelParagraphs: [
        'For me, nature always has its own way of bringing calm alongside fresh experiences. I love exploring natural destinations—from cool mountain ridges with sweeping views to quiet beaches filled with the soothing sound of waves.',
        'Every trip is never just about reaching a destination, but about embracing the journey itself: walking unfamiliar trails, admiring the beauty along the way, and giving myself space to step back from daily routines. Each journey leaves me with new stories, perspectives, and a deeper appreciation for nature and life’s simple moments.'
      ],
      travelBtn: 'Let’s Explore Together',
      travelModalTitle: 'Nature Destinations I’ve Explored',
      travelModalDesc: 'Every place carries its own story and atmosphere — filter by category below to explore the journeys.',
      travelFilterAll: 'All',
      destinations: [
        {
          type: 'Mountain',
          name: '[ISI-15: mountain name]',
          date: '[ISI-15: month/year]',
          story: '[ISI-15: 1–2 sentence story from this trip]',
          image: 'images/gunung-1.jpg',
          hint: 'gunung-1.jpg'
        },
        {
          type: 'Beach',
          name: '[ISI-15: beach name]',
          date: '[ISI-15: month/year]',
          story: '[ISI-15: 1–2 sentence story from this trip]',
          image: 'images/pantai-1.jpg',
          hint: 'pantai-1.jpg'
        },
        {
          type: 'Other Nature',
          name: '[ISI-15: destination name]',
          date: '[ISI-15: month/year]',
          story: '[ISI-15: 1–2 sentence story from this trip]',
          image: 'images/alam-1.jpg',
          hint: 'alam-1.jpg'
        }
      ]
    },

    pinnedComment: {
      author: 'Bhekti Nugroho',
      date: '2026',
      text: 'Thanks for stopping by! Feel free to leave a note, feedback, or simply say hello in the comments below.',
      pinned: true
    }
  }
};
