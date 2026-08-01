# KAL DEV — Tam Platform V1 Yol Haritası

> Bu belge projenin yaşayan durum kaydıdır. Her geliştirme çalışmasının başında
> okunur; aşama, doğrulama ve sıradaki işlem bilgileri çalışma sonunda güncellenir.

## Güncel durum

| Alan | Değer |
| --- | --- |
| Güncel aşama | Aşama 6 — Canlı sesli oda deneyimi ve moderasyon |
| Durum | Doğrulanıyor |
| Sıradaki işlem | Coolify dağıtımından sonra kesintisiz ses, RTP tabanlı konuşma göstergesi ve ekran paylaşımını iki fiziksel cihazla doğrulamak; ardından 200 kişilik medya için LiveKit SFU anahtarlarını sağlamak |
| Son güncelleme | 31 Temmuz 2026 |
| Son kalite kapısı | 31 Temmuz 2026: İngilizce/Türkçe dil seçimi ve ortak açık/koyu tema; tarayıcı doğrulaması, ESLint, TypeScript ve production build başarılı |

## Durum anahtarı

- `Bekliyor`: Çalışma henüz başlamadı.
- `Devam Ediyor`: Uygulama sürüyor.
- `Doğrulanıyor`: Kod tamamlandı; test ve kabul kontrolleri sürüyor.
- `Tamamlandı`: Kabul ölçütleri ve kalite kapıları geçti.
- `Engelli`: Kullanıcı veya harici servis işlemi gerekiyor.

## Mevcut ürün envanteri

| Sistem | Durum | Not |
| --- | --- | --- |
| Landing page | Tamamlandı | Premium navbar, komut paleti, hero, neden ve ödül vitrini mevcut |
| Kimlik doğrulama | Tamamlandı | Auth.js Credentials, JWT, Neon, Prisma, bcrypt ve KD kodu mevcut |
| Uygulama kabuğu | Tamamlandı | Korumalı `/app`, masaüstü ve mobil navigasyon mevcut |
| Projeler | Tamamlandı | CRUD, slug, görünürlük, durum, filtre ve sayfalama mevcut |
| Ekip ve başvurular | Tamamlandı | İlan, başvuru, kabul/ret, kontenjan ve üyelik transaction’ları mevcut |
| Profil ve ayarlar | Devam Ediyor | Profil, gizlilik, takip/engel ve hesap kapatma çalışıyor; R2 bekliyor |
| Bildirimler | Devam Ediyor | Kalıcı model, sayaç ve takip bildirimi çalışıyor |
| Topluluk | Bekliyor | Uygulama sayfası yer tutucu |
| Mesajlaşma | Bekliyor | Uygulama sayfası yer tutucu |
| Sesli odalar | Bekliyor | Uygulama sayfası yer tutucu |
| Rozetler ve arama | Bekliyor | Veri modeli bulunmuyor |
| Admin ve moderasyon | Bekliyor | Veri modeli ve rotalar bulunmuyor |

## Aşama planı

| No | Aşama | Durum | Tamamlanma ölçütü |
| --- | --- | --- | --- |
| 0 | Güvenlik ve proje yönetimi temeli | Devam Ediyor | Belgeler, test altyapısı, secret rotasyonu, başlangıç regresyon testleri |
| 1 | Kullanıcı, profil, ayarlar ve medya | Devam Ediyor | Profil, R2 medya, takip/engel, gizlilik ve hesap silme |
| 2 | Proje ve takım sistemini tamamlama | Bekliyor | Medya/etkileşimler, davetler ve eksiksiz takım yönetimi |
| 3 | Bildirim ve etkinlik altyapısı | Devam Ediyor | Kalıcı, idempotent ve tercih kontrollü bildirimler |
| 4 | Topluluk sistemi | Bekliyor | Gönderi, yorum, tepki, paylaşım, kayıt ve raporlama |
| 5 | Gerçek zamanlı mesajlaşma | Bekliyor | WebSocket servisi, mesaj istekleri, DM/grup ve okundu bilgisi |
| 6 | Canlı sesli odalar | Bekliyor | LiveKit tabanlı gerçek oda ve moderasyon akışları |
| 7 | Rozetler, arama ve dashboard | Bekliyor | Gerçek verili dashboard, arama ve doğrulanabilir rozetler |
| 8 | Admin ve moderasyon | Bekliyor | RBAC, raporlar, yaptırımlar ve denetim kayıtları |
| 9 | V1 kalite ve yayın hazırlığı | Bekliyor | Uçtan uca testler, performans, güvenlik ve yayın kararı |

## Aşama 0 kontrol listesi

- [x] Mevcut rotalar, Prisma şeması ve bileşen yapısı incelendi.
- [x] Başlangıç ESLint, TypeScript ve production build kontrolleri geçti.
- [x] Yaşayan yol haritası oluşturuldu.
- [x] README gerçek proje kurulumu ve mimarisiyle güncellendi.
- [x] `.env.example` güvenli ve eksiksiz değişken listesiyle oluşturuldu.
- [ ] Vitest birim/servis test altyapısı kuruldu.
- [ ] Playwright kritik kullanıcı akışı altyapısı kuruldu.
- [ ] Mevcut auth, proje ve ekip kuralları regresyon testleriyle güvenceye alındı.
- [ ] Büyük CSS ve server-action dosyaları davranış korunarak sınırlandırıldı.
- [ ] Neon veritabanı parolası kullanıcı tarafından yenilendi.
- [ ] `AUTH_SECRET` yenilendi ve eski oturumların kapanacağı doğrulandı.

Test bağımlılıklarının kurulumu üç kez denendi; paket kaynağı bağlantısı zaman
aşımına uğradığı için Vitest ve Playwright kurulumu engelli durumdadır.

## Aşama 1 ilerlemesi

- [x] Profil düzenleme ve güncel Auth.js kullanıcısını veritabanından okuma
- [x] Herkese açık kullanıcı profili
- [x] Kullanıcı dizini ve arama
- [x] Takip etme, takibi bırakma, engelleme ve engeli kaldırma
- [x] Profil görünürlüğü ve mesaj izni tercihleri
- [x] Bildirim tercihleri
- [x] 14 günlük hesap silme isteği ve iptal akışı
- [x] Medya metadata modeli
- [ ] Cloudflare R2 imzalı yükleme ve sahiplik kontrollü silme
- [ ] Süresi dolan hesapları anonimleştiren bakım komutu

## Aşama 3 ilerlemesi

- [x] Kalıcı bildirim modeli ve idempotency anahtarı
- [x] Tekil ve toplu okundu işlemleri
- [x] Uygulama üst çubuğunda okunmamış sayaç
- [x] Kullanıcı tercihlerini uygulayan bildirim servisi
- [x] Takip bildirimi
- [x] Başvuru oluşturma, kabul ve ret bildirimleri
- [ ] Davet, yorum, tepki, mesaj ve moderasyon olayları

## Güvenlik engelleri

1. Neon veritabanı parolası daha önce sohbet içinde paylaşıldı. Neon panelinden
   yenilenmesi ve hem `DATABASE_URL` hem `DIRECT_URL` değerlerinin güncellenmesi
   gerekir. Bu işlem uygulama kodundan güvenli biçimde yapılamaz.
2. `AUTH_SECRET` yenilendiğinde mevcut JWT oturumları geçersiz olur. Yenileme
   kontrollü bir bakım adımı olarak yapılmalıdır.
3. Gerçek anahtarlar yalnızca `.env` veya dağıtım platformunun secret
   yönetiminde tutulmalıdır.

## Sabit teknik kararlar

