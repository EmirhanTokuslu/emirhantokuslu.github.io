(async () => {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const { getFirestore, doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");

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

    function htmlKacis(metin) {
        return String(metin ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function yuzdeTemizle(yuzde) {
        const sayi = Math.round(Number(yuzde));
        return Number.isFinite(sayi) ? Math.min(100, Math.max(0, sayi)) : 0;
    }

    const varsayilanYetenekler = [
        { ad: "HTML", yuzde: 70 },
        { ad: "CSS", yuzde: 50 },
        { ad: "Python", yuzde: 25 },
        { ad: "C#", yuzde: 20 },
        { ad: "Robotik Kodlama", yuzde: 40 },
        { ad: "Office Uygulamaları", yuzde: 65 },
        { ad: "Donanım Bilgisi", yuzde: 90 },
        { ad: "Donanım ve Teknik Destek", yuzde: 85 }
    ];

    function yetenekleriCiz(liste) {
        const kap = document.getElementById("yetenekListesiAlani");
        if (!kap) return;
        kap.innerHTML = (Array.isArray(liste) ? liste : []).map(y => {
            const ad = htmlKacis(y.ad || "");
            const yuzde = yuzdeTemizle(y.yuzde);
            return `
                <div class="yetenek-kutu">
                    <div class="yetenek-ust">
                        <span>${ad}</span>
                        <span>%${yuzde}</span>
                    </div>
                    <div class="yetenek-bar">
                        <div class="yetenek-dolgu" style="width: ${yuzde}%"></div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function gonulluCiz(liste) {
        const kap = document.getElementById("gonulluListesiAlani");
        if (!kap) return;
        kap.innerHTML = (Array.isArray(liste) ? liste : []).map(g => `
            <div class="olay">
                <h3>${htmlKacis(g.rol)}</h3>
                <p>${htmlKacis(g.kurum)}</p>
                <span class="tarih">${htmlKacis(g.tarih)}</span>
                ${g.aciklama ? `<p style="margin-top: 4px;">${htmlKacis(g.aciklama)}</p>` : ""}
            </div>
        `).join("");
    }

    async function canliHakkimdaGetir() {
        try {
            yetenekleriCiz(varsayilanYetenekler);
            const snap = await getDoc(doc(db, "ayarlar", "hakkimda"));
            if (snap.exists()) {
                const h = snap.data();
                if (h.yazi) {
                    const metinEl = document.getElementById("hakkimdaMetni");
                    if (metinEl) metinEl.innerHTML = htmlKacis(h.yazi).replace(/\n/g, "<br>");
                }
                if (h.yetenekler && h.yetenekler.length > 0) yetenekleriCiz(h.yetenekler);
                if (h.gonullu && h.gonullu.length > 0) gonulluCiz(h.gonullu);
            }
        } catch (err) {
            console.error("Hakkımda verileri alınamadı:", err);
        } finally {
            mikroAnimasyonlariBaslat();
        }
    }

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

    canliHakkimdaGetir();
})().catch((err) => console.error("Firebase baslatilamadi:", err));
