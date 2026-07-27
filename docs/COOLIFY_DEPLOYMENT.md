# KAL DEV — Coolify Yayın Rehberi

Bu proje GitHub `main` dalındaki her yeni commit sonrasında Coolify tarafından
otomatik olarak yeniden dağıtılacak şekilde hazırlanmıştır.

## Coolify uygulama ayarları

1. Coolify içinde yeni bir **Docker Compose** uygulaması oluştur.
2. GitHub App kaynağından `Erhanalp35/KALDEV` deposunu seç.
3. Dal olarak `main` kullan.
4. Compose dosyası olarak `/docker-compose.coolify.yml` seç.
5. `kaldev` servisi için alan adını `https://qurnavax.com` olarak tanımla.
6. **Auto Deploy** seçeneğini etkinleştir.
7. GitHub App kullanılmıyorsa Coolify tarafından üretilen GitHub webhook’unu
   yalnızca `push` olayları için depoya ekle.

Coolify’ın GitHub App entegrasyonu kullanıldığında yeni `main` commit’leri
otomatik olarak algılanır. Manuel webhook kullanılıyorsa webhook sırrı parola
gibi korunmalıdır.

## Zorunlu ortam değişkenleri

Coolify **Environment Variables** ekranında aşağıdaki değerleri tanımla:

```dotenv
DATABASE_URL=Neon pooled bağlantı adresi
DIRECT_URL=Neon direct bağlantı adresi
AUTH_SECRET=en az 32 bayt güçlü ve benzersiz değer
AUTH_URL=https://qurnavax.com
AUTH_TRUST_HOST=true
APP_URL=https://qurnavax.com
AUTH_GOOGLE_ID=Google OAuth istemci kimliği
AUTH_GOOGLE_SECRET=Google OAuth istemci gizli anahtarı
INITIAL_ADMIN_EMAIL=erhanalpgocmen@gmail.com
RESEND_API_KEY=Resend API anahtarı
EMAIL_FROM=KAL DEV <hesap@qurnavax.com>
TRUSTED_PROXY_PROVIDER=none
TRUST_PROXY_HEADERS=false
CLOUDFLARE_TURN_KEY_ID=Cloudflare TURN anahtar kimliği
CLOUDFLARE_TURN_API_TOKEN=Cloudflare TURN API jetonu
CLOUDFLARE_TURN_TTL_SECONDS=86400
TURN_URLS=
TURN_USERNAME=
TURN_CREDENTIAL=
```

Docker Compose yapılandırması Coolify'ın `COOLIFY_FQDN` ve `COOLIFY_URL`
değerlerini uygulamaya aktarır. Böylece Coolify'ın yönettiği Traefik/Caddy
reverse proxy üzerinden gelen güvenilir `x-forwarded-for` istemci adresi kayıt
güvenliği için otomatik olarak kullanılabilir. Özel bir proxy kullanıyorsanız
bu otomatik algılama yerine `TRUST_PROXY_HEADERS=true` değerini yalnızca proxy
başlığı güvenilir biçimde yeniden yazıyorsa etkinleştirin.

Sesli odalarda farklı ağlar veya kısıtlayıcı NAT koşulları arasında medya
aktarımı Cloudflare Realtime TURN ile sağlanır. Cloudflare panelinden oluşturulan
TURN anahtar kimliğini `CLOUDFLARE_TURN_KEY_ID`, uzun ömürlü gizli API jetonunu
`CLOUDFLARE_TURN_API_TOKEN` olarak Coolify ortamına ekleyin. Uygulama bu
değerleri tarayıcıya açmaz; aktif oda katılımcısı için sunucuda 24 saatlik geçici
ICE kimliği üretir. Süre gerekirse `CLOUDFLARE_TURN_TTL_SECONDS` ile en fazla
172800 saniyeye ayarlanabilir.

Cloudflare geçici kimlik üretimi kullanılamazsa `TURN_URLS`, `TURN_USERNAME` ve
`TURN_CREDENTIAL` ile tanımlanan statik TURN sunucusu yedek olarak kullanılabilir.
Bu üç değişken Cloudflare yapılandırması varken boş bırakılabilir.

Parola ve API anahtarlarını GitHub değişkenlerine veya repodaki dosyalara
yazma. Bunları yalnızca Coolify’ın kilitli ortam değişkeni alanında sakla.

`NEXT_PUBLIC_` ile başlayan değişkenler build sırasında JavaScript paketine
gömülür. `NEXT_PUBLIC_LIVEKIT_URL` kullanılacaksa hem build hem runtime
değişkeni olarak işaretlenmelidir.

## Migration ve kalıcı dosyalar

Container her açılışında `prisma migrate deploy` otomatik çalışır. Migration
başarısız olursa uygulama başlatılmaz.

`kaldev_uploads` hacmi `/app/public/uploads` yoluna bağlanır. Kullanıcıların
yüklediği avatar, banner, proje ve mesaj görselleri yeni dağıtımlarda korunur.
Bu hacim Coolify yedekleme planına dahil edilmelidir.

## Otomatik dağıtım akışı

```text
Yerel değişiklik → commit → GitHub main dalına push
→ Coolify webhook/GitHub App → Docker build
→ Prisma migration → health check → yeni sürüm
```

Her push’ta GitHub Actions ayrıca ESLint, TypeScript ve production build
kontrollerini çalıştırır.

## İlk yayın kontrolü

- `https://qurnavax.com` HTTP 200 dönüyor.
- Kayıt ve e-posta doğrulaması çalışıyor.
- `/app` oturum olmadan `/giris` sayfasına yönleniyor.
- İlk yönetici hesabında moderasyon menüsü görünüyor.
- Görsel yüklemeden sonra yeniden dağıtım yapıldığında görsel korunuyor.
- Coolify deployment loglarında tüm Prisma migration’ları uygulanmış görünüyor.
