const galleryContainer = document.getElementById('dinding-foto');
const memoryBadge = document.getElementById('memory-badge');
const jumlahFotoDasar = 187; // Jumlah foto dasar cadangan (indeks 0 sampai 186)
const NOMOR_WA_TITAN = "6287826936550";

const GITHUB_USER = "Titanalbar";
const GITHUB_REPO = "for-wid";
const FOLDER_FOTO = "foto";
const FOLDER_FOTOBOX = "fotobox";
const FOLDER_LAGU = "lagu";

// Daftarkan Service Worker untuk dukungan akses offline & ikon layar utama
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

// Helper Umpan Balik Getaran Lembut di HP (Mobile Haptic Touch)
function getarLembut(pola = 18) {
    if ('vibrate' in navigator) {
        try {
            navigator.vibrate(pola);
        } catch {
            // Abaikan jika browser membatasi vibrasi
        }
    }
}

const daftarCaption = [
    "Momen Manis ✨", "Kebersamaan Kita 🌸", "Hari yang Bahagia 🥰", 
    "Tawa Bersamamu 🗓️", "Momen Berharga 📂", "Senyuman Terbaik 😊", 
    "Kilas Balik Memori 📸", "Langkah Bersama 🗺️", "Sisi Cerita Lain 💬", 
    "Tatapan Hangat 🌟", "Hari yang Tenang 🍃", "Hingga Waktu Berhenti ⏳", 
    "Selamanya Bersama 🔒", "Cerita Baru 📖", "Tawa Lepas 💖", "Dunia Milik Kita 🌍",
    "Setiap Detik Berharga ⏱️", "Bahagia Itu Sederhana 🌱", "Kamu dan Segala Ceritamu 📝",
    "Penyejuk Hati 🌊", "Satu Atap Langit yang Sama 🌌", "I Love You More ❤️",
    "Gemasnya Kamu, Genitnya Aku 😜", "Dinding Memori Kita 🧱", "Tawa yang Selalu Dirindukan 💭",
    "Matahari di Pagi Hariku ☀️", "Alasan Aku Tersenyum 🌻", "Bintang Jatuh Terindah 🌠",
    "Cahaya dalam Gelap 🕯️", "Melodi Terindah dari Tuhan 🎵", "Takdir yang Terlukis Indah 🎨",
    "Sepenggal Surga di Bumi 😇", "Rindu yang Tak Pernah Usai 🌬️", "Detak Jantung yang Seirama 💓",
    "Rumah Tempatku Pulang 🏡", "Mimpi yang Menjadi Nyata 💭", "Sihir Manis Senyumanmu 🪄",
    "Pelangi Setelah Hujan 🌈", "Keajaiban dalam Hidupku 🪄✨", "Tulang Rusuk yang Kutemukan 🦴❤️",
    "Jawaban dari Setiap Doa 🤲🌹", "Pemilik Kunci Hatiku 🔑💓", "Tujuan Akhir Perjalananku 🏁💖",
    "Pelukan Terhangat 🤗🔥", "Separuh Jiwaku 👋💖", "Janji Suci dalam Hati 💍🔒",
    "Bunga yang Selalu Mekar 🌺", "Cinta Sejati yang Abadi ♾️❤️", "Hadiah Terindah dari Alam 🎁🌿",
    "Warna dalam Hidupku 🌈✨", "Kehadiranmu Adalah Berkah 🙏❤️", "Harta Karun Tercinta 💎💖",
    "Puisiku yang Tak Pernah Usai 📜✍️", "Semesta Mendukung Kita 🌌🤝", "Terima Kasih Telah Ada 💖",
    "Cintaku Takkan Pernah Padam 🔥❤️", "Hanya Ada Kamu di Hatiku 💘", "Masa Depan Cerah Bersamamu 🌅",
    "Saksi Bisu Kebahagiaan Kita 🤫❤️", "Hanya Kita yang Mengerti ✨🔗"
];

const galeriTampil = [];
let sudahKlikMulai = false;

// ==========================================
// 1. AUTO-DISCOVERY GALERI FOTO (BEBAS ERROR 404) + LIVE MEMORY COUNTER BADGE
// ==========================================
function apakahFileGambarValid(namaFile) {
    return /\.(jpg|jpeg|png|webp|gif)$/i.test(namaFile);
}

async function cekFileAda(url) {
    try {
        const respon = await fetch(url, { method: 'HEAD' });
        return respon.ok;
    } catch {
        return false;
    }
}

