document.querySelectorAll(".sss-soru-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const mevcutOge = btn.closest(".sss-oge");
        const suAnAcikMi = mevcutOge.classList.contains("acik");

        document.querySelectorAll(".sss-oge").forEach((oge) => {
            oge.classList.remove("acik");
            const icBtn = oge.querySelector(".sss-soru-btn");
            if (icBtn) icBtn.setAttribute("aria-expanded", "false");
            const panel = oge.querySelector(".sss-cevap-kapsayici");
            if (panel) panel.setAttribute("aria-hidden", "true");
        });

        if (!suAnAcikMi) {
            mevcutOge.classList.add("acik");
            btn.setAttribute("aria-expanded", "true");
            const panel = mevcutOge.querySelector(".sss-cevap-kapsayici");
            if (panel) panel.setAttribute("aria-hidden", "false");
        }
    });
});

// Firebase yüklenemese bile form arayüzü ve SSS kırılmaz; gönderimde anlaşılır hata verilir.
let db = null;
let addDoc = null;
let collection = null;
let firebaseHazirPromise = null;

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

function epostaGecerliMi(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function firebaseBaslat() {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const firestore = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");

    const app = initializeApp({
        apiKey: "AIzaSyDY_soZQse8ith1FsnYiNacIw8-ZZR8d9M",
        authDomain: "emirhantokuslu-site.firebaseapp.com",
        projectId: "emirhantokuslu-site",
        storageBucket: "emirhantokuslu-site.firebasestorage.app",
        messagingSenderId: "299389885388",
        appId: "1:299389885388:web:a1bdeda87a9f013fd55b69"
    });

    db = firestore.getFirestore(app);
    addDoc = firestore.addDoc;
    collection = firestore.collection;

    const APP_CHECK_SITE_KEY = "6LdV9z0uAAAAABVJ7HDrC-gvKbAlyXT-m-fdNm-H";
    if (APP_CHECK_SITE_KEY && (location.protocol === "http:" || location.protocol === "https:")) {
        try {
            const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js");
            initializeAppCheck(app, {
                provider: new ReCaptchaEnterpriseProvider(APP_CHECK_SITE_KEY),
                isTokenAutoRefreshEnabled: true
            });
        } catch (e) {
            console.warn("App Check başlatılamadı:", e);
        }
    }
}

firebaseHazirPromise = firebaseBaslat().catch((err) => {
    console.error("Firebase baslatilamadi:", err);
    throw err;
});

async function iletisimBilgileriniYukle() {
    try {
        await firebaseHazirPromise;
        const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
        const snap = await getDoc(doc(db, "ayarlar", "profil"));
        if (!snap.exists()) return;
        const p = snap.data();

        if (p.email && epostaGecerliMi(String(p.email).trim())) {
            const email = String(p.email).trim();
            const emailEl = document.getElementById("iletisimEmailMetin");
            if (emailEl) {
                emailEl.textContent = email;
                emailEl.href = `mailto:${email}`;
            }
            const mailTextEl = document.getElementById("footerMailText");
            const mailLinkEl = document.getElementById("footerMailLink");
            if (mailTextEl) mailTextEl.textContent = email;
            if (mailLinkEl) mailLinkEl.href = `mailto:${email}`;
        }

        const sosyalAlanlar = [
            ["linkGithub", p.github],
            ["linkLinkedin", p.linkedin],
            ["linkYoutube", p.youtube],
            ["linkInstagram", p.instagram],
            ["linkTwitter", p.twitter]
        ];
        sosyalAlanlar.forEach(([id, url]) => {
            const el = document.getElementById(id);
            const guvenliBaglanti = guvenliUrl(url);
            if (guvenliBaglanti && el) el.href = guvenliBaglanti;
        });

        const footerSosyal = document.querySelectorAll("#footerSosyalListe a");
        const sosyalSirasi = [p.github, p.linkedin, p.youtube, p.instagram, p.twitter];
        sosyalSirasi.forEach((url, idx) => {
            const guvenliBaglanti = guvenliUrl(url);
            if (guvenliBaglanti && footerSosyal[idx]) footerSosyal[idx].href = guvenliBaglanti;
        });
    } catch (err) {
        console.error("Profil iletişim bilgileri alınamadı:", err);
    }
}
iletisimBilgileriniYukle();

const kopyalaBtn = document.getElementById("kopyalaBtn");
const kopyalaYazi = document.getElementById("kopyalaYazi");
if (kopyalaBtn && kopyalaYazi) {
    kopyalaBtn.addEventListener("click", async () => {
        const adresEl = document.getElementById("iletisimEmailMetin");
        const adres = adresEl ? adresEl.textContent.trim() : "";
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(adres);
            } else {
                const gecici = document.createElement("textarea");
                gecici.value = adres;
                gecici.setAttribute("readonly", "");
                gecici.style.position = "fixed";
                gecici.style.opacity = "0";
                document.body.appendChild(gecici);
                gecici.select();
                document.execCommand("copy");
                gecici.remove();
            }
            kopyalaBtn.classList.add("kopyalandi");
            kopyalaYazi.textContent = "Kopyalandı!";
            setTimeout(() => {
                kopyalaBtn.classList.remove("kopyalandi");
                kopyalaYazi.textContent = "Kopyala";
            }, 2000);
        } catch {
            kopyalaYazi.textContent = "Kopyalanamadı";
        }
    });
}

