# Our Memory Wall ❤️

Galeri kenangan interaktif berbasis web (*Progressive Web App*) yang dibuat khusus untuk mengabadikan perjalanan cerita Titan & Widia.

## ✨ Fitur Utama
- **Dynamic Memory Gallery:** Pemuatan foto otomatis dengan efek *blur-up lazy loading*, *lightbox zoom*, *Ken Burns slideshow*, dan *double-tap heart*.
- **Interactive Love & Milestone Counter:** Penghitung waktu kebersamaan *real-time*, hitung mundur momen spesial, serta jejak perjalanan interaktif.
- **Audio & Media Session Integration:** Pemutar playlist lagu latar acak dengan *smooth fade-in/out*, *auto-ducking*, dan kontrol layar kunci HP (*MediaSession API*).
- **Secret Letters & Time Capsule:** Amplop interaktif berisi surat utama, permintaan maaf, pesan suara tersembunyi (*Web Audio API compressor*), dan kapsul waktu terkunci.
- **Photobooth Archive:** Galeri khusus koleksi strip fotobox.
- **Mini-Games Berdua:** 3 permainan interaktif (*Tangkap Hati*, *Puzzle Memori 3x3*, dan *Ular Pemakan Apel*).
- **Offline PWA Support:** Dapat dipasang ke layar utama ponsel dan diakses secara *offline* melalui *Service Worker*.

## 📁 Struktur Folder
```text
for-wid/
├── foto/           # Koleksi foto galeri utama
├── fotobox/        # Koleksi strip photobooth
├── lagu/           # Playlist lagu latar & voicenote
├── video/          # Video latar layar pembuka
├── index.html      # Struktur halaman utama
├── style.css       # Desain responsif & animasi
├── script.js       # Logika galeri, audio, surat & mini-games
├── surat.js        # Konten teks surat & kapsul waktu
├── manifest.json   # Konfigurasi Progressive Web App (PWA)
└── sw.js           # Service Worker untuk caching offline
```