async function ambilDaftarFileFoto() {
    const STORAGE_CACHE_FOTO = "widia_daftar_foto_cache_v1";
    const isLokal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";

    // 1. Baca isi folder foto/ langsung saat dijalankan di VS Code Live Server
    if (isLokal) {
        try {
            const resLokal = await fetch(`${FOLDER_FOTO}/`);
            if (resLokal.ok) {
                const html = await resLokal.text();
                const doc = new DOMParser().parseFromString(html, "text/html");
                const fileLokal = Array.from(doc.querySelectorAll("a"))
                    .map(a => decodeURIComponent(a.getAttribute("href") || "").split(/[\\/]/).pop())
                    .filter(nama => nama && apakahFileGambarValid(nama));

                if (fileLokal.length > 0) {
                    return [...new Set(fileLokal)];
                }
            }
        } catch {
            // Lanjut ke GitHub API
        }
    }

    // 2. Baca daftar file langsung dari repository GitHub (tanpa menembak 404)
    try {
        const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${FOLDER_FOTO}`;
        const resGit = await fetch(apiUrl, { headers: { Accept: "application/vnd.github.v3+json" } });
        if (resGit.ok) {
            const items = await resGit.json();
            if (Array.isArray(items)) {
                const fileGit = items
                    .filter(item => item.type === "file" && apakahFileGambarValid(item.name))
                    .map(item => item.name);

                if (fileGit.length > 0) {
                    localStorage.setItem(STORAGE_CACHE_FOTO, JSON.stringify(fileGit));
                    return fileGit;
                }
            }
        }
    } catch {
        // Gunakan cache offline jika gagal
    }

    // 3. Cadangan dari localStorage
    try {
        const cached = JSON.parse(localStorage.getItem(STORAGE_CACHE_FOTO) || "[]");
        if (Array.isArray(cached) && cached.length > 0) {
            return cached.filter(apakahFileGambarValid);
        }
    } catch {
        // Abaikan error parsing cache
    }

    // 4. Cadangan terakhir jika offline total dan belum ada cache
    return Array.from({ length: jumlahFotoDasar }, (_, i) => `foto (${i}).jpg`);
}

function muatSumberGambar(imgElement) {
    if (imgElement.dataset.dimuat === "true") return;
    imgElement.dataset.dimuat = "true";

    const namaFile = imgElement.dataset.namaFile;
    if (!namaFile) return;

    imgElement.src = `${FOLDER_FOTO}/${encodeURIComponent(namaFile)}`;
}

function aktifkanPemuatanGambarViewport() {
    const semuaGambar = document.querySelectorAll('.gallery-item img');
    const imageObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                muatSumberGambar(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: "350px 0px"
    });

    semuaGambar.forEach(img => imageObserver.observe(img));
}

async function inisialisasiGaleri() {
    const daftarFileFoto = await ambilDaftarFileFoto();
    if (memoryBadge) {
        memoryBadge.innerText = `${daftarFileFoto.length} Momen Tersimpan & Terus Bertambah 📸`;
    }

    const daftarAcak = [...daftarFileFoto];
    for (let i = daftarAcak.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [daftarAcak[i], daftarAcak[j]] = [daftarAcak[j], daftarAcak[i]];
    }

    daftarAcak.forEach((namaFile, posisiTampil) => {
        const captionAcak = daftarCaption[Math.floor(Math.random() * daftarCaption.length)];
        
        const galleryItem = document.createElement('div');
        galleryItem.className = 'gallery-item';

        const imgElement = document.createElement('img');
        imgElement.alt = `Momen Kita ${posisiTampil + 1}`;
        imgElement.className = 'blur-load';
        imgElement.decoding = 'async';
        imgElement.dataset.namaFile = namaFile;
        
        imgElement.onload = function() {
            this.classList.add('loaded');
        };

        const captionElement = document.createElement('div');
        captionElement.className = 'photo-caption';
        captionElement.innerText = captionAcak;

        galleryItem.appendChild(imgElement);
        galleryItem.appendChild(captionElement);
        
        galeriTampil.push({ img: imgElement, caption: captionAcak, namaFile });

        galleryItem.addEventListener('click', function() {
            getarLembut(12);
            bukaLightbox(posisiTampil);
        });

        galleryContainer.appendChild(galleryItem);
    });

    aktifkanPemuatanGambarViewport();
    if (sudahKlikMulai) {
        aktifkanScrollReveal();
    }
}

inisialisasiGaleri();

// ==========================================
// 2. DETEKSI HARI SPESIAL (ULTAH, MENSIVERSARY & ANNIVERSARY)
// ==========================================
const tanggalJadian = new Date("2026-05-14T09:00:00");
const tanggalUltahWidia = "10-17"; 

const hariIni = new Date();
const bulanSekarang = hariIni.getMonth() + 1;
const tanggalSekarang = hariIni.getDate();
const bulanTanggalSekarang = `${String(bulanSekarang).padStart(2, '0')}-${String(tanggalSekarang).padStart(2, '0')}`;

const apakahHariUlangTahun = (bulanTanggalSekarang === tanggalUltahWidia);
const apakahAnniversary = (bulanTanggalSekarang === "05-14" && hariIni.getFullYear() > 2026);
const apakahMensiversary = (tanggalSekarang === 14 && !apakahAnniversary && hariIni >= tanggalJadian);
const apakahHariSpesial = apakahHariUlangTahun || apakahAnniversary || apakahMensiversary;

window.addEventListener('DOMContentLoaded', () => {
    const titleEl = document.getElementById('web-title');
    const subtitleEl = document.getElementById('web-subtitle');
    if (!titleEl) return;

    if (apakahHariUlangTahun) {
        titleEl.innerHTML = "Happy Birthday, Widia! 🎂🎉";
        if (subtitleEl) subtitleEl.innerText = "Semoga panjang umur, sehat selalu, dan semua doa baikmu terkabul. ❤️";
    } else if (apakahAnniversary) {
        const tahunKe = hariIni.getFullYear() - 2026;
        titleEl.innerHTML = `Happy ${tahunKe} Year Anniversary, Sayang! 💍✨`;
        if (subtitleEl) subtitleEl.innerText = "Terima kasih sudah bertahan dan tumbuh bersama sejauh ini. ❤️";
    } else if (apakahMensiversary) {
        const bulanKe = (hariIni.getFullYear() - 2026) * 12 + (bulanSekarang - 5);
        if (bulanKe > 0) {
            titleEl.innerHTML = `Happy Mensiversary ke-${bulanKe}, Widia! 🥰💖`;
            if (subtitleEl) subtitleEl.innerText = "Satu bulan lagi terlewati dengan penuh cerita indah bersamamu. ✨";
        }
    }
});

// ==========================================
// 3. LIGHTBOX + EFEK SINEMATIK KEN BURNS SLIDESHOW + DOUBLE-TAP HEART
// ==========================================
const lightboxModal = document.getElementById('lightbox-modal');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxDownloadBtn = document.getElementById('lightbox-download-btn');
const slideshowBtn = document.getElementById('slideshow-btn');
const doubleTapHeart = document.getElementById('double-tap-heart');
const closeBtn = lightboxModal ? lightboxModal.querySelector('.close-btn') : null;
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

let indeksLightboxSekarang = 0;
let slideshowTimer = null;
let slideshowAktif = false;

function bukaLightbox(indeks) {
    if (galeriTampil.length === 0) return;
    indeksLightboxSekarang = (indeks + galeriTampil.length) % galeriTampil.length;
    const itemTerpilih = galeriTampil[indeksLightboxSekarang];

    muatSumberGambar(itemTerpilih.img);

    lightboxModal.style.display = "block";
    
    lightboxImg.classList.remove('ken-burns');
    lightboxImg.style.animation = 'none';
    void lightboxImg.offsetHeight;
    lightboxImg.style.animation = null;

    if (slideshowAktif) {
        lightboxImg.classList.add('ken-burns');
    }

    const urlFoto = itemTerpilih.img.src || `${FOLDER_FOTO}/${encodeURIComponent(itemTerpilih.namaFile)}`;
    lightboxImg.src = urlFoto;
    lightboxCaption.innerText = `${itemTerpilih.caption} (${indeksLightboxSekarang + 1}/${galeriTampil.length})`;
    
    if (lightboxDownloadBtn) {
        lightboxDownloadBtn.href = urlFoto;
        lightboxDownloadBtn.setAttribute('download', `Momen-Widia-Titan-${indeksLightboxSekarang + 1}.jpg`);
    }
}

function tutupLightbox() {
    lightboxModal.style.display = "none";
    hentikanSlideshow();
}

function mulaiSlideshow() {
    slideshowAktif = true;
    if (slideshowBtn) {
        slideshowBtn.innerText = "⏸️ Jeda Slide";
        slideshowBtn.classList.add('active');
    }
    if (lightboxImg) {
        lightboxImg.classList.remove('ken-burns');
        void lightboxImg.offsetWidth;
        lightboxImg.classList.add('ken-burns');
    }
    clearInterval(slideshowTimer);
    slideshowTimer = setInterval(() => {
        bukaLightbox(indeksLightboxSekarang + 1);
    }, 4200);
}

function hentikanSlideshow() {
    slideshowAktif = false;
    clearInterval(slideshowTimer);
    slideshowTimer = null;
    if (lightboxImg) {
        lightboxImg.classList.remove('ken-burns');
    }
    if (slideshowBtn) {
        slideshowBtn.innerText = "▶️ Slideshow";
        slideshowBtn.classList.remove('active');
    }
}

if (slideshowBtn) {
    slideshowBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(16);
        if (slideshowAktif) hentikanSlideshow();
        else mulaiSlideshow();
    });
}

function picuHatiLightbox() {
    if (!doubleTapHeart) return;
    getarLembut([25, 45, 35]);
    doubleTapHeart.classList.remove('animate');
    void doubleTapHeart.offsetWidth;
    doubleTapHeart.classList.add('animate');
}

if (lightboxImg) {
    lightboxImg.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        picuHatiLightbox();
    });

    let waktuTapTerakhir = 0;
    lightboxImg.addEventListener('touchend', (e) => {
        const waktuSekarang = new Date().getTime();
        const selisihTap = waktuSekarang - waktuTapTerakhir;
        if (selisihTap > 0 && selisihTap < 300) {
            e.preventDefault();
            picuHatiLightbox();
        }
        waktuTapTerakhir = waktuSekarang;
    });
}

function fotoBerikutnya() {
    getarLembut(12);
    bukaLightbox(indeksLightboxSekarang + 1);
    if (slideshowAktif) mulaiSlideshow();
}

function fotoSebelumnya() {
    getarLembut(12);
    bukaLightbox(indeksLightboxSekarang - 1);
    if (slideshowAktif) mulaiSlideshow();
}

if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); fotoSebelumnya(); });
if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); fotoBerikutnya(); });

closeBtn.addEventListener('click', tutupLightbox);

lightboxModal.addEventListener('click', function(e) {
    if (e.target === lightboxModal) {
        tutupLightbox();
    }
});

document.addEventListener('keydown', function(e) {
    if (lightboxModal.style.display === "block") {
        if (e.key === "ArrowRight") fotoBerikutnya();
        else if (e.key === "ArrowLeft") fotoSebelumnya();
        else if (e.key === "Escape") tutupLightbox();
    }
});

let touchStartX = 0;
lightboxModal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

lightboxModal.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const selisihSwipe = touchStartX - touchEndX;
    if (Math.abs(selisihSwipe) > 50) {
        if (selisihSwipe > 0) fotoBerikutnya();
        else fotoSebelumnya();
    }
}, { passive: true });

// ==========================================
// 4. PLAYLIST LAGU LATAR OTOMATIS (JUDUL ASLI + SHUFFLE + FADE-IN + DUCKING)
// ==========================================
let players = [];
let daftarJudulLagu = [];
let indeksLaguSekarang = 0;
let antreanAcakLagu = [];
let riwayatLagu = [];
let volumeFadeInterval = null;
let sedangMembacaSurat = false;
let sedangPutarVoiceNote = false;
let toastTimeout = null;
let clickTimer = null;
let antreanPutarSetelahMuat = false;

const musicBtn = document.getElementById('music-btn');
const musicIcon = musicBtn ? musicBtn.querySelector('.music-icon') : null;
const musicToast = document.getElementById('music-toast');

function formatJudulDariNamaFile(namaFile) {
    const bersih = decodeURIComponent(namaFile)
        .split(/[\\/]/)
        .pop()
        .replace(/\.[^/.]+$/, "") // Hapus ekstensi (.mp3, .m4a, dll)
        .replace(/_/g, " ")
        .trim();
    return `${bersih} 🎶`;
}

function apakahFileMusikValid(namaFile) {
    const lower = namaFile.toLowerCase();
    const ekstensiValid = /\.(mp3|m4a|ogg|wav)$/i.test(lower);
    const bukanVoiceNote = !lower.includes("voicenote");
    return ekstensiValid && bukanVoiceNote;
}

function isiUlangAntreanAcak(kecualiIndeks = -1) {
    const kandidat = Array.from({ length: players.length }, (_, i) => i)
        .filter(i => players.length <= 1 || i !== kecualiIndeks);

    for (let i = kandidat.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [kandidat[i], kandidat[j]] = [kandidat[j], kandidat[i]];
    }
    antreanAcakLagu = kandidat;
}

function ambilIndeksLaguAcakBerikutnya() {
    if (players.length <= 1) return 0;
    if (antreanAcakLagu.length === 0) {
        isiUlangAntreanAcak(indeksLaguSekarang);
    }
    return antreanAcakLagu.shift();
}

function putarLaguAcakBerikutnya() {
    if (players.length === 0) return;
    riwayatLagu.push(indeksLaguSekarang);
    if (riwayatLagu.length > 30) riwayatLagu.shift();

    indeksLaguSekarang = ambilIndeksLaguAcakBerikutnya();
    eksekusiPutar(indeksLaguSekarang);
}

function putarLaguSebelumnya() {
    if (players.length === 0) return;
    if (riwayatLagu.length > 0) {
        indeksLaguSekarang = riwayatLagu.pop();
    } else {
        indeksLaguSekarang = ambilIndeksLaguAcakBerikutnya();
    }
    eksekusiPutar(indeksLaguSekarang);
}

function perbaruiMediaSessionLockscreen(judulLagu, sedangPutar) {
    if (!('mediaSession' in navigator)) return;

    try {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: judulLagu.replace(/🎶/g, '').trim() || "Melodi Untuk Widia",
            artist: "Titan & Widia ❤️",
            album: "Our Memory Wall",
            artwork: [
                { src: "foto/foto (1).jpg", sizes: "512x512", type: "image/jpeg" }
            ]
        });

        navigator.mediaSession.playbackState = sedangPutar ? "playing" : "paused";

        navigator.mediaSession.setActionHandler("play", () => {
            const activePlayer = players[indeksLaguSekarang];
            if (activePlayer && activePlayer.paused) {
                activePlayer.play().then(() => {
                    if (musicIcon) {
                        musicIcon.classList.add('playing');
                        musicIcon.innerText = "💿";
                    }
                    transisiVolumeHalus(activePlayer, getTargetVolumeAktif());
                    perbaruiMediaSessionLockscreen(daftarJudulLagu[indeksLaguSekarang] || "Melodi Untuk Widia", true);
                }).catch(() => {});
            }
        });

        navigator.mediaSession.setActionHandler("pause", () => {
            const activePlayer = players[indeksLaguSekarang];
            if (activePlayer && !activePlayer.paused) {
                activePlayer.pause();
                if (musicIcon) {
                    musicIcon.classList.remove('playing');
                    musicIcon.innerText = "🎵";
                }
                perbaruiMediaSessionLockscreen(daftarJudulLagu[indeksLaguSekarang] || "Melodi Untuk Widia", false);
            }
        });

        navigator.mediaSession.setActionHandler("previoustrack", putarLaguSebelumnya);
        navigator.mediaSession.setActionHandler("nexttrack", putarLaguAcakBerikutnya);
    } catch {
        // Abaikan jika browser membatasi MediaMetadata
    }
}

function getTargetVolumeAktif() {
    if (sedangPutarVoiceNote) return 0.01;
    if (sedangMembacaSurat) return 0.25;
    return 1.0;
}

function transisiVolumeHalus(player, volumeTujuan, onSelesai = null) {
    if (!player) return;
    clearInterval(volumeFadeInterval);

    volumeFadeInterval = setInterval(() => {
        const saatIni = parseFloat(player.volume);
        const selisih = volumeTujuan - saatIni;
        const sedangNaik = selisih > 0;
        const besarLangkah = sedangNaik ? 0.0085 : 0.02;

        if (Math.abs(selisih) <= besarLangkah) {
            player.volume = volumeTujuan;
            clearInterval(volumeFadeInterval);
            volumeFadeInterval = null;
            if (onSelesai) onSelesai();
        } else {
            const langkah = sedangNaik ? besarLangkah : -besarLangkah;
            player.volume = Math.min(1, Math.max(0, parseFloat((saatIni + langkah).toFixed(4))));
        }
    }, 55);
}

function pasangListenerLaguSelesai(player) {
    player.addEventListener('ended', () => {
        putarLaguAcakBerikutnya();
    });
}

async function ambilDaftarFileLagu() {
    const STORAGE_CACHE_LAGU = "widia_daftar_lagu_cache_v2";
    const isLokal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";

    // 1. Baca isi folder lagu/ langsung saat dijalankan di VS Code Live Server
    if (isLokal) {
        try {
            const resLokal = await fetch(`${FOLDER_LAGU}/`);
            if (resLokal.ok) {
                const html = await resLokal.text();
                const doc = new DOMParser().parseFromString(html, "text/html");
                const fileLokal = Array.from(doc.querySelectorAll("a"))
                    .map(a => decodeURIComponent(a.getAttribute("href") || "").split(/[\\/]/).pop())
                    .filter(nama => nama && apakahFileMusikValid(nama));

                if (fileLokal.length > 0) {
                    return [...new Set(fileLokal)];
                }
            }
        } catch {
            // Lanjut ke GitHub API jika directory listing lokal tidak tersedia
        }
    }

    // 2. Baca isi folder lagu/ langsung dari repository GitHub
    try {
        const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${FOLDER_LAGU}`;
        const resGit = await fetch(apiUrl, { headers: { Accept: "application/vnd.github.v3+json" } });
        if (resGit.ok) {
            const items = await resGit.json();
            if (Array.isArray(items)) {
                const fileGit = items
                    .filter(item => item.type === "file" && apakahFileMusikValid(item.name))
                    .map(item => item.name);

                if (fileGit.length > 0) {
                    localStorage.setItem(STORAGE_CACHE_LAGU, JSON.stringify(fileGit));
                    return fileGit;
                }
            }
        }
    } catch {
        // Gunakan cache cadangan jika sedang offline / rate-limit
    }

    // 3. Cadangan dari localStorage
    try {
        const cached = JSON.parse(localStorage.getItem(STORAGE_CACHE_LAGU) || "[]");
        if (Array.isArray(cached) && cached.length > 0) {
            return cached.filter(apakahFileMusikValid);
        }
    } catch {
        // Abaikan error parsing cache
    }

    return [];
}

async function muatDaftarLaguOtomatis() {
    const daftarNamaFile = await ambilDaftarFileLagu();
    if (daftarNamaFile.length === 0) return;

    players = [];
    daftarJudulLagu = [];

    daftarNamaFile.forEach((namaFile) => {
        const audio = document.createElement('audio');
        audio.src = `${FOLDER_LAGU}/${encodeURIComponent(namaFile)}`;
        audio.preload = 'none';
        document.body.appendChild(audio);

        audio.addEventListener('error', () => {
            if (players.length > 1) putarLaguAcakBerikutnya();
        });

        pasangListenerLaguSelesai(audio);
        players.push(audio);
        daftarJudulLagu.push(formatJudulDariNamaFile(namaFile));
    });

    indeksLaguSekarang = Math.floor(Math.random() * players.length);
    isiUlangAntreanAcak(indeksLaguSekarang);

    if (antreanPutarSetelahMuat) {
        antreanPutarSetelahMuat = false;
        eksekusiPutar(indeksLaguSekarang);
    }
}

muatDaftarLaguOtomatis();

function tampilkanToastLagu(teks) {
    if (!musicToast) return;
    musicToast.innerText = teks;
    musicToast.classList.add('show');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        musicToast.classList.remove('show');
    }, 3400);
}

function eksekusiPutar(indeks) {
    if (players.length === 0) {
        antreanPutarSetelahMuat = true;
        return;
    }

    clearInterval(volumeFadeInterval);
    players.forEach(p => {
        if (p) { p.pause(); p.currentTime = 0; }
    });

    const activePlayer = players[indeks];
    if (activePlayer) {
        activePlayer.volume = 0;
        activePlayer.play().then(() => {
            if (musicIcon) {
                musicIcon.classList.add('playing');
                musicIcon.innerText = "💿";
            }
            const judul = daftarJudulLagu[indeks] || "Melodi Untuk Widia 🎶";
            tampilkanToastLagu(`Memutar: ${judul}`);
            perbaruiMediaSessionLockscreen(judul, true);
            transisiVolumeHalus(activePlayer, getTargetVolumeAktif());
        }).catch(() => {});
    }
}

if (musicBtn) {
    musicBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        getarLembut(15);

        if (clickTimer !== null) {
            clearTimeout(clickTimer);
            clickTimer = null;
            putarLaguAcakBerikutnya();
            return;
        }

        clickTimer = setTimeout(() => {
            clickTimer = null;
            const activePlayer = players[indeksLaguSekarang];
            if (!activePlayer) return;

            if (activePlayer.paused) {
                activePlayer.volume = 0;
                activePlayer.play().then(() => {
                    if (musicIcon) {
                        musicIcon.classList.add('playing');
                        musicIcon.innerText = "💿";
                    }
                    const judul = daftarJudulLagu[indeksLaguSekarang] || "Melodi Untuk Widia 🎶";
                    tampilkanToastLagu(`Memutar: ${judul}`);
                    perbaruiMediaSessionLockscreen(judul, true);
                    transisiVolumeHalus(activePlayer, getTargetVolumeAktif());
                }).catch(() => {});
            } else {
                tampilkanToastLagu("Musik dijeda ⏸️");
                perbaruiMediaSessionLockscreen(daftarJudulLagu[indeksLaguSekarang] || "Melodi Untuk Widia", false);
                transisiVolumeHalus(activePlayer, 0, () => {
                    activePlayer.pause();
                    if (musicIcon) {
                        musicIcon.classList.remove('playing');
                        musicIcon.innerText = "🎵";
                    }
                });
            }
        }, 240);
    });
}

