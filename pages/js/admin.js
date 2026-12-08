(async () => {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, setPersistence, inMemoryPersistence, getMultiFactorResolver, TotpMultiFactorGenerator } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    const { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, setDoc, getDoc, query, orderBy } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js");
        
        
        

        const firebaseConfig = {
            apiKey: "AIzaSyDY_soZQse8ith1FsnYiNacIw8-ZZR8d9M",
            authDomain: "emirhantokuslu-site.firebaseapp.com",
            projectId: "emirhantokuslu-site",
            storageBucket: "emirhantokuslu-site.firebasestorage.app",
            messagingSenderId: "299389885388",
            appId: "1:299389885388:web:a1bdeda87a9f013fd55b69"
        };

        // Google Cloud Fraud Defense (reCAPTCHA Enterprise) Site Key[cite: 4]
        const APP_CHECK_SITE_KEY = "6LdV9z0uAAAAABVJ7HDrC-gvKbAlyXT-m-fdNm-H";

        // Firestore'dan gelen metinleri HTML'e basmadan önce kaçışlar.
        function htmlKacis(metin) {
            return String(metin ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        }

        // Sadece http/https adreslerine izin verir; javascript: gibi şemaları engeller.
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

        // Aramada I/ı/İ harf farklarını da aynı sayar (örn. "ibm" araması "IBM"i de bulur).
        function aramaNormalize(metin) {
            return String(metin ?? "")
                .replace(/İ/g, "i")
                .replace(/I/g, "i")
                .replace(/ı/g, "i")
                .toLocaleLowerCase("tr");
        }

        // Eski Türkçe/özel karakterli görsel adlarını yeni ASCII adlarına çevirir.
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

        const girisEkrani = document.getElementById("girisEkrani");
        const yonetimAlani = document.getElementById("yonetimAlani");
        const cikisBtn = document.getElementById("cikisBtn");
        const cokluSekmeUyarisi = document.getElementById("cokluSekmeUyarisi");
        const oturumuDevralBtn = document.getElementById("oturumuDevralBtn");
        const mfaForm = document.getElementById("mfaDogrulamaFormu");
        let mfaResolver = null;
        let tumSertifikalar = [];
        let sekmeKilitliMi = false;
        let silinecekHedef = null;
        let kaydedilmemisDegisiklikVar = false;

        // 3 tıklama tetikleyici (gizlilik katmanı korunur; asıl güvenlik Firebase Auth + Firestore kurallarındadır)
        let gizliTikSayaci = 0;
        let gizliTikZamanlayici = null;
        function ucTikTetikle() {
            gizliTikSayaci += 1;
            clearTimeout(gizliTikZamanlayici);
            gizliTikZamanlayici = setTimeout(() => { gizliTikSayaci = 0; }, 1200);
            if (gizliTikSayaci >= 3) {
                gizliTikSayaci = 0;
                const emailEl = document.getElementById("emailInput");
                if (emailEl && girisEkrani.style.display !== "none") {
                    emailEl.focus();
                }
            }
        }
        document.getElementById("adminFooterTetik").addEventListener("click", ucTikTetikle);
        document.getElementById("panelBaslikTetik").addEventListener("click", ucTikTetikle);

        // Brute-force / hızlı tekrar deneme koruması (istemci tarafı ek önlemi)
        const MAX_HATALI_GIRIS = 5;
        const KİLİT_SURESI_MS = 60 * 1000;
        function girisKilidiKalanSn() {
            const kilitBitis = Number(sessionStorage.getItem("emirhan_giris_kilit_bitis") || 0);
            const kalan = kilitBitis - Date.now();
            return kalan > 0 ? Math.ceil(kalan / 1000) : 0;
        }
        function hataliGirisKaydet() {
            const mevcut = Number(sessionStorage.getItem("emirhan_hatali_giris") || 0) + 1;
            sessionStorage.setItem("emirhan_hatali_giris", String(mevcut));
            if (mevcut >= MAX_HATALI_GIRIS) {
                sessionStorage.setItem("emirhan_giris_kilit_bitis", String(Date.now() + KİLİT_SURESI_MS));
                sessionStorage.setItem("emirhan_hatali_giris", "0");
            }
        }
        function basariliGirisTemizle() {
            sessionStorage.removeItem("emirhan_hatali_giris");
            sessionStorage.removeItem("emirhan_giris_kilit_bitis");
        }

        const sekmeId = Date.now() + "-" + Math.random().toString(36).slice(2);
        let kanal = null;
        try {
            if ("BroadcastChannel" in window) {
                kanal = new BroadcastChannel("emirhan_admin_tek_sekme");
            }
        } catch (_) {}
        let kalpAtisi;

        const app = initializeApp(firebaseConfig);
        if (APP_CHECK_SITE_KEY && location.protocol !== "file:") {
            try {
                initializeAppCheck(app, {
                    provider: new ReCaptchaEnterpriseProvider(APP_CHECK_SITE_KEY),
                    isTokenAutoRefreshEnabled: true
                });
            } catch (e) {
                console.warn("App Check başlatılamadı:", e);
            }
        }

        const auth = getAuth(app);
        const db = getFirestore(app);

        setPersistence(auth, inMemoryPersistence).catch(() => {});

        function degisiklikIsaretle() {
            kaydedilmemisDegisiklikVar = true;
        }

        function degisiklikTemizle() {
            kaydedilmemisDegisiklikVar = false;
        }

        document.getElementById("profilFormu").addEventListener("input", degisiklikIsaretle);
        document.getElementById("profilFormu").addEventListener("change", degisiklikIsaretle);
        document.getElementById("hakkimdaFormu").addEventListener("input", degisiklikIsaretle);
        document.getElementById("hakkimdaFormu").addEventListener("change", degisiklikIsaretle);

        document.getElementById("siteyeDonLink").addEventListener("click", (e) => {
            if (kaydedilmemisDegisiklikVar) {
                const onay = confirm("Profil veya Hakkımda alanında kaydedilmemiş değişiklikler var. Kaydetmeden siteden ayrılmak istediğine emin misin?");
                if (!onay) {
                    e.preventDefault();
                }
            }
        });

        function oturumuAnindaKapat() {
            if (auth.currentUser) {
                signOut(auth).catch(() => {});
            }
        }

        window.addEventListener("beforeunload", (e) => {
            if (kaydedilmemisDegisiklikVar) {
                e.preventDefault();
                e.returnValue = "";
            }
            try {
                if (localStorage.getItem("emirhan_admin_aktif_id") === sekmeId) {
                    localStorage.removeItem("emirhan_admin_aktif_id");
                    localStorage.removeItem("emirhan_admin_aktif_zaman");
                }
            } catch (_) {}
            oturumuAnindaKapat();
        });

        window.addEventListener("pagehide", oturumuAnindaKapat);

        const HAREKETSIZLIK_SURESI_MS = 10 * 60 * 1000;
        let hareketsizlikSayaci = null;

        function hareketsizlikSayaciniSifirla() {
            clearTimeout(hareketsizlikSayaci);
            if (!auth.currentUser) return;
            hareketsizlikSayaci = setTimeout(async () => {
                await signOut(auth);
                const hataEl = document.getElementById("girisHata");
                if (hataEl) {
                    hataEl.textContent = "10 dakika işlem yapılmadığı için oturumunuz güvenlik amacıyla kapatıldı.";
                    hataEl.style.display = "block";
                }
            }, HAREKETSIZLIK_SURESI_MS);
        }

        ["mousemove", "keydown", "click", "touchstart", "scroll"].forEach(olay => {
            window.addEventListener(olay, hareketsizlikSayaciniSifirla, { passive: true });
        });

        function aktifSekmeVarMi() {
            try {
                const sonSinyal = Number(localStorage.getItem("emirhan_admin_aktif_zaman") || 0);
                const aktifId = localStorage.getItem("emirhan_admin_aktif_id");
                return Boolean(aktifId && aktifId !== sekmeId && (Date.now() - sonSinyal < 3500));
            } catch (_) {
                return false;
            }
        }

        function sekmeKilidiniBaslat() {
            sekmeKilitliMi = false;
            cokluSekmeUyarisi.style.display = "none";
            try {
                localStorage.setItem("emirhan_admin_aktif_id", sekmeId);
                localStorage.setItem("emirhan_admin_aktif_zaman", Date.now().toString());
            } catch (_) {}
            try {
                if (kanal) kanal.postMessage({ tip: "YENI_AKTIF_SEKME", id: sekmeId });
            } catch (_) {}

            clearInterval(kalpAtisi);
            kalpAtisi = setInterval(() => {
                if (!sekmeKilitliMi) {
                    try {
                        localStorage.setItem("emirhan_admin_aktif_id", sekmeId);
                        localStorage.setItem("emirhan_admin_aktif_zaman", Date.now().toString());
                    } catch (_) {}
                }
            }, 1000);
        }

        function sekmeyiEngelle() {
            sekmeKilitliMi = true;
            clearInterval(kalpAtisi);
            girisEkrani.style.display = "none";
            yonetimAlani.style.display = "none";
            cikisBtn.style.display = "none";
            cokluSekmeUyarisi.style.display = "block";
        }

        if (kanal) {
            kanal.onmessage = (e) => {
                if (e.data && e.data.tip === "YENI_AKTIF_SEKME" && e.data.id !== sekmeId) {
                    sekmeyiEngelle();
                }
            };
        }

        oturumuDevralBtn.addEventListener("click", () => {
            sekmeKilidiniBaslat();
            location.reload();
        });

        if (aktifSekmeVarMi()) {
            sekmeyiEngelle();
        } else {
            sekmeKilidiniBaslat();
        }

        function bildirimGoster(mesaj, tur = "basari") {
            const el = document.getElementById("genelBildirim");
            el.textContent = mesaj;
            el.className = `bildirim ${tur}`;
            el.style.display = "block";
            setTimeout(() => { el.style.display = "none"; }, 3500);
        }

        onAuthStateChanged(auth, (user) => {
            if (sekmeKilitliMi) return;
            if (user) {
                basariliGirisTemizle();
                mfaForm.style.display = "none";
                mfaResolver = null;
                girisEkrani.style.display = "none";
                yonetimAlani.style.display = "flex";
                cikisBtn.style.display = "inline-flex";
                hareketsizlikSayaciniSifirla();
                sertifikalariYukle();
                profiliYukle();
                hakkimdaYukle();
                mesajlariYukle();
            } else {
                clearTimeout(hareketsizlikSayaci);
                girisEkrani.style.display = "block";
                yonetimAlani.style.display = "none";
                cikisBtn.style.display = "none";
            }
        });

        const dosyaModuUyarisi = () => {
            const hataEl = document.getElementById("girisHata");
            hataEl.className = "bildirim hata";
            hataEl.innerHTML = "Yönetim paneline <strong>file://</strong> üzerinden giriş yapılamaz. Proje klasöründeki <strong>admin-baslat.bat</strong> dosyasını çalıştırıp açılan adresten giriş yapın.";
            hataEl.style.display = "block";
        };

        if (location.protocol === "file:") {
            dosyaModuUyarisi();
        }

        document.getElementById("girisFormu").addEventListener("submit", async (e) => {
            e.preventDefault();
            const hataEl = document.getElementById("girisHata");
            if (location.protocol === "file:") {
                dosyaModuUyarisi();
                return;
            }
            const kalanSn = girisKilidiKalanSn();
            if (kalanSn > 0) {
                hataEl.textContent = `Çok fazla hatalı deneme yapıldı. Lütfen ${kalanSn} saniye bekleyin.`;
                hataEl.style.display = "block";
                return;
            }

            const email = document.getElementById("emailInput").value.trim();
            const sifre = document.getElementById("sifreInput").value;
            try {
                await setPersistence(auth, inMemoryPersistence);
                await signInWithEmailAndPassword(auth, email, sifre);
                hataEl.style.display = "none";
                document.getElementById("girisFormu").reset();
            } catch (err) {
                if (err?.code === "auth/multi-factor-auth-required") {
                    mfaResolver = getMultiFactorResolver(auth, err);
                    mfaForm.style.display = "block";
                    hataEl.textContent = "2FA etkin: Lütfen doğrulayıcı uygulamanızdaki kodu girin.";
                    hataEl.className = "bildirim basari";
                    hataEl.style.display = "block";
                    document.getElementById("mfaKodInput").focus();
                    return;
                }
                hataliGirisKaydet();
                hataEl.className = "bildirim hata";
                const girisHatalari = {
                    "auth/invalid-email": "Geçersiz e-posta adresi girdiniz.",
                    "auth/user-not-found": "Hatalı e-posta veya şifre!",
                    "auth/wrong-password": "Hatalı e-posta veya şifre!",
                    "auth/invalid-credential": "Hatalı e-posta veya şifre!",
                    "auth/user-disabled": "Bu hesap devre dışı bırakılmış.",
                    "auth/too-many-requests": "Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.",
                    "auth/network-request-failed": "Ağ bağlantısı kurulamadı. İnternet bağlantınızı kontrol edin.",
                    "auth/unauthorized-domain": "Bu alan adı Firebase Authentication'da yetkili değil. Firebase Console > Authentication > Settings > Authorized domains bölümüne ekleyin.",
                    "auth/operation-not-allowed": "E-posta/şifre ile giriş etkin değil. Firebase Console > Authentication > Sign-in method bölümünden açın."
                };
                hataEl.textContent = girisHatalari[err?.code]
                    || `Giriş başarısız (${err?.code || "bilinmeyen hata"}).`;
                hataEl.style.display = "block";
            }
        });

        mfaForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const hataEl = document.getElementById("girisHata");
            if (!mfaResolver) return;

            const kod = document.getElementById("mfaKodInput").value.trim();
            const totpHint = mfaResolver.hints.find(
                h => h.factorId === TotpMultiFactorGenerator.FACTOR_ID
            );

            try {
                if (!totpHint) {
                    throw new Error("Desteklenmeyen 2FA yöntemi");
                }
                const assertion = TotpMultiFactorGenerator.assertionForSignIn(totpHint.uid, kod);
                await mfaResolver.resolveSignIn(assertion);
                mfaResolver = null;
                mfaForm.reset();
                mfaForm.style.display = "none";
                document.getElementById("girisFormu").reset();
            } catch (err) {
                hataEl.className = "bildirim hata";
                hataEl.textContent = "2FA doğrulama kodu geçersiz!";
                hataEl.style.display = "block";
            }
        });

        cikisBtn.addEventListener("click", () => signOut(auth));

        const sekmeHaritasi = {
            sertifikalarSekmesi: "grid",
            profilSekmesi: "block",
            hakkimdaSekmesi: "block",
            mesajlarSekmesi: "block"
        };

        document.querySelectorAll(".sekme-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".sekme-btn").forEach(b => b.classList.remove("aktif"));
                btn.classList.add("aktif");
                Object.keys(sekmeHaritasi).forEach(id => {
                    document.getElementById(id).style.display = (btn.dataset.sekme === id) ? sekmeHaritasi[id] : "none";
                });
            });
        });

        async function sertifikalariYukle() {
            try {
                // orderBy("sira") kullanmak, "sira" alanı olmayan eski belgeleri gizler.
                // Bu yüzden tüm belgeleri çekip sıralamayı istemci tarafında yapıyoruz.
                const snapshot = await getDocs(collection(db, "sertifikalar"));
                tumSertifikalar = [];
                snapshot.forEach(doc => tumSertifikalar.push({ id: doc.id, ...doc.data(), gorsel: gorselYoluDuzelt(doc.data().gorsel || "") }));
                tumSertifikalar.sort((a, b) => (Number(b.sira) || 0) - (Number(a.sira) || 0));

                document.getElementById("sertifikaSayisi").textContent = tumSertifikalar.length;
                document.getElementById("topluAktarBtn").style.display = tumSertifikalar.length === 0 ? "flex" : "none";
                listeyiCiz(tumSertifikalar);
            } catch (err) {
                console.error("Sertifikalar okunamadı:", err);
                bildirimGoster("Sertifikalar okunamadı.", "hata");
            }
        }

        function listeyiCiz(liste) {
            const listeEl = document.getElementById("sertifikaListesi");
            if (liste.length === 0) {
                listeEl.innerHTML = "<p>Henüz kayıtlı sertifika yok.</p>";
                return;
            }
            listeEl.innerHTML = liste.map(s => {
                const ad = htmlKacis(s.ad || "");
                const kurum = htmlKacis(s.kurum || "");
                const gorsel = htmlKacis(gorselYoluDuzelt(s.gorsel || ""));
                const id = htmlKacis(s.id || "");
                return `
                <div class="sertifika-satir">
                    <div class="sertifika-bilgi">
                        <h3>${ad}</h3>
                        <p>${kurum} • <small>${gorsel}</small></p>
                    </div>
                    <div class="satir-islemler">
                        <button class="btn btn-duzenle" type="button" data-action="duzenle" data-id="${id}" aria-label="Sertifikayı düzenle"><i class="fas fa-edit" aria-hidden="true"></i></button>
                        <button class="btn btn-tehlike" type="button" data-action="sil" data-id="${id}" aria-label="Sertifikayı sil"><i class="fas fa-trash" aria-hidden="true"></i></button>
                    </div>
                </div>
            `;
            }).join("");
        }

        document.getElementById("aramaInput").addEventListener("input", (e) => {
            const aranan = aramaNormalize(e.target.value);
            const filtreli = tumSertifikalar.filter(s =>
                aramaNormalize(s.ad).includes(aranan) ||
                aramaNormalize(s.kurum).includes(aranan)
            );
            listeyiCiz(filtreli);
        });

        async function sertifikaDurumuIsaretle() {
            try {
                await setDoc(doc(db, "ayarlar", "sertifikaDurumu"), { aktarildi: true }, { merge: true });
            } catch (err) {
                console.warn("Sertifika durumu işaretlenemedi:", err);
            }
        }

        document.getElementById("sertifikaFormu").addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!auth.currentUser) return;
            const id = document.getElementById("duzenleId").value;
            const ad = document.getElementById("sertifikaAdi").value.trim();
            const kurum = document.getElementById("verenKurum").value.trim();
            const gorsel = gorselYoluDuzelt(document.getElementById("gorselYolu").value.trim());

            if (!ad || !kurum || !gorsel) {
                bildirimGoster("Sertifika adı, kurum ve görsel yolu zorunludur.", "hata");
                return;
            }

            const veri = { ad, kurum, gorsel, sira: Date.now() };

            try {
                if (id) {
                    delete veri.sira;
                    await updateDoc(doc(db, "sertifikalar", id), veri);
                    bildirimGoster("Sertifika başarıyla güncellendi!");
                } else {
                    await addDoc(collection(db, "sertifikalar"), veri);
                    bildirimGoster("Yeni sertifika eklendi!");
                }
                await sertifikaDurumuIsaretle();
                formuSifirla();
                await sertifikalariYukle();
            } catch (err) {
                console.error("Sertifika kaydedilemedi:", err);
                bildirimGoster("Sertifika kaydedilemedi. Lütfen tekrar deneyin.", "hata");
            }
        });

        window.duzenleHazirla = (id) => {
            const s = tumSertifikalar.find(item => item.id === id);
            if (!s) return;
            document.getElementById("duzenleId").value = s.id;
            document.getElementById("sertifikaAdi").value = s.ad || "";
            document.getElementById("verenKurum").value = s.kurum || "";
            document.getElementById("gorselYolu").value = gorselYoluDuzelt(s.gorsel || "");
            document.getElementById("formBaslik").innerHTML = '<i class="fas fa-edit"></i> Sertifikayı Düzenle';
            document.getElementById("kaydetBtn").innerHTML = '<i class="fas fa-check"></i> Değişiklikleri Kaydet';
            document.getElementById("iptalBtn").style.display = "inline-flex";
        };

        window.sertifikaSil = (id) => {
            silinecekHedef = { tur: "sertifika", id };
            document.getElementById("silModalBaslik").textContent = "Sertifikayı Sil";
            document.getElementById("silModalMetin").textContent = "Bu sertifikayı silmek istediğine emin misin?";
            document.getElementById("silmeModal").classList.add("acik");
        };

        function formuSifirla() {
            document.getElementById("sertifikaFormu").reset();
            document.getElementById("duzenleId").value = "";
            document.getElementById("gorselYolu").value = "images/sertifikalar/";
            document.getElementById("formBaslik").innerHTML = '<i class="fas fa-plus-circle"></i> Yeni Sertifika Ekle';
            document.getElementById("kaydetBtn").innerHTML = '<i class="fas fa-save"></i> Sertifikayı Kaydet';
            document.getElementById("iptalBtn").style.display = "none";
        }
        document.getElementById("iptalBtn").addEventListener("click", formuSifirla);

        async function profiliYukle() {
            try {
                const docSnap = await getDoc(doc(db, "ayarlar", "profil"));
                if (docSnap.exists()) {
                    const p = docSnap.data();
                    document.getElementById("profilAd").value = p.ad || "";
                    document.getElementById("profilSlogan").value = p.slogan || "";
                    document.getElementById("profilBiyo").value = p.biyo || "";
                    document.getElementById("profilGithub").value = p.github || "";
                    document.getElementById("profilLinkedin").value = p.linkedin || "";
                    document.getElementById("profilYoutube").value = p.youtube || "";
                    document.getElementById("profilInstagram").value = p.instagram || "";
                    document.getElementById("profilTwitter").value = p.twitter || "";
                    document.getElementById("profilEmail").value = p.email || "";
                }
            } catch (err) {
                console.error("Profil okunamadı:", err);
                bildirimGoster("Profil okunamadı.", "hata");
            } finally {
                degisiklikTemizle();
            }
        }

        function profilUrlDogrula(alanId, etiket) {
            const deger = document.getElementById(alanId).value.trim();
            if (deger && !guvenliUrl(deger)) {
                throw new Error(etiket + ": yalnızca geçerli http:// veya https:// adresleri kabul edilir.");
            }
            return deger ? guvenliUrl(deger) : "";
        }

        document.getElementById("profilFormu").addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!auth.currentUser) return;

            const ad = document.getElementById("profilAd").value.trim();
            const email = document.getElementById("profilEmail").value.trim();
            if (!ad) { bildirimGoster("Ad soyad zorunludur.", "hata"); return; }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { bildirimGoster("Geçerli bir e-posta adresi girin.", "hata"); return; }

            try {
                const profilVerisi = {
                    ad,
                    slogan: document.getElementById("profilSlogan").value.trim(),
                    biyo: document.getElementById("profilBiyo").value.trim(),
                    github: profilUrlDogrula("profilGithub", "GitHub URL"),
                    linkedin: profilUrlDogrula("profilLinkedin", "LinkedIn URL"),
                    youtube: profilUrlDogrula("profilYoutube", "YouTube URL"),
                    instagram: profilUrlDogrula("profilInstagram", "Instagram URL"),
                    twitter: profilUrlDogrula("profilTwitter", "X URL"),
                    email
                };
                await setDoc(doc(db, "ayarlar", "profil"), profilVerisi);
                degisiklikTemizle();
                bildirimGoster("Profil ve iletişim bilgileri güncellendi!");
            } catch (err) {
                console.error("Profil kaydedilemedi:", err);
                bildirimGoster(err.message || "Profil kaydedilemedi.", "hata");
            }
        });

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

        const varsayilanDeneyimler = [
            {
                pozisyon: "BT Envanter Yönetimi Stajyeri",
                kurum: "LC Waikiki · Stajyer (İstanbul · Ofiste)",
                tarih: "Eyl 2025 – Haz 2026",
                aciklama: "Kurumsal BT envanter yönetimi, donanım lojistiği ve mağaza sistem operasyonlarına teknik destek."
            }
        ];

        const varsayilanGonullu = [
            {
                rol: "Mobile App Beta Tester",
                kurum: "GoDork (Tuncay Erol) · Bilim ve Teknoloji",
                tarih: "Oca 2026 · 1 ay",
                aciklama: "Uygulamanın yayın öncesi hatalarını tespit ederek daha kararlı ve kullanıcı dostu hale gelmesine katkı sağlamak."
            }
        ];

        function yetenekSatiriEkle(ad = "", yuzde = 50, kullaniciEtkilesimi = false) {
            const kapsayici = document.getElementById("yetenekDuzenleListesi");
            const div = document.createElement("div");
            div.className = "dinamik-satir";
            div.innerHTML = `
                <input type="text" class="yetenek-ad" placeholder="Yetenek adı (Örn: HTML)" aria-label="Yetenek adı" value="${htmlKacis(ad)}" required>
                <input type="number" class="yetenek-yuzde" min="0" max="100" aria-label="Yetenek yüzdesi" value="${Number.isFinite(Number(yuzde)) ? Math.min(100, Math.max(0, Number(yuzde))) : 50}" required>
                <button type="button" class="btn btn-tehlike" title="Sil" aria-label="Yeteneği sil"><i class="fas fa-times" aria-hidden="true"></i></button>
            `;
            div.querySelector(".btn-tehlike").addEventListener("click", () => {
                div.remove();
                degisiklikIsaretle();
            });
            kapsayici.appendChild(div);
            if (kullaniciEtkilesimi) degisiklikIsaretle();
        }

        function deneyimSatiriEkle(d = { pozisyon: "", kurum: "", tarih: "", aciklama: "" }, kullaniciEtkilesimi = false) {
            const kapsayici = document.getElementById("deneyimDuzenleListesi");
            const div = document.createElement("div");
            div.className = "gonullu-kart";
            div.innerHTML = `
                <div style="display:flex; gap:8px; align-items:center;">
                    <input type="text" class="deneyim-pozisyon" placeholder="Pozisyon / Unvan (Örn: BT Stajyeri)" aria-label="Pozisyon veya unvan" value="${htmlKacis(d.pozisyon)}" required>
                    <button type="button" class="btn btn-tehlike" title="Sil" aria-label="Deneyimi sil"><i class="fas fa-trash" aria-hidden="true"></i></button>
                </div>
                <input type="text" class="deneyim-kurum" placeholder="Şirket / Kurum ve Çalışma Türü" aria-label="Şirket veya kurum" value="${htmlKacis(d.kurum)}" required>
                <input type="text" class="deneyim-tarih" placeholder="Tarih (Örn: Eyl 2025 – Haz 2026)" aria-label="Deneyim tarihi" value="${htmlKacis(d.tarih)}" required>
                <textarea class="deneyim-aciklama" rows="2" placeholder="Görev tanımı / Açıklama (isteğe bağlı)" aria-label="Deneyim açıklaması">${htmlKacis(d.aciklama || "")}</textarea>
            `;
            div.querySelector(".btn-tehlike").addEventListener("click", () => {
                div.remove();
                degisiklikIsaretle();
            });
            kapsayici.appendChild(div);
            if (kullaniciEtkilesimi) degisiklikIsaretle();
        }

        function gonulluSatiriEkle(g = { rol: "", kurum: "", tarih: "", aciklama: "" }, kullaniciEtkilesimi = false) {
            const kapsayici = document.getElementById("gonulluDuzenleListesi");
            const div = document.createElement("div");
            div.className = "gonullu-kart";
            div.innerHTML = `
                <div style="display:flex; gap:8px; align-items:center;">
                    <input type="text" class="gonullu-rol" placeholder="Rol (Örn: Beta Tester)" aria-label="Gönüllü rolü" value="${htmlKacis(g.rol)}" required>
                    <button type="button" class="btn btn-tehlike" title="Sil" aria-label="Gönüllü çalışmayı sil"><i class="fas fa-trash" aria-hidden="true"></i></button>
                </div>
                <input type="text" class="gonullu-kurum" placeholder="Kurum / Alan" aria-label="Kurum veya alan" value="${htmlKacis(g.kurum)}" required>
                <input type="text" class="gonullu-tarih" placeholder="Tarih (Örn: Oca 2026 · 1 ay)" aria-label="Tarih" value="${htmlKacis(g.tarih)}" required>
                <textarea class="gonullu-aciklama" rows="2" placeholder="Açıklama (isteğe bağlı)" aria-label="Açıklama">${htmlKacis(g.aciklama || "")}</textarea>
            `;
            div.querySelector(".btn-tehlike").addEventListener("click", () => {
                div.remove();
                degisiklikIsaretle();
            });
            kapsayici.appendChild(div);
            if (kullaniciEtkilesimi) degisiklikIsaretle();
        }

        document.getElementById("yetenekEkleBtn").addEventListener("click", () => yetenekSatiriEkle("", 50, true));
        document.getElementById("deneyimEkleBtn").addEventListener("click", () => deneyimSatiriEkle(undefined, true));
        document.getElementById("gonulluEkleBtn").addEventListener("click", () => gonulluSatiriEkle(undefined, true));

        async function hakkimdaYukle() {
            try {
                const docSnap = await getDoc(doc(db, "ayarlar", "hakkimda"));
                document.getElementById("yetenekDuzenleListesi").innerHTML = "";
                document.getElementById("deneyimDuzenleListesi").innerHTML = "";
                document.getElementById("gonulluDuzenleListesi").innerHTML = "";

                if (docSnap.exists()) {
                    const h = docSnap.data();
                    if (h.yazi) document.getElementById("hakkimdaYaziInput").value = h.yazi;
                    const yListe = (h.yetenekler && h.yetenekler.length > 0) ? h.yetenekler : varsayilanYetenekler;
                    yListe.forEach(y => yetenekSatiriEkle(y.ad, y.yuzde, false));

                    const dListe = (h.deneyimler && h.deneyimler.length > 0) ? h.deneyimler : varsayilanDeneyimler;
                    dListe.forEach(d => deneyimSatiriEkle(d, false));

                    const gListe = (h.gonullu && h.gonullu.length > 0) ? h.gonullu : varsayilanGonullu;
                    gListe.forEach(g => gonulluSatiriEkle(g, false));
                } else {
                    varsayilanYetenekler.forEach(y => yetenekSatiriEkle(y.ad, y.yuzde, false));
                    varsayilanDeneyimler.forEach(d => deneyimSatiriEkle(d, false));
                    varsayilanGonullu.forEach(g => gonulluSatiriEkle(g, false));
                }
            } catch (err) {
                console.error("Hakkımda okunamadı:", err);
                bildirimGoster("Hakkımda bilgileri okunamadı.", "hata");
            } finally {
                degisiklikTemizle();
            }
        }

        document.getElementById("hakkimdaFormu").addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!auth.currentUser) return;
            const yetenekler = [];
            document.querySelectorAll("#yetenekDuzenleListesi .dinamik-satir").forEach(satir => {
                const ad = satir.querySelector(".yetenek-ad").value.trim();
                let yuzde = Number(satir.querySelector(".yetenek-yuzde").value);
                if (!Number.isFinite(yuzde)) yuzde = 0;
                yuzde = Math.round(Math.min(100, Math.max(0, yuzde)));
                if (ad) yetenekler.push({ ad, yuzde });
            });

            const deneyimler = [];
            document.querySelectorAll("#deneyimDuzenleListesi .gonullu-kart").forEach(kart => {
                const pozisyon = kart.querySelector(".deneyim-pozisyon").value.trim();
                const kurum = kart.querySelector(".deneyim-kurum").value.trim();
                const tarih = kart.querySelector(".deneyim-tarih").value.trim();
                const aciklama = kart.querySelector(".deneyim-aciklama").value.trim();
                if (pozisyon) deneyimler.push({ pozisyon, kurum, tarih, aciklama });
            });

            const gonullu = [];
            document.querySelectorAll("#gonulluDuzenleListesi .gonullu-kart").forEach(kart => {
                const rol = kart.querySelector(".gonullu-rol").value.trim();
                const kurum = kart.querySelector(".gonullu-kurum").value.trim();
                const tarih = kart.querySelector(".gonullu-tarih").value.trim();
                const aciklama = kart.querySelector(".gonullu-aciklama").value.trim();
                if (rol) gonullu.push({ rol, kurum, tarih, aciklama });
            });

            try {
                await setDoc(doc(db, "ayarlar", "hakkimda"), {
                    yazi: document.getElementById("hakkimdaYaziInput").value.trim(),
                    yetenekler,
                    deneyimler,
                    gonullu
                });
                degisiklikTemizle();
                bildirimGoster("Hakkımda, yetenekler, deneyimler ve gönüllü çalışmalar güncellendi!");
            } catch (err) {
                console.error("Hakkımda kaydedilemedi:", err);
                bildirimGoster("Hakkımda kaydedilemedi.", "hata");
            }
        });

        async function mesajlariYukle() {
            const listeEl = document.getElementById("gelenMesajListesi");
            if (!auth.currentUser) {
                listeEl.innerHTML = "<p>Mesajları görüntülemek için yetkili girişi gereklidir.</p>";
                return;
            }

            try {
                const q = query(collection(db, "mesajlar"), orderBy("zaman", "desc"));
                const snapshot = await getDocs(q);
                const mesajlar = [];
                snapshot.forEach(d => mesajlar.push({ id: d.id, ...d.data() }));

                document.getElementById("mesajSayisi").textContent = mesajlar.length;

                if (mesajlar.length === 0) {
                    listeEl.innerHTML = "<p>Henüz iletişim formundan gelen mesaj bulunmuyor.</p>";
                    return;
                }

                listeEl.innerHTML = mesajlar.map(m => {
                    const konuEtiketi = htmlKacis(m.konu || "Genel");
                    const ad = htmlKacis(m.ad || "");
                    const email = htmlKacis(m.email || "");
                    const tarih = htmlKacis(m.tarih || "");
                    const mesaj = htmlKacis(m.mesaj || "").replace(/\n/g, "<br>");
                    const id = htmlKacis(m.id || "");
                    const durumEtiketi = m.okundu ? "✓ Okundu" : "● Yeni Mesaj";
                    return `
                        <div class="mesaj-kart ${m.okundu ? '' : 'okunmamis'}">
                            <div class="mesaj-ust">
                                <div>
                                    <div class="mesaj-gonderen">${ad} <span style="font-weight:normal; font-size:13px; color:#1f5fd1;">(${email})</span></div>
                                    <div class="mesaj-tarih">${tarih} ${durumEtiketi}</div>
                                    <span class="mesaj-konu-rozet"><i class="fas fa-tag"></i> ${konuEtiketi}</span>
                                </div>
                                <div class="satir-islemler">
                                    ${!m.okundu ? `<button class="btn btn-duzenle" type="button" data-action="okundu" data-id="${id}" aria-label="Mesajı okundu olarak işaretle"><i class="fas fa-check" aria-hidden="true"></i> Okundu</button>` : ''}
                                    <button class="btn btn-tehlike" type="button" data-action="sil" data-id="${id}" aria-label="Mesajı sil"><i class="fas fa-trash" aria-hidden="true"></i></button>
                                </div>
                            </div>
                            <div class="mesaj-icerik">${mesaj}</div>
                        </div>
                    `;
                }).join("");
            } catch (err) {
                console.error("Mesaj okuma hatası:", err);
                listeEl.innerHTML = "<p>Mesajlar okunamadı (Firestore read izni doğrulanamadı).</p>";
            }
        }

        window.mesajOkunduYap = async (id) => {
            if (!auth.currentUser) return;
            try {
                await updateDoc(doc(db, "mesajlar", id), { okundu: true });
                bildirimGoster("Mesaj okundu olarak işaretlendi.");
                await mesajlariYukle();
            } catch (err) {
                console.error("Mesaj güncellenemedi:", err);
                bildirimGoster("Mesaj güncellenemedi.", "hata");
            }
        };

        window.mesajSil = (id) => {
            silinecekHedef = { tur: "mesaj", id };
            document.getElementById("silModalBaslik").textContent = "Mesajı Sil";
            document.getElementById("silModalMetin").textContent = "Bu mesajı kalıcı olarak silmek istediğine emin misin?";
            document.getElementById("silmeModal").classList.add("acik");
        };

        document.getElementById("silVazgecBtn").addEventListener("click", () => {
            silinecekHedef = null;
            document.getElementById("silmeModal").classList.remove("acik");
        });

        document.getElementById("silOnaylaBtn").addEventListener("click", async () => {
            if (!silinecekHedef || !auth.currentUser) return;
            const { tur, id } = silinecekHedef;
            silinecekHedef = null;
            document.getElementById("silmeModal").classList.remove("acik");

            if (tur === "sertifika") {
                try {
                    await deleteDoc(doc(db, "sertifikalar", id));
                    await sertifikaDurumuIsaretle();
                    bildirimGoster("Sertifika silindi.");
                    await sertifikalariYukle();
                } catch (err) {
                    console.error("Sertifika silinemedi:", err);
                    bildirimGoster("Sertifika silinemedi.", "hata");
                }
            } else if (tur === "mesaj") {
                try {
                    await deleteDoc(doc(db, "mesajlar", id));
                    bildirimGoster("Mesaj silindi.");
                    await mesajlariYukle();
                } catch (err) {
                    console.error("Mesaj silinemedi:", err);
                    bildirimGoster("Mesaj silinemedi.", "hata");
                }
            }
        });

        // Liste içindeki işlem butonları (event delegation)
        document.getElementById("sertifikaListesi").addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            if (btn.dataset.action === "duzenle") window.duzenleHazirla(btn.dataset.id);
            else if (btn.dataset.action === "sil") window.sertifikaSil(btn.dataset.id);
        });

        document.getElementById("gelenMesajListesi").addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            if (btn.dataset.action === "okundu") window.mesajOkunduYap(btn.dataset.id);
            else if (btn.dataset.action === "sil") window.mesajSil(btn.dataset.id);
        });

        document.getElementById("topluAktarBtn").addEventListener("click", async () => {
            if (!auth.currentUser) return;
            const mevcutlar = [
                { ad: "Web Development Fundamentals", kurum: "IBM · Eki 2026", gorsel: "images/sertifikalar/ibm-web.jpg" },
                { ad: "GitHub'a Giriş", kurum: "Microsoft · Eki 2026", gorsel: "images/sertifikalar/github.jpg" },
                { ad: "İlk C# kodunuzu yazma", kurum: "Microsoft · Eki 2026", gorsel: "images/sertifikalar/ilk-csharp-kodunu-yazma.jpg" },
                { ad: "Visual Studio Code kullanarak web geliştirmeyi kullanmaya başlama", kurum: "Microsoft · Eki 2026", gorsel: "images/sertifikalar/vscode-web-gelistirme.jpg" },
                { ad: "İlk HTML web sayfanızı oluşturma", kurum: "Microsoft · Eki 2026", gorsel: "images/sertifikalar/ilk-html-web-sayfasi.jpg" },
                { ad: "Web sayfasında CSS stillerini kullanma", kurum: "Microsoft · Eki 2026", gorsel: "images/sertifikalar/css-stillerini-kullanma.jpg" },
                { ad: "Claude Academy: Claude 101", kurum: "Claude AI · Eki 2026", gorsel: "images/sertifikalar/claude_101.jpg" },
                { ad: "Anthropic Claude", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/btk_cloud.jpg" },
                { ad: "İkna Becerileri", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/ikna-becerileri.jpg" },
                { ad: "Etkili İletişim Stratejileri", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/etkili-iletisim-stratejileri.jpg" },
                { ad: "İletişim ve Ağ Yönetimi", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/iletisim-ve-network-yonetimi.jpg" },
                { ad: "Kariyer Hedefi Belirleme", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/kariyerde-hedef-belirleme.jpg" },
                { ad: "Microsoft 365 Copilot ve Office Uygulamaları", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/microsoft-365-copilot-office.jpg" },
                { ad: "LinkedIn'de Etkili Profil Oluşturma", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/linkedin-etkili-profil.jpg" },
                { ad: "Bilgi Teknolojilerine Giriş", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/bilgi-teknolojilerine-giris.jpg" },
                { ad: "Microsoft Word Temelleri", kurum: "BTK Akademi · Eki 2026", gorsel: "images/sertifikalar/microsoft-word-temelleri.jpg" },
                { ad: "Kuran'ı Kerim Tecvidli Okuma", kurum: "İstanbul/Bağcılar Halk Eğitim Merkezi · Ağu 2022", gorsel: "images/sertifikalar/kuran-tecvidli-okuma.jpeg" },
                { ad: "Kuran'ı Kerim (ElifBa) Okuma", kurum: "İstanbul/Bağcılar Halk Eğitim Merkezi · Tem 2022", gorsel: "images/sertifikalar/elifba.jpg" }
            ];
            let sayac = 1;
            try {
                for (const item of mevcutlar.reverse()) {
                    await addDoc(collection(db, "sertifikalar"), { ...item, gorsel: gorselYoluDuzelt(item.gorsel), sira: Date.now() + sayac++ });
                }
                await sertifikaDurumuIsaretle();
                bildirimGoster("18 sertifikanın tamamı veritabanına aktarıldı!");
                await sertifikalariYukle();
            } catch (err) {
                console.error("Toplu aktarım başarısız:", err);
                bildirimGoster("Toplu aktarım sırasında hata oluştu.", "hata");
            }
        });
})().catch((err) => console.error("Firebase baslatilamadi:", err));
