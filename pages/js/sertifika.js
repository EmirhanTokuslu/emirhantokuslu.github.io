(async () => {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const { getFirestore, collection, getDocs, doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
        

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

        // Statik ön yükleme listesi
        const statikSertifikalar = [
            { ad: "Web Development Fundamentals", kurum: "IBM · Eki 2026", gorsel: "../../images/sertifikalar/ibm-web.jpg" },
            { ad: "GitHub'a Giriş", kurum: "Microsoft · Eki 2026", gorsel: "../../images/sertifikalar/github.jpg" },
            { ad: "İlk C# kodunuzu yazma", kurum: "Microsoft · Eki 2026", gorsel: "../../images/sertifikalar/ilk-csharp-kodunu-yazma.jpg" },
            { ad: "Visual Studio Code kullanarak web geliştirmeyi kullanmaya başlama", kurum: "Microsoft · Eki 2026", gorsel: "../../images/sertifikalar/vscode-web-gelistirme.jpg" },
            { ad: "İlk HTML web sayfanızı oluşturma", kurum: "Microsoft · Eki 2026", gorsel: "../../images/sertifikalar/ilk-html-web-sayfasi.jpg" },
            { ad: "Web sayfasında CSS stillerini kullanma", kurum: "Microsoft · Eki 2026", gorsel: "../../images/sertifikalar/css-stillerini-kullanma.jpg" },
            { ad: "Claude Academy: Claude 101", kurum: "Claude AI · Eki 2026", gorsel: "../../images/sertifikalar/claude_101.jpg" },
            { ad: "Anthropic Claude", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/btk_cloud.jpg" },
            { ad: "İkna Becerileri", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/ikna-becerileri.jpg" },
            { ad: "Etkili İletişim Stratejileri", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/etkili-iletisim-stratejileri.jpg" },
            { ad: "İletişim ve Ağ Yönetimi", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/iletisim-ve-network-yonetimi.jpg" },
            { ad: "Kariyer Hedefi Belirleme", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/kariyerde-hedef-belirleme.jpg" },
            { ad: "Microsoft 365 Copilot ve Office Uygulamaları", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/microsoft-365-copilot-office.jpg" },
            { ad: "LinkedIn'de Etkili Profil Oluşturma", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/linkedin-etkili-profil.jpg" },
            { ad: "Bilgi Teknolojilerine Giriş", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/bilgi-teknolojilerine-giris.jpg" },
            { ad: "Microsoft Word Temelleri", kurum: "BTK Akademi · Eki 2026", gorsel: "../../images/sertifikalar/microsoft-word-temelleri.jpg" },
            { ad: "Kuran'ı Kerim Tecvidli Okuma", kurum: "İstanbul/Bağcılar Halk Eğitim Merkezi · Ağu 2022", gorsel: "../../images/sertifikalar/kuran-tecvidli-okuma.jpeg" },
            { ad: "Kuran'ı Kerim (ElifBa) Okuma", kurum: "İstanbul/Bağcılar Halk Eğitim Merkezi · Tem 2022", gorsel: "../../images/sertifikalar/elifba.jpg" }
        ];

        let sertifikalar = [...statikSertifikalar];
        let seciliKurum = "Tümü";
        let aramaMetni = "";
        let aktifListe = [];
        let aktifModalIndex = -1;

        const gridEl = document.getElementById("sertifikaGrid");
        const sayacEl = document.getElementById("sertifikaSayisi");
        const aramaEl = document.getElementById("aramaKutusu");
        const modal = document.getElementById("modalArka");

        function trKucult(metin) {
            // Türkçe I/ı/İ farklarını da aynı sayar: "ibm" araması "IBM" kurumunu da bulur.
            return String(metin || "")
                .replace(/İ/g, "i")
                .replace(/I/g, "i")
                .replace(/ı/g, "i")
                .toLocaleLowerCase("tr");
        }

        const GORSEL_ADI_HARITASI = {
            "ıbm_web.jpg": "ibm-web.jpg",
            "ilk_csharp_kodunu_yazma.jpg": "ilk-csharp-kodunu-yazma.jpg",
            "VisualStudioCode_kullanarak_web_geliştirmeyi_kullanmaya_başlama.jpg": "vscode-web-gelistirme.jpg",
            "İlk_HTML_web_sayfanızı_oluşturma.jpg": "ilk-html-web-sayfasi.jpg",
            "Web_sayfasında_CSS_stillerini_kullanma.jpg": "css-stillerini-kullanma.jpg",
            "İkna_Becerileri_Sertifika.jpg": "ikna-becerileri.jpg",
            "Etkili_İletişim_Stratejileri_Sertifika.jpg": "etkili-iletisim-stratejileri.jpg",
            "İletişim_ve_Network_Yönetimi_Sertifika.jpg": "iletisim-ve-network-yonetimi.jpg",
            "Kariyerde_Hedef_Belirleme_Sertifika.jpg": "kariyerde-hedef-belirleme.jpg",
            "Microsoft_365_Copilot_ve_Office_Uygulamaları_Sertifika.jpg": "microsoft-365-copilot-office.jpg",
            "LinkedIn'de_Etkili_Profil_Oluşturma_Sertifika.jpg": "linkedin-etkili-profil.jpg",
            "Bilgi_Teknolojilerine_Giriş_Sertifika.jpg": "bilgi-teknolojilerine-giris.jpg",
            "Microsoft_Word_Temelleri_Sertifika.jpg": "microsoft-word-temelleri.jpg"
        };

        function gorselYoluDuzelt(yol) {
            let sonuc = String(yol ?? "").trim();
            Object.entries(GORSEL_ADI_HARITASI).forEach(([eski, yeni]) => {
                if (sonuc.includes(eski)) sonuc = sonuc.split(eski).join(yeni);
            });
            return sonuc;
        }

        function gorselYolunuBirlestir(yol) {
            const duzeltilmis = gorselYoluDuzelt(yol);
            if (!duzeltilmis) return "../../images/logom.jpg";
            if (/^https?:\/\//i.test(duzeltilmis) || duzeltilmis.startsWith("../../") || duzeltilmis.startsWith("/")) return duzeltilmis;
            return "../../" + duzeltilmis.replace(/^\/+/, "");
        }

        function htmlKacis(metin) {
            return String(metin ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }

        let sonOdaklananOge = null;
        const modalKapatBtn = document.getElementById("modalKapat");
        const modalIc = modal.querySelector(".modal-ic");

        function modalAc(liste, index, tetikleyici) {
            if (!Array.isArray(liste) || liste.length === 0) return;
            if (!modal.classList.contains("acik")) {
                const aktifOge = document.activeElement;
                sonOdaklananOge = (aktifOge && aktifOge !== document.body) ? aktifOge : (tetikleyici || null);
            }
            aktifListe = liste;
            aktifModalIndex = (index + liste.length) % liste.length;

            const secilen = aktifListe[aktifModalIndex];
            if (!secilen) return;

            const modalImg = document.getElementById("modalImg");
            modalImg.src = gorselYolunuBirlestir(secilen.gorsel);
            modalImg.alt = `${secilen.ad} sertifikası`;
            document.getElementById("modalAd").textContent = secilen.ad;
            document.getElementById("modalKurum").textContent = secilen.kurum;

            modal.classList.add("acik");
            modal.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
            modalKapatBtn.focus();
            requestAnimationFrame(() => {
                if (document.activeElement !== modalKapatBtn) modalKapatBtn.focus();
            });
        }

        function modalKapat() {
            if (!modal.classList.contains("acik")) return;
            modal.classList.remove("acik");
            document.body.style.overflow = "";
            aktifModalIndex = -1;

            const geriDonulecek = sonOdaklananOge;
            sonOdaklananOge = null;
            if (geriDonulecek && document.contains(geriDonulecek)) {
                geriDonulecek.focus();
            }
            modal.setAttribute("aria-hidden", "true");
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

        function skeletonGoster(adet = 6) {
            gridEl.innerHTML = Array.from({ length: adet }).map(() => `
                <div class="skeleton-kart">
                    <div class="skeleton-parca skeleton-resim"></div>
                    <div class="skeleton-parca skeleton-satir"></div>
                    <div class="skeleton-parca skeleton-satir yarim"></div>
                </div>
            `).join("");
        }

        function kartlariCiz() {
            const aranan = trKucult(aramaMetni);
            const filtreli = sertifikalar.filter(s => {
                const kurumKucuk = trKucult(s.kurum);
                const adKucuk = trKucult(s.ad);
                const kurumUygun = seciliKurum === "Tümü" || kurumKucuk.includes(trKucult(seciliKurum));
                const aramaUygun = !aranan || adKucuk.includes(aranan) || kurumKucuk.includes(aranan);
                return kurumUygun && aramaUygun;
            });

            sayacEl.textContent = filtreli.length;

            if (filtreli.length === 0) {
                const mesaj = sertifikalar.length === 0 ? "Henüz sertifika eklenmemiş." : "Uygun sertifika bulunamadı.";
                gridEl.innerHTML = `<div class="filtre-kart" style="grid-column: 1 / -1; text-align: center;">${htmlKacis(mesaj)}</div>`;
                return;
            }

            gridEl.innerHTML = filtreli.map((s, index) => {
                const yol = htmlKacis(gorselYolunuBirlestir(s.gorsel));
                const ad = htmlKacis(s.ad);
                const kurum = htmlKacis(s.kurum);
                return `
                    <article class="sertifika-kart" data-idx="${index}" role="button" tabindex="0" aria-label="${ad} ${kurum} sertifikasını büyüt">
                        <div class="belge-cerceve">
                            <img src="${yol}" alt="${ad} sertifikası" loading="lazy" decoding="async" width="400" height="283">
                        </div>
                        <div class="sertifika-metin">
                            <h2>${ad}</h2>
                            <p>${kurum}</p>
                        </div>
                    </article>
                `;
            }).join("");

            gridEl.querySelectorAll(".sertifika-kart").forEach(kart => {
                const ac = () => modalAc(filtreli, Number(kart.dataset.idx), kart);
                kart.addEventListener("click", ac);
                kart.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        ac();
                    }
                });
            });

            gridEl.querySelectorAll(".sertifika-kart img").forEach(img => {
                img.addEventListener("error", () => {
                    img.src = "../../images/logom.jpg";
                }, { once: true });
            });

            mikroAnimasyonlariBaslat();
        }

        // İlk açılışta statik ön yükleme ile anında göster
        kartlariCiz();

        // Firestore verilerini arka planda senkronize et
        async function verileriSenkronizeEt() {
            try {
                // orderBy("sira") kullanmak, "sira" alanı olmayan eski belgeleri gizler.
                // Bu yüzden tüm belgeleri çekip sıralamayı istemci tarafında yapıyoruz.
                const [snap, durumSnap] = await Promise.all([
                    getDocs(collection(db, "sertifikalar")),
                    getDoc(doc(db, "ayarlar", "sertifikaDurumu")).catch(() => null)
                ]);
                const liste = [];
                const gorulen = new Set();

                snap.forEach(doc => {
                    const d = doc.data();
                    if (!d || !d.ad) return;
                    const anahtar = trKucult(String(d.ad).trim());
                    if (!gorulen.has(anahtar)) {
                        gorulen.add(anahtar);
                        liste.push({ ...d, gorsel: gorselYoluDuzelt(d.gorsel || "") });
                    }
                });

                if (liste.length > 0) {
                    liste.sort((a, b) => (Number(b.sira) || 0) - (Number(a.sira) || 0));
                    skeletonGoster(6);
                    setTimeout(() => {
                        sertifikalar = liste;
                        kartlariCiz();
                    }, 150);
                } else if (durumSnap && durumSnap.exists() && durumSnap.data().aktarildi === true) {
                    sertifikalar = [];
                    kartlariCiz();
                } else {
                    sertifikalar = [...statikSertifikalar];
                    kartlariCiz();
                }
            } catch (err) {
                console.error("Sertifikalar yüklenirken hata:", err);
                sertifikalar = [...statikSertifikalar];
                kartlariCiz();
            }
        }
        verileriSenkronizeEt();

        aramaEl.addEventListener("input", (e) => {
            aramaMetni = trKucult(e.target.value.trim());
            kartlariCiz();
        });

        document.querySelectorAll(".kurum-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".kurum-btn").forEach(b => {
                    b.classList.remove("aktif");
                    b.setAttribute("aria-pressed", "false");
                });
                btn.classList.add("aktif");
                btn.setAttribute("aria-pressed", "true");
                seciliKurum = btn.dataset.kurum;
                kartlariCiz();
            });
        });

        modalKapatBtn.addEventListener("click", modalKapat);
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modalKapat();
        });

        // Klavye desteği: ESC ile kapatma, Sol/Sağ ok ile gezinme, Tab ile odak tuzağı
        document.addEventListener("keydown", (e) => {
            if (!modal.classList.contains("acik")) return;

            if (e.key === "Escape") {
                e.preventDefault();
                modalKapat();
                return;
            }

            if (e.key === "Tab") {
                const odaklanabilirler = [...modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
                    .filter(el => !el.disabled && el.offsetParent !== null);
                if (odaklanabilirler.length === 0) {
                    e.preventDefault();
                    modalIc.focus();
                    return;
                }
                const ilk = odaklanabilirler[0];
                const son = odaklanabilirler[odaklanabilirler.length - 1];
                if (e.shiftKey && document.activeElement === ilk) {
                    e.preventDefault();
                    son.focus();
                } else if (!e.shiftKey && document.activeElement === son) {
                    e.preventDefault();
                    ilk.focus();
                }
                return;
            }

            if (aktifListe.length === 0) return;

            if (e.key === "ArrowLeft") {
                e.preventDefault();
                modalAc(aktifListe, aktifModalIndex - 1);
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                modalAc(aktifListe, aktifModalIndex + 1);
            }
        });
})().catch((err) => console.error("Firebase baslatilamadi:", err));