// ==========================================
// 5. AMPLOP TERBUKA, SURAT CINTA, VOICE NOTE TERSEMBUNYI (450% BOOST + COMPRESSOR + FADE IN/OUT)
// ==========================================
function muatIsiSuratDariFile() {
    if (typeof DATA_SURAT === 'undefined') return;

    const renderParagraf = (teksMentah, elemenTujuan) => {
        if (!elemenTujuan || !teksMentah) return;
        elemenTujuan.innerHTML = "";

        teksMentah
            .trim()
            .split(/\n\s*\n/)
            .forEach((paragraf) => {
                const p = document.createElement('p');
                const amanHtml = paragraf
                    .trim()
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/\*(.*?)\*/g, "<i>$1</i>");
                p.innerHTML = amanHtml;
                elemenTujuan.appendChild(p);
            });
    };

    const judulUtamaEl = document.getElementById('surat-utama-judul');
    const isiUtamaEl = document.getElementById('surat-utama-isi');
    if (DATA_SURAT.suratUtama) {
        if (judulUtamaEl) judulUtamaEl.innerText = DATA_SURAT.suratUtama.judul;
        renderParagraf(DATA_SURAT.suratUtama.isi, isiUtamaEl);
    }

    const judulMaafEl = document.getElementById('surat-maaf-judul');
    const isiMaafEl = document.getElementById('surat-maaf-isi');
    if (DATA_SURAT.permintaanMaaf) {
        if (judulMaafEl) judulMaafEl.innerText = DATA_SURAT.permintaanMaaf.judul;
        renderParagraf(DATA_SURAT.permintaanMaaf.isi, isiMaafEl);
    }

    const judulKapsulEl = document.getElementById('surat-kapsul-judul');
    const isiKapsulEl = document.getElementById('surat-kapsul-isi');
    if (DATA_SURAT.kapsulWaktu) {
        if (judulKapsulEl) judulKapsulEl.innerText = DATA_SURAT.kapsulWaktu.judul;
        renderParagraf(DATA_SURAT.kapsulWaktu.isi, isiKapsulEl);
    }
}

muatIsiSuratDariFile();

const letterBtn = document.getElementById('letter-btn');
const letterModal = document.getElementById('letter-modal');
const envelopeStage = document.getElementById('envelope-stage');
const envelopeCard = document.getElementById('envelope-card');
const letterBox = document.getElementById('letter-box');
const letterProgress = document.getElementById('letter-progress');
const closeLetterBtn = letterBox ? letterBox.querySelector('.close-letter-btn') : null;

const tabNowLetter = document.getElementById('tab-now-letter');
const tabApologyLetter = document.getElementById('tab-apology-letter');
const tabCapsuleLetter = document.getElementById('tab-capsule-letter');
const panelNowLetter = document.getElementById('panel-now-letter');
const panelApologyLetter = document.getElementById('panel-apology-letter');
const panelCapsuleLetter = document.getElementById('panel-capsule-letter');

const voicenoteCard = document.getElementById('voicenote-card');
const voicenotePlayer = document.getElementById('voicenote-player');
let voicenoteSiap = false;
let sudahAutoPlayVoiceNote = false;
let sedangFadeOutVoiceNote = false;
let voiceFadeInterval = null;

let voiceAudioCtx = null;
let voiceGainNode = null;
const TARGET_BOOST_VOICE = 4.5; // 450% volume suara kamu

function siapkanBoosterSuara() {
    if (!voicenotePlayer) return;

    if (voiceAudioCtx && voiceAudioCtx.state === 'suspended') {
        voiceAudioCtx.resume().catch(() => {});
    }

    if (voiceGainNode) return;

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        voiceAudioCtx = new AudioContextClass();
        const source = voiceAudioCtx.createMediaElementSource(voicenotePlayer);
        voiceGainNode = voiceAudioCtx.createGain();
        voiceGainNode.gain.value = 0;

        const compressor = voiceAudioCtx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-18, voiceAudioCtx.currentTime);
        compressor.knee.setValueAtTime(12, voiceAudioCtx.currentTime);
        compressor.ratio.setValueAtTime(6, voiceAudioCtx.currentTime);
        compressor.attack.setValueAtTime(0.005, voiceAudioCtx.currentTime);
        compressor.release.setValueAtTime(0.15, voiceAudioCtx.currentTime);

        source.connect(voiceGainNode);
        voiceGainNode.connect(compressor);
        compressor.connect(voiceAudioCtx.destination);
    } catch {
        voiceGainNode = null;
    }
}

function aturLevelSuaraVoiceNote(nilaiNormalisasi) {
    const levelAman = Math.min(1, Math.max(0, nilaiNormalisasi));
    if (voiceGainNode && voiceAudioCtx) {
        if (voiceAudioCtx.state === 'suspended') {
            voiceAudioCtx.resume().catch(() => {});
        }
        voicenotePlayer.volume = 1.0;
        voiceGainNode.gain.setTargetAtTime(levelAman * TARGET_BOOST_VOICE, voiceAudioCtx.currentTime, 0.03);
    } else if (voicenotePlayer) {
        voicenotePlayer.volume = levelAman;
    }
}

function fadeInVoiceNote(durasiMs = 1200) {
    if (!voicenotePlayer) return;
    clearInterval(voiceFadeInterval);
    sedangFadeOutVoiceNote = false;

    siapkanBoosterSuara();
    aturLevelSuaraVoiceNote(0);

    voicenotePlayer.play().then(() => {
        const langkahTotal = 24;
        const jedaMs = durasiMs / langkahTotal;
        let langkahSekarang = 0;

        voiceFadeInterval = setInterval(() => {
            langkahSekarang++;
            const progres = langkahSekarang / langkahTotal;
            aturLevelSuaraVoiceNote(progres);

            if (langkahSekarang >= langkahTotal) {
                clearInterval(voiceFadeInterval);
                voiceFadeInterval = null;
            }
        }, jedaMs);
    }).catch(() => {});
}

function fadeOutVoiceNote(durasiMs = 1500, saatSelesai = null) {
    if (!voicenotePlayer || voicenotePlayer.paused) {
        if (saatSelesai) saatSelesai();
        return;
    }
    if (sedangFadeOutVoiceNote && durasiMs > 600) return;

    clearInterval(voiceFadeInterval);
    sedangFadeOutVoiceNote = true;

    const langkahTotal = 20;
    const jedaMs = durasiMs / langkahTotal;
    let langkahSekarang = 0;

    voiceFadeInterval = setInterval(() => {
        langkahSekarang++;
        const sisaProgres = Math.max(0, 1 - (langkahSekarang / langkahTotal));
        aturLevelSuaraVoiceNote(sisaProgres);

        if (langkahSekarang >= langkahTotal) {
            clearInterval(voiceFadeInterval);
            voiceFadeInterval = null;
            sedangFadeOutVoiceNote = false;
            voicenotePlayer.pause();
            if (saatSelesai) saatSelesai();
        }
    }, jedaMs);
}

const tanggalBukaKapsul = new Date("2027-05-14T09:00:00");
const capsuleLockedView = document.getElementById('capsule-locked-view');
const capsuleUnlockedView = document.getElementById('capsule-unlocked-view');
const capsuleCountdownEl = document.getElementById('capsule-countdown');

let timerAmplop1 = null;
let timerAmplop2 = null;

function deteksiVoiceNoteRahasia() {
    if (!voicenotePlayer) return;
    if (voicenoteCard) voicenoteCard.style.display = 'none';

    const akhiranAntiCache = window.location.protocol === 'file:' ? '' : `?t=${Date.now()}`;
    const kandidatVoiceNote = [
        `lagu/voicenote.mp3${akhiranAntiCache}`,
        `lagu/Voicenote.mp3${akhiranAntiCache}`,
        `lagu/voicenote.m4a${akhiranAntiCache}`,
        `lagu/voicenote.ogg${akhiranAntiCache}`,
        `lagu/voicenote.wav${akhiranAntiCache}`
    ];

    let indeksCek = 0;

    function ujiKandidatBerikutnya() {
        if (indeksCek >= kandidatVoiceNote.length) {
            voicenoteSiap = false;
            return;
        }

        const urlUji = kandidatVoiceNote[indeksCek];
        const tester = new Audio();
        tester.preload = 'metadata';

        tester.onloadedmetadata = () => {
            voicenotePlayer.src = urlUji;
            voicenoteSiap = true;
        };

        tester.onerror = () => {
            indeksCek++;
            ujiKandidatBerikutnya();
        };

        tester.src = urlUji;
    }

    ujiKandidatBerikutnya();
}
deteksiVoiceNoteRahasia();

if (voicenotePlayer) {
    voicenotePlayer.addEventListener('play', () => {
        sedangPutarVoiceNote = true;
        const activePlayer = players[indeksLaguSekarang];
        if (activePlayer && !activePlayer.paused) {
            transisiVolumeHalus(activePlayer, getTargetVolumeAktif());
        }
    });

    voicenotePlayer.addEventListener('timeupdate', () => {
        if (
            !voicenotePlayer.paused &&
            !sedangFadeOutVoiceNote &&
            isFinite(voicenotePlayer.duration) &&
            voicenotePlayer.duration > 3
        ) {
            const sisaDetik = voicenotePlayer.duration - voicenotePlayer.currentTime;
            if (sisaDetik <= 1.8 && sisaDetik > 0) {
                fadeOutVoiceNote(sisaDetik * 1000);
            }
        }
    });

    const kembalikanVolumeSetelahVoiceNote = () => {
        sedangPutarVoiceNote = false;
        const activePlayer = players[indeksLaguSekarang];
        if (activePlayer && !activePlayer.paused) {
            transisiVolumeHalus(activePlayer, getTargetVolumeAktif());
        }
    };

    voicenotePlayer.addEventListener('pause', kembalikanVolumeSetelahVoiceNote);
    voicenotePlayer.addEventListener('ended', kembalikanVolumeSetelahVoiceNote);
}

function perbaruiStatusKapsulWaktu() {
    const sekarang = new Date();
    if (sekarang >= tanggalBukaKapsul) {
        if (capsuleLockedView) capsuleLockedView.style.display = "none";
        if (capsuleUnlockedView) capsuleUnlockedView.style.display = "block";
        if (tabCapsuleLetter) tabCapsuleLetter.innerText = "Kapsul Waktu 🔓";
    } else if (capsuleCountdownEl) {
        const sisa = tanggalBukaKapsul - sekarang;
        const hari = Math.floor(sisa / (1000 * 60 * 60 * 24));
        const jam = Math.floor((sisa % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const menit = Math.floor((sisa % (1000 * 60 * 60)) / (1000 * 60));
        const detik = Math.floor((sisa % (1000 * 60)) / 1000);
        capsuleCountdownEl.innerText = `Terbuka dalam ${hari} Hari, ${jam} Jam, ${menit} Menit, ${detik} Detik`;
    }
}
setInterval(perbaruiStatusKapsulWaktu, 1000);
perbaruiStatusKapsulWaktu();

function pilihTabSurat(namaTab) {
    [tabNowLetter, tabApologyLetter, tabCapsuleLetter].forEach(btn => {
        if (btn) btn.classList.remove('active');
    });
    if (panelNowLetter) panelNowLetter.style.display = "none";
    if (panelApologyLetter) panelApologyLetter.style.display = "none";
    if (panelCapsuleLetter) panelCapsuleLetter.style.display = "none";

    if (namaTab === 'now') {
        if (tabNowLetter) tabNowLetter.classList.add('active');
        if (panelNowLetter) panelNowLetter.style.display = "block";
    } else if (namaTab === 'apology') {
        if (tabApologyLetter) tabApologyLetter.classList.add('active');
        if (panelApologyLetter) panelApologyLetter.style.display = "block";
    } else if (namaTab === 'capsule') {
        if (tabCapsuleLetter) tabCapsuleLetter.classList.add('active');
        if (panelCapsuleLetter) panelCapsuleLetter.style.display = "block";
        perbaruiStatusKapsulWaktu();
    }

    if (letterBox) letterBox.scrollTop = 0;
    if (letterProgress) letterProgress.style.width = "0%";
}

if (tabNowLetter) {
    tabNowLetter.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(12);
        pilihTabSurat('now');
    });
}

if (tabApologyLetter) {
    tabApologyLetter.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(12);
        pilihTabSurat('apology');
    });
}

if (tabCapsuleLetter) {
    tabCapsuleLetter.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(15);
        pilihTabSurat('capsule');
    });
}

function tampilkanLembaranSurat() {
    clearTimeout(timerAmplop1);
    clearTimeout(timerAmplop2);
    if (envelopeStage) envelopeStage.style.display = "none";
    if (letterBox) {
        letterBox.style.display = "block";
        letterBox.scrollTop = 0;
    }
    if (letterProgress) letterProgress.style.width = "0%";
}

function tutupModalSurat() {
    clearTimeout(timerAmplop1);
    clearTimeout(timerAmplop2);
    sedangMembacaSurat = false;
    sudahAutoPlayVoiceNote = false;

    if (voicenotePlayer && !voicenotePlayer.paused) {
        fadeOutVoiceNote(450, () => {
            voicenotePlayer.currentTime = 0;
            sedangPutarVoiceNote = false;
            const activePlayer = players[indeksLaguSekarang];
            if (activePlayer && !activePlayer.paused) {
                transisiVolumeHalus(activePlayer, 1.0);
            }
        });
    } else {
        sedangPutarVoiceNote = false;
        if (voicenotePlayer) voicenotePlayer.currentTime = 0;
        const activePlayer = players[indeksLaguSekarang];
        if (activePlayer && !activePlayer.paused) {
            transisiVolumeHalus(activePlayer, 1.0);
        }
    }

    if (letterModal) letterModal.style.display = "none";
    if (envelopeCard) envelopeCard.classList.remove('open');
    if (envelopeStage) {
        envelopeStage.classList.remove('fade-away');
        envelopeStage.style.display = "flex";
    }
    if (letterBox) letterBox.style.display = "none";
    pilihTabSurat('now');
}

