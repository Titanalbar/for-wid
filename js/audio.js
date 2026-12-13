// ==========================================
// MODUL PLAYLIST LAGU LATAR, AUTO-DUCKING & MEDIA SESSION
// ==========================================
(function() {
    const { GITHUB_USER, GITHUB_REPO, PATHS } = window.APP_CONFIG;

    let players = [];
    let daftarJudulLagu = [];
    let indeksLaguSekarang = 0;
    let antreanAcakLagu = [];
    let riwayatLagu = [];
    let volumeFadeInterval = null;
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
            .replace(/\.[^/.]+$/, "")
            .replace(/_/g, " ")
            .trim();
        return `${bersih} 🎶`;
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

    function getTargetVolumeAktif() {
        if (window.appState.isPlayingVoiceNote) return 0.01;
        if (window.appState.isReadingLetter) return 0.25;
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

    function perbaruiMediaSessionLockscreen(judulLagu, sedangPutar) {
        if (!('mediaSession' in navigator)) return;

        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: judulLagu.replace(/🎶/g, '').trim() || "Melodi Untuk Widia",
                artist: "Titan & Widia ❤️",
                album: "Our Memory Wall",
                artwork: [
                    { src: `${PATHS.gallery}/foto (1).jpg`, sizes: "512x512", type: "image/jpeg" }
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

    async function ambilDaftarFileLagu() {
        const STORAGE_CACHE_LAGU = "widia_daftar_lagu_cache_v3";
        const isLokal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";

        if (isLokal) {
            try {
                const resLokal = await fetch(`${PATHS.audio}/`);
                if (resLokal.ok) {
                    const html = await resLokal.text();
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const fileLokal = Array.from(doc.querySelectorAll("a"))
                        .map(a => decodeURIComponent(a.getAttribute("href") || "").split(/[\\/]/).pop())
                        .filter(nama => nama && isValidAudioFile(nama));

                    if (fileLokal.length > 0) {
                        return [...new Set(fileLokal)];
                    }
                }
            } catch {
                // Lanjut ke GitHub API
            }
        }

        try {
            const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${PATHS.audio}`;
            const resGit = await fetch(apiUrl, { headers: { Accept: "application/vnd.github.v3+json" } });
            if (resGit.ok) {
                const items = await resGit.json();
                if (Array.isArray(items)) {
                    const fileGit = items
                        .filter(item => item.type === "file" && isValidAudioFile(item.name))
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

        try {
            const cached = JSON.parse(localStorage.getItem(STORAGE_CACHE_LAGU) || "[]");
            if (Array.isArray(cached) && cached.length > 0) {
                return cached.filter(isValidAudioFile);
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
            audio.src = `${PATHS.audio}/${encodeURIComponent(namaFile)}`;
            audio.preload = 'none';
            document.body.appendChild(audio);

            audio.addEventListener('error', () => {
                if (players.length > 1) putarLaguAcakBerikutnya();
            });

            audio.addEventListener('ended', () => {
                putarLaguAcakBerikutnya();
            });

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

    window.AudioModule = {
        playCurrentTrack: () => eksekusiPutar(indeksLaguSekarang),
        updateDucking: (customTarget = null) => {
            const activePlayer = players[indeksLaguSekarang];
            if (activePlayer && !activePlayer.paused) {
                const target = customTarget !== null ? customTarget : getTargetVolumeAktif();
                transisiVolumeHalus(activePlayer, target);
            }
        }
    };

    if (musicBtn) {
        musicBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            triggerHaptic(15);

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
})();