- Yapı: Next.js App Router, TypeScript strict, Tailwind CSS, Prisma ve Neon.
- Kullanıcıya görünen bütün metinler Türkçe ve UTF-8 olacaktır.
- Medya: Cloudflare R2; metadata ve sahiplik Neon PostgreSQL.
- Mesajlaşma: Ayrı Node WebSocket servisi; PostgreSQL kalıcı veri kaynağı.
- Sesli odalar: LiveKit Cloud.
- Özel mesajlar: Takip edilmeyen kullanıcılar için mesaj isteği.
- Hesap silme: 14 günlük geri alma süresi, ardından kişisel veri anonimleştirme.
- V1 dışı: AI, marketplace, blog/wiki, jam/turnuva, OAuth sağlayıcıları ve 2FA.
- Yayın hedefi: Şimdilik yerel; production altyapısı Aşama 9'da seçilecek.

## Kalite kapısı

Her aşama şu kontroller geçmeden `Tamamlandı` olamaz:

1. Yetki ve veri görünürlüğü testleri
2. Türkçe metin ve erişilebilirlik kontrolü
3. Responsive masaüstü/mobil kontrolü
4. `npm.cmd run lint`
5. `npm.cmd run typecheck`
6. `npm.cmd run test`
7. İlgili Playwright senaryoları
8. `npm.cmd run build`
9. Migration varsa `prisma validate`, migration incelemesi ve deploy

## Doğrulama geçmişi

| Tarih | Aşama | Sonuç |
| --- | --- | --- |
| 26 Temmuz 2026 | Başlangıç | ESLint, TypeScript ve Next.js production build başarılı |
| 26 Temmuz 2026 | Profil ve gizlilik | Neon migration uygulandı; ESLint, TypeScript ve build başarılı |
| 26 Temmuz 2026 | Bildirim temeli | Neon migration uygulandı; ESLint ve TypeScript başarılı |
| 26 Temmuz 2026 | Başvuru bildirimleri | Oluşturma, kabul ve ret olayları idempotent bildirim servisine bağlandı |
| 26 Temmuz 2026 | Toplu doğrulama | Prisma validate, ESLint, TypeScript ve production build başarılı |
| 26 Temmuz 2026 | Prisma geliştirme sunucusu | Eski istemci belleği temizlenerek sunucu yeniden başlatıldı; `bannerUrl` çalışma zamanı hatası giderildi |
| 26 Temmuz 2026 | Oturum dayanıklılığı | Veritabanında bulunmayan eski JWT oturumlarının `/app` ve `/giris` arasında yönlendirme döngüsü oluşturması engellendi |
| 26 Temmuz 2026 | Hata sonrası doğrulama | `/giris` HTTP 200, Prisma hatası yok; ESLint, TypeScript ve production build başarılı |
| 26 Temmuz 2026 | Sosyal ve moderasyon temeli | Arkadaşlık, özel/grup mesajları, moderatör topluluk yayınları, sesli oda metadata'sı ve vitrin yönetimi migration'ı Neon'a uygulandı |
| 26 Temmuz 2026 | Sosyal ve moderasyon doğrulaması | Prisma validate/generate, ESLint, TypeScript ve production build başarılı |
| 26 Temmuz 2026 | Temiz geliştirme sunucusu | Güncel Prisma istemcisiyle localhost yeniden başlatıldı; `/` HTTP 200 ve `/app` oturum koruması doğrulandı |
| 26 Temmuz 2026 | Son kalite kapısı | ESLint, TypeScript ve production build yeniden çalıştırıldı; üçü de başarılı |
| 26 Temmuz 2026 | Tamamlanmış eser vitrini | Oyun/tasarım eserleri, gerçek oylar, yorumlar, sabit oranlı görsel yükleme ve ödül bağlantıları Neon migration ile eklendi |
| 26 Temmuz 2026 | Landing araması | Ctrl+K yalnızca yayınlanmış oyun/tasarımları yakınlık sırasıyla arayacak ve gerçek detay sayfalarına gidecek şekilde tamamlandı |
| 26 Temmuz 2026 | Vitrin katılımcı düzeltmesi | Hatalı yazılmış KD kodunun oluşturduğu sıfır katılımcı kaydı düzeltildi; yeni akışta katılımcılar seçilen eserden otomatik alınıyor |
| 26 Temmuz 2026 | Eser sistemi kalite kapısı | Prisma migration/generate, ESLint, TypeScript, production build ve localhost HTTP kontrolleri başarılı |

## Karar günlüğü

| Tarih | Karar |
| --- | --- |
| 26 Temmuz 2026 | Erken beta yerine çekirdek özellikleri tamamlanmış V1 hedeflendi |
| 26 Temmuz 2026 | Geliştirmenin şimdilik yerel sürdürülmesine karar verildi |
| 26 Temmuz 2026 | Medya için Cloudflare R2 seçildi |
| 26 Temmuz 2026 | Mesajlaşma için kendi WebSocket servisi seçildi |
| 26 Temmuz 2026 | Sesli odalar için LiveKit Cloud seçildi |
| 26 Temmuz 2026 | Mesaj isteği ve 14 günlük hesap silme politikaları kabul edildi |
| 26 Temmuz 2026 | Arkadaş ekleme anahtarı olarak mevcut benzersiz 9 haneli KD kodunun kullanılmasına karar verildi |
| 26 Temmuz 2026 | Moderasyon erişimi yalnızca `MODERATOR` ve `ADMIN` platform rollerine bağlandı; rol atama yalnızca `ADMIN` yetkisinde tutuldu |

## 26 Temmuz 2026 — Sosyal iletişim ve moderasyon paketi

Durum: **Doğrulanıyor**

Tamamlananlar:

- [x] Sunucu tarafında korunan `/app/moderasyon` alanı oluşturuldu.
- [x] Yönetici hesabın KD koduyla kullanıcıya moderatör/yönetici rolü verebilmesi sağlandı.
- [x] `INITIAL_ADMIN_EMAIL` ile ilk yöneticinin güvenli biçimde atanması için başlangıç akışı eklendi.
- [x] Moderatörlere topluluk gönderisi ve görsel bağlantısı yayınlama/silme yetkisi verildi.
- [x] Haftanın oyunu, haftanın tasarımı, yılın oyunu ve yılın tasarımı landing vitrinleri yönetilebilir hâle getirildi.
- [x] Vitrin katılımcıları sitedeki kullanıcıların KD kodlarıyla seçilebilir hâle getirildi.
- [x] Arkadaşlık istekleri, kabul, ret ve arkadaşlıktan çıkarma akışları eklendi.
- [x] Kabul edilmiş arkadaşlar arasında özel konuşma ve grup konuşması oluşturma akışları eklendi.
- [x] Kalıcı mesajlar ve yeni mesaj bildirimleri eklendi.
- [x] Moderatörlerin özel/grup konuşmalarını denetleyip mesajı görünmez kılabilmesi sağlandı.
- [x] Açık, şifreli ve davetli sesli oda metadata'sı; kapasite, katılma ve ayrılma akışları eklendi.
- [x] Projelerde 1–6 oyun türü seçilebilmesi sağlandı; eski tek kategori verisi migration sırasında korundu.
- [x] Prisma migration Neon veritabanına uygulandı.
- [x] ESLint, TypeScript ve production build başarıyla tamamlandı.

Sıradaki işlemler ve engeller:

- [x] İlk yönetici e-postası `.env.local` içinde tanımlandı ve eşleşen hesap veritabanında `ADMIN` rolüne yükseltildi.
- [ ] Cloudflare R2 anahtarları sağlandıktan sonra topluluk ve mesaj görselleri URL alanı yerine imzalı dosya yüklemeyle tamamlanacak.
- [ ] LiveKit Cloud URL, API anahtarı ve secret sağlandıktan sonra gerçek mikrofon, kamera, ekran paylaşımı ve kişiye özel ses seviyesi bağlanacak.
- [ ] WebSocket servis bağımlılıkları kurulabildiğinde mesajlar sayfa yenilemeden gerçek zamanlı teslim edilecek.
- [ ] Davetli sesli oda için kullanıcı seçimi ve oda daveti modeli tamamlanacak.
- [ ] Moderasyon işlemleri değiştirilemez denetim kayıtlarına bağlanacak.