if (letterBtn && letterModal && closeLetterBtn) {
    letterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut([15, 30, 20]);
        sedangMembacaSurat = true;

        siapkanBoosterSuara();

        const activePlayer = players[indeksLaguSekarang];
        if (activePlayer && !activePlayer.paused) {
            transisiVolumeHalus(activePlayer, getTargetVolumeAktif());
        }
        
        if (envelopeCard) envelopeCard.classList.remove('open');
        if (envelopeStage) {
            envelopeStage.classList.remove('fade-away');
            envelopeStage.style.display = "flex";
        }
        if (letterBox) letterBox.style.display = "none";
        
        letterModal.style.display = "flex";

        timerAmplop1 = setTimeout(() => {
            if (envelopeCard) envelopeCard.classList.add('open');
        }, 180);

        timerAmplop2 = setTimeout(() => {
            if (envelopeStage) envelopeStage.classList.add('fade-away');
            setTimeout(tampilkanLembaranSurat, 320);
        }, 1050);
    });

    if (envelopeCard) {
        envelopeCard.addEventListener('click', (e) => {
            e.stopPropagation();
            getarLembut(15);
            tampilkanLembaranSurat();
        });
    }

    if (letterBox && letterProgress) {
        letterBox.addEventListener('scroll', () => {
            const jarakScroll = letterBox.scrollTop;
            const totalScrollSurat = letterBox.scrollHeight - letterBox.clientHeight;
            if (totalScrollSurat > 0) {
                const persenBaca = (jarakScroll / totalScrollSurat) * 100;
                letterProgress.style.width = `${Math.min(100, Math.max(0, persenBaca))}%`;

                const diTabSuratSekarang = !panelNowLetter || panelNowLetter.style.display !== 'none';
                const sudahDiDasarSurat = jarakScroll >= totalScrollSurat - 25;

                if (
                    diTabSuratSekarang &&
                    sudahDiDasarSurat &&
                    !sudahAutoPlayVoiceNote &&
                    voicenoteSiap &&
                    voicenotePlayer &&
                    voicenotePlayer.paused
                ) {
                    sudahAutoPlayVoiceNote = true;
                    fadeInVoiceNote(1200);
                }
            }
        }, { passive: true });
    }

    closeLetterBtn.addEventListener('click', tutupModalSurat);

    letterModal.addEventListener('click', (e) => {
        if (e.target === letterModal) tutupModalSurat();
    });
}

// ==========================================
// 6. JEJAK PERJALANAN KITA (INTERACTIVE MILESTONE STORY MODAL)
// ==========================================
const dataMilestone = {
    jatinegara: {
        ikon: "🚉",
        tanggal: "6 Mei 2026 • Pukul 01.00 WIB",
        judul: "Awal Cerita di Stasiun Jatinegara",
        cerita: "Malam itu kamu baru tiba dari mudik naik kereta dan sampai stasiun jam 1 dini hari. Karena khawatir kamu pulang sendirian tengah malam, aku nekat menawarkan diri untuk menjemput. Foto pertama di dinding memori ini adalah foto yang kamu kirim malam itu sebelum akhirnya aku mengantarmu sampai depan kost dengan aman."
    },
    kemang: {
        ikon: "☕",
        tanggal: "14 Mei 2026",
        judul: "Resmi Bersama di Kopi Nako Kemang",
        cerita: "Setelah obrolan yang semakin intens sejak malam penjemputan di stasiun, di tempat inilah aku memberanikan diri mengungkapkan perasaan dan mengajakmu melangkah bersama. Hari di mana cerita kita resmi dimulai."
    },
    jakarta: {
        ikon: "🏍️",
        tanggal: "Jakarta Night Ride",
        judul: "Keliling Sudirman, HI, Monas & Blok M",
        cerita: "Menyusuri lampu-lampu malam Jakarta berdua naik motor melewati Jenderal Sudirman, Bundaran HI, Monas, sampai mencari tempat nongkrong di Blok M. Obrolan sederhana di atas motor selalu jadi bagian paling menenangkan."
    },
    bandung: {
        ikon: "🌲",
        tanggal: "Trip Bandung",
        judul: "Gokart, Braga & Dresscode Hitam Golden Pine",
        cerita: "Perjalanan seru naik kereta bareng ke Bandung! Mulai dari makan Ayam Bu Imas, sewa motor keliling kota, adu cepat main gokart, bubur ayam DPR, cireng racing, sampai sesi foto box di Braga dan makan cantik di Golden Pine dengan dresscode serba hitam."
    }
};

const milestoneModal = document.getElementById('milestone-modal');
const closeMilestoneBtn = document.getElementById('close-milestone-btn');
const milestoneIcon = document.getElementById('milestone-icon');
const milestoneDate = document.getElementById('milestone-date');
const milestoneTitle = document.getElementById('milestone-title');
const milestoneStory = document.getElementById('milestone-story');

document.querySelectorAll('.milestone-chip').forEach((chip) => {
    chip.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(16);
        const key = chip.dataset.milestone;
        const info = dataMilestone[key];
        if (!info || !milestoneModal) return;

        if (milestoneIcon) milestoneIcon.innerText = info.ikon;
        if (milestoneDate) milestoneDate.innerText = info.tanggal;
        if (milestoneTitle) milestoneTitle.innerText = info.judul;
        if (milestoneStory) milestoneStory.innerText = info.cerita;

        milestoneModal.style.display = "flex";
    });
});

if (closeMilestoneBtn && milestoneModal) {
    closeMilestoneBtn.addEventListener('click', () => {
        milestoneModal.style.display = "none";
    });
    milestoneModal.addEventListener('click', (e) => {
        if (e.target === milestoneModal) milestoneModal.style.display = "none";
    });
}

// ==========================================
// 7. MODE WAKTU BERSAMA & HITUNG MUNDUR (COUNTDOWN) + KEJUTAN LOVE COUNTER
// ==========================================
const counterElement = document.getElementById("love-counter");
const loveQuoteElement = document.getElementById("love-quote");
const modeTogetherBtn = document.getElementById("mode-together-btn");
const modeCountdownBtn = document.getElementById("mode-countdown-btn");
const countdownProgressWrap = document.getElementById("countdown-progress-wrap");
const countdownProgressFill = document.getElementById("countdown-progress-fill");
const countdownTargetLabel = document.getElementById("countdown-target-label");

let modeCounterSekarang = "together";

const daftarKutipanCinta = [
    "\"Setiap detik bersamamu selalu jadi waktu favoritku.\" ❤️",
    "\"Dari Stasiun Jatinegara sampai selamanya, terima kasih sudah memilihku.\" ✨",
    "\"Rumah terbaikku bukan tempat, tapi setiap kali ada kamu di sampingku.\" 🏡💖",
    "\"Semoga hitungan hari ini terus bertambah sampai menua bersama.\" 💍🌸",
    "\"Kamu adalah jawaban paling indah dari setiap doaku.\" 🤲❤️",
    "\"Bersamamu, hal-hal sederhana pun selalu terasa istimewa.\" 🥰✨"
];
let indeksKutipanSekarang = -1;

function cariMomenSpesialTerdekat(sekarang) {
    const tahun = sekarang.getFullYear();
    const bulan = sekarang.getMonth();

    let targetMensiv = new Date(tahun, bulan, 14, 9, 0, 0);
    if (sekarang >= targetMensiv) {
        targetMensiv = new Date(tahun, bulan + 1, 14, 9, 0, 0);
    }
    const bulanKe = (targetMensiv.getFullYear() - 2026) * 12 + (targetMensiv.getMonth() - 4);
    const mulaiMensiv = new Date(targetMensiv.getFullYear(), targetMensiv.getMonth() - 1, 14, 9, 0, 0);

    let targetUltah = new Date(tahun, 9, 17, 0, 0, 0);
    if (sekarang >= targetUltah) {
        targetUltah = new Date(tahun + 1, 9, 17, 0, 0, 0);
    }
    const mulaiUltah = new Date(targetUltah.getFullYear() - 1, 9, 17, 0, 0, 0);

    let targetAnniv = new Date(tahun, 4, 14, 9, 0, 0);
    if (sekarang >= targetAnniv) {
        targetAnniv = new Date(tahun + 1, 4, 14, 9, 0, 0);
    }
    const tahunKe = targetAnniv.getFullYear() - 2026;
    const mulaiAnniv = new Date(targetAnniv.getFullYear() - 1, 4, 14, 9, 0, 0);

    const kandidat = [
        {
            nama: `Mensiversary ke-${bulanKe} 💖`,
            tanggalTeks: targetMensiv.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
            target: targetMensiv,
            mulai: mulaiMensiv
        },
        {
            nama: "Ulang Tahun Widia 🎂",
            tanggalTeks: targetUltah.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
            target: targetUltah,
            mulai: mulaiUltah
        },
        {
            nama: `Anniversary ke-${tahunKe} Tahun 💍`,
            tanggalTeks: targetAnniv.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
            target: targetAnniv,
            mulai: mulaiAnniv
        }
    ];

    kandidat.sort((a, b) => a.target - b.target);
    return kandidat[0];
}

function perbaruiTampilanWaktu() {
    const sekarang = new Date();
    if (!counterElement) return;

    if (modeCounterSekarang === "together") {
        const selisihWaktu = sekarang - tanggalJadian;
        const hari = Math.floor(selisihWaktu / (1000 * 60 * 60 * 24));
        const jam = Math.floor((selisihWaktu % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const menit = Math.floor((selisihWaktu % (1000 * 60 * 60)) / (1000 * 60));
        const detik = Math.floor((selisihWaktu % (1000 * 60)) / 1000);

        counterElement.innerHTML = `Sudah ${hari} Hari, ${jam} Jam, ${menit} Menit, dan ${detik} Detik Kita Bersama ✨`;
    } else {
        const momen = cariMomenSpesialTerdekat(sekarang);
        const sisaMs = Math.max(0, momen.target - sekarang);

        const hari = Math.floor(sisaMs / (1000 * 60 * 60 * 24));
        const jam = Math.floor((sisaMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const menit = Math.floor((sisaMs % (1000 * 60 * 60)) / (1000 * 60));
        const detik = Math.floor((sisaMs % (1000 * 60)) / 1000);

        counterElement.innerHTML = `${hari} Hari, ${jam} Jam, ${menit} Menit, ${detik} Detik menuju ${momen.nama}`;

        const totalRentang = momen.target - momen.mulai;
        const sudahBerjalan = sekarang - momen.mulai;
        const persenProgres = totalRentang > 0 ? Math.min(100, Math.max(2, (sudahBerjalan / totalRentang) * 100)) : 0;

        if (countdownProgressFill) {
            countdownProgressFill.style.width = `${persenProgres.toFixed(1)}%`;
        }
        if (countdownTargetLabel) {
            countdownTargetLabel.innerText = `${momen.tanggalTeks} (${persenProgres.toFixed(0)}% tercapai)`;
        }
    }
}

setInterval(perbaruiTampilanWaktu, 1000);
perbaruiTampilanWaktu();

if (modeTogetherBtn && modeCountdownBtn) {
    modeTogetherBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(12);
        modeCounterSekarang = "together";
        modeTogetherBtn.classList.add('active');
        modeCountdownBtn.classList.remove('active');
        if (countdownProgressWrap) countdownProgressWrap.classList.remove('visible');
        perbaruiTampilanWaktu();
    });

    modeCountdownBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(12);
        modeCounterSekarang = "countdown";
        modeCountdownBtn.classList.add('active');
        modeTogetherBtn.classList.remove('active');
        if (countdownProgressWrap) countdownProgressWrap.classList.add('visible');
        perbaruiTampilanWaktu();
    });
}

if (counterElement && loveQuoteElement) {
    counterElement.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut([18, 25, 22]);

        const rect = counterElement.getBoundingClientRect();
        const pusatX = e.clientX || (rect.left + rect.width / 2);
        const pusatY = e.clientY || (rect.top + rect.height / 2);
        const simbolBurst = ["❤️", "💖", "✨", "🌸", "🥰", "💕"];

        for (let i = 0; i < 12; i++) {
            const partikel = document.createElement("span");
            partikel.className = "counter-burst-heart";
            partikel.innerText = simbolBurst[i % simbolBurst.length];
            partikel.style.left = `${pusatX}px`;
            partikel.style.top = `${pusatY}px`;

            const sudut = (Math.PI * 2 * i) / 12 + (Math.random() * 0.3);
            const jarak = 55 + Math.random() * 55;
            partikel.style.setProperty('--tx', `${Math.cos(sudut) * jarak}px`);
            partikel.style.setProperty('--ty', `${Math.sin(sudut) * jarak - 20}px`);

            document.body.appendChild(partikel);
            setTimeout(() => partikel.remove(), 950);
        }

        indeksKutipanSekarang = (indeksKutipanSekarang + 1) % daftarKutipanCinta.length;
        loveQuoteElement.classList.remove('show');
        setTimeout(() => {
            loveQuoteElement.innerText = daftarKutipanCinta[indeksKutipanSekarang];
            loveQuoteElement.classList.add('show');
        }, 120);
    });
}

// ==========================================
// 8. HUJAN KELOPAK, DAUN MAPLE & PERCIKAN SENTUHAN (TAP SPARKLES)
// ==========================================
function buatKelopakSakura() {
    const sakura = document.createElement("div");
    sakura.className = "sakura";
    
    const partikelBiasa = ["🌸", "🌸", "🌸", "🌸", "🌸", "💮", "🌼", "🌻", "🌺", "🍁", "🍁", "✨", "❤️"];
    const partikelSpesial = ["🎂", "🎈", "🎉", "💖", "✨", "🌸", "💍", "❤️"];
    
    const listSimbol = apakahHariSpesial ? partikelSpesial : partikelBiasa;
    const simbolTerpilih = listSimbol[Math.floor(Math.random() * listSimbol.length)];
    sakura.innerText = simbolTerpilih;
    
    if (simbolTerpilih === "🍁") {
        const daftarWarnaMaple = ["maple-hijau", "maple-kuning", "maple-ungu", "maple-biru", "maple-tua"];
        const warnaAcak = daftarWarnaMaple[Math.floor(Math.random() * daftarWarnaMaple.length)];
        sakura.classList.add(warnaAcak);
    }
    
    sakura.style.left = Math.random() * 100 + "vw";
    sakura.style.fontSize = Math.random() * 0.5 + 0.8 + "rem"; 
    
    const duration = Math.random() * 4 + 4; 
    sakura.style.animationDuration = duration + "s";
    sakura.style.opacity = Math.random() * 0.6 + 0.4; 

    document.body.appendChild(sakura);
    setTimeout(() => { sakura.remove(); }, duration * 1000);
}
setInterval(buatKelopakSakura, 300);

