const messages = {
  id: {
    translations: {
      common: {
        search: "Cari",
        edit: "Edit",
        delete: "Hapus",
        cancel: "Batal",
        save: "Simpan",
        new: "Baru",
        confirm: "Konfirmasi",
        close: "Tutup",
        showPassword: "Tampilkan kata sandi",
        hidePassword: "Sembunyikan kata sandi",
        error: "Kesalahan",
        success: "Sukses",
        actions: "Aksi",
        add: "Tambah",
        name: "Nama",
        email: "Email",
        phone: "Telepon",
        company: "Perusahaan",
        user: "Pengguna",
        connection: "Koneksi",
        queue: "Antrian",
        contact: "Kontak",
        status: "Status",
        active: "Aktif",
        inactive: "Tidak Aktif",
        all: "Semua",
        serverTime: "Waktu server:",
        clientTime: "Waktu klien:",
        differenceMinutes: "Selisih: {{count}} menit"
      },
      signup: {
        title: "Daftar",
        toasts: {
          success: "Pengguna berhasil dibuat! Masuk sekarang!",
          fail: "Kesalahan saat membuat pengguna. Periksa data yang diberikan."
        },
        form: {
          name: "Nama",
          email: "Email",
          password: "Kata Sandi"
        },
        buttons: {
          submit: "Daftar",
          login: "Sudah punya akun? Masuk!"
        }
      },
      login: {
        title: "Masuk",
        form: {
          email: "Email",
          password: "Kata Sandi"
        },
        buttons: {
          submit: "Masuk",
          register: "Belum punya akun? Daftar!"
        }
      },
      companies: {
        title: "Daftar Perusahaan",
        form: {
          name: "Nama Perusahaan",
          plan: "Paket",
          token: "Token",
          submit: "Daftar",
          success: "Perusahaan berhasil dibuat!"
        }
      },
      companiesManager: {
        status: {
          gracePeriod: "Masa Tenggang",
          almostDue: "Hampir Jatuh Tempo"
        },
        section: {
          info: "Informasi",
          basicInfo: "Informasi Dasar",
          subscription: "Langganan"
        },
        form: {
          campaigns: "Kampanye",
          recurrence: "Berulang",
          monthly: "Bulanan",
          bimonthly: "Dua bulanan",
          quarterly: "Tiga bulanan",
          semiannual: "Enam bulanan",
          annual: "Tahunan"
        },
        buttons: {
          clear: "Bersihkan",
          accessAs: "Akses sebagai",
          incrementDueDate: "+ Jatuh Tempo",
          user: "Pengguna",
          users: "Pengguna"
        },
        table: {
          campaigns: "Kampanye",
          createdAt: "Dibuat pada"
        },
        toasts: {
          loadError: "Tidak dapat memuat daftar rekaman",
          operationSuccess: "Operasi berhasil dilakukan",
          operationError: "Tidak dapat melakukan operasi",
          operationErrorDuplicate:
            "Tidak dapat melakukan operasi. Periksa apakah sudah ada perusahaan dengan nama yang sama atau apakah kolom telah diisi dengan benar"
        },
        confirmationModal: {
          deleteTitle: "Hapus Rekaman",
          deleteMessage: "Apakah Anda yakin ingin menghapus rekaman ini?",
          impersonateTitle: "Akses sebagai",
          impersonateMessage:
            "Apakah Anda ingin mengakses sistem sebagai perusahaan ini?",
          addPeriodTitle: "Tambah Periode",
          addPeriodMessage:
            "Apakah Anda ingin menambahkan satu periode ke tanggal jatuh tempo perusahaan ini?"
        },
        modal: {
          newTitle: "Perusahaan Baru",
          editTitle: "Edit Perusahaan"
        }
      },
      auth: {
        toasts: {
          success: "Login berhasil!"
        },
        token: "Token"
      },
      dashboard: {
        charts: {
          perDay: {
            title: "Interaksi Hari Ini: "
          }
        },
        blog: {
          title: "Blog Ticketz",
          loading: "Memuat postingan...",
          error: "Postingan blog tidak dapat dimuat.",
          empty: "Tidak ada postingan blog.",
          showAll: "Tampilkan semua postingan",
          showLess: "Tampilkan lebih sedikit",
          openPost: "Baca postingan",
          previous: "Postingan sebelumnya",
          next: "Postingan berikutnya"
        }
      },
      connections: {
        title: "Koneksi",
        toasts: {
          deleted: "Koneksi WhatsApp berhasil dihapus!"
        },
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage:
            "Apakah Anda yakin? Tindakan ini tidak bisa dibatalkan.",
          disconnectTitle: "Putuskan Koneksi",
          disconnectMessage:
            "Apakah Anda yakin? Anda perlu memindai Kode QR lagi."
        },
        buttons: {
          add: "Tambah WhatsApp",
          disconnect: "Putuskan",
          tryAgain: "Coba Lagi",
          qrcode: "KODE QR",
          newQr: "Kode QR Baru",
          connecting: "Menghubungkan",
          showUnsupported: "Tampilkan Tidak Didukung",
          hideUnsupported: "Sembunyikan Tidak Didukung"
        },
        toolTips: {
          disconnected: {
            title: "Gagal memulai sesi WhatsApp",
            content:
              "Pastikan ponsel Anda terhubung ke internet dan coba lagi, atau minta Kode QR baru."
          },
          qrcode: {
            title: "Menunggu pemindaian Kode QR",
            content:
              "Klik tombol 'KODE QR' dan pindai Kode QR dengan ponsel Anda untuk memulai sesi."
          },
          connected: {
            title: "Koneksi berhasil!"
          },
          timeout: {
            title: "Koneksi ke ponsel telah terputus",
            content:
              "Pastikan ponsel Anda terhubung ke internet dan WhatsApp terbuka, atau klik 'Putuskan' untuk mendapatkan Kode QR baru."
          },
          passkey: {
            title: "Autentikasi passkey diperlukan",
            content:
              "Klik tombol passkey dan gunakan ekstensi browser untuk menangkap sesi WhatsApp Web yang terautentikasi."
          },
          refresh: "Muat ulang",
          disconnect: "Putuskan",
          scan: "Pindai",
          newQr: "Kode QR Baru",
          retry: "Coba Lagi",
          resetPasskey: "Reset sesi passkey",
          privacy: "Pengaturan Privasi"
        },
        table: {
          name: "Nama",
          status: "Status",
          lastUpdate: "Pembaruan Terakhir",
          connectedNumber: "Nomor Terhubung",
          default: "Default",
          actions: "Aksi",
          session: "Sesi"
        },
        status: {
          connected: "Terhubung",
          disconnected: "Terputus",
          opening: "Membuka",
          qrcode: "Menunggu Kode QR",
          timeout: "Waktu Habis",
          passkey: "Passkey Diperlukan",
          pending: "Tertunda",
          unsupported: "Tidak Didukung"
        },
        noConnections: "Tidak ada koneksi ditemukan"
      },
      internalChat: {
        title: "Obrolan Internal"
      },
      whatsappModal: {
        title: {
          add: "Tambah WhatsApp",
          edit: "Edit WhatsApp"
        },
        form: {
          name: "Nama",
          default: "Default"
        },
        buttons: {
          okAdd: "Tambah",
          okEdit: "Simpan",
          cancel: "Batal"
        },
        success: "WhatsApp berhasil disimpan."
      },
      qrCode: {
        message: "Pindai Kode QR untuk memulai sesi",
        extensionHint: "Autentikasi melalui WhatsApp Web",
        startCapture: "Tangkap sesi WhatsApp Web",
        installExtension: "Pasang Ekstensi Tangkap"
      },
      passkeyModal: {
        title: "Ekstensi Tangkap WhatsApp Web",
        instructions:
          "Use the browser extension to capture the authenticated WhatsApp Web session and send it to the server.",
        connectorNotFound:
          "Extension not detected. Install the passkey capture extension and reload the page.",
        connectorReady:
          "Ekstensi terdeteksi. Klik di bawah untuk mengautentikasi melalui WhatsApp Web.",
        startCapture: "Start Capture",
        waitingForCapture: "Waiting for WhatsApp Web session capture…",
        existingSession: "WhatsApp Web already has a session for {{number}}.",
        captureExisting: "Capture this session",
        clearAndContinue: "Clear local session and continue",
        importSent: "Session captured and sent successfully.",
        importError: "Capture failed: {{reason}}.",
        missingToken: "Capture token is missing. Please reload the page.",
        downloadExtension: "Unduh ekstensi penangkapan",
        installInstructions: "Cara memasang",
        hideInstructions: "Sembunyikan instruksi",
        instructionsIntro:
          "Ikuti langkah-langkah di bawah ini untuk memasang ekstensi:",
        installStep1: "Unduh file ZIP ekstensi.",
        installStep2: "Ekstrak file ZIP ke folder di komputer Anda.",
        installStep3: "Buka Google Chrome dan akses chrome://extensions/.",
        installStep4:
          "Aktifkan Mode pengembang dengan tombol di sudut kanan atas.",
        installStep5: 'Klik "Muat yang tidak dipaketkan".',
        installStep6: "Pilih folder hasil ekstraksi yang berisi file ekstensi.",
        installStep7: "Ekstensi telah terpasang dan siap digunakan.",
        installStep8:
          "Segarkan halaman ini dengan F5 dan coba hubungkan kembali."
      },
      contacts: {
        title: "Kontak",
        toasts: {
          deleted: "Kontak berhasil dihapus!"
        },
        searchPlaceholder: "Cari...",
        confirmationModal: {
          deleteTitle: "Hapus",
          importTitlte: "Impor Kontak",
          deleteMessage:
            "Apakah Anda yakin ingin menghapus kontak ini? Semua interaksi terkait akan hilang.",
          importMessage: "Apakah Anda ingin mengimpor semua kontak dari ponsel?"
        },
        buttons: {
          import: "Impor Kontak",
          add: "Tambah Kontak"
        },
        table: {
          name: "Nama",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Aksi"
        }
      },
      contactModal: {
        title: {
          add: "Tambah Kontak",
          edit: "Edit Kontak"
        },
        form: {
          mainInfo: "Informasi Kontak",
          extraInfo: "Informasi Tambahan",
          name: "Nama",
          number: "Nomor WhatsApp",
          email: "Email",
          extraName: "Nama Bidang",
          extraValue: "Nilai",
          disableBot: "Nonaktifkan chatbot"
        },
        buttons: {
          addExtraInfo: "Tambah Informasi",
          okAdd: "Tambah",
          okEdit: "Simpan",
          cancel: "Batal"
        },
        success: "Kontak berhasil disimpan."
      },
      queueModal: {
        title: {
          add: "Tambah Antrian",
          edit: "Edit Antrian"
        },
        form: {
          name: "Nama",
          color: "Warna",
          greetingMessage: "Pesan Sambutan",
          complationMessage: "Pesan Penyelesaian",
          outOfHoursMessage: "Pesan Di Luar Jam Kerja",
          ratingMessage: "Pesan Penilaian",
          transferMessage: "Pesan Transfer",
          token: "Token"
        },
        outOfHoursAction: {
          title: "Tindakan Di Luar Jam Kerja",
          options: {
            pending: "Biarkan tertunda",
            closed: "Tutup tiket"
          }
        },
        toasts: {
          deleted: "Antrean berhasil disimpan"
        },
        buttons: {
          okAdd: "Tambah",
          okEdit: "Simpan",
          cancel: "Batal",
          attach: "Lampirkan File"
        },
        serviceHours: {
          dayWeek: "Hari dalam Minggu",
          startTimeA: "Waktu Mulai - Shift A",
          endTimeA: "Waktu Berakhir - Shift A",
          startTimeB: "Waktu Mulai - Shift B",
          endTimeB: "Waktu Berakhir - Shift B",
          monday: "Senin",
          tuesday: "Selasa",
          wednesday: "Rabu",
          thursday: "Kamis",
          friday: "Jumat",
          saturday: "Sabtu",
          sunday: "Minggu"
        }
      },
      userModal: {
        title: {
          add: "Tambah Pengguna",
          edit: "Edit Pengguna"
        },
        form: {
          name: "Nama",
          email: "Email",
          password: "Kata Sandi",
          profile: "Profil"
        },
        buttons: {
          okAdd: "Tambah",
          okEdit: "Simpan",
          cancel: "Batal"
        },
        success: "Pengguna berhasil disimpan."
      },
      scheduleModal: {
        title: {
          add: "Jadwal Baru",
          edit: "Edit Jadwal"
        },
        form: {
          body: "Pesan",
          contact: "Kontak",
          sendAt: "Tanggal Dijadwalkan",
          sentAt: "Tanggal Terkirim",
          saveMessage: "Simpan Pesan di Tiket"
        },
        buttons: {
          okAdd: "Tambah",
          okEdit: "Simpan",
          cancel: "Batal"
        },
        success: "Jadwal berhasil disimpan."
      },
      tagModal: {
        title: {
          add: "Tag Baru",
          edit: "Edit Tag",
          addKanban: "Lorong Baru",
          editKanban: "Edit Lorong"
        },
        form: {
          name: "Nama",
          color: "Warna",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Tambah",
          okEdit: "Simpan",
          cancel: "Batal"
        },
        success: "Tag berhasil disimpan.",
        successKanban: "Lorong berhasil disimpan."
      },
      chat: {
        noTicketMessage: "Pilih tiket untuk memulai percakapan."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop: "SERET DAN LETAKKAN FILE DI KOLOM DI BAWAH",
          titleFileList: "Daftar file(s)"
        }
      },
      todolist: {
        title: "Daftar tugas",
        form: {
          name: "Nama tugas"
        },
        buttons: {
          add: "Tambah",
          save: "GuaSimpanrdar"
        }
      },
      ticketsManager: {
        buttons: {
          newTicket: "Baru"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Antrian"
      },
      tickets: {
        toasts: {
          deleted: "Tiket yang Anda kerjakan telah dihapus."
        },
        notification: {
          message: "Pesan dari",
          nomessages: "Tidak ada pesan"
        },
        tabs: {
          open: {
            title: "Buka"
          },
          closed: {
            title: "Tutup"
          },
          groups: {
            title: "Grup"
          },
          search: {
            title: "Cari"
          }
        },
        search: {
          placeholder: "Cari tiket dan pesan"
        },
        buttons: {
          showAll: "Semua"
        }
      },
      transferTicketModal: {
        title: "Transfer Tiket",
        fieldLabel: "Ketik untuk mencari pengguna",
        fieldQueueLabel: "Transfer ke antrian",
        fieldQueuePlaceholder: "Pilih antrian",
        noOptions: "Tidak ada pengguna yang ditemukan dengan nama itu",
        buttons: {
          ok: "Transfer",
          cancel: "Batal"
        }
      },
      ticketsList: {
        pendingHeader: "Tertunda",
        assignedHeader: "Ditugaskan",
        noTicketsTitle: "Tidak ada apa-apa di sini!",
        noTicketsMessage:
          "Tidak ada tiket yang ditemukan dengan status ini atau istilah pencarian",
        buttons: {
          accept: "Terima"
        }
      },
      newTicketModal: {
        title: "Buat Tiket",
        fieldLabel: "Cari kontak",
        add: "Tambah",
        buttons: {
          ok: "Simpan",
          cancel: "Batal"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Dasbor",
          connections: "Koneksi",
          tickets: "Tiket",
          quickMessages: "Respon Cepat",
          contacts: "Kontak",
          queues: "Antrian",
          tags: "Tags",
          administration: "Administrasi",
          service: "Service",
          users: "Pengguna",
          settings: "Pengaturan",
          helps: "Bantuan",
          messagesAPI: "API",
          schedules: "Penjadwalan",
          campaigns: "Kampanye",
          annoucements: "Pengumuman",
          chats: "Chat Internal",
          financeiro: "Finansial",
          logout: "Logout",
          management: "Management",
          kanban: "Kanban",
          tasks: "Tugas"
        },
        appBar: {
          i18n: {
            language: "Indonesian",
            language_short: "ID"
          },
          user: {
            profile: "Profile",
            subscriptionValidUntilLabel: "Langganan aktif sampai",
            darkmode: "Dark mode",
            lightmode: "Light mode",
            language: "Select language",
            about: "About",
            logout: "Keluar"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Nomor",
          body: "Pesan",
          token: "Token Terdaftar"
        },
        mediaMessage: {
          number: "Nomor",
          body: "Nama File",
          media: "File",
          token: "Token Terdaftar"
        }
      },
      notifications: {
        noTickets: "Tidak ada notifikasi."
      },
      quickMessages: {
        title: "Respon Cepat",
        buttons: {
          add: "Respon Baru"
        },
        dialog: {
          shortcode: "Pintasan",
          message: "Respon"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Cari",
        subMenus: {
          list: "Panel",
          tags: "Jalur"
        }
      },
      tagsKanban: {
        title: "Jalur",
        laneDefault: "Buka",
        confirmationModal: {
          deleteTitle: "Apakah Anda yakin ingin menghapus Jalur ini?",
          deleteMessage: "Tindakan ini tidak dapat dibatalkan."
        },
        table: {
          name: "Nama",
          color: "Warna",
          tickets: "Tiket",
          actions: "Aksi"
        },
        buttons: {
          add: "Jalur Baru"
        },
        toasts: {
          deleted: "Jalur berhasil dihapus."
        }
      },
      contactLists: {
        title: "Daftar Kontak",
        table: {
          name: "Nama",
          contacts: "Kontak",
          actions: "Tindakan"
        },
        buttons: {
          add: "Daftar Baru"
        },
        dialog: {
          name: "Nama",
          company: "Perusahaan",
          okEdit: "Edit",
          okAdd: "Tambah",
          add: "Tambah",
          edit: "Edit",
          cancel: "Batal"
        },
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage: "Tindakan ini tidak dapat dibatalkan."
        },
        toasts: {
          deleted: "Rekam dihapus",
          created: "Rekam dibuat"
        }
      },
      contactListItems: {
        title: "Kontak",
        searchPlaceholder: "Cari",
        buttons: {
          add: "Baru",
          lists: "Daftar",
          import: "Impor"
        },
        dialog: {
          name: "Nama",
          number: "Nomor",
          whatsapp: "WhatsApp",
          email: "Email",
          okEdit: "Edit",
          okAdd: "Tambah",
          add: "Tambah",
          edit: "Edit",
          cancel: "Batal"
        },
        table: {
          name: "Nama",
          number: "Nomor",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Aksi"
        },
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage: "Tindakan ini tidak dapat dibatalkan.",
          importMessage:
            "Apakah Anda ingin mengimpor kontak dari spreadsheet ini?",
          importTitlte: "Impor"
        },
        toasts: {
          deleted: "Data berhasil dihapus"
        }
      },
      campaigns: {
        title: "Kampanye",
        searchPlaceholder: "Cari",
        buttons: {
          add: "Kampanye Baru",
          contactLists: "Daftar Kontak"
        },
        table: {
          name: "Nama",
          whatsapp: "Koneksi",
          contactList: "Daftar Kontak",
          status: "Status",
          scheduledAt: "Dijadwalkan",
          completedAt: "Selesai",
          confirmation: "Konfirmasi",
          actions: "Aksi"
        },
        dialog: {
          new: "Kampanye Baru",
          update: "Edit Kampanye",
          readonly: "Hanya-baca",
          form: {
            name: "Nama",
            message1: "Pesan 1",
            message2: "Pesan 2",
            message3: "Pesan 3",
            message4: "Pesan 4",
            message5: "Pesan 5",
            confirmationMessage1: "Pesan Konfirmasi 1",
            confirmationMessage2: "Pesan Konfirmasi 2",
            confirmationMessage3: "Pesan Konfirmasi 3",
            confirmationMessage4: "Pesan Konfirmasi 4",
            confirmationMessage5: "Pesan Konfirmasi 5",
            messagePlaceholder: "Isi Pesan",
            whatsapp: "Koneksi",
            status: "Status",
            scheduledAt: "Dijadwalkan",
            confirmation: "Konfirmasi",
            contactList: "Daftar Kontak"
          },
          buttons: {
            add: "Tambah",
            edit: "Perbarui",
            okadd: "Oke",
            cancel: "Batalkan Pengiriman",
            restart: "Mulai Ulang Pengiriman",
            close: "Tutup",
            attach: "Lampirkan File"
          }
        },
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage: "Tindakan ini tidak dapat dibatalkan."
        },
        toasts: {
          success: "Operasi berhasil diselesaikan",
          cancel: "Kampanye dibatalkan",
          restart: "Kampanye dimulai ulang",
          deleted: "Data berhasil dihapus"
        }
      },
      announcements: {
        markdown: "Markdown",
        unreadOnly: "Hanya belum dibaca",
        download: "Unduh",
        priority1: "Tinggi",
        priority2: "Sedang",
        priority3: "Rendah",
        admins: "Administrator",
        users: "Agen",
        header: "Header (PNG/JPEG, maks. 2 MiB)",
        attachment: "Lampiran (PDF, XLSX, PNG atau JPEG, maks. 10 MiB)",
        image: "Gambar",
        label: "Label",
        url: "URL HTTPS",
        moveUp: "Geser ke atas",
        addButton: "Tambah tombol",
        preview: "Pratinjau",
        heading: "Judul",
        bold: "Tebal",
        italic: "Miring",
        list: "Daftar",
        quote: "Kutipan",
        link: "Tautan",
        title: "Pengumuman",
        searchPlaceholder: "Cari",
        buttons: {
          add: "Pengumuman Baru",
          contactLists: "Daftar Pengumuman"
        },
        table: {
          priority: "Prioritas",
          title: "Judul",
          text: "Teks",
          mediaName: "File",
          status: "Status",
          actions: "Aksi"
        },
        filter: {
          status: "Status",
          all: "Semua",
          active: "Aktif",
          inactive: "Tidak Aktif"
        },
        dialog: {
          edit: "Edit Pengumuman",
          add: "Pengumuman Baru",
          update: "Edit Pengumuman",
          readonly: "Hanya-baca",
          readAt: "Dibaca pada",
          form: {
            targetAudience: "Audiens",
            scheduledAt: "Terbit (waktu lokal)",
            expiresAt: "Berakhir (waktu lokal)",
            footer: "Catatan kaki",
            priority: "Prioritas",
            title: "Judul",
            text: "Teks",
            mediaPath: "File",
            status: "Status"
          },
          buttons: {
            add: "Tambah",
            edit: "Perbarui",
            okadd: "Oke",
            cancel: "Batal",
            close: "Tutup",
            markAsRead: "Tandai sudah dibaca",
            attach: "Lampirkan File"
          }
        },
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage: "Tindakan ini tidak dapat dibatalkan."
        },
        toasts: {
          success: "Operasi berhasil diselesaikan",
          deleted: "Data berhasil dihapus"
        }
      },
      campaignsConfig: {
        title: "Konfigurasi Kampanye"
      },
      queues: {
        title: "Antrian & Chatbot",
        table: {
          name: "Nama",
          color: "Warna",
          greeting: "Pesan Sambutan",
          actions: "Aksi"
        },
        buttons: {
          add: "Tambah Antrian"
        },
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage:
            "Apakah Anda yakin? Tindakan ini tidak dapat dibatalkan! Tiket dari antrian ini akan tetap ada tetapi tidak akan lagi ditugaskan ke antrian mana pun."
        }
      },
      queueSelect: {
        inputLabel: "Antrian"
      },
      users: {
        title: "Pengguna",
        table: {
          name: "Nama",
          email: "Email",
          profile: "Profil",
          actions: "Aksi"
        },
        buttons: {
          add: "Tambah Pengguna"
        },
        toasts: {
          deleted: "Pengguna berhasil dihapus."
        },
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage:
            "Semua data pengguna akan hilang. Tiket terbuka dari pengguna ini akan dipindahkan ke antrian."
        }
      },
      helps: {
        title: "Pusat Bantuan"
      },
      about: {
        aboutthe: "Tentang",
        copyright: "� 2024 - Didukung oleh ticketz",
        buttonclose: "Tutup",
        title: "Tentang ticketz",
        abouttitle: "Asal dan peningkatan",
        aboutdetail:
          "ticketz berasal secara tidak langsung dari proyek Whaticket dengan peningkatan yang dibagikan oleh para pengembang sistem EquipeChat melalui saluran VemFazer di YouTube, kemudian ditingkatkan oleh Claudemir Todo Bom",
        aboutauthorsite: "Situs penulis",
        aboutwhaticketsite: "Situs Komunitas Whaticket di Github",
        aboutvemfazersite: "Situs saluran Vem Fazer di Github",
        licenseheading: "Lisensi Sumber Terbuka",
        licensedetail:
          "ticketz dilisensikan di bawah GNU Affero General Public License versi 3, yang berarti bahwa setiap pengguna yang memiliki akses ke aplikasi ini berhak untuk mendapatkan akses ke kode sumbernya. Informasi lebih lanjut di tautan berikut:",
        licensefulltext: "Teks lengkap lisensi",
        licensesourcecode: "Kode sumber Ticketz"
      },
      schedules: {
        title: "Jadwal",
        confirmationModal: {
          deleteTitle: "Hapus",
          deleteMessage:
            "Apakah Anda yakin ingin menghapus kampanye ini? Tindakan ini tidak dapat dibatalkan."
        },
        table: {
          contact: "Kontak",
          body: "Pesan",
          sendAt: "Tanggal Penjadwalan",
          sentAt: "Tanggal Pengiriman",
          status: "Status",
          actions: "Aksi"
        },
        buttons: {
          add: "Jadwal Baru"
        },
        toasts: {
          deleted: "Jadwal berhasil dihapus."
        }
      },
      tags: {
        title: "Tag",
        confirmationModal: {
          deleteTitle: "Apakah Anda yakin ingin menghapus Tag ini?",
          deleteMessage: "Tindakan ini tidak dapat dibatalkan."
        },
        table: {
          name: "Nama",
          color: "Warna",
          tickets: "Catatan",
          actions: "Aksi",
          id: "Id",
          kanban: "Kanban"
        },
        buttons: {
          add: "Tag Baru"
        },
        toasts: {
          deleted: "Tag berhasil dihapus."
        }
      },
      whitelabel: {
        primaryColorLight: "Warna Utama Terang",
        primaryColorDark: "Warna Utama Gelap",
        lightLogo: "Logo aplikasi terang",
        darkLogo: "Logo aplikasi gelap",
        favicon: "Favicon logo aplikasi",
        appname: "Nama aplikasi",
        logoHint: "Prefer SVG dan aspek 28:10",
        faviconHint: "Prefer gambar SVG persegi atau PNG 512x512",
        loginLinks: "Tautan login",
        loginLinksHint:
          "Tambahkan pasangan judul dan URL untuk ditampilkan di bawah kotak login pada desktop dan mobile.",
        linkTitle: "Judul tautan",
        linkUrl: "URL tautan",
        removeLink: "Hapus tautan",
        sidePanelImage: "Gambar panel samping login",
        sidePanelImageHint:
          "Ditampilkan di sisi kiri formulir login pada tampilan desktop.",
        backgroundContent: "Konten latar login",
        backgroundContentHint:
          "Mendukung gambar, file SVG, dan video MP4 untuk latar layar login.",
        noFileSelected: "Belum ada file yang dipilih.",
        buildExtension: "Bangun ekstensi WA Session Capture",
        buildingExtension: "Membangun ekstensi…",
        downloadExtension: "Unduh ekstensi",
        extensionHint:
          "Membangun ekstensi Chrome whitelabel. File ZIP yang diunduh sudah berisi file ekstensi: ekstrak dan muat folder hasil ekstraksi sebagai ekstensi yang tidak dipaketkan.",
        extensionBuildStarted:
          "Pembangunan ekstensi dimulai. Anda akan diberitahu saat sudah siap.",
        extensionBuildFailed: "Tidak dapat memulai pembangunan ekstensi.",
        extensionBuilt: "Ekstensi berhasil dibangun.",
        extensionBuildUnknownError: "Kesalahan build tidak diketahui."
      },
      settings: {
        restartBackend: {
          button: "Mulai Ulang Backend",
          restarting: "Memulai ulang…",
          success: "Mulai ulang backend dimulai.",
          error: "Gagal memulai ulang backend."
        },
        group: {
          general: "Umum",
          timeouts: "Waktu habis",
          officeHours: "Jam kantor",
          groups: "Grup",
          confidenciality: "Kerahasiaan",
          api: "API",
          serveradmin: "Administrasi Server"
        },
        success: "Pengaturan berhasil disimpan.",
        copiedToClipboard: "Disalin ke clipboard",
        title: "Pengaturan",
        settings: {
          userCreation: {
            name: "Pembuatan pengguna",
            options: {
              enabled: "Diaktifkan",
              disabled: "Dinonaktifkan"
            }
          }
        },
        validations: {
          title: "validasi",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        OfficeManagement: {
          title: "Manajemen kantor",
          options: {
            disabled: "Dinonaktifkan",
            ManagementByDepartment: "Manajemen berdasarkan departemen",
            ManagementByCompany: "Manajemen oleh perusahaan"
          }
        },
        IgnoreGroupMessages: {
          title: "Abaikan pesan grup",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        soundGroupNotifications: {
          title: "Notifikasi grup suara",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        groupsTab: {
          title: "Tab grup",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        DesktopActionIconZoom: {
          title: "Ukuran ikon aksi tiket"
        },
        VoiceAndVideoCalls: {
          title: "Panggilan suara dan video",
          options: {
            enabled: "Abaikan.",
            disabled: "laporan ketidaktersediaan"
          }
        },
        AutomaticChatbotOutput: {
          title: "Output chatbot otomatis",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        ShowNumericEmoticons: {
          title: "Menampilkan emoji numerik dalam antrean",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        QuickMessages: {
          title: "Pesan cepat",
          options: {
            enabled: "Berdasarkan perusahaan",
            disabled: "Oleh Pengguna"
          }
        },
        AllowRegistration: {
          title: "Izinkan pendaftaran",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        RecaptchaSiteKey: {
          title: "Kunci situs reCAPTCHA",
          helperText: "Hanya reCAPTCHA tak terlihat yang didukung"
        },
        RecaptchaSecretKey: {
          title: "Kunci rahasia reCAPTCHA"
        },
        MultiThreadedWbot: {
          title: "Worker WhatsApp Multithread",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        FileDownloadLimit: {
          title: "Batas unduhan file (MB)"
        },
        messageVisibility: {
          title: "Visibilitas Pesan",
          options: {
            respectMessageQueue: "Hormati Antrian Pesan",
            respectTicketQueue: "Hormati Antrian Tiket"
          }
        },
        keepQueueAndUser: {
          title_id: "Simpan antrian dan pengguna pada tiket tertutup",
          options: {
            enabled: "Diaktifkan",
            disabled: "Dinonaktifkan"
          }
        },
        GracePeriod: {
          title: "Periode penundaan langganan berakhir (hari)"
        },
        ticketAcceptedMessage: {
          title: "Pesan Tiket Diterima",
          placeholder: "Masukkan pesan tiket diterima di sini"
        },
        transferMessage: {
          title: "Pesan Transfer",
          placeholder: "Masukkan pesan transfer di sini"
        },
        mustacheVariables: {
          title: "Variabel yang tersedia:"
        },
        WelcomeGreeting: {
          greetings: "halo",
          welcome: "selamat datang di",
          expirationTime: "Aktif sampai"
        },
        Options: {
          title: "Pilihan"
        },
        Companies: {
          title: "Perusahaan"
        },
        schedules: {
          title: "Jadwal"
        },
        Plans: {
          title: "Rencana",
          new: "Rencana Baru",
          edit: "Edit Rencana"
        },
        Help: {
          title: "Bantuan"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Payment Gateways"
        },
        i18nSettings: {
          title: "Terjemahan"
        },
        docker: {
          title: "Kontainer Docker",
          description:
            "Kelola kontainer server: periksa pembaruan gambar, pull+mulai ulang atau mulai ulang.",
          selfBadge: "backend ini",
          notChecked: "Belum diperiksa",
          updateAvailable: "Pembaruan tersedia",
          upToDate: "Terbaru",
          unavailable: "Tidak tersedia",
          unavailableMessage:
            "Layanan Docker tidak tersedia di server ini. Periksa apakah soket Docker terpasang di kontainer backend.",
          columns: {
            name: "Nama",
            image: "Gambar",
            state: "Status",
            created: "Dibuat",
            update: "Pembaruan",
            actions: "Aksi"
          },
          actions: {
            refreshList: "Muat ulang daftar",
            checkUpdates: "Periksa pembaruan",
            checkUpdate: "Periksa pembaruan",
            updateBackendFrontend: "Perbarui backend & frontend",
            updatingBackendFrontend: "Memperbarui backend & frontend...",
            update: "Pull + mulai ulang",
            restart: "Mulai ulang"
          },
          toasts: {
            updateAvailable: "Pembaruan tersedia untuk {{name}}",
            selfUpdate:
              "Backend sedang diperbarui dan akan dimulai ulang. Tunggu beberapa saat dan muat ulang halaman.",
            selfRestart:
              "Backend sedang dimulai ulang. Tunggu beberapa saat dan muat ulang halaman.",
            restarted: "{{name}} dimulai ulang",
            noUpdates: "Tidak ada pembaruan yang tersedia."
          },
          confirm: {
            updateTitle: "Perbarui {{name}}",
            updateAllTitle: "Perbarui backend & frontend",
            updateAllBody:
              "Kontainer backend dan frontend akan diperbarui (pull + buat ulang). Kontainer backend akan dimulai ulang dan aplikasi akan tidak tersedia selama beberapa saat. Lanjutkan?",
            restartTitle: "Mulai ulang {{name}}",
            updateBody:
              'Gambar "{{image}}" akan di-pull dan kontainer akan dibuat ulang dengan versi baru. Lanjutkan?',
            restartBody: 'Kontainer "{{name}}" akan dimulai ulang. Lanjutkan?',
            selfWarning:
              "Ini adalah kontainer backend: aplikasi akan tidak tersedia selama beberapa saat."
          },
          dashboardBanner: {
            title: "Pembaruan kontainer tersedia",
            description: "Pembaruan gambar backend dan/atau frontend tersedia.",
            updateAll: "Perbarui backend & frontend",
            updating: "Memperbarui...",
            confirmBody:
              "Kontainer backend dan frontend akan diperbarui (pull + buat ulang). Kontainer backend akan dimulai ulang dan aplikasi akan tidak tersedia selama sekitar 1 menit. Lanjutkan?"
          }
        }
      },
      messagesList: {
        header: {
          assignedTo: "Ditugaskan kepada:",
          buttons: {
            return: "Kembali",
            resolve: "Selesaikan",
            reopen: "Buka Kembali",
            accept: "Terima"
          }
        },
        openPaymentLink: "Buka tautan pembayaran"
      },
      messagesInput: {
        placeholderOpen: "Ketik pesan",
        placeholderClosed:
          "Buka kembali atau terima tiket ini untuk mengirim pesan.",
        signMessage: "Tandatangani",
        replying: "Membalas",
        editing: "Mengedit"
      },
      message: {
        edited: "Diedit",
        forwarded: "Diteruskan"
      },

      contactDrawer: {
        header: "Informasi Kontak",
        buttons: {
          edit: "Edit Kontak"
        },
        extraInfo: "Informasi lainnya"
      },
      ticketOptionsMenu: {
        schedule: "Jadwal",
        delete: "Hapus",
        transfer: "Transfer",
        appointmentsModal: {
          title_id: "Catatan Tiket",
          textarea: "Catatan",
          placeholder: "Masukkan informasi yang ingin Anda catat di sini"
        },
        confirmationModal: {
          title: "Hapus tiket kontak",
          message:
            "Perhatian! Semua pesan yang terkait dengan tiket akan hilang."
        },
        buttons: {
          delete: "Hapus",
          cancel: "Batal"
        }
      },
      confirmationModal: {
        deleteRecordTitle: "Hapus: {{type}} - {{name}}",
        deleteRecordMessage: 'Hapus data ini? {{type}}: "{{name}}"',
        confirmationWord: "kecualikan",
        typeToConfirm: "Ketik {{word}} untuk mengonfirmasi",
        buttons: {
          confirm: "Oke",
          cancel: "Batal"
        }
      },
      messageOptionsMenu: {
        delete: "Hapus",
        edit: "Edit",
        forward: "Teruskan",
        history: "Riwayat",
        reply: "Balas",
        confirmationModal: {
          title: "Hapus pesan?",
          message: "Tindakan ini tidak dapat dibatalkan."
        }
      },
      messageHistoryModal: {
        close: "Tutup",
        title: "Riwayat edit pesan"
      },
      presence: {
        unavailable: "Tidak tersedia",
        available: "Tersedia",
        composing: "Menulis...",
        recording: "Merekam...",
        paused: "Jeda"
      },
      privacyModal: {
        title: "Edit Privasi Whatsapp",
        buttons: {
          cancel: "Membatalkan",
          okEdit: "Menyimpan"
        },
        form: {
          menu: {
            all: "Semua",
            none: "Bukan siapa-siapa",
            contacts: "Kontak saya",
            contact_blacklist: "Kontak yang dipilih",
            match_last_seen: "Pertandingan Terakhir Dilihat",
            known: "Diketahui",
            disable: "Dengan disabilitas",
            hrs24: "24 Jam",
            dias7: "7 Hari",
            dias90: "90 Hari"
          },
          readreceipts: "Untuk memperbarui privasi Tanda Terima Baca",
          profile: "Untuk memperbarui privasi Gambar Profil",
          status: "Untuk memperbarui privasi Pesan",
          online: "Untuk memperbarui Privasi Online",
          last: "Untuk memperbarui privasi Terakhir terlihat",
          groupadd: "Untuk memperbarui Grup Tambahkan privasi",
          calladd: "Untuk memperbarui Panggilan Tambahkan privasi",
          disappearing: "Untuk memperbarui Mode Hilang Default"
        }
      },
      frontendErrors: {
        ERR_CONFIG_ERROR: "Kesalahan konfigurasi. Silakan hubungi dukungan.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Jam tidak sinkron. Silakan periksa pengaturan tanggal dan waktu perangkat Anda.",
        ERR_BACKEND_UNREACHABLE:
          "Backend tidak dapat dijangkau. Silakan coba lagi nanti.",
        ERR_BACKEND_NOT_READY:
          "Backend sedang memulai dan belum siap. Mencoba lagi secara otomatis."
      },
      backendErrors: {
        ERR_ANNOUNCEMENT_INVALID: "Periksa kolom pengumuman.",
        ERR_ANNOUNCEMENT_BUTTONS:
          "Gunakan hingga tiga tombol dengan label dan tautan HTTPS yang valid.",
        ERR_ANNOUNCEMENT_CONTENT:
          "Periksa teks (maks. 20 KiB). Markdown tidak menerima HTML, gambar, atau tautan tanpa HTTPS.",
        ERR_ANNOUNCEMENT_DATES: "Periksa tanggal terbit dan kedaluwarsa.",
        ERR_ANNOUNCEMENT_FILE: "Periksa format, ukuran, dan dimensi berkas.",
        ERR_NO_ANNOUNCEMENT_FOUND: "Pengumuman tidak tersedia.",
        ERR_INTERNAL: "Kesalahan internal server. Silakan hubungi dukungan.",
        ERR_FORBIDDEN: "Akses ditolak. Periksa izin Anda.",
        ERR_CHECK_NUMBER: "Nomor ini tidak terdaftar di WhatsApp.",
        ERR_NO_OTHER_WHATSAPP: "Harus ada setidaknya satu WhatsApp default.",
        ERR_NO_DEF_WAPP_FOUND:
          "Tidak ada WhatsApp default yang ditemukan. Periksa halaman koneksi.",
        ERR_WAPP_NOT_INITIALIZED:
          "Sesi WhatsApp ini belum diinisialisasi. Periksa halaman koneksi.",
        ERR_WAPP_SESSION_START_PENDING:
          "Sesi WhatsApp masih dimulai. Coba lagi sebentar lagi.",
        ERR_WAPP_CHECK_CONTACT:
          "Tidak dapat memeriksa kontak WhatsApp. Periksa halaman koneksi.",
        ERR_WAPP_INVALID_CONTACT: "Ini bukan nomor WhatsApp yang valid.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "Tidak dapat mengunduh media dari WhatsApp. Periksa halaman koneksi.",
        ERR_INVALID_CREDENTIALS: "Kesalahan autentikasi. Silakan coba lagi.",
        ERR_SENDING_WAPP_MSG:
          "Kesalahan mengirim pesan WhatsApp. Periksa halaman koneksi.",
        ERR_DELETE_WAPP_MSG: "Tidak dapat menghapus pesan WhatsApp.",
        ERR_EDITING_WAPP_MSG: "Tidak dapat mengedit pesan WhatsApp.",
        ERR_OTHER_OPEN_TICKET: "Sudah ada tiket terbuka untuk kontak ini.",
        ERR_SESSION_EXPIRED: "Sesi berakhir. Silakan masuk.",
        ERR_USER_CREATION_DISABLED:
          "Pembuatan pengguna telah dinonaktifkan oleh administrator.",
        ERR_NO_PERMISSION:
          "Anda tidak memiliki izin untuk mengakses sumber daya ini.",
        ERR_DUPLICATED_CONTACT: "Kontak dengan nomor ini sudah ada.",
        ERR_NO_SETTING_FOUND: "Tidak ada pengaturan ditemukan dengan ID ini.",
        ERR_NO_CONTACT_FOUND: "Tidak ada kontak ditemukan dengan ID ini.",
        ERR_NO_TICKET_FOUND: "Tidak ada tiket ditemukan dengan ID ini.",
        ERR_NO_USER_FOUND: "Tidak ada pengguna ditemukan dengan ID ini.",
        ERR_NO_WAPP_FOUND: "Tidak ada WhatsApp ditemukan dengan ID ini.",
        ERR_CREATING_MESSAGE: "Kesalahan membuat pesan dalam basis data.",
        ERR_CREATING_TICKET: "Kesalahan membuat tiket dalam basis data.",
        ERR_FETCH_WAPP_MSG:
          "Kesalahan mengambil pesan dari WhatsApp, mungkin terlalu lama.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "Warna ini sudah digunakan, pilih yang lain.",
        ERR_WAPP_GREETING_REQUIRED:
          "Pesan sambutan wajib jika ada lebih dari satu antrian."
      },
      ticketz: {
        registration: {
          header: "Daftar di basis pengguna Ticketz",
          description:
            "Isi kolom di bawah ini untuk mendaftar di basis pengguna Ticketz dan menerima berita tentang proyek.",
          name: "Nama",
          country: "Negara",
          phoneNumber: "Nomor Telepon",
          submit: "Daftar"
        },
        proAd: {
          imageAlt: "Tangkapan layar Ticketz PRO",
          title: "Ticketz PRO",
          features: {
            officialChannels:
              "WhatsApp resmi - Instagram - Messenger dan lainnya",
            exclusiveFeatures: "Fitur eksklusif",
            advancedSupport: "Dukungan lanjutan",
            easyMigration: "Migrasi mudah"
          },
          subscribePrice: "Berlangganan seharga {{monthlyPrice}}/bulan",
          subscribeSubtitle: "langsung di dalam sistem",
          ctaUpgrade: "Klik untuk instruksi upgrade",
          ctaVisitSite: "Klik untuk mengunjungi situs",
          instructions: {
            title: "Instruksi upgrade",
            stepIntro:
              "Jika Anda menginstal image yang disediakan proyek di server atau VPS menggunakan instruksi sederhana, Anda hanya perlu mengakses server dan menjalankan perintah di bawah ini:",
            stepInstall:
              'Dalam beberapa saat Ticketz PRO akan terpasang dengan semua data Anda; setelah itu buka menu pengguna, klik "Langganan Ticketz PRO", lalu selesaikan langganan Anda.',
            helpPrefix:
              "Jika instalasi Anda berbeda atau Anda merasa perlu bantuan untuk memasang Ticketz PRO, ",
            helpLink: "hubungi kami",
            helpSuffix: " dan kami akan membantu!"
          }
        },
        support: {
          title: "Dukung proyek Ticketz",
          mercadopagotitle: "Kartu Kredit",
          recurringbrl: "Donasi berulang dalam BRL",
          paypaltitle: "Kartu Kredit",
          international: "Donasi dalam USD"
        }
      }
    }
  }
};

export { messages };