const mesajInput = document.getElementById("gonderenMesaj");
const sayacEl = document.getElementById("karakterSayaci");
function sayaciGuncelle() {
    if (mesajInput && sayacEl) sayacEl.textContent = `${mesajInput.value.length} / 1000`;
}
if (mesajInput) mesajInput.addEventListener("input", sayaciGuncelle);

const form = document.getElementById("iletisimFormu");
const gonderBtn = document.getElementById("gonderBtn");
const durumEl = document.getElementById("formDurum");
const BEKLEME_SURESI_MS = 30 * 1000;

function durumYaz(mesaj, tur) {
    if (!durumEl) return;
    durumEl.textContent = mesaj;
    durumEl.className = `durum-mesaji ${tur}`;
}

if (form && gonderBtn && mesajInput) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;

        const honeypot = document.getElementById("webSiteGizli");
        if (honeypot && honeypot.value.trim() !== "") return;

        let sonGonderim = 0;
        try { sonGonderim = Number(localStorage.getItem("emirhan_son_mesaj_zaman") || 0); } catch (_) {}
        const gecenSure = Date.now() - sonGonderim;
        if (gecenSure < BEKLEME_SURESI_MS) {
            const kalanSn = Math.ceil((BEKLEME_SURESI_MS - gecenSure) / 1000);
            durumYaz(`Lütfen arka arkaya mesaj göndermeden önce ${kalanSn} saniye bekleyin.`, "hata");
            return;
        }

        const konu = document.querySelector('input[name="konu"]:checked')?.value || "Genel Görüş & Öneri";
        const ad = document.getElementById("gonderenAd").value.trim();
        const email = document.getElementById("gonderenEmail").value.trim();
        const mesaj = mesajInput.value.trim();

        if (ad.length < 2 || ad.length > 80) { durumYaz("Ad soyad 2-80 karakter olmalıdır.", "hata"); return; }
        if (!epostaGecerliMi(email) || email.length > 254) { durumYaz("Geçerli bir e-posta adresi girin.", "hata"); return; }
        if (mesaj.length < 10 || mesaj.length > 1000) { durumYaz("Mesajınız 10-1000 karakter arasında olmalıdır.", "hata"); return; }

        gonderBtn.disabled = true;
        gonderBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Gönderiliyor...';

        try {
            await firebaseHazirPromise;
            const simdi = new Date();
            await addDoc(collection(db, "mesajlar"), {
                konu: konu.slice(0, 100),
                ad,
                email,
                mesaj,
                tarih: simdi.toLocaleString("tr-TR"),
                zaman: Date.now(),
                okundu: false
            });

            try { localStorage.setItem("emirhan_son_mesaj_zaman", Date.now().toString()); } catch (_) {}
            form.reset();
            const varsayilanKonu = document.querySelector('input[name="konu"][value="İş / Staj / Proje Teklifi"]');
            if (varsayilanKonu) varsayilanKonu.checked = true;
            sayaciGuncelle();
            durumYaz("Mesajınız başarıyla iletildi! En kısa sürede dönüş yapacağım.", "basari");
        } catch (err) {
            console.error("Mesaj gönderim hatası:", err);
            durumYaz("Bağlantı kurulamadı veya mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.", "hata");
        } finally {
            gonderBtn.disabled = false;
            gonderBtn.innerHTML = '<i class="fas fa-paper-plane" aria-hidden="true"></i> Mesajı Gönder';
        }
    });
}

function mikroAnimasyonlariBaslat() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hedefler = document.querySelectorAll(
        "main .kart, main .kutu, main .bilgi-karti, main .form-karti, main .sss-karti, main .sertifika, main .sertifika-kart, .olay"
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