document.addEventListener('click', function(e) {
    const simbolSparkle = ["❤️", "✨", "🌸", "💖"];
    const sparkle = document.createElement("span");
    sparkle.className = "tap-sparkle";
    sparkle.innerText = simbolSparkle[Math.floor(Math.random() * simbolSparkle.length)];
    sparkle.style.left = `${e.clientX}px`;
    sparkle.style.top = `${e.clientY}px`;

    document.body.appendChild(sparkle);
    setTimeout(() => { sparkle.remove(); }, 900);
});

// ==========================================
// 9. HOVER TAB TITLE DYNAMIC TRICK
// ==========================================
const judulAsliWeb = document.title;
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        document.title = "Kok ditinggal? 🥺❤️";
    } else {
        document.title = judulAsliWeb;
    }
});

// ==========================================
// 10. SCROLL PROGRESS BAR & TOMBOL KEMBALI KE ATAS
// ==========================================
const backToTopBtn = document.getElementById("back-to-top");
const scrollProgressBar = document.getElementById("scroll-progress");

window.addEventListener('scroll', () => {
    const scrollAtas = window.scrollY;
    const tinggiBisaDiScroll = document.documentElement.scrollHeight - window.innerHeight;
    
    if (scrollProgressBar && tinggiBisaDiScroll > 0) {
        const persentaseScroll = (scrollAtas / tinggiBisaDiScroll) * 100;
        scrollProgressBar.style.width = `${Math.min(100, Math.max(0, persentaseScroll))}%`;
    }

    const posisiScroll = window.innerHeight + scrollAtas;
    const totalTinggiHalaman = document.documentElement.scrollHeight;
    
    if (backToTopBtn) {
        if (posisiScroll >= totalTinggiHalaman - 250) {
            backToTopBtn.classList.add("show");
        } else {
            backToTopBtn.classList.remove("show");
        }
    }
}, { passive: true });

if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
        getarLembut(14);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ==========================================
// 11. TOMBOL SAMBUTAN, AUDIO VIDEO & SMART SCROLL-REVEAL
// ==========================================
let videoFadeInterval = null;
let videoSudahUnmuteAwal = false;

const welcomeOverlay = document.getElementById('welcome-overlay');
const welcomeBgVideo = document.getElementById('welcome-bg-video');
const videoSoundBtn = document.getElementById('video-sound-btn');
const startBtn = document.getElementById('start-btn');

function aktifkanScrollReveal() {
    const cards = document.querySelectorAll('.gallery-item');
    if (cards.length === 0) return;

    if (!('IntersectionObserver' in window)) {
        cards.forEach(card => card.classList.add('muncul'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('muncul');
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px'
    });

    cards.forEach(card => observer.observe(card));
}

function transisiVolumeVideo(videoEl, volumeTujuan, onSelesai = null) {
    if (!videoEl) return;
    clearInterval(videoFadeInterval);

    videoFadeInterval = setInterval(() => {
        const saatIni = parseFloat(videoEl.volume);
        const selisih = volumeTujuan - saatIni;
        const sedangNaik = selisih > 0;
        const langkah = sedangNaik ? 0.035 : 0.045;

        if (Math.abs(selisih) <= langkah) {
            videoEl.volume = volumeTujuan;
            clearInterval(videoFadeInterval);
            videoFadeInterval = null;
            if (onSelesai) onSelesai();
        } else {
            const delta = sedangNaik ? langkah : -langkah;
            videoEl.volume = Math.min(1, Math.max(0, parseFloat((saatIni + delta).toFixed(4))));
        }
    }, 35);
}

function nyalakanSuaraVideo() {
    if (!welcomeBgVideo) return;
    welcomeBgVideo.muted = false;
    welcomeBgVideo.volume = 0;

    welcomeBgVideo.play().then(() => {
        videoSudahUnmuteAwal = true;
        if (videoSoundBtn) {
            videoSoundBtn.innerText = "🔊 Suara aktif";
        }
        transisiVolumeVideo(welcomeBgVideo, 1.0);
    }).catch(() => {});
}

function matikanSuaraVideo() {
    if (!welcomeBgVideo) return;
    if (videoSoundBtn) {
        videoSoundBtn.innerText = "🔇 Suara dimatikan";
    }
    transisiVolumeVideo(welcomeBgVideo, 0, () => {
        welcomeBgVideo.muted = true;
    });
}

if (videoSoundBtn && welcomeBgVideo) {
    videoSoundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(12);
        if (welcomeBgVideo.muted || welcomeBgVideo.volume === 0) {
            nyalakanSuaraVideo();
        } else {
            matikanSuaraVideo();
        }
    });
}

if (welcomeOverlay && welcomeBgVideo) {
    welcomeOverlay.addEventListener('click', (e) => {
        if (startBtn && startBtn.contains(e.target)) return;
        if (!videoSudahUnmuteAwal && welcomeBgVideo.muted) {
            nyalakanSuaraVideo();
        }
    });
}

if (startBtn && welcomeOverlay) {
    startBtn.addEventListener('click', function() {
        getarLembut([20, 35, 25]);
        sudahKlikMulai = true;
        welcomeOverlay.classList.add('fade-out');

        if (welcomeBgVideo) {
            if (!welcomeBgVideo.muted && welcomeBgVideo.volume > 0) {
                transisiVolumeVideo(welcomeBgVideo, 0, () => {
                    welcomeBgVideo.pause();
                    welcomeBgVideo.muted = true;
                });
            } else {
                setTimeout(() => {
                    welcomeBgVideo.pause();
                }, 850);
            }
        }
        
        eksekusiPutar(indeksLaguSekarang);
        aktifkanScrollReveal();
    });
}

// ==========================================
// 12. POJOK GAME BERDUA: TANGKAP HATI, PUZZLE 3x3 & ULAR APEL
// ==========================================
const openGameBtn = document.getElementById('open-game-btn');
const loveGameModal = document.getElementById('love-game-modal');
const closeGameBtn = document.getElementById('close-game-btn');
const tabGameCatch = document.getElementById('tab-game-catch');
const tabGamePuzzle = document.getElementById('tab-game-puzzle');
const panelGameCatch = document.getElementById('panel-game-catch');
const panelGamePuzzle = document.getElementById('panel-game-puzzle');
const tabGameSnake = document.getElementById('tab-game-snake');
const panelGameSnake = document.getElementById('panel-game-snake');

// --- BAGIAN A: TANGKAP HATI ---
const gameCanvas = document.getElementById('love-game-canvas');
const gameScoreEl = document.getElementById('game-score');
const gameTimerEl = document.getElementById('game-timer');
const gameHighscoreEl = document.getElementById('game-highscore');
const gameStartOverlay = document.getElementById('game-start-overlay');
const gameOverOverlay = document.getElementById('game-over-overlay');
const startLoveGameBtn = document.getElementById('start-love-game-btn');
const restartLoveGameBtn = document.getElementById('restart-love-game-btn');
const finalGameScoreEl = document.getElementById('final-game-score');
const gameRewardMsgEl = document.getElementById('game-reward-msg');
const shareScoreWaBtn = document.getElementById('share-score-wa-btn');

let gameAktif = false;
let animFrameId = null;
let timerIntervalId = null;

function hentikanLoopTangkapHati() {
    gameAktif = false;
    clearInterval(timerIntervalId);
    cancelAnimationFrame(animFrameId);
}

if (gameCanvas && loveGameModal) {
    const ctx = gameCanvas.getContext('2d');
    const STORAGE_KEY_HIGHSCORE = 'widia_catch_love_highscore';

    let highScore = parseInt(localStorage.getItem(STORAGE_KEY_HIGHSCORE) || '0', 10);
    if (gameHighscoreEl) gameHighscoreEl.innerText = highScore;

    let skorGame = 0;
    let sisaWaktuGame = 30;
    let spawnCooldown = 0;
    let efekBekuSisa = 0;

    const penangkap = {
        x: gameCanvas.width / 2,
        y: gameCanvas.height - 42,
        lebar: 74,
        tinggi: 36,
        ikon: "💌"
    };

    let itemJatuh = [];
    let efekTeksSkor = [];

    const katalogItem = [
        { simbol: "❤️", poin: 10, tipe: "normal", bobot: 40 },
        { simbol: "💖", poin: 10, tipe: "normal", bobot: 25 },
        { simbol: "☕", poin: 25, tipe: "bonus", bobot: 10 },
        { simbol: "🌸", poin: 25, tipe: "bonus", bobot: 8 },
        { simbol: "✨", poin: 25, tipe: "bonus", bobot: 7 },
        { simbol: "⛈️", poin: -15, tipe: "bahaya", bobot: 6 },
        { simbol: "🧊", poin: -15, tipe: "beku", bobot: 4 }
    ];

    function pilihItemAcak() {
        const totalBobot = katalogItem.reduce((sum, item) => sum + item.bobot, 0);
        let acak = Math.random() * totalBobot;
        for (const item of katalogItem) {
            if (acak < item.bobot) return item;
            acak -= item.bobot;
        }
        return katalogItem[0];
    }

    function aturPosisiPenangkapDariKlien(clientX) {
        const rect = gameCanvas.getBoundingClientRect();
        const skalaX = gameCanvas.width / rect.width;
        const posX = (clientX - rect.left) * skalaX;
        const setengah = penangkap.lebar / 2;

        if (efekBekuSisa > 0) {
            penangkap.x += (posX - penangkap.x) * 0.16;
        } else {
            penangkap.x = posX;
        }
        penangkap.x = Math.max(setengah + 6, Math.min(gameCanvas.width - setengah - 6, penangkap.x));
    }

    gameCanvas.addEventListener('touchmove', (e) => {
        if (!gameAktif) return;
        e.preventDefault();
        if (e.touches && e.touches[0]) {
            aturPosisiPenangkapDariKlien(e.touches[0].clientX);
        }
    }, { passive: false });

    gameCanvas.addEventListener('touchstart', (e) => {
        if (!gameAktif) return;
        if (e.touches && e.touches[0]) {
            aturPosisiPenangkapDariKlien(e.touches[0].clientX);
        }
    }, { passive: true });

    gameCanvas.addEventListener('mousemove', (e) => {
        if (!gameAktif) return;
        aturPosisiPenangkapDariKlien(e.clientX);
    });

    document.addEventListener('keydown', (e) => {
        if (!gameAktif) return;
        const langkah = efekBekuSisa > 0 ? 12 : 26;
        if (e.key === 'ArrowLeft') {
            penangkap.x = Math.max(penangkap.lebar / 2 + 6, penangkap.x - langkah);
        } else if (e.key === 'ArrowRight') {
            penangkap.x = Math.min(gameCanvas.width - penangkap.lebar / 2 - 6, penangkap.x + langkah);
        }
    });

    function buatItemBaru() {
        const template = pilihItemAcak();
        const faktorCepat = sisaWaktuGame <= 10 ? 1.22 : 1.0;
        itemJatuh.push({
            x: 26 + Math.random() * (gameCanvas.width - 52),
            y: -24,
            kecepatan: (1.25 + Math.random() * 0.85) * faktorCepat,
            simbol: template.simbol,
            poin: template.poin,
            tipe: template.tipe
        });
    }

    function tambahEfekTeks(x, y, teks, warna) {
        efekTeksSkor.push({ x, y, teks, warna, alpha: 1.0 });
    }

    function gambarFrameGame() {
        ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

        ctx.save();
        ctx.font = "40px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (efekBekuSisa > 0) {
            ctx.filter = "hue-rotate(170deg) brightness(1.1)";
        }
        ctx.fillText(penangkap.ikon, penangkap.x, penangkap.y);
        ctx.restore();

        spawnCooldown--;
        if (spawnCooldown <= 0) {
            buatItemBaru();
            spawnCooldown = sisaWaktuGame <= 10 ? 34 : 46;
        }

        ctx.font = "29px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let i = itemJatuh.length - 1; i >= 0; i--) {
            const item = itemJatuh[i];
            item.y += item.kecepatan;
            ctx.fillText(item.simbol, item.x, item.y);

            const kenaX = Math.abs(item.x - penangkap.x) < (penangkap.lebar * 0.65);
            const kenaY = Math.abs(item.y - penangkap.y) < 30;

            if (kenaX && kenaY) {
                skorGame = Math.max(0, skorGame + item.poin);
                if (gameScoreEl) gameScoreEl.innerText = skorGame;

                if (item.tipe === "bonus") {
                    getarLembut([18, 25, 18]);
                    tambahEfekTeks(item.x, item.y - 12, `+${item.poin}`, "#d6285a");
                } else if (item.tipe === "normal") {
                    getarLembut(10);
                    tambahEfekTeks(item.x, item.y - 12, `+${item.poin}`, "#e63968");
                } else if (item.tipe === "beku") {
                    getarLembut([35, 30, 35]);
                    efekBekuSisa = 80;
                    tambahEfekTeks(item.x, item.y - 12, `${item.poin} ❄️`, "#2b7de9");
                } else {
                    getarLembut([40, 30, 40]);
                    tambahEfekTeks(item.x, item.y - 12, `${item.poin}`, "#555555");
                }

                itemJatuh.splice(i, 1);
                continue;
            }

            if (item.y > gameCanvas.height + 30) {
                itemJatuh.splice(i, 1);
            }
        }

        if (efekBekuSisa > 0) efekBekuSisa--;

        for (let i = efekTeksSkor.length - 1; i >= 0; i--) {
            const ef = efekTeksSkor[i];
            ef.y -= 1.1;
            ef.alpha -= 0.025;
            if (ef.alpha <= 0) {
                efekTeksSkor.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = ef.alpha;
            ctx.font = "bold 16px sans-serif";
            ctx.fillStyle = ef.warna;
            ctx.fillText(ef.teks, ef.x, ef.y);
            ctx.restore();
        }

        if (gameAktif) {
            animFrameId = requestAnimationFrame(gambarFrameGame);
        }
    }

    function mulaiPermainanTangkapHati() {
        getarLembut(18);
        hentikanLoopTangkapHati();

        skorGame = 0;
        sisaWaktuGame = 30;
        itemJatuh = [];
        efekTeksSkor = [];
        efekBekuSisa = 0;
        spawnCooldown = 0;
        penangkap.x = gameCanvas.width / 2;

        if (gameScoreEl) gameScoreEl.innerText = "0";
        if (gameTimerEl) gameTimerEl.innerText = "30";
        if (gameStartOverlay) gameStartOverlay.style.display = "none";
        if (gameOverOverlay) gameOverOverlay.style.display = "none";

        gameAktif = true;
        gambarFrameGame();

        timerIntervalId = setInterval(() => {
            sisaWaktuGame--;
            if (gameTimerEl) gameTimerEl.innerText = sisaWaktuGame;

            if (sisaWaktuGame <= 0) {
                akhiriPermainanTangkapHati();
            }
        }, 1000);
    }

    function akhiriPermainanTangkapHati() {
        hentikanLoopTangkapHati();
        getarLembut([25, 40, 25]);

        if (skorGame > highScore) {
            highScore = skorGame;
            localStorage.setItem(STORAGE_KEY_HIGHSCORE, String(highScore));
            if (gameHighscoreEl) gameHighscoreEl.innerText = highScore;
        }

        if (finalGameScoreEl) finalGameScoreEl.innerText = skorGame;

        let pesanHadiah = "";
        if (skorGame >= 220) {
            pesanHadiah = "Luar biasa Sayang! Skor kamu tinggi banget, berhak klaim traktir kopi atau es krim dari Titan! ☕🍦❤️";
        } else if (skorGame >= 110) {
            pesanHadiah = "Hebat banget Widia! Refleks kamu jago banget nangkep hati aku 🥰💖";
        } else {
            pesanHadiah = "Gemas banget mainnya! Coba lagi yuk buat pecahin rekor tertinggi kamu ✨❤️";
        }

        if (gameRewardMsgEl) gameRewardMsgEl.innerText = pesanHadiah;

        if (shareScoreWaBtn) {
            const pesanWa = `Sayang, aku baru main Tangkap Hati di web kita dan dapat skor ${skorGame} poin! 💖✨`;
            shareScoreWaBtn.href = `https://wa.me/${NOMOR_WA_TITAN}?text=${encodeURIComponent(pesanWa)}`;
        }

        if (gameOverOverlay) gameOverOverlay.style.display = "flex";
    }

    if (startLoveGameBtn) startLoveGameBtn.addEventListener('click', mulaiPermainanTangkapHati);
    if (restartLoveGameBtn) restartLoveGameBtn.addEventListener('click', mulaiPermainanTangkapHati);
}

