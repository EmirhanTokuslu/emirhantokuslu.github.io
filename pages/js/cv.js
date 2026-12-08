const dilBtn = document.getElementById("dilDegistirBtn");
const pdfBtn = document.getElementById("pdfIndirBtn");

const PDF_DOSYALARI = {
    tr: { yol: "../files/Emirhan-Tokuslu-CV.pdf", ad: "Emirhan-Tokuslu-CV.pdf" },
    en: { yol: "../files/Emirhan-Tokuslu-CV-EN.pdf", ad: "Emirhan-Tokuslu-CV-EN.pdf" }
};

let dinamikHakkimda = null;
let dinamikSertifikalar = null;
let dinamikProfil = null;
let enAktif = false;

function htmlKacis(metin) {
    return String(metin ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function guvenliYuzde(deger) {
    const sayi = Number(deger);
    if (!Number.isFinite(sayi)) return 0;
    return Math.max(0, Math.min(100, Math.round(sayi)));
}

function metinParagraflara(metin) {
    const ham = String(metin ?? "").trim();
    if (!ham) return [];
    return ham.split(/\n\s*\n|\n/).map(s => s.trim()).filter(Boolean);
}

function metaAyarla(secici, deger) {
    const el = document.querySelector(secici);
    if (el) el.setAttribute("content", deger);
}

const YETENEK_INGILIZCE = {
    "html": "HTML",
    "css": "CSS",
    "python": "Python",
    "c#": "C#",
    "robotik kodlama": "Robotics Coding",
    "office programları": "Office Applications",
    "office uygulamaları": "Office Applications",
    "donanım bilgisi": "Hardware Knowledge",
    "donanım ve teknik destek": "Hardware & Technical Support"
};

function yetenekAdi(ad, ingilizce) {
    const temiz = String(ad ?? "").trim();
    if (!ingilizce) return temiz;
    return YETENEK_INGILIZCE[temiz.toLocaleLowerCase("tr")] || temiz;
}

// Statik HTML'deki sertifika kartlarının data-en çevirilerini, dinamik veri
// çizilmeden önce yakala; böylece EN modunda hem güncel veri hem de İngilizce ad görünür.
const STATIK_SERTIFIKA_INGILIZCE = (() => {
    const harita = new Map();
    document.querySelectorAll(".sertifika-izgara .sertifika-oge").forEach((oge) => {
        const adEl = oge.querySelector(".sertifika-ad");
        const kurumEl = oge.querySelector(".sertifika-kurum");
        const adTr = adEl?.textContent.trim();
        const adEn = adEl?.dataset.en;
        if (!adTr || !adEn) return;
        harita.set(adTr, {
            ad: adEn,
            kurumTr: kurumEl?.textContent.trim() || "",
            kurumEn: kurumEl?.dataset.en || kurumEl?.textContent.trim() || ""
        });
    });
    return harita;
})();

function sertifikaCevir(s, ingilizce) {
    const ad = String(s.ad ?? "");
    const kurum = String(s.kurum ?? "");
    if (!ingilizce) return { ad, kurum };
    const kayit = STATIK_SERTIFIKA_INGILIZCE.get(ad.trim());
    if (!kayit) return { ad, kurum };
    return {
        ad: kayit.ad,
        kurum: kurum.trim() === kayit.kurumTr ? kayit.kurumEn : kurum
    };
}

function dilUygula(enAktifMi) {
    document.documentElement.lang = enAktifMi ? "en" : "tr";
    dilBtn.setAttribute("aria-pressed", String(enAktifMi));
    document.getElementById("dilAciklama").textContent = enAktifMi ? " Change language" : " Dil değiştir";

    const baslik = enAktifMi ? "Resume | Emirhan Tokuşlu" : "Özgeçmiş | Emirhan Tokuşlu";
    const aciklama = enAktifMi
        ? "Emirhan Tokuşlu's resume: computer programming student, BT inventory management and technical support experience, certifications and contact information."
        : "Emirhan Tokuşlu özgeçmiş (CV): Bilgisayar Programcılığı öğrencisi, BT envanter yönetimi ve teknik destek deneyimleri, sertifikalar ve iletişim bilgileri.";

    document.title = baslik;
    metaAyarla('meta[name="description"]', aciklama);
    metaAyarla('meta[property="og:title"]', baslik);
    metaAyarla('meta[property="og:description"]', aciklama);
    metaAyarla('meta[name="twitter:title"]', baslik);
    metaAyarla('meta[name="twitter:description"]', aciklama);
    metaAyarla('meta[property="og:locale"]', enAktifMi ? "en_US" : "tr_TR");
    metaAyarla('meta[property="og:image:alt"]', enAktifMi ? "Emirhan Tokuşlu - Resume" : "Emirhan Tokuşlu - Özgeçmiş");

    try {
        const url = new URL(location.href);
        if (enAktifMi) url.searchParams.set("lang", "en");
        else url.searchParams.delete("lang");
        history.replaceState(null, "", url.pathname + url.search + url.hash);
        metaAyarla('meta[property="og:url"]', url.href);
    } catch (_) {}

    document.querySelector("#siteyeDonBtn span").textContent = enAktifMi ? "Back to Site" : "Siteye Dön";
    document.querySelector("#pdfIndirBtn span").textContent = enAktifMi ? "Download CV (PDF)" : "CV İndir (PDF)";
    dilBtn.querySelector("span").textContent = enAktifMi ? "Türkçe (TR)" : "English (EN)";

    const pdf = enAktifMi ? PDF_DOSYALARI.en : PDF_DOSYALARI.tr;
    pdfBtn.href = pdf.yol;
    pdfBtn.setAttribute("download", pdf.ad);

    document.getElementById("cvSlogan").textContent = enAktifMi
        ? "Learning, Building, Exploring"
        : (dinamikProfil?.slogan || "Öğrenen, Üreten, Keşfeden");

    document.getElementById("baslikHakkimda").textContent = enAktifMi ? "ABOUT ME" : "HAKKIMDA";
    const varsayilanHakkimdaTR = `<p>Bilişim teknolojilerine olan tutkumu, Dündar Uçar MTAL'deki eğitimimle temellendirip LC Waikiki BT departmanındaki envanter ve sistem yönetimi tecrübemle sahaya taşıdım. Kurumsal süreçlerde, özellikle donanım lojistiği ve mağaza operasyonları konularında edindiğim bu pratik deneyimin ardından, şimdi kariyer yolculuğuma Burdur Mehmet Akif Ersoy Üniversitesi Bilgisayar Programcılığı bölümünde devam ediyorum.</p>
           <p>Ana hedefim; yazılım geliştirme ve sistem yönetimi alanlarında derinleşerek yenilikçi, sürdürülebilir ve pratik teknolojik çözümler üretmek. Dijital dünyanın dinamiklerine uyum sağlamak için sürekli öğreniyor ve profesyonel ağımı genişletiyorum.</p>`;
    const varsayilanHakkimdaEN = `<p>I built my passion for information technologies on my education at Dündar Uçar MTAL and carried it into practice through inventory and system management experience in LC Waikiki's IT department. After gaining hands-on experience in corporate processes—especially hardware logistics and store operations—I am now continuing my career journey in Computer Programming at Burdur Mehmet Akif Ersoy University.</p>
           <p>My main goal is to deepen my expertise in software development and system administration to build innovative, sustainable, and practical technology solutions. I keep learning continuously and expanding my professional network to adapt to the dynamics of the digital world.</p>`;

    if (enAktifMi) {
        document.getElementById("hakkimdaIcerik").innerHTML = varsayilanHakkimdaEN;
    } else if (dinamikHakkimda?.yazi) {
        const paragraflar = metinParagraflara(dinamikHakkimda.yazi);
        document.getElementById("hakkimdaIcerik").innerHTML = paragraflar.length
            ? paragraflar.map(p => `<p>${htmlKacis(p).replace(/\n/g, "<br>")}</p>`).join("")
            : varsayilanHakkimdaTR;
    } else {
        document.getElementById("hakkimdaIcerik").innerHTML = varsayilanHakkimdaTR;
    }

    document.getElementById("baslikDeneyim").textContent = enAktifMi
        ? "EXPERIENCE & VOLUNTEERING"
        : "DENEYİM & GÖNÜLLÜ ÇALIŞMA";
    document.getElementById("baslikEgitim").textContent = enAktifMi ? "EDUCATION" : "EĞİTİM";
    document.getElementById("baslikYetenek").textContent = enAktifMi ? "TECHNICAL SKILLS" : "TEKNİK YETENEKLER";
    const sertifikaAdet = (Array.isArray(dinamikSertifikalar) && dinamikSertifikalar.length > 0)
        ? dinamikSertifikalar.length
        : document.querySelectorAll(".sertifika-izgara .sertifika-oge").length;
    document.getElementById("baslikSertifikalar").textContent =
        `${enAktifMi ? "CERTIFICATIONS & TRAININGS" : "SERTİFİKALAR VE EĞİTİMLER"} (${sertifikaAdet})`;

    if (dinamikProfil?.ad) {
        document.querySelector(".kimlik-bilgi h1").textContent = dinamikProfil.ad;
        const foto = document.querySelector(".profil-foto");
        if (foto) foto.alt = dinamikProfil.ad;
    }

    if (dinamikHakkimda?.yetenekler?.length) {
        const liste = dinamikHakkimda.yetenekler;
        const grid = document.querySelector(".yetenek-izgara");
        if (grid) {
            grid.innerHTML = liste.map(y => {
                const ad = htmlKacis(yetenekAdi(y.ad, enAktifMi));
                const yuzde = guvenliYuzde(y.yuzde);
                const yuzdeEtiket = enAktifMi ? `${yuzde}%` : `%${yuzde}`;
                return `
                    <div class="yetenek-oge">
                        <div class="yetenek-ust"><span>${ad}</span><span>${yuzdeEtiket}</span></div>
                        <div class="cubuk-arka"><div class="cubuk-dolu" style="width: ${yuzde}%;"></div></div>
                    </div>`;
            }).join("");
        }
    }

    if (!enAktifMi && dinamikHakkimda?.gonullu?.length) {
        const gonullu = dinamikHakkimda.gonullu[0];
        if (gonullu) {
            document.getElementById("gonullu1Baslik").textContent = gonullu.rol || "Mobile App Beta Tester (Gönüllü Çalışma)";
            document.getElementById("gonullu1Kurum").textContent = gonullu.kurum || "GoDork (Tuncay Erol) · Bilim ve Teknoloji";
            document.getElementById("gonullu1Tarih").textContent = gonullu.tarih || "Oca 2026 · 1 ay";
            document.getElementById("gonullu1Aciklama").textContent = gonullu.aciklama || "Uygulamanın yayın öncesi hatalarını tespit ederek daha kararlı ve kullanıcı dostu hale gelmesine katkı sağlamak.";
        }
    }

    if (enAktifMi) {
        document.getElementById("deneyim1Baslik").textContent = "IT Inventory Management Intern";
        document.getElementById("deneyim1Kurum").textContent = "LC Waikiki · Intern (Istanbul · On-site)";
        document.getElementById("deneyim1Tarih").textContent = "Sep 2025 - Jun 2026";
        document.getElementById("deneyim1Aciklama").textContent = "Corporate IT inventory management, hardware logistics, and technical support for store system operations.";
        document.getElementById("gonullu1Baslik").textContent = "Mobile App Beta Tester (Volunteering)";
        document.getElementById("gonullu1Kurum").textContent = "GoDork (Tuncay Erol) · Science and Technology";
        document.getElementById("gonullu1Tarih").textContent = "Jan 2026 · 1 mo";
        document.getElementById("gonullu1Aciklama").textContent = "Identifying pre-release issues to help make the application more stable and user-friendly.";
        document.getElementById("egitim1Kurum").textContent = "Mehmet Akif Ersoy University";
        document.getElementById("egitim1Bolum").textContent = "Computer Programming (Associate Degree)";
        document.getElementById("egitim1Tarih").textContent = "Sep 2026 - Jun 2028";
        document.getElementById("egitim2Kurum").textContent = "Dündar Uçar Vocational and Technical Anatolian High School";
        document.getElementById("egitim2Bolum").textContent = "Information Technologies";
        document.getElementById("egitim2Tarih").textContent = "Sep 2022 - Jun 2026";
    } else {
        document.getElementById("deneyim1Baslik").textContent = "BT Envanter Yönetimi Stajyeri";
        document.getElementById("deneyim1Kurum").textContent = "LC Waikiki · Stajyer (İstanbul · Ofiste)";
        document.getElementById("deneyim1Tarih").textContent = "Eyl 2025 - Haz 2026";
        document.getElementById("deneyim1Aciklama").textContent = "Kurumsal BT envanter yönetimi, donanım lojistiği ve mağaza sistem operasyonlarına teknik destek.";
        if (!(dinamikHakkimda?.gonullu?.length)) {
            document.getElementById("gonullu1Baslik").textContent = "Mobile App Beta Tester (Gönüllü Çalışma)";
            document.getElementById("gonullu1Kurum").textContent = "GoDork (Tuncay Erol) · Bilim ve Teknoloji";
            document.getElementById("gonullu1Tarih").textContent = "Oca 2026 · 1 ay";
            document.getElementById("gonullu1Aciklama").textContent = "Uygulamanın yayın öncesi hatalarını tespit ederek daha kararlı ve kullanıcı dostu hale gelmesine katkı sağlamak.";
        }
        document.getElementById("egitim1Kurum").textContent = "Mehmet Akif Ersoy Üniversitesi";
        document.getElementById("egitim1Bolum").textContent = "Bilgisayar Programcılığı (Computer Programming)";
        document.getElementById("egitim1Tarih").textContent = "Eyl 2026 - Haz 2028";
        document.getElementById("egitim2Kurum").textContent = "Dündar Uçar Mesleki ve Teknik Anadolu Lisesi";
        document.getElementById("egitim2Bolum").textContent = "Bilişim Teknolojileri (Information Technologies)";
        document.getElementById("egitim2Tarih").textContent = "Eyl 2022 - Haz 2026";
    }

    const yetenekRobotik = document.getElementById("yetenekRobotik");
    const yetenekOffice = document.getElementById("yetenekOffice");
    const yetenekDonanimBilgi = document.getElementById("yetenekDonanimBilgi");
    const yetenekDonanimDestek = document.getElementById("yetenekDonanimDestek");
    if (yetenekRobotik) yetenekRobotik.textContent = enAktifMi ? "Robotics Coding" : "Robotik Kodlama";
    if (yetenekOffice) yetenekOffice.textContent = enAktifMi ? "Office Applications" : "Office Uygulamaları";
    if (yetenekDonanimBilgi) yetenekDonanimBilgi.textContent = enAktifMi ? "Hardware Knowledge" : "Donanım Bilgisi";
    if (yetenekDonanimDestek) yetenekDonanimDestek.textContent = enAktifMi ? "Hardware & Technical Support" : "Donanım ve Teknik Destek";

    document.querySelectorAll(".yetenek-ust span:last-child").forEach((el) => {
        const m = el.textContent.trim().match(/^%?(\d+)%?$/);
        if (m) el.textContent = enAktifMi ? m[1] + "%" : "%" + m[1];
    });

    document.querySelectorAll("[data-en]").forEach((el) => {
        if (!el.dataset.tr) el.dataset.tr = el.textContent.trim();
        el.textContent = enAktifMi ? el.dataset.en : el.dataset.tr;
    });

    if (Array.isArray(dinamikSertifikalar) && dinamikSertifikalar.length > 0) {
        const grid = document.querySelector(".sertifika-izgara");
        if (grid) {
            grid.innerHTML = dinamikSertifikalar.map(s => {
                const ceviri = sertifikaCevir(s, enAktifMi);
                const ad = htmlKacis(ceviri.ad);
                const kurum = htmlKacis(ceviri.kurum);
                return `
                    <div class="sertifika-oge">
                        <div class="sertifika-ad">${ad}</div>
                        <div class="sertifika-kurum">${kurum}</div>
                    </div>`;
            }).join("");
        }
    }
}

dilBtn.addEventListener("click", () => {
    enAktif = !enAktif;
    dilUygula(enAktif);
});

const istenenDil = new URLSearchParams(location.search).get("lang");
if (istenenDil && istenenDil.toLowerCase().startsWith("en")) {
    enAktif = true;
}
dilUygula(enAktif);

(async () => {
    try {
        const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
        const { getFirestore, doc, getDoc, collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");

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

        const [profilSnap, hakkimdaSnap, sertifikaSnap] = await Promise.all([
            getDoc(doc(db, "ayarlar", "profil")),
            getDoc(doc(db, "ayarlar", "hakkimda")),
            getDocs(collection(db, "sertifikalar"))
        ]);

        if (profilSnap.exists()) dinamikProfil = profilSnap.data();
        if (hakkimdaSnap.exists()) dinamikHakkimda = hakkimdaSnap.data();

        const sertifikalar = [];
        sertifikaSnap.forEach(d => {
            const v = d.data();
            if (v && v.ad) sertifikalar.push(v);
        });
        if (sertifikalar.length > 0) {
            // "sira" alanı olmayan eski belgeleri de koru; sıralamayı istemci tarafında yap.
            sertifikalar.sort((a, b) => (Number(b.sira) || 0) - (Number(a.sira) || 0));
            dinamikSertifikalar = sertifikalar;
        }

        // Veri yüklendikten sonra aktif dile göre yeniden çiz (EN modunda da dinamik veri görünsün).
        dilUygula(enAktif);
    } catch (err) {
        console.error("CV dinamik verileri yuklenemedi:", err);
    }
})();