## 26 Temmuz 2026 — Tamamlanmış oyun ve tasarım vitrini

Durum: **Tamamlandı**

- [x] Geliştirme projeleri oyun ve tasarım projesi olarak ayrıldı.
- [x] Projelerde alana göre birden fazla oyun türü veya tasarım alanı seçimi eklendi.
- [x] Tamamlanmış oyun/tasarım yayınlama alanı `/app/tamamlananlar` altında oluşturuldu.
- [x] Tamamlanmış eserlere kapak, açıklama, katılımcı ve isteğe bağlı demo bağlantısı eklendi.
- [x] Bilgisayardan görsel seçme, 16:9 kırpma ve 1280×720 sabit çıktı akışı eklendi.
- [x] Yerel geliştirmede görseller `public/uploads/showcase` altında saklanıyor.
- [x] Kullanıcı başına tek beğeni veya beğenmeme kaydı ve gerçek yorum sistemi eklendi.
- [x] Topluluk puanı `beğeni / toplam oy × 5` formülüyle gerçek zamanlı hesaplanıyor.
- [x] Görüntülenme ve sahte etkileşim sayıları vitrinden kaldırıldı.
- [x] Moderasyon ödül seçimi yalnızca yayınlanmış tamamlanmış eserlerden yapılır hâle getirildi.
- [x] Ödül kapağı, başlığı, açıklaması ve katılımcıları seçilen eserden otomatik alınır hâle getirildi.
- [x] `/oyunlar`, `/tasarimlar` ve `/eserler/[slug]` rotaları oluşturuldu.
- [x] Ctrl+K araması kaydedilmiş oyun/tasarım kayıtlarına ve gerçek rotalara bağlandı.

Not: Yerel dosya saklama geliştirme ortamı içindir. Production yayınında aynı
arayüz korunarak dosya yazma katmanı Cloudflare R2 imzalı yüklemeye çevrilecektir.

## 26 Temmuz 2026 — Hata düzeltmeleri ve iletişim güvenilirliği

Durum: **Doğrulandı**

- [x] Topluluk gönderisi başarıyla gönderildiğinde metin ve seçilmiş görsel temizleniyor.
- [x] Topluluk gönderileri yalnızca görselle, yalnızca metinle veya ikisi birlikte yayımlanabiliyor.
- [x] Tamamlanan eser formundaki katılımcı seçimleri kontrollü alanlara dönüştürüldü.
- [x] Profil avatarı 1:1, banner görseli 3:1 kırpma ve sabit çıktı ölçüleriyle yüklenebiliyor.
- [x] Profil araçları aranabilir öneri alanına dönüştürüldü; seçim 20 araçla sınırlandı.
- [x] Arkadaşlık isteği gönderen kullanıcı için “yanıt bekleniyor” durumu görünür hâle getirildi.
- [x] Arkadaş olmayan kullanıcılar doğrudan konuşma yerine mesaj isteği gönderiyor.
- [x] Mesaj isteği kabul edilmeden konuşma ekranına ve mesaj göndermeye erişim engellendi.
- [x] Mesaj gönderiminde 500 ms sunucu tarafı hız sınırı ve benzersiz istemci anahtarıyla yinelenen kayıt koruması eklendi.
- [x] Mesaj bildirimi gönderim yanıtını geciktirmemesi için arka plan işine taşındı.
- [x] Bir kullanıcının bir eserde yalnızca bir etkin yorumu bulunması veritabanı kısıtıyla güvenceye alındı.
- [x] Ekip arayan fakat açık rolü bulunmayan projelere güvenli varsayılan ilan üretildi.
- [x] Boşalan sesli odalar son katılımcı ayrıldığında otomatik kapatılıyor.
- [x] Sesli oda için uygulama yan menüsünü koruyan, katılımcı ve medya kontrollerini gösteren oda ekranı oluşturuldu.
- [x] Uygulama rota geçişlerinde anlık yükleme iskeleti eklendi.
- [x] Yeni kayıtlarda e-posta doğrulaması zorunlu hâle getirildi; doğrulanmamış hesaplar oturum açamıyor.
- [x] Eski kullanıcıların erişimini koruyan migration Neon veritabanına uygulandı.

Harici servis engelleri:

- [ ] Gerçek mikrofon, kamera ve ekran paylaşımı için `LIVEKIT_URL`,
  `NEXT_PUBLIC_LIVEKIT_URL`, `LIVEKIT_API_KEY` ve `LIVEKIT_API_SECRET`
  sağlanmalıdır. Oda arayüzü ve yaşam döngüsü hazırdır; medya taşıması bu
  bilgiler olmadan güvenli biçimde başlatılamaz.
- [ ] Production doğrulama e-postalarının teslimi için `RESEND_API_KEY` ve
  doğrulanmış alan adına ait `EMAIL_FROM` sağlanmalıdır. Yerel geliştirmede
  doğrulama bağlantısı kayıt sonucunda gösterilir.

Uygulanan migration’lar:

- `20260726213000_add_message_requests_and_deduplication`
- `20260726214500_limit_one_showcase_comment_per_user`
- `20260726221500_verify_existing_users`

Son kalite kapısı:

- `npm.cmd run lint`: başarılı
- `npm.cmd run typecheck`: başarılı
- `npm.cmd run build`: başarılı
- Landing page localhost kontrolü: HTTP ve DOM doğrulaması başarılı

## 26 Temmuz 2026 — Sesli oda, mesaj ve çalışma zamanı hata paketi

Durum: **Doğrulandı; uzaktan medya taşıması engelli**

- [x] Eski Prisma istemcisini tutan `.next` geliştirme önbelleği temizlendi.
- [x] Mesaj isteğinde görülen `requestStatus` çalışma zamanı hatası giderildi.
- [x] Reddedilmiş mesaj isteğinin daha sonra güvenli biçimde yeniden
  gönderilebilmesi sağlandı.
- [x] Mesaj formundaki rastgele SSR değeri kaldırılarak hydration ve yinelenen
  mesaj riski giderildi.
- [x] Başvuru ve ekip bul sayfaları ortak önbellekli kullanıcı sorgusunu
  kullanacak şekilde hızlandırıldı.
- [x] Proje filtrelerindeki yinelenen “Diğer” ve “Henüz Belirlenmedi” React
  anahtarları kaldırıldı.
- [x] Haftanın/yılın oyun ve tasarım kapakları kesilmeden, kart sınırları içinde
  tam görünecek şekilde düzenlendi.
- [x] Sesli oda çıkışında ekranı bekleten server-action kaldırıldı; kullanıcı
  anında `/app/sesli-odalar` sayfasına dönüyor.
- [x] Mikrofon açma/kapatma, kamera ön izlemesi, ekran paylaşımı, mikrofon,
  kamera ve ses çıkışı seçimi tarayıcı medya API’lerine bağlandı.
- [x] Seçilen hoparlör/kulaklık için kısa ses çıkışı sınaması eklendi.
- [x] Oda katılımcılarına 15 saniyelik kalp atışı eklendi.
- [x] Sekme kapanışında güvenli ayrılma bildirimi eklendi.
- [x] 45 saniye boyunca kalp atışı alınmayan katılımcılar pasifleşiyor; hiç
  katılımcısı kalmayan oda otomatik kapanıyor.
- [x] UTF-8 kaynak taraması tamamlandı; kullanıcı arayüzü kaynaklarında bozuk
  karakter dizisi veya Unicode değiştirme karakteri bulunmadı.