// --- BAGIAN B: PUZZLE FOTO 3x3 ---
const puzzleGridEl = document.getElementById('puzzle-grid');
const puzzleMovesEl = document.getElementById('puzzle-moves');
const puzzleTimerEl = document.getElementById('puzzle-timer');
const puzzleBestEl = document.getElementById('puzzle-best');
const puzzlePeekImg = document.getElementById('puzzle-peek-img');
const puzzlePeekBtn = document.getElementById('puzzle-peek-btn');
const puzzleShuffleBtn = document.getElementById('puzzle-shuffle-btn');
const puzzleWinOverlay = document.getElementById('puzzle-win-overlay');
const puzzleWinSummaryEl = document.getElementById('puzzle-win-summary');
const puzzleRewardMsgEl = document.getElementById('puzzle-reward-msg');
const puzzleNextBtn = document.getElementById('puzzle-next-btn');
const sharePuzzleWaBtn = document.getElementById('share-puzzle-wa-btn');

const UKURAN_PUZZLE = 3;
const TOTAL_KOTAK_PUZZLE = UKURAN_PUZZLE * UKURAN_PUZZLE;
const STORAGE_KEY_PUZZLE_BEST = 'widia_puzzle_3x3_best_moves';

let papanPuzzle = [];
let langkahPuzzle = 0;
let detikPuzzle = 0;
let timerPuzzleInterval = null;
let puzzleSedangJalan = false;
let urlFotoPuzzleAktif = "foto/foto (1).jpg";
let indeksFotoPuzzleTerakhir = -1;

let rekorLangkahPuzzle = parseInt(localStorage.getItem(STORAGE_KEY_PUZZLE_BEST) || '0', 10);
if (puzzleBestEl && rekorLangkahPuzzle > 0) {
    puzzleBestEl.innerText = `${rekorLangkahPuzzle}x`;
}

function formatWaktuPuzzle(totalDetik) {
    const menit = String(Math.floor(totalDetik / 60)).padStart(2, '0');
    const detik = String(totalDetik % 60).padStart(2, '0');
    return `${menit}:${detik}`;
}

function hentikanTimerPuzzle() {
    clearInterval(timerPuzzleInterval);
    timerPuzzleInterval = null;
}

function pilihUrlFotoPuzzleAcak() {
    if (galeriTampil.length > 0) {
        let kandidatIdx = Math.floor(Math.random() * galeriTampil.length);
        if (kandidatIdx === indeksFotoPuzzleTerakhir && galeriTampil.length > 1) {
            kandidatIdx = (kandidatIdx + 1) % galeriTampil.length;
        }
        indeksFotoPuzzleTerakhir = kandidatIdx;
        const item = galeriTampil[kandidatIdx];
        muatSumberGambar(item.img);
        return item.img.src || `${FOLDER_FOTO}/${encodeURIComponent(item.namaFile)}`;
    }
    const acakDasar = Math.floor(Math.random() * jumlahFotoDasar);
    return `foto/foto (${acakDasar}).jpg`;
}

function dapatTetanggaKosong(posisiKosong) {
    const baris = Math.floor(posisiKosong / UKURAN_PUZZLE);
    const kolom = posisiKosong % UKURAN_PUZZLE;
    const tetangga = [];

    if (baris > 0) tetangga.push(posisiKosong - UKURAN_PUZZLE);
    if (baris < UKURAN_PUZZLE - 1) tetangga.push(posisiKosong + UKURAN_PUZZLE);
    if (kolom > 0) tetangga.push(posisiKosong - 1);
    if (kolom < UKURAN_PUZZLE - 1) tetangga.push(posisiKosong + 1);

    return tetangga;
}

function acakPapanPuzzleValid() {
    papanPuzzle = Array.from({ length: TOTAL_KOTAK_PUZZLE }, (_, i) => i);
    let posisiKosong = TOTAL_KOTAK_PUZZLE - 1;
    let posisiSebelumnya = -1;

    for (let i = 0; i < 140; i++) {
        const kandidat = dapatTetanggaKosong(posisiKosong).filter(pos => pos !== posisiSebelumnya);
        const pilihan = kandidat[Math.floor(Math.random() * kandidat.length)];
        [papanPuzzle[posisiKosong], papanPuzzle[pilihan]] = [papanPuzzle[pilihan], papanPuzzle[posisiKosong]];
        posisiSebelumnya = posisiKosong;
        posisiKosong = pilihan;
    }
}

function cekPuzzleSelesai() {
    for (let i = 0; i < TOTAL_KOTAK_PUZZLE; i++) {
        if (papanPuzzle[i] !== i) return false;
    }
    return true;
}

function renderPapanPuzzle() {
    if (!puzzleGridEl) return;
    puzzleGridEl.innerHTML = "";

    papanPuzzle.forEach((nilaiPotongan, posisiSekarang) => {
        if (nilaiPotongan === TOTAL_KOTAK_PUZZLE - 1) {
            const kosongEl = document.createElement('div');
            kosongEl.className = 'puzzle-empty';
            puzzleGridEl.appendChild(kosongEl);
            return;
        }

        const tileEl = document.createElement('div');
        tileEl.className = 'puzzle-tile';

        const barisAsli = Math.floor(nilaiPotongan / UKURAN_PUZZLE);
        const kolomAsli = nilaiPotongan % UKURAN_PUZZLE;
        const posX = (kolomAsli / (UKURAN_PUZZLE - 1)) * 100;
        const posY = (barisAsli / (UKURAN_PUZZLE - 1)) * 100;

        tileEl.style.backgroundImage = `url("${urlFotoPuzzleAktif}")`;
        tileEl.style.backgroundSize = `${UKURAN_PUZZLE * 100}% ${UKURAN_PUZZLE * 100}%`;
        tileEl.style.backgroundPosition = `${posX}% ${posY}%`;

        const nomorEl = document.createElement('span');
        nomorEl.className = 'puzzle-tile-number';
        nomorEl.innerText = nilaiPotongan + 1;
        tileEl.appendChild(nomorEl);

        tileEl.addEventListener('click', () => klikPotonganPuzzle(posisiSekarang));
        puzzleGridEl.appendChild(tileEl);
    });
}

function klikPotonganPuzzle(posisiKlik) {
    if (!puzzleSedangJalan) return;

    const posisiKosong = papanPuzzle.indexOf(TOTAL_KOTAK_PUZZLE - 1);
    const barisKlik = Math.floor(posisiKlik / UKURAN_PUZZLE);
    const kolomKlik = posisiKlik % UKURAN_PUZZLE;
    const barisKosong = Math.floor(posisiKosong / UKURAN_PUZZLE);
    const kolomKosong = posisiKosong % UKURAN_PUZZLE;

    if (barisKlik === barisKosong && kolomKlik !== kolomKosong) {
        const arah = kolomKlik < kolomKosong ? -1 : 1;
        for (let k = kolomKosong; k !== kolomKlik; k += arah) {
            const idxTujuan = barisKosong * UKURAN_PUZZLE + k;
            const idxSumber = barisKosong * UKURAN_PUZZLE + (k + arah);
            papanPuzzle[idxTujuan] = papanPuzzle[idxSumber];
        }
        papanPuzzle[posisiKlik] = TOTAL_KOTAK_PUZZLE - 1;
    } else if (kolomKlik === kolomKosong && barisKlik !== barisKosong) {
        const arah = barisKlik < barisKosong ? -1 : 1;
        for (let b = barisKosong; b !== barisKlik; b += arah) {
            const idxTujuan = b * UKURAN_PUZZLE + kolomKosong;
            const idxSumber = (b + arah) * UKURAN_PUZZLE + kolomKosong;
            papanPuzzle[idxTujuan] = papanPuzzle[idxSumber];
        }
        papanPuzzle[posisiKlik] = TOTAL_KOTAK_PUZZLE - 1;
    } else {
        return;
    }

    getarLembut(10);
    langkahPuzzle++;
    if (puzzleMovesEl) puzzleMovesEl.innerText = langkahPuzzle;
    renderPapanPuzzle();

    if (cekPuzzleSelesai()) {
        selesaikanPuzzleFoto();
    }
}

function mulaiPuzzleBaru() {
    hentikanTimerPuzzle();
    urlFotoPuzzleAktif = pilihUrlFotoPuzzleAcak();
    if (puzzlePeekImg) {
        puzzlePeekImg.src = urlFotoPuzzleAktif;
        puzzlePeekImg.classList.remove('visible');
    }

    langkahPuzzle = 0;
    detikPuzzle = 0;
    if (puzzleMovesEl) puzzleMovesEl.innerText = "0";
    if (puzzleTimerEl) puzzleTimerEl.innerText = "00:00";
    if (puzzleWinOverlay) puzzleWinOverlay.style.display = "none";

    acakPapanPuzzleValid();
    renderPapanPuzzle();
    puzzleSedangJalan = true;

    timerPuzzleInterval = setInterval(() => {
        detikPuzzle++;
        if (puzzleTimerEl) puzzleTimerEl.innerText = formatWaktuPuzzle(detikPuzzle);
    }, 1000);
}

function selesaikanPuzzleFoto() {
    puzzleSedangJalan = false;
    hentikanTimerPuzzle();
    getarLembut([25, 45, 30]);

    if (rekorLangkahPuzzle === 0 || langkahPuzzle < rekorLangkahPuzzle) {
        rekorLangkahPuzzle = langkahPuzzle;
        localStorage.setItem(STORAGE_KEY_PUZZLE_BEST, String(rekorLangkahPuzzle));
        if (puzzleBestEl) puzzleBestEl.innerText = `${rekorLangkahPuzzle}x`;
    }

    const waktuTeks = formatWaktuPuzzle(detikPuzzle);
    if (puzzleWinSummaryEl) {
        puzzleWinSummaryEl.innerText = `${langkahPuzzle} Langkah (${waktuTeks})`;
    }
    if (puzzleRewardMsgEl) {
        puzzleRewardMsgEl.innerText = "Keren banget Sayang! Puzzle 3x3 foto kenangan kita berhasil disusun utuh lagi 🧩💖";
    }
    if (sharePuzzleWaBtn) {
        const pesanWa = `Sayang, aku baru selesaiin Puzzle Foto 3x3 kita dalam ${langkahPuzzle} langkah (${waktuTeks})! 🧩💖`;
        sharePuzzleWaBtn.href = `https://wa.me/${NOMOR_WA_TITAN}?text=${encodeURIComponent(pesanWa)}`;
    }

    if (puzzleWinOverlay) puzzleWinOverlay.style.display = "flex";
}

