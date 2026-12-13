# Our Memory Wall ❤️

Galeri kenangan interaktif berbasis web (*Progressive Web App*) yang dibuat khusus untuk mengabadikan perjalanan cerita Titan & Widia Nurasifa.

## ✨ Fitur Utama
- **Dynamic Memory Gallery:** Pemuatan foto otomatis dengan efek *blur-up lazy loading*, *lightbox zoom*, *Ken Burns slideshow*, dan *double-tap heart*.
- **Interactive Love & Milestone Counter:** Penghitung waktu kebersamaan *real-time*, hitung mundur momen spesial, serta jejak perjalanan interaktif.
- **Audio & Media Session Integration:** Pemutar playlist lagu latar acak dengan *smooth fade-in/out*, *auto-ducking*, dan kontrol layar kunci HP (*MediaSession API*).
- **Secret Letters & Time Capsule:** Amplop interaktif berisi surat utama, permintaan maaf, pesan suara tersembunyi (*Web Audio API compressor*), dan kapsul waktu terkunci.
- **Photobooth Archive:** Galeri khusus koleksi strip fotobox.
- **Mini-Games Berdua:** 3 permainan interaktif (*Tangkap Hati*, *Puzzle Memori 3x3*, dan *Ular Pemakan Apel*).
- **Offline PWA Support:** Dapat dipasang ke layar utama ponsel dan diakses secara *offline* melalui *Service Worker*.

## 📁 Struktur Proyek
```text
for-wid/
├── assets/
│   ├── audio/              # Playlist lagu latar & voicenote
│   ├── images/
│   │   ├── gallery/        # Koleksi foto galeri utama
│   │   └── photobooth/     # Koleksi strip fotobox
│   └── video/              # Video latar layar pembuka
├── css/
│   └── style.css           # Desain responsif & animasi
├── js/
│   ├── data/
│   │   └── letters.js      # Konten teks surat & kapsul waktu
│   ├── audio.js            # Logika pemutar musik & auto-ducking
│   ├── gallery.js          # Logika galeri utama, lightbox & fotobox
│   ├── games.js            # Logika 3 mini-games interaktif
│   ├── letters.js          # Logika amplop, surat & voice note
│   └── main.js             # Konfigurasi global, counter & animasi halaman
├── index.html              # Struktur halaman utama
├── manifest.json           # Konfigurasi Progressive Web App (PWA)
├── sw.js                   # Service Worker untuk caching offline
├── migrate-assets.ps1      # Skrip bantu migrasi folder media lama (Windows)
└── README.md               # Dokumentasi proyek
```
