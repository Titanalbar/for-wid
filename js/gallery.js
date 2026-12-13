// ==========================================
// MODUL GALERI FOTO, LIGHTBOX SLIDESHOW & KOLEKSI FOTOBOX
// ==========================================
(function() {
    const galleryContainer = document.getElementById('dinding-foto');
    const memoryBadge = document.getElementById('memory-badge');
    const { GITHUB_USER, GITHUB_REPO, FALLBACK_PHOTO_COUNT, PATHS } = window.APP_CONFIG;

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

    async function ambilDaftarFileFoto() {
        const STORAGE_CACHE_FOTO = "widia_daftar_foto_cache_v2";
        const isLokal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";

        if (isLokal) {
            try {
                const resLokal = await fetch(`${PATHS.gallery}/`);
                if (resLokal.ok) {
                    const html = await resLokal.text();
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const fileLokal = Array.from(doc.querySelectorAll("a"))
                        .map(a => decodeURIComponent(a.getAttribute("href") || "").split(/[\\/]/).pop())
                        .filter(nama => nama && isValidImageFile(nama));

                    if (fileLokal.length > 0) {
                        return [...new Set(fileLokal)];
                    }
                }
            } catch {
                // Lanjut ke GitHub API
            }
        }

        try {
            const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${PATHS.gallery}`;
            const resGit = await fetch(apiUrl, { headers: { Accept: "application/vnd.github.v3+json" } });
            if (resGit.ok) {
                const items = await resGit.json();
                if (Array.isArray(items)) {
                    const fileGit = items
                        .filter(item => item.type === "file" && isValidImageFile(item.name))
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

        try {
            const cached = JSON.parse(localStorage.getItem(STORAGE_CACHE_FOTO) || "[]");
            if (Array.isArray(cached) && cached.length > 0) {
                return cached.filter(isValidImageFile);
            }
        } catch {
            // Abaikan error parsing cache
        }

        return Array.from({ length: FALLBACK_PHOTO_COUNT }, (_, i) => `foto (${i}).jpg`);
    }

    function muatSumberGambar(imgElement) {
        if (!imgElement || imgElement.dataset.dimuat === "true") return;
        imgElement.dataset.dimuat = "true";

        const namaFile = imgElement.dataset.namaFile;
        if (!namaFile) return;

        imgElement.src = `${PATHS.gallery}/${encodeURIComponent(namaFile)}`;
    }

    window.GalleryModule = {
        loadImageSource: muatSumberGambar
    };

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

            window.appState.galleryItems.push({ img: imgElement, caption: captionAcak, namaFile });

            galleryItem.addEventListener('click', function() {
                triggerHaptic(12);
                bukaLightbox(posisiTampil);
            });

            if (galleryContainer) {
                galleryContainer.appendChild(galleryItem);
            }
        });

        aktifkanPemuatanGambarViewport();
        if (window.appState.started) {
            initScrollReveal();
        }
    }

    inisialisasiGaleri();

    // ==========================================
    // LIGHTBOX + KEN BURNS SLIDESHOW + DOUBLE-TAP HEART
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
        const galeriTampil = window.appState.galleryItems;
        if (galeriTampil.length === 0 || !lightboxModal) return;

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

        const urlFoto = itemTerpilih.img.src || `${PATHS.gallery}/${encodeURIComponent(itemTerpilih.namaFile)}`;
        lightboxImg.src = urlFoto;
        lightboxCaption.innerText = `${itemTerpilih.caption} (${indeksLightboxSekarang + 1}/${galeriTampil.length})`;

        if (lightboxDownloadBtn) {
            lightboxDownloadBtn.href = urlFoto;
            lightboxDownloadBtn.setAttribute('download', `Momen-Widia-Titan-${indeksLightboxSekarang + 1}.jpg`);
        }
    }

    function tutupLightbox() {
        if (lightboxModal) lightboxModal.style.display = "none";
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
            triggerHaptic(16);
            if (slideshowAktif) hentikanSlideshow();
            else mulaiSlideshow();
        });
    }

    function picuHatiLightbox() {
        if (!doubleTapHeart) return;
        triggerHaptic([25, 45, 35]);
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
        triggerHaptic(12);
        bukaLightbox(indeksLightboxSekarang + 1);
        if (slideshowAktif) mulaiSlideshow();
    }

    function fotoSebelumnya() {
        triggerHaptic(12);
        bukaLightbox(indeksLightboxSekarang - 1);
        if (slideshowAktif) mulaiSlideshow();
    }

    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); fotoSebelumnya(); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); fotoBerikutnya(); });
    if (closeBtn) closeBtn.addEventListener('click', tutupLightbox);

    if (lightboxModal) {
        lightboxModal.addEventListener('click', function(e) {
            if (e.target === lightboxModal) {
                tutupLightbox();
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
    }

    document.addEventListener('keydown', function(e) {
        if (lightboxModal && lightboxModal.style.display === "block") {
            if (e.key === "ArrowRight") fotoBerikutnya();
            else if (e.key === "ArrowLeft") fotoSebelumnya();
            else if (e.key === "Escape") tutupLightbox();
        }
    });

    // ==========================================
    // KOLEKSI FOTOBOX OTOMATIS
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
            const ada = await checkFileExists(`${PATHS.photobooth}/${encodeURIComponent(namaFile)}`);
            if (ada) return namaFile;
        }
        return null;
    }

    async function ambilDaftarFileFotobox() {
        const STORAGE_CACHE_FOTOBOX = "widia_daftar_fotobox_cache_v3";
        const isLokal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";

        if (isLokal) {
            try {
                const resLokal = await fetch(`${PATHS.photobooth}/`);
                if (resLokal.ok) {
                    const html = await resLokal.text();
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const fileLokal = Array.from(doc.querySelectorAll("a"))
                        .map(a => decodeURIComponent(a.getAttribute("href") || "").split(/[\\/]/).pop())
                        .filter(nama => nama && isValidImageFile(nama));

                    if (fileLokal.length > 0) {
                        return [...new Set(fileLokal)];
                    }
                }
            } catch {
                // Lanjut ke GitHub API
            }
        }

        try {
            const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${PATHS.photobooth}`;
            const resGit = await fetch(apiUrl, { headers: { Accept: "application/vnd.github.v3+json" } });
            if (resGit.ok) {
                const items = await resGit.json();
                if (Array.isArray(items)) {
                    const fileGit = items
                        .filter(item => item.type === "file" && isValidImageFile(item.name))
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

        try {
            const cached = JSON.parse(localStorage.getItem(STORAGE_CACHE_FOTOBOX) || "[]");
            if (Array.isArray(cached) && cached.length > 0) {
                return cached.filter(isValidImageFile);
            }
        } catch {
            // Abaikan
        }

        return [];
    }

    function bukaZoomFotobox(urlFoto, label) {
        if (!fotoboxZoomModal || !fotoboxZoomImg) return;
        triggerHaptic(12);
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
            fotoboxGrid.innerHTML = `<p class="fotobox-empty-msg">Belum ada foto di folder <b>${PATHS.photobooth}/</b>. Tambahkan strip fotobox kita di sana ya! 📸</p>`;
            return;
        }

        fotoboxGrid.innerHTML = "";
        daftarFile.forEach((namaFile) => {
            const urlFoto = `${PATHS.photobooth}/${encodeURIComponent(namaFile)}`;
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
            triggerHaptic(16);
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
})();