- [x] Prisma migration, generate, ESLint, TypeScript ve production build
  başarılı tamamlandı.

Güncel durum:

- [x] Kullanıcılar arası ses, kamera ve ekran aktarımı yerleşik WebRTC ve
  oturum korumalı sinyalleşme katmanıyla bağlandı.
- [ ] Kısıtlayıcı ağlarda bağlantı garantisi ve büyük odalarda ölçeklenebilirlik
  için TURN veya LiveKit altyapısı yayın öncesinde tamamlanacak.

## 26 Temmuz 2026 — Landing yönlendirmeleri ve mesajlaşma iyileştirmeleri

Durum: **Doğrulandı**

- [x] Ana sayfadaki “Tüm Ödülleri Gör” düğmesi kaldırıldı.
- [x] Landing navigasyonundan “Sesli Odalar” kaldırıldı.
- [x] Landing navigasyonundaki etkin rota belirgin mor yüzey ve
  `aria-current="page"` ile gösteriliyor.
- [x] `/topluluk` çağrı düğmesi oturuma göre `/giris` veya `/app/topluluk`
  rotasına yönleniyor.
- [x] Sesli odadan ayrılırken oda liste görünümünden anında çıkarılıyor; son
  katılımcı ayrıldığında oda sunucuda kapatılıyor.
- [x] Birebir konuşmalarda karşı kullanıcının profil fotoğrafı gösteriliyor.
- [x] Mesajlara bilgisayardan fotoğraf ekleme ve yalnızca fotoğraf gönderme
  desteği eklendi.
- [x] Grup kurucusu grup adını, açıklamasını ve fotoğrafını düzenleyebiliyor;
  arkadaş ekleyip katılımcı çıkarabiliyor.
- [x] Grup kurucusu grup mesajlarını, mesaj sahibi ise kendi mesajını
  kaldırabiliyor.
- [x] Uygulama yan menüsündeki KAL DEV marka alanı landing sayfasına bağlandı.
- [x] `20260726233000_add_group_profile_fields` migration’ı Neon veritabanına
  uygulandı.

Son kalite kapısı:

- `npx.cmd prisma migrate deploy`: başarılı
- `npx.cmd prisma generate`: başarılı
- `npm.cmd run lint`: başarılı
- `npm.cmd run typecheck`: başarılı
- `npm.cmd run build`: başarılı
- Landing ve topluluk rotaları tarayıcıda doğrulandı; localhost HTTP 200

## 26 Temmuz 2026 — GitHub ve Coolify yayın hazırlığı

Durum: **GitHub gönderimi tamamlandı; Coolify bağlantı bilgisi bekleniyor**

- [x] Proje yerel `main` dalıyla Git deposuna dönüştürüldü.
- [x] `.env`, Neon notları, geliştirme logları ve yeni kullanıcı yüklemeleri
  Git dışında bırakıldı.
- [x] Docker production image ve Coolify Docker Compose tanımı eklendi.
- [x] Container başlangıcında `prisma migrate deploy` çalışacak şekilde
  migration kapısı kuruldu.
- [x] `/app/public/uploads` için kalıcı `kaldev_uploads` hacmi tanımlandı.
- [x] GitHub Actions üzerinde ESLint, TypeScript ve production build kalite
  kontrolü eklendi.
- [x] Coolify ortam değişkenleri, GitHub App ve Auto Deploy kurulumu
  `docs/COOLIFY_DEPLOYMENT.md` içinde belgelendi.
- [x] İlk commit `Erhanalp35/KALDEV` deposunun `main` dalına gönderildi.
- [ ] Coolify GitHub App/webhook bağlantısı ve production alan adı sunucuda
  doğrulanacak.

## 26 Temmuz 2026 — KAL DEV logosu ve sesli oda sahnesi

Durum: **Doğrulandı**

- [x] `logokaldev.jpeg` ortak marka bileşenine dönüştürüldü.
- [x] Landing navbarı, uygulama yan menüsü, giriş/kayıt yüzeyi ve eski yan menü
  gerçek KAL DEV logosunu kullanacak şekilde güncellendi.
- [x] Favicon, kısayol ikonu ve Apple dokunma ikonu KAL DEV logosuna bağlandı.
- [x] Oda kurucusuna katılımcıları herkes için susturma ve sağırlaştırma yetkisi
  sunucu tarafı kontrolüyle eklendi.
- [x] Katılımcılara kendini susturma/sağırlaştırma, diğer kullanıcıyı yalnızca
  kendinde susturma ve kişisel ses düzeyi ayarlama desteği eklendi.
- [x] Sağ tık katılımcı menüsü, görüntü sabitleme ve oda kurucusu işlemleri eklendi.
- [x] Kamera ve ekran paylaşımının aynı anda açık kalmasını destekleyen ayrı yerel
  medya akışları oluşturuldu.
- [x] Ekran paylaşımı ve sabitlenen kullanıcılar merkez sahneye; diğer katılımcılar
  en fazla altı kutuluk üst şeride yerleştirildi.
- [x] Katılımcı sırası ekran paylaşımı, kamera, konuşma ve katılım sırası önceliğiyle
  düzenlendi.
- [x] Oda durumu ve moderasyon alanları Neon migration ile kalıcı hâle getirildi.
- [x] Türkçe UTF-8 kaynak kontrolü tamamlandı.
- [x] Prisma generate/deploy, ESLint, TypeScript ve production build başarıyla geçti.
- [x] Landing navbar logosu ve favicon bağlantıları localhost üzerinde doğrulandı.

Uygulanan migration:

- `20260726235500_add_voice_moderation_states`

Ölçekleme notu:

- [ ] Mevcut eşler arası WebRTC bağlantısı küçük ve orta ölçekli odaları
  çalıştırır. Kısıtlayıcı ağlar ve yüksek katılımcı sayısı için TURN/LiveKit
  altyapısı yayın öncesinde eklenecek.

## 27 Temmuz 2026 — Gerçek kullanıcılar arası WebRTC ses aktarımı

Durum: **Doğrulandı**

- [x] Mikrofonun yalnızca yerel olarak yakalanıp karşı kullanıcıya taşınmamasına
  neden olan eksik medya bağlantısı tespit edildi.
- [x] Yeni paket gerektirmeyen, tarayıcının yerleşik WebRTC API’sini kullanan
  eşler arası ses bağlantısı eklendi.
- [x] SDP teklif/yanıt ve ICE adaylarının yalnızca aktif oda katılımcıları arasında
  taşınmasını sağlayan oturum korumalı sinyalleşme rotası oluşturuldu.
- [x] Mikrofon açıldığında veya giriş cihazı değiştiğinde ses izi tüm bağlı
  katılımcılara aktarılıyor.
- [x] Karşı taraftan alınan ses, kullanıcının seçtiği çıkış cihazına ve kişisel ses
  düzeyi/susturma tercihlerine bağlandı.
- [x] Tarayıcının otomatik oynatma kısıtlamasında ilk kullanıcı etkileşiminde sesin
  yeniden başlatılması sağlandı.
- [x] Aynı WebRTC bağlantısında kamera ve ekran için ayrı medya kanalları hazırlandı.
- [x] Sinyalleşme kayıtlarına beş dakikalık otomatik temizlik uygulandı.
- [x] Prisma migration Neon’a uygulandı; validate/generate, ESLint, TypeScript ve
  production build başarıyla tamamlandı.

Uygulanan migration:

- `20260727003000_add_voice_room_signaling`

Teknik not:

- Bu katman küçük ve orta ölçekli odalarda doğrudan eşler arası bağlantı kurar.
  Kurumsal ölçek, TURN garantisi ve çok katılımcılı medya optimizasyonu için
  yol haritasındaki LiveKit geçişi korunmaktadır.

