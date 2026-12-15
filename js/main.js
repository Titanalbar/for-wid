// ==========================================
// KONFIGURASI UTAMA, STATE GLOBAL & FITUR HALAMAN
// ==========================================
window.APP_CONFIG = {
    GITHUB_USER: "Titanalbar",
    GITHUB_REPO: "for-wid",
    WHATSAPP_NUMBER: "6287826936550",
    FALLBACK_PHOTO_COUNT: 187,
    PATHS: {
        gallery: "assets/images/gallery",
        photobooth: "assets/images/photobooth",
        audio: "assets/audio",
        video: "assets/video"
    }
};

window.appState = {
    started: false,
    galleryItems: [],
    isReadingLetter: false,
    isPlayingVoiceNote: false
};

// Daftarkan Service Worker untuk dukungan akses offline & ikon layar utama
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

// Helper Umpan Balik Getaran Lembut di HP (Mobile Haptic Touch)
function triggerHaptic(pola = 18) {
    if ('vibrate' in navigator) {
        try {
            navigator.vibrate(pola);
        } catch {
            // Abaikan jika browser membatasi vibrasi
        }
    }
}

function isValidImageFile(namaFile) {
    return /\.(jpg|jpeg|png|webp|gif)$/i.test(namaFile);
}

function isValidAudioFile(namaFile) {
    const lower = namaFile.toLowerCase();
    const ekstensiValid = /\.(mp3|m4a|ogg|wav)$/i.test(lower);
    const bukanVoiceNote = !lower.includes("voicenote");
    return ekstensiValid && bukanVoiceNote;
}

async function checkFileExists(url) {
    try {
        const respon = await fetch(url, { method: 'HEAD' });
        return respon.ok;
    } catch {
        return false;
    }
}

function initScrollReveal() {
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

// ==========================================
// DETEKSI HARI SPESIAL (ULTAH, MENSIVERSARY & ANNIVERSARY)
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
// JEJAK PERJALANAN KITA (INTERACTIVE MILESTONE MODAL)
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
        triggerHaptic(16);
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
// MODE WAKTU BERSAMA & HITUNG MUNDUR (COUNTDOWN)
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
        triggerHaptic(12);
        modeCounterSekarang = "together";
        modeTogetherBtn.classList.add('active');
        modeCountdownBtn.classList.remove('active');
        if (countdownProgressWrap) countdownProgressWrap.classList.remove('visible');
        perbaruiTampilanWaktu();
    });

    modeCountdownBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerHaptic(12);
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
        triggerHaptic([18, 25, 22]);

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
// HUJAN KELOPAK, DAUN MAPLE & PERCIKAN SENTUHAN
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
// HOVER TAB TITLE & SCROLL PROGRESS BAR
// ==========================================
const judulAsliWeb = document.title;
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        document.title = "Kok ditinggal? 🥺❤️";
    } else {
        document.title = judulAsliWeb;
    }
});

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
        triggerHaptic(14);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ==========================================
// TOMBOL SAMBUTAN & AUDIO VIDEO INTRO
// ==========================================
let videoFadeInterval = null;
let videoSudahUnmuteAwal = false;

const welcomeOverlay = document.getElementById('welcome-overlay');
const welcomeBgVideo = document.getElementById('welcome-bg-video');
const videoSoundBtn = document.getElementById('video-sound-btn');
const startBtn = document.getElementById('start-btn');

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
        triggerHaptic(12);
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
        triggerHaptic([20, 35, 25]);
        window.appState.started = true;
        welcomeOverlay.classList.add('fade-out');

        document.querySelectorAll('.welcome-bg-clone').forEach(vid => {
            setTimeout(() => vid.pause(), 850);
        });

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

        if (window.AudioModule) {
            window.AudioModule.playCurrentTrack();
        }
        initScrollReveal();
    });
}
