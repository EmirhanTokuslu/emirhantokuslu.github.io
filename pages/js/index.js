(async () => {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const { getFirestore, doc, getDoc, runTransaction } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
        

        const app = initializeApp({
            apiKey: "AIzaSyDY_soZQse8ith1FsnYiNacIw8-ZZR8d9M",
            authDomain: "emirhantokuslu-site.firebaseapp.com",
            projectId: "emirhantokuslu-site",
            storageBucket: "emirhantokuslu-site.firebasestorage.app",
            messagingSenderId: "299389885388",
            appId: "1:299389885388:web:a1bdeda87a9f013fd55b69"
        });
        try {
            if (location.protocol === "http:" || location.protocol === "https:") {
                const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js");
                initializeAppCheck(app, {
                    provider: new ReCaptchaEnterpriseProvider("6LdV9z0uAAAAABVJ7HDrC-gvKbAlyXT-m-fdNm-H"),
                    isTokenAutoRefreshEnabled: true
                });
            }
        } catch (e) {
            console.warn("App Check baslatilamadi:", e);
        }

        const db = getFirestore(app);

        // Gizli Admin Girişi (Alt telif yazısına 3 kez tıklama)
        let tiklamaSayaci = 0;
        const telifTetikEl = document.getElementById("telifGizliTetik") || document.querySelector("footer span");
        telifTetikEl?.addEventListener("click", () => {
            tiklamaSayaci++;
            if (tiklamaSayaci === 3) {
                window.location.href = "pages/html/admin/index.html";
            }
            setTimeout(() => { tiklamaSayaci = 0; }, 1500);
        });

        // Siber Terminal Daktilo Efekti
        let daktiloZamanlayici = null;
        function htmlKacis(metin) {
            return String(metin ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        }

        function guvenliUrl(deger) {
            const ham = String(deger ?? "").trim();
            if (!ham) return "";
            try {
                const url = new URL(ham);
                return (url.protocol === "http:" || url.protocol === "https:") ? url.href : "";
            } catch (_) {
                return "";
            }
        }

        function daktiloYaz(hedefMetin) {
            const sloganEl = document.querySelector(".kart .slogan");
            if (!sloganEl) return;
            clearInterval(daktiloZamanlayici);

            const metin = String(hedefMetin ?? "");
            let i = 0;
            const imlec = document.createElement("span");
            imlec.className = "terminal-imlec";
            imlec.textContent = "|";
            const metinDugumu = document.createTextNode("");
            sloganEl.replaceChildren(metinDugumu, imlec);
            daktiloZamanlayici = setInterval(() => {
                if (i <= metin.length) {
                    metinDugumu.nodeValue = metin.slice(0, i);
                    i++;
                } else {
                    clearInterval(daktiloZamanlayici);
                }
            }, 65);
        }

        const baslangicSlogan = document.querySelector(".kart .slogan")?.textContent?.trim();
        if (baslangicSlogan) daktiloYaz(baslangicSlogan);

        // Veritabanından Canlı Profil Bilgilerini Çekme
        async function canliProfilGetir() {
            try {
                const snap = await getDoc(doc(db, "ayarlar", "profil"));
                if (!snap.exists()) return;
                const p = snap.data();
                if (p.ad) document.querySelector(".kart h1").textContent = p.ad;
                if (p.slogan) daktiloYaz(p.slogan);
                if (p.biyo) document.querySelectorAll(".kart p")[1].textContent = p.biyo;

                if (p.email) {
                    const mailTextEl = document.getElementById("footerMailText");
                    const mailLinkEl = document.getElementById("footerMailLink");
                    if (mailTextEl) mailTextEl.textContent = p.email;
                    if (mailLinkEl) mailLinkEl.href = `mailto:${p.email}`;
                }

                const sosyalGruplari = [
                    document.querySelectorAll(".sosyal a"),
                    document.querySelectorAll("#footerSosyalListe a")
                ];
                const sosyalSirasi = [p.github, p.linkedin, p.youtube, p.instagram, p.twitter];

                sosyalGruplari.forEach(liste => {
                    sosyalSirasi.forEach((url, idx) => {
                        const guvenliBaglanti = guvenliUrl(url);
                        if (guvenliBaglanti && liste[idx]) liste[idx].href = guvenliBaglanti;
                    });
                });
            } catch (err) {
                console.error("Profil bilgileri alınamadı:", err);
            }
        }
        canliProfilGetir();

        // Ziyaretçi Sayacı ve Beğeni/Beğenmeme Sistemi (Anında Önbellek + Firestore)
        const istatistikRef = doc(db, "ayarlar", "istatistik");
        const onbellekAnahtari = "emirhan_istatistik_onbellek";
        const ziyaretEl = document.getElementById("ziyaretSayisiEl");
        const likeEl = document.getElementById("likeSayisiEl");
        const dislikeEl = document.getElementById("dislikeSayisiEl");
        const likeBtn = document.getElementById("likeBtn");
        const dislikeBtn = document.getElementById("dislikeBtn");

        function istatistikEkraniGuncelle(ziyaret, like, dislike) {
            const z = Math.max(0, Number(ziyaret) || 0);
            const l = Math.max(0, Number(like) || 0);
            const d = Math.max(0, Number(dislike) || 0);

            if (ziyaretEl) ziyaretEl.textContent = z.toLocaleString("tr-TR");
            if (likeEl) likeEl.textContent = l.toLocaleString("tr-TR");
            if (dislikeEl) dislikeEl.textContent = d.toLocaleString("tr-TR");

            localStorage.setItem(onbellekAnahtari, JSON.stringify({ ziyaret: z, like: l, dislike: d }));
        }

        function oyGorunumunuGuncelle() {
            const mevcutOy = localStorage.getItem("emirhan_site_oy");
            likeBtn.classList.toggle("secili-like", mevcutOy === "like");
            dislikeBtn.classList.toggle("secili-dislike", mevcutOy === "dislike");
            likeBtn.setAttribute("aria-pressed", String(mevcutOy === "like"));
            dislikeBtn.setAttribute("aria-pressed", String(mevcutOy === "dislike"));
        }

        // İlk açılışta kayıtlı sayıyı hemen göster
        let onbellekVerisi = null;
        try {
            onbellekVerisi = JSON.parse(localStorage.getItem(onbellekAnahtari) || "null");
            if (onbellekVerisi && typeof onbellekVerisi.ziyaret === "number") {
                if (ziyaretEl) ziyaretEl.textContent = Math.max(0, onbellekVerisi.ziyaret).toLocaleString("tr-TR");
                if (likeEl) likeEl.textContent = Math.max(0, onbellekVerisi.like || 0).toLocaleString("tr-TR");
                if (dislikeEl) dislikeEl.textContent = Math.max(0, onbellekVerisi.dislike || 0).toLocaleString("tr-TR");
            }
        } catch (_) {}
        oyGorunumunuGuncelle();

        async function istatistikleriBaslat() {
            try {
                const sayildi = sessionStorage.getItem("emirhan_ziyaret_sayildi") === "1";
                const veri = await runTransaction(db, async (transaction) => {
                    const snap = await transaction.get(istatistikRef);
                    if (!snap.exists()) {
                        const yeni = { ziyaret: sayildi ? 0 : 1, like: 0, dislike: 0 };
                        transaction.set(istatistikRef, yeni);
                        return yeni;
                    }

                    const v = snap.data();
                    let ziyaret = Math.max(0, Number(v.ziyaret) || 0);
                    const like = Math.max(0, Number(v.like) || 0);
                    const dislike = Math.max(0, Number(v.dislike) || 0);
                    if (!sayildi) {
                        ziyaret += 1;
                        transaction.update(istatistikRef, { ziyaret });
                    }
                    return { ziyaret, like, dislike };
                });

                if (!sayildi) sessionStorage.setItem("emirhan_ziyaret_sayildi", "1");
                istatistikEkraniGuncelle(veri.ziyaret, veri.like, veri.dislike);
                oyGorunumunuGuncelle();
            } catch (err) {
                console.error("İstatistikler yüklenemedi (Firestore kurallarını kontrol et):", err);
                if (onbellekVerisi && typeof onbellekVerisi.ziyaret === "number") {
                    istatistikEkraniGuncelle(onbellekVerisi.ziyaret, onbellekVerisi.like || 0, onbellekVerisi.dislike || 0);
                }
            }
        }

        let oyIslemde = false;
        async function oyVer(tur) {
            if (oyIslemde) return;
            const oncekiOy = localStorage.getItem("emirhan_site_oy");
            if (oncekiOy === tur) return;

            oyIslemde = true;
            likeBtn.disabled = true;
            dislikeBtn.disabled = true;
            try {
                const veri = await runTransaction(db, async (transaction) => {
                    const snap = await transaction.get(istatistikRef);
                    if (!snap.exists()) throw new Error("İstatistik belgesi bulunamadı.");
                    const v = snap.data();
                    let like = Math.max(0, Number(v.like) || 0);
                    let dislike = Math.max(0, Number(v.dislike) || 0);
                    const ziyaret = Math.max(0, Number(v.ziyaret) || 0);

                    if (tur === "like") {
                        like += 1;
                        if (oncekiOy === "dislike") dislike = Math.max(0, dislike - 1);
                    } else {
                        dislike += 1;
                        if (oncekiOy === "like") like = Math.max(0, like - 1);
                    }

                    transaction.update(istatistikRef, { like, dislike });
                    return { ziyaret, like, dislike };
                });

                localStorage.setItem("emirhan_site_oy", tur);
                oyGorunumunuGuncelle();
                istatistikEkraniGuncelle(veri.ziyaret, veri.like, veri.dislike);
            } catch (err) {
                console.error("Oy güncellenemedi:", err);
            } finally {
                oyIslemde = false;
                likeBtn.disabled = false;
                dislikeBtn.disabled = false;
            }
        }

        likeBtn.addEventListener("click", () => oyVer("like"));
        dislikeBtn.addEventListener("click", () => oyVer("dislike"));

        istatistikleriBaslat();

        function mikroAnimasyonlariBaslat() {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

            const hedefler = document.querySelectorAll(
                "main .kart, main .kutu, main .sertifika, main .sertifika-kart, .olay"
            );
            if (!hedefler.length) return;

            const ekranYuksekligi = window.innerHeight || 800;

            hedefler.forEach((el) => {
                if (el.dataset.mikroHazir === "1") return;
                el.dataset.mikroHazir = "1";

                const rect = el.getBoundingClientRect();
                if (rect.top < ekranYuksekligi * 0.92) {
                    el.classList.add("gorunur");
                } else {
                    el.classList.add("mikro-gorun");
                }
            });

            const gozlemci = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("gorunur");
                        gozlemci.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });

            document.querySelectorAll(".mikro-gorun:not(.gorunur)").forEach((el) => {
                gozlemci.observe(el);
            });
        }

        mikroAnimasyonlariBaslat();
})().catch((err) => console.error("Firebase baslatilamadi:", err));
