# Pages of Us — Anniversary Scrapbook
🌐 **Language:** [English](README.en.md)

Buku kenangan (*scrapbook*) interaktif 20 halaman bertema romantis klasik (*maroon & cream*), lengkap dengan gembok sandi, efek membalik halaman 3D, pemutar musik vinyl, lightbox foto, serta fitur interaktif meniup lilin melalui mikrofon.

## Tampilan Web

<p align="center">
  <img src="./assets/preview.png" alt="Tampilan halaman pembuka Pages of Us" width="800"/>
</p>

---

## Struktur Proyek

```text
├── index.html          # Struktur HTML utama
├── style.css           # Styling kustom, tema kertas, animasi buku 3D & lilin
├── script.js           # Konfigurasi (CONFIG), 20 halaman scrapbook & logika interaksi
├── assets/
│   ├── photos.js       # Daftar path, posisi fokus (pos), dan zoom foto per slide
│   ├── images/         # Folder foto per slide (kosong di repo template)
│   └── slide20/        # Folder 11 foto kolase hati Slide 20 (kosong di repo template)
└── music/              # Folder file lagu .mp3 untuk Slide 17 (kosong di repo template)
```

---

## Cara Menggunakan Template Ini

### 1. Menjalankan Secara Lokal
Karena proyek ini menggunakan Web Audio API (`getUserMedia` untuk fitur tiup lilin) dan aset lokal, jalankan melalui *local server*:

- **VS Code**: Klik kanan `index.html` → **Open with Live Server**
- **Python**:
  ```bash
  python -m http.server 8000
  ```
  Lalu buka `http://localhost:8000` di browser.

### 2. Mengubah Data Pasangan, Sandi & Tanggal
Buka `script.js` pada bagian `CONFIG`:
- `SECRET_PASSWORD`: Kata sandi pembuka gembok buku (default: `"1809"`).
- `PARTNER_1` & `PARTNER_2`: Nama, tanggal lahir, zodiak, hobi, hal favorit, dan kutipan.
- `SPECIAL_DATE`, `CALENDAR_MONTH`, `CALENDAR_DAY`: Tanggal spesial dan kalender di Slide 4 & Slide 14.

### 3. Mengisi Foto Sendiri
1. Masukkan foto ke folder masing-masing slide di `assets/images/` dan `assets/slide20/`.
2. Sesuaikan nama file pada `assets/photos.js`.
3. Untuk mengatur posisi fokus dan zoom foto agar tidak terpotong, gunakan format objek:
   ```js
   slide9: {
     strip1: { src: "./assets/images/slide9/moment2.png", pos: "50% 35%", zoom: 1.1 }
   }
   ```

### 4. Mengisi Lagu MP3 (Slide 17)
1. Masukkan file `.mp3` ke dalam folder `music/`.
2. Sesuaikan judul, artis, dan path `mp3` pada `CONFIG.SONGS` di `script.js`. Jika `mp3` dikosongkan (`""`) atau file belum ada, pemutar otomatis memakai melodi kotak musik bawaan.

---

## Alur Aplikasi (Flowchart)

```mermaid
flowchart TD
    A["Buka index.html"] --> B["Layar Gembok (Welcome Screen)"]
    B --> C{"Masukkan Sandi (Numpad / Keyboard)"}
    C -- "Salah" --> D["Animasi Goyang & Coba Lagi"]
    D --> C
    C -- "Benar" --> E["Gembok Terbuka + Kelopak & Sparkle"]
    E --> F["Scrapbook 20 Halaman (3D Page Curl)"]
    F --> G["Slide 1-16: Cerita, Foto, Kalender & Stiker"]
    F --> H["Slide 17: Vinyl Player (MP3 / Kotak Musik)"]
    F --> I["Slide 18: Surat & Doodle Kelinci"]
    F --> J["Slide 19: Tiup Lilin (Mikrofon / Klik Api)"]
    J --> K["Asap Putih + Konfeti + Pesan Harapan"]
    F --> L["Slide 20: Kolase Hati & Tombol Tutup Buku"]
    L --> M["Sampul Belakang (Year One)"]
    M -- "Buka Lagi" --> B
```

---

## Hak Cipta & Lisensi Penggunaan (Copyright & License)

**Hak Cipta © 2026 Alvaro Raka Pratama (`seevaroo`). Seluruh hak cipta dilindungi undang-undang.**

Kode sumber dalam repositori ini dipublikasikan hanya untuk tujuan peninjauan (*viewing*). Anda **tidak diperkenankan** menyalin, memodifikasi, mendistribusikan, meng-hosting ulang, atau menggunakan kode ini untuk keperluan pribadi maupun komersial tanpa izin tertulis dari pemilik hak cipta.

### Lisensi Komersial / Penggunaan
Untuk mendapatkan izin resmi menggunakan *source code* ini, dikenakan biaya lisensi sebesar **Rp50.000**.

**Ketentuan setelah pembayaran:**
* **Diperbolehkan:** Menggunakan kode untuk 1 proyek pribadi dan memodifikasi tampilan/fitur sesuai kebutuhan proyek tersebut.
* **Dilarang:** Menjual kembali *source code* mentah ini, membagikannya secara gratis ke publik, atau mengklaimnya sebagai karya sendiri.

### Cara Mendapatkan Lisensi
1. Lakukan pembayaran sebesar **Rp50.000** melalui kode QRIS di bawah ini:

<p align="center">
  <img src="./qr_ID1026632472795_05.11.26_1793845832_1793845832834.jpeg" alt="QRIS Pembayaran Lisensi" width="250"/>
</p>

2. Kirimkan bukti pembayaran beserta username GitHub Anda melalui salah satu kontak berikut:

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/6285772029835)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://instagram.com/seevaroo)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:alvarorkpratama@gmail.com)


3. Anda akan menerima konfirmasi resmi dan izin penggunaan setelah pembayaran diverifikasi.