## 27 Temmuz 2026 — Google ile giriş ve e-posta doğrulama hazırlığı

Durum: **Kod tamamlandı; Google ve Resend anahtarları bekleniyor**

- [x] Auth.js Google sağlayıcısı koşullu ortam yapılandırmasıyla eklendi.
- [x] Google'ın doğrulanmış e-postası mevcut KAL DEV hesabıyla güvenli biçimde
  eşleştiriliyor.
- [x] Yeni Google kullanıcılarına benzersiz kullanıcı adı, KD kodu ve kullanılamayan
  rastgele parola özeti atanıyor.
- [x] Askıya alınmış veya silinmiş hesapların Google ile giriş yapması engellendi.
- [x] Giriş ve kayıt ekranlarına ortak “Google ile devam et” düğmesi eklendi.
- [x] Discord giriş düğmesi ve pasif Discord arayüzü kaldırıldı.
- [x] Google anahtarları eksikken düğme açıklayıcı, güvenli ve devre dışı durumda.
- [x] E-posta doğrulama sonucunun giriş ekranında Türkçe başarı/hata mesajıyla
  gösterilmesi sağlandı.
- [x] Google Cloud, Resend ve Coolify ortam değişkenleri belgeleri güncellendi.
- [x] ESLint, TypeScript ve production build başarıyla tamamlandı.
- [x] Giriş ve kayıt ekranları localhost üzerinde doğrulandı; Discord görünmüyor.

Beklenen ortam değişkenleri:

- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`

## 27 Temmuz 2026 — E-posta kayıt ve Resend TLS düzeltmesi

Durum: **Doğrulandı**

- [x] Normal e-posta kayıt isteğinin güvenlik, veritabanı ve teslim aşamaları ayrı
  ayrı tarayıcı üzerinden doğrulandı.
- [x] Windows üzerinde Node.js’in Resend sertifika zincirini sistem sertifika
  deposuyla doğrulayamaması kök neden olarak belirlendi.
- [x] Yerel geliştirme ve production başlatma komutları Node.js sistem sertifika
  deposunu kullanacak şekilde güncellendi.
- [x] Bozuk JSON, sunucu güvenlik yapılandırması ve e-posta teslim hataları
  birbirinden ayrılarak doğru Türkçe hata mesajlarına bağlandı.
- [x] E-posta sağlayıcısına ağ bağlantısı kurulamadığında hata artık kontrollü
  `EMAIL_DELIVERY_FAILED` durumuna dönüştürülüyor.
- [x] Yerel geliştirmede ortak IP üzerinden test hesaplarının üretim limitine
  takılmaması sağlandı; production varsayılanı 3 hesap olarak korundu ve
  `MAX_ACCOUNTS_PER_IP` ile yapılandırılabilir hâle getirildi.
- [x] Gerçek form ile hesap oluşturuldu, Resend doğrulama e-postasını kabul etti
  ve geçici doğrulama hesapları Neon’dan temizlendi.
- [x] ESLint, TypeScript ve production build başarıyla tamamlandı.

## 27 Temmuz 2026 — Coolify kayıt güvenliği proxy düzeltmesi

Durum: **Doğrulandı**

- [x] Google girişinden farklı olarak normal kaydın istemci IP hash kontrolünde
  durduğu tespit edildi.
- [x] Coolify'ın yönettiği reverse proxy, platformun `COOLIFY_FQDN` ve
  `COOLIFY_URL` işaretleri üzerinden güvenilir olarak tanımlandı.
- [x] Coolify Docker Compose yapılandırması bu iki platform değişkenini uygulama
  çalışma ortamına aktaracak şekilde güncellendi.
- [x] `x-forwarded-for` içindeki IPv4 portu ve köşeli parantezli IPv6 biçimleri
  güvenli biçimde ayrıştırılıyor.
- [x] Yerel geliştirmede boş süreç ortamı yüzünden kayıt akışının durmaması için
  yalnızca development ortamında kullanılan sabit IP hash anahtarı eklendi.
- [x] Production ortamında gerçek `AUTH_SECRET` zorunluluğu korundu.
- [x] Localhost kayıt güvenlik kontrolü doğru `409` iş kuralı yanıtına kadar
  ilerletilerek doğrulandı.
- [x] ESLint, TypeScript ve production build kalite kapıları başarıyla geçti.

## 30 Temmuz 2026 — Profil medyası ve production TURN relay düzeltmesi

Durum: **Kod ve profil yükleme akışı doğrulandı; production ses testi bekleniyor**

- [x] Son medya kayıtları ile kullanıcı profil alanları karşılaştırıldı; dosyaların
  başarıyla yüklendiği fakat avatar/banner URL’sinin profile ayrıca kaydedilmediği
  tespit edildi.
- [x] `AVATAR` ve `BANNER` yüklemeleri medya kaydı ile kullanıcı güncellemesini aynı
  veritabanı transaction’ında tamamlayacak şekilde düzenlendi.
- [x] Profil ve uygulama layout önbelleği yüklemenin hemen ardından yenileniyor;
  ayrıca “Profili Kaydet” düğmesine basmak gerekmiyor.
- [x] Kırpma bileşenine yükleme başarı durumu ve “profiline uygulandı” geri bildirimi
  eklendi.
- [x] Geçici doğrulama hesabıyla avatar ve banner ayrı ayrı seçildi, kırpıldı,
  yüklendi ve sayfa yenilemesinden sonra kalıcı olduğu doğrulandı.
- [x] Geçici hesap, medya kayıtları ve yerel test dosyaları doğrulama sonrasında
  temizlendi.
- [x] Cloudflare veya statik TURN kullanılabildiğinde WebRTC bağlantısı
  `iceTransportPolicy: relay` ile yalnızca gerçek relay candidate pair kabul edecek
  şekilde değiştirildi.
- [x] Cloudflare TURN yanıtına uygulama STUN yedeği eklenmeye devam ediyor; TURN
  kimliği alınamazsa kullanıcı görünür hata alıyor ve kontrollü doğrudan bağlantı
  deneniyor.
- [x] Seçilen bağlantının `TURN RELAY` olup olmadığı `getStats()` üzerinden
  ölçülmeye devam ediyor.
- [x] ESLint, TypeScript ve production build kalite kapıları başarıyla geçti.
- [ ] Coolify dağıtımından sonra iki fiziksel cihazda `BAĞLI · TURN RELAY` durumu
  ve çift yönlü gerçek mikrofon sesi doğrulanacak.

## 30 Temmuz 2026 — Ses, kamera ve ekran paylaşımı kararlılığı

Durum: **Kod doğrulandı; production iki cihaz testi bekleniyor**

- [x] Sesin iletildiği kullanıcı testiyle TURN ve temel sinyalleşmenin çalıştığı
  doğrulandı.
- [x] Mikrofon, kamera veya ekran açılıp kapandığında bütün eşlerde gereksiz SDP
  pazarlığı başlatan akış kaldırıldı; yalnızca medya türünün ilk yayınında pazarlık
  yapılıyor.
- [x] Mikrofon RTP gönderimi yüksek önceliğe alındı ve 64 Kbit/sn ses bütçesiyle
  video trafiğinden ayrıldı.
- [x] Kamera 640×360 hedef, en fazla 960×540 ve 20 kare/sn yakalama profiline;
  gönderici tarafı 420 Kbit/sn ve 18 kare/sn sınırına alındı.
- [x] Ekran paylaşımı en fazla 1920×1080, 20 kare/sn yakalama ve 1,6 Mbit/sn,
  15 kare/sn gönderim profiline alındı.
- [x] Mikrofon yakalamada yankı engelleme, gürültü bastırma, otomatik kazanç,
  mono kanal ve 48 kHz tercihleri seçili cihaz kullanılırken de korunuyor.
- [x] Konuşma göstergesinin her kısa sessizlikte veritabanına istek göndermesi
  engellendi; 650 ms bırakma gecikmesi ve 400 ms durum güncelleme sınırı eklendi.
- [x] Ekran paylaşımında önce oda genelindeki tek paylaşım kilidi alınıyor, sonra
  görüntü izi eşlere yayınlanıyor; yayın başarısızsa durum ve medya eksiksiz geri
  alınıyor.
- [x] Ekran paylaşımını durdurma işlemi çift `ended` olayı ve kullanıcı tıklaması
  yarışına karşı idempotent hâle getirildi.
- [x] TypeScript, ESLint ve production build kalite kapıları başarıyla geçti.
- [x] Coolify dağıtımından sonra iki fiziksel cihazda kesintisiz çift yönlü ses
  kullanıcı tarafından doğrulandı.
- [ ] Kamera akıcılığı ve ekran paylaşımının merkez sahnede görünmesi iki fiziksel
  cihazda doğrulanacak.

## 30 Temmuz 2026 — Ekran kilidi ve kamera gecikmesi düzeltmesi

Durum: **Kod doğrulandı; production iki cihaz testi bekleniyor**

- [x] Ekran paylaşımı durumunda Prisma transaction içinden fırlatılan özel hatanın
  genel 500 yanıtına dönüşerek “Sesli oda ayarı kaydedilemedi” mesajı üretmesi
  engellendi.
- [x] Ham advisory-lock sorgusu kaldırıldı; tek ekran paylaşımı kuralı Serializable
  transaction ve çakışma durumunda güvenli yeniden denemeyle korunuyor.
- [x] Bağlantısı kesilmiş ve 45 saniyedir heartbeat göndermeyen eski katılımcıların
  ekran paylaşımı kilidini tutması engellendi.
- [x] Ekran paylaşımı başarısız olduğunda sunucu artık her durumda açıklayıcı Türkçe
  JSON hata yanıtı döndürüyor.
- [x] Ses gönderici ve mikrofon ayarları değiştirilmedi.
- [x] Kamera yakalama ve RTP profili düşük gecikme için 360p/18 FPS/420 Kbit/sn
  seviyesine çekildi; kare hızını koruyan kalite düşürme tercihi eklendi.
- [x] TypeScript, ESLint ve production build kalite kapıları başarıyla geçti.
- [ ] İki fiziksel cihazla kamera/ekran doğrulaması yapılacak.

## 30 Temmuz 2026 — Kesintisiz medya taşıyıcıları ve 200 kişilik oda sınırı

Durum: **Kod ve migration doğrulandı; production medya testi ve SFU bekleniyor**

- [x] Son gerçek oda kayıtlarında iki kullanıcı için 12 offer, 10 answer ve 30 ICE
  sinyali oluştuğu ölçüldü; kamera/ekran açılışındaki tekrar pazarlığın çalışan
  sesi de kestiği kök neden olarak doğrulandı.
- [x] Seçilen bütün ICE adaylarının Cloudflare UDP relay olduğu doğrulandı; sorun
  TCP TURN bağlantısı veya eksik relay değildir.
- [x] Ekran durum API'si geçici oda ve gerçek Auth.js JWT oturumuyla çağrıldı;
  `200 {"ok":true}` yanıtı doğrulandı ve test verisi temizlendi.
- [x] Kamera ve ekran için PeerConnection kurulurken ayrı, sabit video taşıyıcıları
  hazırlanıyor; gerçek medya açıldığında yeniden SDP pazarlığı yerine `replaceTrack`
  ile aynı RTP göndericisine geçiriliyor.
- [x] Eşzamanlı offer çakışmasında oluşan ikinci transceiver üçlüsündeki uzak ekran
  kanalının kamera olarak sınıflandırılması düzeltildi; her üçlü grubun üçüncü video
  kanalı artık ekran paylaşımı olarak merkez sahneye bağlanıyor.
- [x] Kamera/ekran kapatıldığında transceiver kaldırılmıyor; düşük maliyetli taşıyıcıya
  dönülerek ses akışını kesen negotiation fırtınası engelleniyor.
- [x] Konuşan kişi göstergesi dört saniyelik veritabanı heartbeat sonucundan
  ayrıldı; uzak RTP synchronization source ses seviyesi 160 ms aralıkla ve 420 ms
  bırakma süresiyle yerel olarak algılanıyor.
- [x] Konuşma göstergesi için yapılan gereksiz veritabanı durum istekleri kaldırıldı.
- [x] Oda oluşturma arayüzü ve sunucu doğrulaması en fazla 200 kişi kabul edecek
  şekilde güncellendi.
- [x] `VoiceRoom_capacity` PostgreSQL kısıtı 2–200 aralığına çıkarıldı.
- [x] `20260730190000_expand_voice_room_capacity` migration'ı Neon'a başarıyla
  uygulandı.
- [x] Prisma validate, TypeScript, ESLint ve production build başarılı.
- [ ] Mevcut P2P mesh bağlantısı 200 eşzamanlı medya kullanıcısını taşıyamaz.
  Gerçek 200 kişilik ses/kamera/ekran için planlanan LiveKit SFU kurulumu ve
  `LIVEKIT_URL`, `NEXT_PUBLIC_LIVEKIT_URL`, `LIVEKIT_API_KEY`,
  `LIVEKIT_API_SECRET` değişkenleri gereklidir.

## 30 Temmuz 2026 — Landing hero gerçek platform istatistikleri

Durum: **Tamamlandı**

- [x] Hero istatistiklerindeki `120+`, `2.400+`, `540+` ve `38` sahte değerleri
  kaldırıldı.
- [x] Oyun projesi sayısı herkese açık, taslak veya iptal edilmemiş gerçek oyun
  projelerinden hesaplanıyor.
- [x] Aktif geliştirici sayısı e-postası doğrulanmış ve hesabı etkin gerçek
  kullanıcılardan hesaplanıyor.
- [x] Tasarım sayısı yayımlanmış tamamlanmış tasarım kayıtlarından hesaplanıyor.
- [x] Canlı oda sayısı son 45 saniyede etkin katılımcısı bulunan açık odalardan
  PostgreSQL zamanı kullanılarak hesaplanıyor.
- [x] Localhost üzerinde gerçek değerler `1 oyun projesi`, `6 aktif geliştirici`,
  `0 tasarım` ve `0 canlı oda` olarak doğrulandı.
- [x] TypeScript, ESLint ve production build başarılı.

## 30 Temmuz 2026 — Herkese açık topluluk duyuruları

Durum: **Tamamlandı**

- [x] `/topluluk` sayfasındaki beş sahte oyun, tasarım ve geliştirme günlüğü
  paylaşımı kaldırıldı.
- [x] Public topluluk sayfası yalnızca silinmemiş ve moderatör/yönetici tarafından
  yayımlanmış gerçek `CommunityPost` duyurularını gösteriyor.
- [x] “Topluluğu Keşfet” düğmesi ve `/app/topluluk` ya da `/giris` yönlendirmesi
  public sayfadan kaldırıldı.
- [x] Landing navbarındaki mevcut `Topluluk → /topluluk` bağlantısı korunarak
  doğrudan resmî duyuru akışına bağlandı.
- [x] Ana sayfa `force-dynamic` yapıldı; yeni proje, kullanıcı, tasarım veya canlı
  oda verisi sonraki sayfa isteğinde yeniden hesaplanıyor.
- [x] Localhost `/topluluk` HTTP 200, gerçek “deneme1” duyurusu görünür, sahte
  Project Nebula içeriği ve uygulama CTA'sı görünmez olarak doğrulandı.
- [x] TypeScript, ESLint ve production build başarılı.

## 27 Temmuz 2026 — Production doğrulama bağlantısı düzeltmesi

Durum: **Doğrulandı**

- [x] Doğrulama e-postasının Coolify ortamında `localhost` adresi üretmesine
  neden olan sabit ortam URL önceliği kaldırıldı.
- [x] Public uygulama adresi sırasıyla Coolify URL/FQDN, geçerli production
  ortam adresi ve güvenilir proxy başlıklarından çözümleniyor.
- [x] Production ortamında `localhost` tabanlı doğrulama bağlantısı üretilmesi
  engellendi.
- [x] Doğrulama sonucu yönlendirmeleri de aynı güvenilir public origin
  çözümleyicisine bağlandı.
- [x] Mevcut doğrulanmamış hesaplar için 60 saniyelik korumalı yeniden gönderme
  API'si ve giriş ekranı eylemi eklendi.
- [x] Yeniden gönderme yanıtı hesap varlığını dışarıya açıklamayacak şekilde
  genelleştirildi.
- [x] ESLint, TypeScript, API kontrolü ve production build başarıyla geçti.

## 27 Temmuz 2026 — Sesli oda uzak ses aktarımı dayanıklılığı

Durum: **Kod doğrulandı; iki farklı gerçek ağda kullanıcı testi bekleniyor**

- [x] Yerel konuşma göstergesinin medya aktarımından bağımsız çalıştığı ve
  sorunun uzak WebRTC/oynatma zincirinde olduğu doğrulandı.
- [x] İşlenirken hata alan sinyallerin görülmüş sayılıp kalıcı olarak atlanması
  engellendi; başarısız sinyal yeniden işleniyor.
- [x] Sinyal sorgularının üst üste binmesi engellendi.
- [x] Tarayıcı yerel ayarından bağımsız, kullanıcı kimliğine göre deterministik
  WebRTC teklif sahibi seçimi uygulandı.
- [x] Kopan veya başarısız ICE bağlantısı için gerçek ICE restart ve karşı
  taraftan yenileme isteme akışı eklendi.
- [x] Uzak medya `event.streams` akışı korunarak ses elementine bağlandı.
- [x] Tarayıcı otomatik oynatmayı engellerse görünür
  `Katılımcı Seslerini Etkinleştir` eylemi gösteriliyor; uzak ses izi açıldığında
  oynatma yeniden deneniyor.
- [x] Sabit `BAĞLI` rozeti gerçek eş bağlantı durumuna göre `HAZIR`,
  `BAĞLANIYOR`, `BAĞLI` veya `YENİDEN BAĞLANIYOR` gösteriyor.
- [x] Aktif oda katılımcılarına özel ICE yapılandırma API'si ve opsiyonel TURN
  relay ortam değişkenleri eklendi.
- [x] ESLint, TypeScript ve production build başarıyla geçti.
- [ ] Coolify dağıtımından sonra iki farklı gerçek kullanıcı ve farklı ağ
  bağlantısıyla çift yönlü ses testi yapılacak.

## 27 Temmuz 2026 — Cloudflare Realtime TURN bağlantısı

Durum: **Kod doğrulandı; Coolify anahtarları ve gerçek ağ testi bekleniyor**

- [x] Cloudflare TURN anahtar kimliği ve API jetonu yalnızca sunucu tarafında
  kullanılacak şekilde ortam değişkenleri tanımlandı.
- [x] Aktif sesli oda katılımcısı için Cloudflare API'sinden kısa ömürlü ICE
  kimliği üreten korumalı rota eklendi.
- [x] Tarayıcıların kullanamadığı 53 numaralı port adresleri ICE yanıtından
  güvenli biçimde ayıklanıyor.
- [x] Cloudflare isteği başarısız olursa statik TURN, o da yoksa STUN
  yapılandırmasına geri dönüş korunuyor.
- [x] Boş göndericiyle kurulmuş ilk SDP sonrasında eklenen mikrofon, kamera ve
  ekran izleri için zorunlu yeniden pazarlık eklendi.
- [x] RTP göndericileri gerçek `MediaStream` kimliğiyle SDP'ye bağlandı; uzak
  ses ve ekran izlerinin karşı tarafta doğru akış olarak oluşması sağlandı.
- [x] Oda başına tek ekran paylaşımı sunucu tarafı kilitle güvenceye alındı ve
  aktif ekran bütün katılımcıların merkez sahnesine sabitlendi.
- [x] Sesli oda bağlantı rozetinde Cloudflare TURN, statik TURN veya doğrudan
  bağlantı türü görünür hâle getirildi.
- [x] ESLint, TypeScript ve production build başarıyla tamamlandı.
- [ ] Coolify'a `CLOUDFLARE_TURN_KEY_ID` ve
  `CLOUDFLARE_TURN_API_TOKEN` değerleri eklenecek.
- [ ] İki farklı gerçek ağda çift yönlü ses aktarımı doğrulanacak.

## 28 Temmuz 2026 — WebRTC kök neden analizi ve çift yönlü RTP doğrulaması

Durum: **Kod ve iki bağımsız kullanıcı oturumu doğrulandı; production ağ testi bekleniyor**

- [x] Neon sinyalleşme kayıtlarında offer, answer ve iki yönlü ICE adaylarının
  üretildiği doğrulandı.
- [x] Host, server-reflexive ve Cloudflare relay adaylarının sinyalleşme katmanından
  iki kullanıcıya ulaştığı doğrulandı.
- [x] Eski deterministik teklif/restart akışı kaldırıldı; eşzamanlı teklifler için
  polite/impolite rollback kullanan perfect negotiation düzeni kuruldu.
- [x] Tek bir eski veya geçersiz ICE adayının polling kuyruğunu sonsuza kadar
  kilitlemesi engellendi; sinyaller bağımsız tüketiliyor.
- [x] Mikrofon, kamera ve ekran izleri kalıcı transceiver göndericilerine
  `replaceTrack` ile bağlanıyor; stream kimliği SDP'ye ekleniyor.
- [x] Sonradan açılan mikrofon ve yeniden katılan kullanıcılar
  `negotiationneeded` üzerinden yeniden pazarlık yapıyor.
- [x] Her uzak kullanıcı için ayrı autoplay ses elementi, görünür oynatma izni
  kurtarma eylemi, kişisel ses seviyesi ve çıkış cihazı bağlantısı korundu.
- [x] `RTCPeerConnection.getStats()` ile gerçek RTP baytları ve seçilen ICE
  candidate pair ölçülüyor; arayüz artık yalnızca yapılandırılmış sağlayıcıya
  bakarak yanlış `TURN` durumu göstermiyor.
- [x] Cloudflare kimlik isteği başarısız olduğunda STUN geri dönüşü kullanıcıya
  açıkça bildiriliyor; hata sessizce yutulmuyor.
- [x] İki bağımsız, doğrulanmış kullanıcı oturumunda sentetik ses iziyle A → B
  yönünde `111166` bayt alım ve sonraki ölçümde `105300` bayt artış doğrulandı.
- [x] Aynı oturumda B → A yönünde `32110` bayt ses alımı doğrulandı.
- [x] Alıcı ses elementlerinin `paused=false` ve `readyState=4` durumunda olduğu
  doğrulandı.
- [x] Geçici doğrulama kullanıcıları, oda, sinyaller ve tanılama kontrolü
  testten sonra kaldırıldı.
- [x] ESLint, TypeScript ve production build kalite kapıları başarıyla geçti.
- [ ] Coolify dağıtımından sonra iki farklı fiziksel ağda seçilen candidate pair
  `TURN RELAY` olarak doğrulanacak.

## 30 Temmuz 2026 — Proje işlem menüsü ve Türkçe metin temizliği

Durum: **Tamamlandı**

- [x] Proje kartındaki üç nokta menüsünün kapak alanındaki `overflow-hidden`
  nedeniyle kırpıldığı tespit edildi.
- [x] Kompakt işlem menüsü `document.body` üzerinde açılan erişilebilir bir portala
  taşındı; kart ve kapak sınırlarından bağımsız hâle getirildi.
- [x] Menü, ekranın kullanılabilir alanını ölçerek yeterli alan yoksa düğmenin
  üstüne açılıyor; pencere boyutu ve kaydırma sırasında konumunu güncelliyor.
- [x] Dışarı tıklama ve Escape ile kapanma, odağın tetikleyiciye dönmesi,
  `aria-expanded`, `aria-controls` ve menu semantiği eklendi.
- [x] Kaynak dosyaların tamamı mojibake ve bozuk UTF-8 örüntüleri için tarandı;
  bozuk kaynak metin bulunmadı.
- [x] Neon kullanıcı metni sütunları tarandı; bozuk karakter içeren tek
  `ProjectRole` kaydındaki “Ekip Arkadaşı” başlığı, açıklaması, gereksinimleri
  ve sorumlulukları doğru Türkçe karakterlerle düzeltildi.
- [x] Düzeltme sonrası veritabanı taramasında bozuk kullanıcı metni kalmadığı
  doğrulandı.
- [x] ESLint, TypeScript ve production build kalite kapıları başarıyla geçti.

## 30 Temmuz 2026 — Uygulama menü sistemi görsel iyileştirmesi

Durum: **Tamamlandı**

- [x] Mevcut uygulama rotaları, moderatör yetki filtresi, Auth.js çıkış akışı,
  bildirim sayacı ve komut paleti davranışları değiştirilmeden korundu.
- [x] Uzun ve düz sol menü; `Üretim`, `Topluluk`, `Yönetim` ve `Hesap` başlıkları
  altında daha hızlı taranabilen bir bilgi mimarisine dönüştürüldü.
- [x] Aktif menü durumu düşük yoğunluklu mor yüzey, ince vurgu çizgisi ve erişilebilir
  `aria-current` işaretiyle belirginleştirildi.
- [x] Marka, kullanıcı ve çıkış alanları kontrollü cam yüzeylerle yeniden dengelendi;
  masaüstü ve mobil panel genişlikleri uygulama kabuğuyla eşleştirildi.
- [x] Üst çubuktaki sayfa başlığı, arama, bildirim ve profil menüsü daha net bir
  görsel hiyerarşiye kavuşturuldu.
- [x] Geçişler 180 ms seviyesinde tutuldu, reduced-motion desteği korundu ve uygulama
  bağlantılarının ön yüklenmesi açıkça etkinleştirildi.
- [x] Korumasız tarayıcı oturumunda `/app` rotasının `/giris` sayfasına yönlendiği
  doğrulandı; uygulama içi görsel oturum testi için giriş yapılmış oturum gerekiyor.
- [x] ESLint, TypeScript ve production build kalite kapıları başarıyla geçti.

## 30 Temmuz 2026 — Kalıcı görsel depolama ve banner onarımı

Durum: **Tamamlandı**

- [x] Görsellerin çalışan Coolify konteynerindeki `public/uploads` dizinine yazıldığı
  ve yeni dağıtımlarda dosya kaybolurken veritabanındaki URL'nin kaldığı kök neden
  olarak doğrulandı.
- [x] `MediaAsset` modeline kalıcı ikili medya verisi eklendi ve
  `20260730150000_store_media_bytes` migration'ı Neon'a uygulandı.
- [x] Yeni yüklemeler veritabanına atomik biçimde kaydediliyor ve
  `/api/media/[assetId]` üzerinden doğru içerik türüyle sunuluyor.
- [x] Profil, tamamlanan eser, moderasyon ve mesajlaşma doğrulamaları yeni kalıcı
  medya adreslerini kabul edecek biçimde güncellendi.
- [x] Kayıp eski görseller profil düzenleyicide kırık görsel simgesi göstermiyor;
  kullanıcıya yeni görsel seçme durumu sunuluyor.
- [x] Profil ve herkese açık profil banner'larında görsel yüklenemese bile kontrollü
  mor-mavi arka plan korunuyor.
- [x] Prisma Client üretimi, ESLint, TypeScript ve production build başarıyla geçti.

## 31 Temmuz 2026 — İngilizce/Türkçe dil ve ortak tema sistemi

Durum: **Tamamlandı**

- [x] Varsayılan dil İngilizce olarak ayarlandı; Türkçe seçeneği landing, mobil menü,
  giriş/kayıt ekranları, uygulama yan menüsü ve ayarlar ekranından erişilebilir oldu.
- [x] Dil ve tema tercihleri aynı alan adına ait güvenli cookie ile bir yıl boyunca
  korunuyor; rota yapısı ve Auth.js oturum akışı değiştirilmedi.
- [x] Landing sayfasındaki eski bağımsız tema durumu ortak tercih sağlayıcısına
  bağlandı; giriş, kayıt ve `/app` yüzeyleri aynı açık/koyu temayı kullanıyor.
- [x] Uygulama kabuğu için açık tema yüzey, metin, form ve sınır kontrastları eklendi.
- [x] Statik arayüz metinleri ile sonradan açılan panel, bildirim ve hata metinlerini
  kapsayan merkezi İngilizce çeviri katmanı oluşturuldu; kullanıcı içeriği veri
  kaynağında değiştirilmedi.
- [x] Dil değişimi aynı rotada kontrollü yenileme kullanıyor; form işlemleri, gerçek
  zamanlı ses ve mesajlaşma durum yönetimine müdahale etmiyor.
- [x] Tarayıcıda İngilizce varsayılan, Türkçe geçişi, açık tema ve tercihlerin yenileme
  sonrasında korunması doğrulandı.
- [x] ESLint, TypeScript ve production build kalite kapıları başarıyla geçti.

## 2 Ağustos 2026 — Tam İngilizce arayüz denetimi

Durum: **Doğrulanıyor**

- [x] Landing, kimlik doğrulama, uygulama kabuğu, projeler, ekip, başvurular,
  mesajlaşma, profil, moderasyon, tamamlanan eserler ve sesli oda arayüzlerindeki
  sözlük dışı Türkçe metinler kaynak kodu genelinde tarandı.
- [x] Form etiketleri, boş/yükleme/hata durumları, modal metinleri, erişilebilirlik
  etiketleri, filtreler, bildirimler ve dinamik WebRTC uyarıları İngilizce sözlüğe
  eklendi.
- [x] Tarih ay adları, sayaçlar, katılımcı ifadeleri ve kullanıcı/proje adı içeren
  bildirimler için dinamik çeviri kuralları oluşturuldu.
- [x] Doğrulama e-postalarındaki Türkçe alternatif kaldırıldı; kayıt ve yeniden
  doğrulama e-postalarının konusu, HTML içeriği ve düz metin sürümü yalnızca
  İngilizce üretiliyor.
- [x] Proje, eser, topluluk gönderisi, yorum ve mesaj gibi kullanıcı tarafından
  yazılan içerikler otomatik arayüz çevirisinden ayrıldı.
- [x] `npm run check:i18n` kalite kapısı eklendi; sözlüğe alınmamış Türkçe arayüz
  metni bulunduğunda komut başarısız oluyor.
- [x] Kaynak denetimi ve `npm run check:i18n` sonucu: 0 eksik metin.
- [x] İkinci katman arayüz envanteri; Türkçe karakter içermeyen küçük etiketleri,
  JSX özelliklerini, erişilebilirlik metinlerini, meta açıklamalarını, sayaçları ve
  dinamik kullanıcı/proje adlarıyla birleşen sistem cümlelerini kapsayacak biçimde
  genişletildi.
- [x] `npm run check:i18n`, ESLint, TypeScript ve production build başarıyla geçti.