if (puzzlePeekBtn && puzzlePeekImg) {
    const tampilkanIntip = (e) => {
        e.preventDefault();
        puzzlePeekImg.classList.add('visible');
    };
    const sembunyikanIntip = () => {
        puzzlePeekImg.classList.remove('visible');
    };

    puzzlePeekBtn.addEventListener('mousedown', tampilkanIntip);
    puzzlePeekBtn.addEventListener('touchstart', tampilkanIntip, { passive: false });
    window.addEventListener('mouseup', sembunyikanIntip);
    window.addEventListener('touchend', sembunyikanIntip);
}

if (puzzleShuffleBtn) {
    puzzleShuffleBtn.addEventListener('click', () => {
        getarLembut(16);
        mulaiPuzzleBaru();
    });
}

if (puzzleNextBtn) {
    puzzleNextBtn.addEventListener('click', () => {
        getarLembut(16);
        mulaiPuzzleBaru();
    });
}

// --- BAGIAN C: GAME ULAR APEL ---
const snakeCanvas = document.getElementById('snake-game-canvas');
const snakeScoreEl = document.getElementById('snake-score');
const snakeLengthEl = document.getElementById('snake-length');
const snakeHighscoreEl = document.getElementById('snake-highscore');
const snakeStartOverlay = document.getElementById('snake-start-overlay');
const snakeOverOverlay = document.getElementById('snake-over-overlay');
const startSnakeBtn = document.getElementById('start-snake-btn');
const restartSnakeBtn = document.getElementById('restart-snake-btn');
const finalSnakeScoreEl = document.getElementById('final-snake-score');
const snakeRewardMsgEl = document.getElementById('snake-reward-msg');
const shareSnakeWaBtn = document.getElementById('share-snake-wa-btn');

let snakeAnimId = null;
let snakeAktif = false;

function hentikanLoopUlar() {
    snakeAktif = false;
    cancelAnimationFrame(snakeAnimId);
    snakeAnimId = null;
}

if (snakeCanvas) {
    const sCtx = snakeCanvas.getContext('2d');
    const GRID_SIZE = 15;
    const CELL_PX = snakeCanvas.width / GRID_SIZE;
    const STORAGE_KEY_SNAKE = 'widia_snake_highscore';
    const DURASI_LANGKAH_MS = 165;

    let snakeHighScore = parseInt(localStorage.getItem(STORAGE_KEY_SNAKE) || '0', 10);
    if (snakeHighscoreEl) snakeHighscoreEl.innerText = snakeHighScore;

    let tubuhUlar = [];
    let tubuhSebelumnya = [];
    let arahUlar = { x: 1, y: 0 };
    let antreanArah = [];
    let makananUlar = { x: 10, y: 7, ikon: "🍎", poin: 10 };
    let skorUlar = 0;
    let waktuLangkahTerakhir = 0;

    function ubahArahUlar(arahBaru) {
        if (!snakeAktif) return;
        const arahAcuan = antreanArah.length > 0 ? antreanArah[antreanArah.length - 1] : arahUlar;
        let kandidat = null;

        if (arahBaru === 'UP' && arahAcuan.y !== 1) kandidat = { x: 0, y: -1 };
        else if (arahBaru === 'DOWN' && arahAcuan.y !== -1) kandidat = { x: 0, y: 1 };
        else if (arahBaru === 'LEFT' && arahAcuan.x !== 1) kandidat = { x: -1, y: 0 };
        else if (arahBaru === 'RIGHT' && arahAcuan.x !== -1) kandidat = { x: 1, y: 0 };

        if (kandidat && antreanArah.length < 2) {
            antreanArah.push(kandidat);
        }
    }

    function munculkanMakananBaru() {
        let posisiValid = false;
        let calonX = 0;
        let calonY = 0;

        while (!posisiValid) {
            calonX = Math.floor(Math.random() * GRID_SIZE);
            calonY = Math.floor(Math.random() * GRID_SIZE);
            posisiValid = !tubuhUlar.some(seg => seg.x === calonX && seg.y === calonY);
        }

        const acakBonus = Math.random();
        if (acakBonus < 0.15) {
            makananUlar = { x: calonX, y: calonY, ikon: "💖", poin: 25 };
        } else if (acakBonus < 0.25) {
            makananUlar = { x: calonX, y: calonY, ikon: "☕", poin: 25 };
        } else {
            makananUlar = { x: calonX, y: calonY, ikon: "🍎", poin: 10 };
        }
    }

    function interpolasiKoordinat(awal, akhir, t) {
        let selisih = akhir - awal;
        if (selisih > GRID_SIZE / 2) selisih -= GRID_SIZE;
        else if (selisih < -GRID_SIZE / 2) selisih += GRID_SIZE;

        let hasil = awal + selisih * t;
        return (hasil + GRID_SIZE) % GRID_SIZE;
    }

    function renderUlarMulus(progres) {
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                sCtx.fillStyle = (r + c) % 2 === 0 ? "#fff5f7" : "#ffe8ee";
                sCtx.fillRect(c * CELL_PX, r * CELL_PX, CELL_PX, CELL_PX);
            }
        }

        sCtx.font = "16px Arial";
        sCtx.textAlign = "center";
        sCtx.textBaseline = "middle";
        sCtx.fillText(
            makananUlar.ikon,
            makananUlar.x * CELL_PX + CELL_PX / 2,
            makananUlar.y * CELL_PX + CELL_PX / 2 + 1
        );

        if (tubuhUlar.length === 0) return;

        const titikGrid = [];
        const idxEkor = tubuhUlar.length - 1;

        const ekorAsal = tubuhSebelumnya[idxEkor] || tubuhUlar[idxEkor];
        const ekorTarget = tubuhUlar[idxEkor];
        titikGrid.push({
            x: interpolasiKoordinat(ekorAsal.x, ekorTarget.x, progres),
            y: interpolasiKoordinat(ekorAsal.y, ekorTarget.y, progres)
        });

        for (let i = idxEkor; i >= 1; i--) {
            titikGrid.push({ x: tubuhUlar[i].x, y: tubuhUlar[i].y });
        }

        const kepalaAsal = tubuhSebelumnya[0] || tubuhUlar[0];
        const kepalaTarget = tubuhUlar[0];
        titikGrid.push({
            x: interpolasiKoordinat(kepalaAsal.x, kepalaTarget.x, progres),
            y: interpolasiKoordinat(kepalaAsal.y, kepalaTarget.y, progres)
        });

        const titikBadanMentah = titikGrid.map((pt, idx) => ({
            px: pt.x * CELL_PX + CELL_PX / 2,
            py: pt.y * CELL_PX + CELL_PX / 2,
            rasio: idx / Math.max(1, titikGrid.length - 1)
        }));

        const titikBadan = titikBadanMentah.filter((pt, idx) => {
            if (idx === 0 || idx === titikBadanMentah.length - 1) return true;
            const prev = titikBadanMentah[idx - 1];
            return Math.hypot(pt.px - prev.px, pt.py - prev.py) > 0.5;
        });

        const potonganJalur = [];
        let jalurSaatIni = [];
        for (let i = 0; i < titikBadan.length; i++) {
            if (i > 0) {
                const dx = Math.abs(titikBadan[i].px - titikBadan[i - 1].px);
                const dy = Math.abs(titikBadan[i].py - titikBadan[i - 1].py);
                if (dx > CELL_PX * 1.5 || dy > CELL_PX * 1.5) {
                    potonganJalur.push(jalurSaatIni);
                    jalurSaatIni = [];
                }
            }
            jalurSaatIni.push(titikBadan[i]);
        }
        if (jalurSaatIni.length > 0) potonganJalur.push(jalurSaatIni);

        function traceKurvaHalus(jalur) {
            sCtx.beginPath();
            sCtx.moveTo(jalur[0].px, jalur[0].py);

            if (jalur.length === 2) {
                sCtx.lineTo(jalur[1].px, jalur[1].py);
                return;
            }

            for (let i = 1; i < jalur.length - 1; i++) {
                const midX = (jalur[i].px + jalur[i + 1].px) / 2;
                const midY = (jalur[i].py + jalur[i + 1].py) / 2;
                sCtx.quadraticCurveTo(jalur[i].px, jalur[i].py, midX, midY);
            }
            const terakhir = jalur[jalur.length - 1];
            sCtx.lineTo(terakhir.px, terakhir.py);
        }

        sCtx.save();
        sCtx.lineCap = "round";
        sCtx.lineJoin = "round";

        potonganJalur.forEach(jalur => {
            if (jalur.length === 1) {
                sCtx.fillStyle = "#ff5d87";
                sCtx.beginPath();
                sCtx.arc(jalur[0].px, jalur[0].py, CELL_PX * 0.42, 0, Math.PI * 2);
                sCtx.fill();
                return;
            }

            const tebalBadan = CELL_PX * 0.78;

            traceKurvaHalus(jalur);
            sCtx.strokeStyle = "#b8234c";
            sCtx.lineWidth = tebalBadan + 2.8;
            sCtx.stroke();

            traceKurvaHalus(jalur);
            sCtx.strokeStyle = "#ff6b93";
            sCtx.lineWidth = tebalBadan;
            sCtx.stroke();

            sCtx.save();
            traceKurvaHalus(jalur);
            sCtx.setLineDash([6, 8]);
            sCtx.strokeStyle = "rgba(255, 224, 234, 0.85)";
            sCtx.lineWidth = CELL_PX * 0.34;
            sCtx.stroke();
            sCtx.restore();
        });
        sCtx.restore();

        const kepala = titikBadan[titikBadan.length - 1];
        if (kepala) {
            let dxKepala = kepalaTarget.x - kepalaAsal.x;
            let dyKepala = kepalaTarget.y - kepalaAsal.y;
            if (dxKepala > GRID_SIZE / 2) dxKepala -= GRID_SIZE;
            else if (dxKepala < -GRID_SIZE / 2) dxKepala += GRID_SIZE;
            if (dyKepala > GRID_SIZE / 2) dyKepala -= GRID_SIZE;
            else if (dyKepala < -GRID_SIZE / 2) dyKepala += GRID_SIZE;

            const sudut = (dxKepala === 0 && dyKepala === 0)
                ? Math.atan2(arahUlar.y, arahUlar.x)
                : Math.atan2(dyKepala, dxKepala);

            sCtx.save();
            sCtx.translate(kepala.px, kepala.py);
            sCtx.rotate(sudut);

            const julurLidah = 4 + Math.sin(performance.now() / 110) * 2.5;
            sCtx.strokeStyle = "#e62e5c";
            sCtx.lineWidth = 1.6;
            sCtx.beginPath();
            sCtx.moveTo(7, 0);
            sCtx.lineTo(9 + julurLidah, 0);
            sCtx.lineTo(11.5 + julurLidah, -2.2);
            sCtx.moveTo(9 + julurLidah, 0);
            sCtx.lineTo(11.5 + julurLidah, 2.2);
            sCtx.stroke();

            sCtx.fillStyle = "#d6285a";
            sCtx.beginPath();
            sCtx.ellipse(1, 0, CELL_PX * 0.5, CELL_PX * 0.44, 0, 0, Math.PI * 2);
            sCtx.fill();

            sCtx.fillStyle = "#ffffff";
            sCtx.beginPath();
            sCtx.arc(3.5, -4, 2.7, 0, Math.PI * 2);
            sCtx.arc(3.5, 4, 2.7, 0, Math.PI * 2);
            sCtx.fill();

            sCtx.fillStyle = "#2b121a";
            sCtx.beginPath();
            sCtx.arc(4.3, -4, 1.3, 0, Math.PI * 2);
            sCtx.arc(4.3, 4, 1.3, 0, Math.PI * 2);
            sCtx.fill();

            sCtx.restore();
        }
    }

    function updateLogikaGridUlar() {
        if (antreanArah.length > 0) {
            arahUlar = antreanArah.shift();
        }

        tubuhSebelumnya = tubuhUlar.map(seg => ({ x: seg.x, y: seg.y }));

        const kepalaBaru = {
            x: (tubuhUlar[0].x + arahUlar.x + GRID_SIZE) % GRID_SIZE,
            y: (tubuhUlar[0].y + arahUlar.y + GRID_SIZE) % GRID_SIZE
        };

        const kenaBadan = tubuhUlar.slice(0, -1).some(seg => seg.x === kepalaBaru.x && seg.y === kepalaBaru.y);
        if (kenaBadan) {
            akhiriPermainanUlar();
            return false;
        }

        tubuhUlar.unshift(kepalaBaru);

        if (kepalaBaru.x === makananUlar.x && kepalaBaru.y === makananUlar.y) {
            skorUlar += makananUlar.poin;
            getarLembut(makananUlar.poin > 10 ? [15, 25, 15] : 10);
            if (snakeScoreEl) snakeScoreEl.innerText = skorUlar;
            if (snakeLengthEl) snakeLengthEl.innerText = tubuhUlar.length;
            tubuhSebelumnya.push({ ...tubuhSebelumnya[tubuhSebelumnya.length - 1] });
            munculkanMakananBaru();
        } else {
            tubuhUlar.pop();
        }
        return true;
    }

    function loopAnimasiUlar(timestamp) {
        if (!snakeAktif) return;

        if (!waktuLangkahTerakhir) waktuLangkahTerakhir = timestamp;
        const selisihMs = timestamp - waktuLangkahTerakhir;

        if (selisihMs >= DURASI_LANGKAH_MS) {
            waktuLangkahTerakhir = timestamp - (selisihMs % DURASI_LANGKAH_MS);
            const masihHidup = updateLogikaGridUlar();
            if (!masihHidup) return;
        }

        const progres = Math.min(1, (timestamp - waktuLangkahTerakhir) / DURASI_LANGKAH_MS);
        renderUlarMulus(progres);

        snakeAnimId = requestAnimationFrame(loopAnimasiUlar);
    }

    function mulaiPermainanUlar() {
        getarLembut(16);
        hentikanLoopUlar();

        tubuhUlar = [
            { x: 6, y: 7 },
            { x: 5, y: 7 },
            { x: 4, y: 7 }
        ];
        tubuhSebelumnya = tubuhUlar.map(seg => ({ ...seg }));
        arahUlar = { x: 1, y: 0 };
        antreanArah = [];
        skorUlar = 0;
        waktuLangkahTerakhir = 0;

        if (snakeScoreEl) snakeScoreEl.innerText = "0";
        if (snakeLengthEl) snakeLengthEl.innerText = "3";
        if (snakeStartOverlay) snakeStartOverlay.style.display = "none";
        if (snakeOverOverlay) snakeOverOverlay.style.display = "none";

        munculkanMakananBaru();
        renderUlarMulus(1);
        snakeAktif = true;
        snakeAnimId = requestAnimationFrame(loopAnimasiUlar);
    }

    function akhiriPermainanUlar() {
        hentikanLoopUlar();
        getarLembut([35, 30, 35]);

        if (skorUlar > snakeHighScore) {
            snakeHighScore = skorUlar;
            localStorage.setItem(STORAGE_KEY_SNAKE, String(snakeHighScore));
            if (snakeHighscoreEl) snakeHighscoreEl.innerText = snakeHighScore;
        }

        if (finalSnakeScoreEl) finalSnakeScoreEl.innerText = skorUlar;

        if (snakeRewardMsgEl) {
            snakeRewardMsgEl.innerText = skorUlar >= 150
                ? `Hebat Sayang! Panjang ular kamu sampai ${tubuhUlar.length} kotak! 🐍💖`
                : `Gemas banget mainnya! Coba lagi yuk biar ekornya makin panjang 🍎✨`;
        }

        if (shareSnakeWaBtn) {
            const pesanWa = `Sayang, aku baru main Ular Apel di web kita dan dapat skor ${skorUlar} poin (panjang ${tubuhUlar.length})! 🐍🍎💖`;
            shareSnakeWaBtn.href = `https://wa.me/${NOMOR_WA_TITAN}?text=${encodeURIComponent(pesanWa)}`;
        }

        if (snakeOverOverlay) snakeOverOverlay.style.display = "flex";
    }

    document.querySelectorAll('.dpad-btn').forEach(btn => {
        btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            getarLembut(8);
            ubahArahUlar(btn.dataset.dir);
        });
    });

    let swipeStartX = 0;
    let swipeStartY = 0;
    snakeCanvas.addEventListener('touchstart', (e) => {
        if (!snakeAktif || !e.touches[0]) return;
        swipeStartX = e.touches[0].clientX;
        swipeStartY = e.touches[0].clientY;
    }, { passive: true });

    snakeCanvas.addEventListener('touchmove', (e) => {
        if (!snakeAktif || !e.touches[0]) return;
        e.preventDefault();
        const dx = e.touches[0].clientX - swipeStartX;
        const dy = e.touches[0].clientY - swipeStartY;

        if (Math.abs(dx) > 16 || Math.abs(dy) > 16) {
            if (Math.abs(dx) > Math.abs(dy)) {
                ubahArahUlar(dx > 0 ? 'RIGHT' : 'LEFT');
            } else {
                ubahArahUlar(dy > 0 ? 'DOWN' : 'UP');
            }
            swipeStartX = e.touches[0].clientX;
            swipeStartY = e.touches[0].clientY;
        }
    }, { passive: false });

    document.addEventListener('keydown', (e) => {
        if (!snakeAktif) return;
        if (e.key === 'ArrowUp') ubahArahUlar('UP');
        else if (e.key === 'ArrowDown') ubahArahUlar('DOWN');
        else if (e.key === 'ArrowLeft') ubahArahUlar('LEFT');
        else if (e.key === 'ArrowRight') ubahArahUlar('RIGHT');
    });

    if (startSnakeBtn) startSnakeBtn.addEventListener('click', mulaiPermainanUlar);
    if (restartSnakeBtn) restartSnakeBtn.addEventListener('click', mulaiPermainanUlar);
}

