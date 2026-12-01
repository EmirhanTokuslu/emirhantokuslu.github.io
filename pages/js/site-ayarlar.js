(function () {
    const STORAGE_TEMA = "emirhan_tema";
    const STORAGE_DIL = "emirhan_dil";

    let aktifTema = localStorage.getItem(STORAGE_TEMA) || "light";
    let aktifDil = localStorage.getItem(STORAGE_DIL) || "tr";

    // Karanlık Tema ve Üst Kontrol Butonları için Stil Enjeksiyonu
    const stilEtiketi = document.createElement("style");
    stilEtiketi.id = "emirhan-tema-stilleri";
    stilEtiketi.textContent = `
        .ayar-kontrol-grubu {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            margin-left: auto;
        }
        .ayar-hap-btn {
            background: #ffffff;
            color: #0d1f3c;
            border: 2px solid #3b8cff;
            border-radius: 999px;
            padding: 5px 12px;
            font-size: 13px;
            font-weight: bold;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            transition: all 0.2s ease;
            font-family: inherit;
        }
        .ayar-hap-btn:hover {
            background: #1f5fd1;
            color: #ffffff;
            transform: translateY(-1px);
        }

        /* KARANLIK (SİBER GECE) TEMASI */
        body.dark-theme {
            background-color: #050d1c !important;
            color: #e2e8f0 !important;
        }
        body.dark-theme header,
        body.dark-theme footer {
            background: rgba(11, 22, 44, 0.95) !important;
            border-color: #3b8cff !important;
            color: #e2e8f0 !important;
        }
        body.dark-theme header nav a {
            color: #e2e8f0 !important;
        }
        body.dark-theme header nav a:hover,
        body.dark-theme header nav a.aktif {
            background: #1f5fd1 !important;
            color: #ffffff !important;
        }
        body.dark-theme .ayar-hap-btn {
            background: #0f2142 !important;
            color: #93c5fd !important;
            border-color: #3b8cff !important;
        }
        body.dark-theme .ayar-hap-btn:hover {
            background: #1f5fd1 !important;
            color: #ffffff !important;
        }
        body.dark-theme .kart,
        body.dark-theme .sertifika,
        body.dark-theme .iletisim-kutu,
        body.dark-theme .form-kutu,
        body.dark-theme .hakkimda-kutu,
        body.dark-theme .kutu,
        body.dark-theme section.kart,
        body.dark-theme .bolum {
            background: rgba(11, 22, 44, 0.92) !important;
            border-color: #3b8cff !important;
            color: #e2e8f0 !important;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65) !important;
        }
        body.dark-theme h1,
        body.dark-theme h2,
        body.dark-theme h3,
        body.dark-theme strong,
        body.dark-theme label {
            color: #ffffff !important;
        }
        body.dark-theme p,
        body.dark-theme li,
        body.dark-theme span {
            color: #cbd5e1;
        }
        body.dark-theme .slogan {
            color: #60a5fa !important;
        }
        body.dark-theme .istatistik-hap {
            background: #0f2142 !important;
            border-color: #3b8cff !important;
        }
        body.dark-theme .ziyaret-sol {
            color: #e2e8f0 !important;
        }
        body.dark-theme .ziyaret-sayi {
            color: #60a5fa !important;
        }
        body.dark-theme .oy-btn {
            background: #162d59 !important;
            border-color: #3b8cff !important;
            color: #ffffff !important;
        }
        body.dark-theme .oy-btn.secili-like {
            background: #064e3b !important;
            border-color: #10b981 !important;
        }
        body.dark-theme .oy-btn.secili-dislike {
            background: #7f1d1d !important;
            border-color: #ef4444 !important;
        }
        body.dark-theme .filtre-btn {
            background: #0f2142 !important;
            color: #e2e8f0 !important;
            border-color: #3b8cff !important;
        }
        body.dark-theme .filtre-btn.aktif,
        body.dark-theme .filtre-btn:hover {
            background: #1f5fd1 !important;
            color: #ffffff !important;
        }
        body.dark-theme input,
        body.dark-theme textarea {
            background: #0f2142 !important;
            color: #ffffff !important;
            border-color: #3b8cff !important;
        }
        body.dark-theme input::placeholder,
        body.dark-theme textarea::placeholder {
            color: #94a3b8 !important;
        }
        body.dark-theme .sosyal a {
            background: #0f2142 !important;
            color: #60a5fa !important;
            border: 1.5px solid #3b8cff !important;
        }
        body.dark-theme .sosyal a:hover {
            background: #1f5fd1 !important;
            color: #ffffff !important;
        }

        /* CV Sayfası Karanlık Tema Desteği (Yazdırmada otomatik beyaza döner) */
        body.dark-theme .cv-sayfa {
            background: #0b162c !important;
            color: #e2e8f0 !important;
            border: 1px solid #3b8cff;
        }
        body.dark-theme .cv-bolum h2 {
            color: #60a5fa !important;
            border-bottom-color: #1e3a5f !important;
        }
        body.dark-theme .cv-metin,
        body.dark-theme .cv-madde .alt,
        body.dark-theme .cv-sertifika-item span {
            color: #cbd5e1 !important;
        }
        body.dark-theme .cv-yetenek-ust {
            color: #ffffff !important;
        }
        body.dark-theme .cv-bar {
            background: #1e3a5f !important;
        }
        body.dark-theme .btn-geri {
            background: #0f2142 !important;
            color: #ffffff !important;
        }

        @media print {
            body.dark-theme,
            body.dark-theme .cv-sayfa {
                background: #ffffff !important;
                color: #1e293b !important;
            }
            body.dark-theme h1, body.dark-theme h2, body.dark-theme h3, body.dark-theme strong,
            body.dark-theme p, body.dark-theme span, body.dark-theme div {
                color: #1e293b !important;
            }
        }
        @media (max-width: 650px) {
            header nav {
                flex-wrap: wrap;
                justify-content: center;
                gap: 6px;
            }
            .ayar-kontrol-grubu {
                margin-left: 0;
                margin-top: 4px;
            }
        }
    `;
    document.head.appendChild(stilEtiketi);

    // TR / EN Sözlük
    const sozluk = {
        tr: {
            nav_home: "Ana Sayfa",
            nav_about: "Hakkımda",
            nav_certs: "Sertifikalarım",
            nav_contact: "İletişim",
            footer_rights: "© Tüm Hakları Saklıdır.   |   Emirhan TOKUŞLU",
            home_slogan: "Öğrenen, Üreten, Keşfeden",
            home_bio: "Kod yazarak öğrenmeye, araştırmaya ve dijital dünyada yeni şeyler üretmeye devam ediyorum. Hakkımda, sertifikalarım ve iletişim sekmeleri üzerinden benimle ilgili her türlü detaya ulaşabilirsin.",
            home_cv_btn: "Otomatik CV Görüntüle / İndir",
            visit_prefix: "Bu siteyi",
            visit_suffix: "kişi ziyaret etti",
            cert_title: "Sertifika ve Rozetlerim",
            cert_search: "Sertifika adı veya kurum ara...",
            cert_all: "Tümü",
            about_title: "Hakkımda",
            about_skills: "Yeteneklerim",
            about_exp: "Deneyim",
            about_vol: "Gönüllü Çalışma",
            about_edu: "Eğitim",
            contact_title: "İletişim",
            contact_form_title: "Bana Mesaj Gönder",
            contact_name: "Adınız Soyadınız",
            contact_email: "E-Posta Adresiniz",
            contact_msg: "Mesajınız",
            contact_send: "Mesajı Gönder",
            cv_back: "Siteye Dön",
            cv_download: "PDF Olarak İndir / Yazdır",
            cv_about: "Hakkımda",
            cv_exp_vol: "Deneyim & Gönüllü Çalışma",
            cv_edu: "Eğitim",
            cv_skills: "Teknik Yetenekler",
            cv_certs: "Sertifikalar ve Eğitimler"
        },
        en: {
            nav_home: "Home",
            nav_about: "About",
            nav_certs: "Certificates",
            nav_contact: "Contact",
            footer_rights: "© All Rights Reserved.   |   Emirhan TOKUŞLU",
            home_slogan: "Learning, Creating, Exploring",
            home_bio: "I continue to learn by writing code, researching, and creating new things in the digital world. You can explore all details about me through the About, Certificates, and Contact sections.",
            home_cv_btn: "View / Download Auto CV",
            visit_prefix: "Visited by",
            visit_suffix: "people",
            cert_title: "My Certificates & Badges",
            cert_search: "Search certificate or institution...",
            cert_all: "All",
            about_title: "About Me",
            about_skills: "My Skills",
            about_exp: "Experience",
            about_vol: "Volunteering",
            about_edu: "Education",
            contact_title: "Contact",
            contact_form_title: "Send Me a Message",
            contact_name: "Full Name",
            contact_email: "Email Address",
            contact_msg: "Your Message",
            contact_send: "Send Message",
            cv_back: "Back to Site",
            cv_download: "Download / Print as PDF",
            cv_about: "About Me",
            cv_exp_vol: "Experience & Volunteering",
            cv_edu: "Education",
            cv_skills: "Technical Skills",
            cv_certs: "Certificates & Courses"
        }
    };

    function temayiUygula(tema) {
        aktifTema = tema;
        localStorage.setItem(STORAGE_TEMA, tema);
        document.body.classList.toggle("dark-theme", tema === "dark");
        const temaBtn = document.getElementById("temaDegistirBtn");
        if (temaBtn) {
            temaBtn.innerHTML = tema === "dark" ? "☀️" : "🌙";
            temaBtn.title = tema === "dark" ? "Aydınlık Mod" : "Karanlık Mod";
        }
    }

    function diliUygula(dil) {
        aktifDil = dil;
        localStorage.setItem(STORAGE_DIL, dil);
        document.documentElement.lang = dil;
        const t = sozluk[dil];

        const dilBtn = document.getElementById("dilDegistirBtn");
        if (dilBtn) {
            dilBtn.textContent = dil === "tr" ? "EN" : "TR";
            dilBtn.title = dil === "tr" ? "Switch to English" : "Türkçe'ye Geç";
        }

        // Üst Menü Linkleri
        document.querySelectorAll("header nav a").forEach(a => {
            const href = a.getAttribute("href") || "";
            if (href.includes("index.html")) a.textContent = t.nav_home;
            else if (href.includes("hakkimda.html")) a.textContent = t.nav_about;
            else if (href.includes("sertifika.html")) a.textContent = t.nav_certs;
            else if (href.includes("iletisim.html")) a.textContent = t.nav_contact;
        });

        // Footer
        const footerSpan = document.querySelector("footer span");
        if (footerSpan) footerSpan.textContent = t.footer_rights;

        // Ana Sayfa Elemanları
        const sloganEl = document.querySelector(".kart .slogan");
        if (sloganEl) sloganEl.textContent = t.home_slogan;

        const biyoEl = document.querySelectorAll(".kart p")[1];
        if (biyoEl && document.querySelector(".istatistik-hap")) biyoEl.textContent = t.home_bio;

        const cvBtn = document.querySelector(".cv-btn");
        if (cvBtn) cvBtn.innerHTML = `<i class="fas fa-file-pdf"></i> ${t.home_cv_btn}`;

        const ziyaretSol = document.querySelector(".ziyaret-sol span:last-child");
        const mevcutSayi = document.getElementById("ziyaretSayisiEl")?.textContent || "...";
        if (ziyaretSol) {
            ziyaretSol.innerHTML = `${t.visit_prefix} <span id="ziyaretSayisiEl" class="ziyaret-sayi">${mevcutSayi}</span> ${t.visit_suffix}`;
        }

        // Sertifikalar Sayfası
        const sertBaslik = document.querySelector(".sertifikalar h1");
        if (sertBaslik) sertBaslik.textContent = t.cert_title;

        const sertArama = document.getElementById("sertifikaArama");
        if (sertArama) sertArama.placeholder = t.cert_search;

        const tumuBtn = document.querySelector('.filtre-btn[data-kurum="TÜMÜ"]');
        if (tumuBtn) {
            tumuBtn.textContent = tumuBtn.textContent.replace(/^Tümü|^All/, t.cert_all);
        }

        // Hakkımda & İletişim Başlıkları
        document.querySelectorAll("main h1, main h2").forEach(h => {
            const metin = h.textContent.trim();
            if (["Hakkımda", "About Me"].includes(metin)) h.textContent = t.about_title;
            if (["Yeteneklerim", "My Skills"].includes(metin)) h.textContent = t.about_skills;
            if (["Deneyim", "Experience"].includes(metin)) h.textContent = t.about_exp;
            if (["Gönüllü Çalışma", "Volunteering"].includes(metin)) h.textContent = t.about_vol;
            if (["Eğitim", "Education"].includes(metin)) h.textContent = t.about_edu;
            if (["İletişim", "Contact"].includes(metin)) h.textContent = t.contact_title;
            if (["Bana Mesaj Gönder", "Send Me a Message"].includes(metin)) h.textContent = t.contact_form_title;
        });

        // İletişim Formu Alanları
        const adInp = document.querySelector('input[name="ad"], #adInput, #isim');
        if (adInp) adInp.placeholder = t.contact_name;
        const mailInp = document.querySelector('input[type="email"]');
        if (mailInp) mailInp.placeholder = t.contact_email;
        const msgInp = document.querySelector("textarea");
        if (msgInp) msgInp.placeholder = t.contact_msg;
        const gonderBtn = document.querySelector('form button[type="submit"]');
        if (gonderBtn && !document.querySelector(".cv-sayfa")) {
            gonderBtn.innerHTML = `<i class="fas fa-paper-plane"></i> ${t.contact_send}`;
        }

        // CV Sayfası Elemanları
        const cvGeri = document.querySelector(".btn-geri");
        if (cvGeri) cvGeri.innerHTML = `<i class="fas fa-arrow-left"></i> ${t.cv_back}`;
        const cvIndir = document.querySelector(".btn-indir");
        if (cvIndir) cvIndir.innerHTML = `<i class="fas fa-download"></i> ${t.cv_download}`;
        const cvSlogan = document.getElementById("cvSlogan");
        if (cvSlogan) cvSlogan.textContent = t.home_slogan;

        document.querySelectorAll(".cv-bolum h2").forEach(h2 => {
            const raw = h2.textContent.trim();
            if (raw.startsWith("Hakkımda") || raw.startsWith("About")) h2.textContent = t.cv_about;
            else if (raw.startsWith("Deneyim") || raw.startsWith("Experience")) h2.textContent = t.cv_exp_vol;
            else if (raw.startsWith("Eğitim") || raw.startsWith("Education")) h2.textContent = t.cv_edu;
            else if (raw.startsWith("Teknik Yetenekler") || raw.startsWith("Technical Skills")) h2.textContent = t.cv_skills;
            else if (raw.startsWith("Sertifikalar") || raw.startsWith("Certificates")) {
                const sayi = document.getElementById("cvSertifikaSayisi")?.textContent || "18";
                h2.innerHTML = `${t.cv_certs} (<span id="cvSertifikaSayisi">${sayi}</span>)`;
            }
        });
    }

    function kontrolleriYerlestir() {
        const hedefAlan = document.querySelector("header nav") || document.querySelector(".ust-kontrol");
        if (!hedefAlan || document.getElementById("ayarKontrolGrubu")) return;

        const grup = document.createElement("div");
        grup.id = "ayarKontrolGrubu";
        grup.className = "ayar-kontrol-grubu";
        grup.innerHTML = `
            <button type="button" id="temaDegistirBtn" class="ayar-hap-btn">🌙</button>
            <button type="button" id="dilDegistirBtn" class="ayar-hap-btn">EN</button>
        `;
        hedefAlan.appendChild(grup);

        document.getElementById("temaDegistirBtn").addEventListener("click", () => {
            temayiUygula(aktifTema === "light" ? "dark" : "light");
        });

        document.getElementById("dilDegistirBtn").addEventListener("click", () => {
            diliUygula(aktifDil === "tr" ? "en" : "tr");
        });

        temayiUygula(aktifTema);
        diliUygula(aktifDil);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", kontrolleriYerlestir);
    } else {
        kontrolleriYerlestir();
    }
})();
