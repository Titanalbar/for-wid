// ==========================================
// MODUL AMPLOP TERBUKA, SURAT CINTA, VOICE NOTE & KAPSUL WAKTU
// ==========================================
(function() {
    const { PATHS } = window.APP_CONFIG;

    function muatIsiSuratDariFile() {
        const dataSurat = window.LETTERS_DATA || (typeof DATA_SURAT !== 'undefined' ? DATA_SURAT : null);
        if (!dataSurat) return;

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
        if (dataSurat.suratUtama) {
            if (judulUtamaEl) judulUtamaEl.innerText = dataSurat.suratUtama.judul;
            renderParagraf(dataSurat.suratUtama.isi, isiUtamaEl);
        }

        const judulMaafEl = document.getElementById('surat-maaf-judul');
        const isiMaafEl = document.getElementById('surat-maaf-isi');
        if (dataSurat.permintaanMaaf) {
            if (judulMaafEl) judulMaafEl.innerText = dataSurat.permintaanMaaf.judul;
            renderParagraf(dataSurat.permintaanMaaf.isi, isiMaafEl);
        }

        const judulKapsulEl = document.getElementById('surat-kapsul-judul');
        const isiKapsulEl = document.getElementById('surat-kapsul-isi');
        if (dataSurat.kapsulWaktu) {
            if (judulKapsulEl) judulKapsulEl.innerText = dataSurat.kapsulWaktu.judul;
            renderParagraf(dataSurat.kapsulWaktu.isi, isiKapsulEl);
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
    const TARGET_BOOST_VOICE = 4.5;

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
            `${PATHS.audio}/voicenote.mp3${akhiranAntiCache}`,
            `${PATHS.audio}/Voicenote.mp3${akhiranAntiCache}`,
            `${PATHS.audio}/voicenote.m4a${akhiranAntiCache}`,
            `${PATHS.audio}/voicenote.ogg${akhiranAntiCache}`,
            `${PATHS.audio}/voicenote.wav${akhiranAntiCache}`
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
            window.appState.isPlayingVoiceNote = true;
            if (window.AudioModule) window.AudioModule.updateDucking();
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
            window.appState.isPlayingVoiceNote = false;
            if (window.AudioModule) window.AudioModule.updateDucking();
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
            triggerHaptic(12);
            pilihTabSurat('now');
        });
    }

    if (tabApologyLetter) {
        tabApologyLetter.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerHaptic(12);
            pilihTabSurat('apology');
        });
    }

    if (tabCapsuleLetter) {
        tabCapsuleLetter.addEventListener('click', (e) => {
            e.stopPropagation();
            triggerHaptic(15);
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
        window.appState.isReadingLetter = false;
        sudahAutoPlayVoiceNote = false;

        if (voicenotePlayer && !voicenotePlayer.paused) {
            fadeOutVoiceNote(450, () => {
                voicenotePlayer.currentTime = 0;
                window.appState.isPlayingVoiceNote = false;
                if (window.AudioModule) window.AudioModule.updateDucking(1.0);
            });
        } else {
            window.appState.isPlayingVoiceNote = false;
            if (voicenotePlayer) voicenotePlayer.currentTime = 0;
            if (window.AudioModule) window.AudioModule.updateDucking(1.0);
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
            triggerHaptic([15, 30, 20]);
            window.appState.isReadingLetter = true;

            siapkanBoosterSuara();
            if (window.AudioModule) window.AudioModule.updateDucking();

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
                triggerHaptic(15);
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
})();