// --- NAVIGASI TAB & BUKA/TUTUP MODAL GAME ---
function tutupModalGame() {
    hentikanLoopTangkapHati();
    hentikanTimerPuzzle();
    hentikanLoopUlar();
    puzzleSedangJalan = false;
    if (loveGameModal) loveGameModal.style.display = "none";
}

function aktifkanTabGame(namaTab) {
    hentikanLoopTangkapHati();
    hentikanTimerPuzzle();
    hentikanLoopUlar();
    puzzleSedangJalan = false;

    [tabGameCatch, tabGamePuzzle, tabGameSnake].forEach(t => t && t.classList.remove('active'));
    if (panelGameCatch) panelGameCatch.style.display = "none";
    if (panelGamePuzzle) panelGamePuzzle.style.display = "none";
    if (panelGameSnake) panelGameSnake.style.display = "none";

    if (namaTab === 'catch') {
        if (tabGameCatch) tabGameCatch.classList.add('active');
        if (panelGameCatch) panelGameCatch.style.display = "block";
        if (gameStartOverlay) gameStartOverlay.style.display = "flex";
        if (gameOverOverlay) gameOverOverlay.style.display = "none";
    } else if (namaTab === 'puzzle') {
        if (tabGamePuzzle) tabGamePuzzle.classList.add('active');
        if (panelGamePuzzle) panelGamePuzzle.style.display = "block";
        mulaiPuzzleBaru();
    } else if (namaTab === 'snake') {
        if (tabGameSnake) tabGameSnake.classList.add('active');
        if (panelGameSnake) panelGameSnake.style.display = "block";
        if (snakeStartOverlay) snakeStartOverlay.style.display = "flex";
        if (snakeOverOverlay) snakeOverOverlay.style.display = "none";
    }
}

if (tabGameCatch) tabGameCatch.addEventListener('click', () => { getarLembut(12); aktifkanTabGame('catch'); });
if (tabGamePuzzle) tabGamePuzzle.addEventListener('click', () => { getarLembut(12); aktifkanTabGame('puzzle'); });
if (tabGameSnake) tabGameSnake.addEventListener('click', () => { getarLembut(12); aktifkanTabGame('snake'); });

if (openGameBtn && loveGameModal) {
    openGameBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(16);
        loveGameModal.style.display = "flex";

        if (panelGamePuzzle && panelGamePuzzle.style.display === "block") {
            aktifkanTabGame('puzzle');
        } else if (panelGameSnake && panelGameSnake.style.display === "block") {
            aktifkanTabGame('snake');
        } else {
            aktifkanTabGame('catch');
        }
    });
}

if (closeGameBtn) closeGameBtn.addEventListener('click', tutupModalGame);

if (loveGameModal) {
    loveGameModal.addEventListener('click', (e) => {
        if (e.target === loveGameModal) tutupModalGame();
    });
}

// ==========================================
// 13. KOLEKSI FOTOBOX OTOMATIS (FOLDER fotobox/)
// ==========================================
const fotoboxBtn = document.getElementById('fotobox-btn');
const fotoboxModal = document.getElementById('fotobox-modal');
const closeFotoboxBtn = document.getElementById('close-fotobox-btn');
const fotoboxGrid = document.getElementById('fotobox-grid');

const fotoboxZoomModal = document.getElementById('fotobox-zoom-modal');
const closeFotoboxZoom = document.getElementById('close-fotobox-zoom');
const fotoboxZoomImg = document.getElementById('fotobox-zoom-img');
const fotoboxZoomCaption = document.getElementById('fotobox-zoom-caption');
const fotoboxDownloadBtn = document.getElementById('fotobox-download-btn');

let daftarFotoboxSudahDimuat = false;

function formatLabelFotobox(namaFile) {
    return decodeURIComponent(namaFile)
        .split(/[\\/]/)
        .pop()
        .replace(/\.[^/.]+$/, "")
        .replace(/[_-]+/g, " ")
        .trim() || "Momen Fotobox ✨";
}

async function cekKandidatFotobox(indeks) {
    const ekstensiList = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
    for (const ext of ekstensiList) {
        const namaFile = `fotobox (${indeks}).${ext}`;
        const ada = await cekFileAda(`${FOLDER_FOTOBOX}/${encodeURIComponent(namaFile)}`);
        if (ada) return namaFile;
    }
    return null;
}

async function ambilDaftarFileFotobox() {
    const STORAGE_CACHE_FOTOBOX = "widia_daftar_fotobox_cache_v2";
    const isLokal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";

    // 1. Coba baca daftar folder langsung jika di server lokal
    if (isLokal) {
        try {
            const resLokal = await fetch(`${FOLDER_FOTOBOX}/`);
            if (resLokal.ok) {
                const html = await resLokal.text();
                const doc = new DOMParser().parseFromString(html, "text/html");
                const fileLokal = Array.from(doc.querySelectorAll("a"))
                    .map(a => decodeURIComponent(a.getAttribute("href") || "").split(/[\\/]/).pop())
                    .filter(nama => nama && apakahFileGambarValid(nama));

                if (fileLokal.length > 0) {
                    return [...new Set(fileLokal)];
                }
            }
        } catch {
            // Lanjut ke GitHub API / deteksi berurutan
        }
    }

    // 2. Baca isi folder fotobox/ dari GitHub API
    try {
        const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${FOLDER_FOTOBOX}`;
        const resGit = await fetch(apiUrl, { headers: { Accept: "application/vnd.github.v3+json" } });
        if (resGit.ok) {
            const items = await resGit.json();
            if (Array.isArray(items)) {
                const fileGit = items
                    .filter(item => item.type === "file" && apakahFileGambarValid(item.name))
                    .map(item => item.name);

                if (fileGit.length > 0) {
                    localStorage.setItem(STORAGE_CACHE_FOTOBOX, JSON.stringify(fileGit));
                    return fileGit;
                }
            }
        }
    } catch {
        // Lanjut ke deteksi berurutan / cache
    }

    // 3. Deteksi berurutan jika API tidak tersedia
    const hasilUrut = [];
    let indeks = 1;
    while (indeks <= 50) {
        const ketemu = await cekKandidatFotobox(indeks);
        if (!ketemu) break;
        hasilUrut.push(ketemu);
        indeks++;
    }
    if (hasilUrut.length > 0) {
        localStorage.setItem(STORAGE_CACHE_FOTOBOX, JSON.stringify(hasilUrut));
        return hasilUrut;
    }

    // 4. Cadangan dari localStorage
    try {
        const cached = JSON.parse(localStorage.getItem(STORAGE_CACHE_FOTOBOX) || "[]");
        if (Array.isArray(cached) && cached.length > 0) {
            return cached.filter(apakahFileGambarValid);
        }
    } catch {
        // Abaikan
    }

    return [];
}

function bukaZoomFotobox(urlFoto, label) {
    if (!fotoboxZoomModal || !fotoboxZoomImg) return;
    getarLembut(12);
    fotoboxZoomImg.src = urlFoto;
    if (fotoboxZoomCaption) fotoboxZoomCaption.innerText = `${label} 🎞️`;
    if (fotoboxDownloadBtn) {
        fotoboxDownloadBtn.href = urlFoto;
        fotoboxDownloadBtn.setAttribute('download', `Fotobox-Widia-Titan-${label}.jpg`);
    }
    fotoboxZoomModal.style.display = "block";
}

async function muatGaleriFotobox() {
    if (!fotoboxGrid) return;
    const daftarFile = await ambilDaftarFileFotobox();

    if (daftarFile.length === 0) {
        fotoboxGrid.innerHTML = `<p class="fotobox-empty-msg">Belum ada foto di folder <b>fotobox/</b>. Tambahkan strip fotobox kita di sana ya! 📸</p>`;
        return;
    }

    fotoboxGrid.innerHTML = "";
    daftarFile.forEach((namaFile) => {
        const urlFoto = `${FOLDER_FOTOBOX}/${encodeURIComponent(namaFile)}`;
        const label = formatLabelFotobox(namaFile);

        const card = document.createElement('div');
        card.className = 'fotobox-strip-card';

        const img = document.createElement('img');
        img.src = urlFoto;
        img.alt = label;
        img.loading = 'lazy';

        const caption = document.createElement('div');
        caption.className = 'fotobox-strip-label';
        caption.innerText = label;

        card.appendChild(img);
        card.appendChild(caption);

        card.addEventListener('click', (e) => {
            e.stopPropagation();
            bukaZoomFotobox(urlFoto, label);
        });

        fotoboxGrid.appendChild(card);
    });

    daftarFotoboxSudahDimuat = true;
}

if (fotoboxBtn && fotoboxModal) {
    fotoboxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        getarLembut(16);
        fotoboxModal.style.display = "flex";
        if (!daftarFotoboxSudahDimuat) {
            muatGaleriFotobox();
        }
    });
}

if (closeFotoboxBtn && fotoboxModal) {
    closeFotoboxBtn.addEventListener('click', () => {
        fotoboxModal.style.display = "none";
    });
    fotoboxModal.addEventListener('click', (e) => {
        if (e.target === fotoboxModal) fotoboxModal.style.display = "none";
    });
}

if (closeFotoboxZoom && fotoboxZoomModal) {
    closeFotoboxZoom.addEventListener('click', () => {
        fotoboxZoomModal.style.display = "none";
    });
    fotoboxZoomModal.addEventListener('click', (e) => {
        if (e.target === fotoboxZoomModal) fotoboxZoomModal.style.display = "none";
    });
}
