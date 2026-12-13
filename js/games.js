// ==========================================
// MODUL POJOK GAME BERDUA: TANGKAP HATI, PUZZLE 3x3 & ULAR APEL
// ==========================================
(function() {
    const { WHATSAPP_NUMBER, FALLBACK_PHOTO_COUNT, PATHS } = window.APP_CONFIG;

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
                        triggerHaptic([18, 25, 18]);
                        tambahEfekTeks(item.x, item.y - 12, `+${item.poin}`, "#d6285a");
                    } else if (item.tipe === "normal") {
                        triggerHaptic(10);
                        tambahEfekTeks(item.x, item.y - 12, `+${item.poin}`, "#e63968");
                    } else if (item.tipe === "beku") {
                        triggerHaptic([35, 30, 35]);
                        efekBekuSisa = 80;
                        tambahEfekTeks(item.x, item.y - 12, `${item.poin} ❄️`, "#2b7de9");
                    } else {
                        triggerHaptic([40, 30, 40]);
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
            triggerHaptic(18);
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
            triggerHaptic([25, 40, 25]);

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
                shareScoreWaBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(pesanWa)}`;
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
    let urlFotoPuzzleAktif = `${PATHS.gallery}/foto (1).jpg`;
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
        const galeriTampil = window.appState.galleryItems;
        if (galeriTampil.length > 0) {
            let kandidatIdx = Math.floor(Math.random() * galeriTampil.length);
            if (kandidatIdx === indeksFotoPuzzleTerakhir && galeriTampil.length > 1) {
                kandidatIdx = (kandidatIdx + 1) % galeriTampil.length;
            }
            indeksFotoPuzzleTerakhir = kandidatIdx;
            const item = galeriTampil[kandidatIdx];
            if (window.GalleryModule) window.GalleryModule.loadImageSource(item.img);
            return item.img.src || `${PATHS.gallery}/${encodeURIComponent(item.namaFile)}`;
        }
        const acakDasar = Math.floor(Math.random() * FALLBACK_PHOTO_COUNT);
        return `${PATHS.gallery}/foto (${acakDasar}).jpg`;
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

        triggerHaptic(10);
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
        triggerHaptic([25, 45, 30]);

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
            sharePuzzleWaBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(pesanWa)}`;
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
            triggerHaptic(16);
            mulaiPuzzleBaru();
        });
    }

    if (puzzleNextBtn) {
        puzzleNextBtn.addEventListener('click', () => {
            triggerHaptic(16);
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
                triggerHaptic(makananUlar.poin > 10 ? [15, 25, 15] : 10);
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
            triggerHaptic(16);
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
            triggerHaptic([35, 30, 35]);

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
                shareSnakeWaBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(pesanWa)}`;
            }

            if (snakeOverOverlay) snakeOverOverlay.style.display = "flex";
        }

        document.querySelectorAll('.dpad-btn').forEach(btn => {
            btn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                triggerHaptic(8);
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

    if (tabGameCatch) tabGameCatch.addEventListener('click', () => { triggerHaptic(12); aktifkanTabGame('catch'); });
    if (tabGamePuzzle) tabGamePuzzle.addEventListener('click', () => { triggerHaptic(12); aktifkanTabGame('puzzle'); });
    if (tabGameSnake) tabGameSnake.addEventListener('click', () => { triggerHaptic(12); aktifkanTabGame('snake'); });

    if (openGameBtn && loveGameModal) {
        openGameBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerHaptic(16);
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
})();
