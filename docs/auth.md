# KAL DEV kimlik doğrulama altyapısı

Bu belge Neon PostgreSQL, Prisma ve Auth.js tabanlı kayıt/giriş sisteminin
yerel geliştirme kurulumunu açıklar. Gerçek bağlantı adreslerini veya gizli
anahtarları kaynak koduna eklemeyin.

## Ortam değişkenleri

`.env.example` dosyasını örnek alarak proje kökünde `.env` oluşturun.

- `DATABASE_URL`: Neon tarafından verilen pooled PostgreSQL bağlantısıdır ve
  uygulamanın çalışma zamanında kullanılır.
- `DIRECT_URL`: Neon direct connection adresidir ve migration işlemlerinde
  kullanılır.
- `AUTH_SECRET`: JWT imzalama ve IP adresi HMAC hashleme anahtarıdır.
- `AUTH_URL`: Yerel geliştirmede `http://localhost:3000` olmalıdır.
- `AUTH_GOOGLE_ID`: Google Cloud web istemcisinin istemci kimliğidir.
- `AUTH_GOOGLE_SECRET`: Google Cloud web istemcisinin gizli anahtarıdır.
- `RESEND_API_KEY`: Production doğrulama e-postalarını gönderen Resend anahtarıdır.
- `EMAIL_FROM`: Resend üzerinde doğrulanmış alan adından gönderici adresidir.
- `MAX_ACCOUNTS_PER_IP`: Production ortamında aynı bağlantıdan açılabilecek
  hesap sayısıdır; varsayılan değer `3` olarak korunur.
- `TRUSTED_PROXY_PROVIDER`: Doğrudan Vercel veya Cloudflare arkasında
  çalışıyorsanız sırasıyla `vercel` ya da `cloudflare`; diğer durumlarda
  `none` olmalıdır.
- `TRUST_PROXY_HEADERS`: Yalnızca kontrol ettiğiniz reverse proxy
  `x-forwarded-for` başlığını güvenilir biçimde yeniden yazıyorsa `true` yapın.

Coolify dağıtımında Compose dosyası platformun `COOLIFY_FQDN` ve `COOLIFY_URL`
değerlerini çalışma ortamına aktarır. Kayıt güvenliği Coolify'ın yönettiği
reverse proxy başlığını bu işaret üzerinden otomatik olarak tanır.

Güçlü bir `AUTH_SECRET` üretmek için aşağıdaki komutu çalıştırabilirsiniz:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Komutun çıktısını yalnızca yerel `.env` veya dağıtım platformunun secret
yönetimine ekleyin.

## Prisma

İstemciyi üretmek ve şemayı doğrulamak için:

```powershell
npx prisma generate
npx prisma validate
```

İlk migration bu repoda `prisma/migrations/20260724173000_init_auth` altında
hazırdır. Neon bağlantıları eklendikten sonra production benzeri ortamlarda:

```powershell
npx prisma migrate deploy
```

Şema üzerinde yeni bir değişiklik geliştirirken:

```powershell
npx prisma migrate dev --name aciklayici_migration_adi
```

Migration komutlarında `DIRECT_URL`, uygulama sorgularında pooled
`DATABASE_URL` kullanılır.

## Geliştirme

```powershell
npm run dev
```

Geliştirme ve production başlatma komutları, özellikle Windows ortamında Resend
TLS sertifika zincirinin güvenilir sistem sertifika deposuyla doğrulanabilmesi
için Node.js sistem CA desteğini etkinleştirir.

- Kayıt sayfası: `/kayit`
- Giriş sayfası: `/giris`
- Auth.js endpoint'i: `/api/auth/[...nextauth]`
- Kayıt endpoint'i: `POST /api/auth/register`

## Kayıt akışı

Hem tarayıcı hem API; e-posta, kullanıcı adı, görünen ad ve şifreyi Zod ile
doğrular. Şifre bcrypt maliyet faktörü 12 ile hashlenir ve yalnızca
`passwordHash` alanına yazılır. Kullanıcıya `KD-` önekli, dokuz rakamlı ve
benzersiz bir KAL kodu atanır. Kod çakışırsa işlem yeni kodla tekrar edilir.

## Oturum yöntemi

Credentials ve Google sağlayıcılarıyla JWT session kullanılır. Başarılı girişte JWT yalnızca
kullanıcı kimliği, kullanıcı adı ve KAL kodunu taşır. `passwordHash` hiçbir
zaman token, session veya API response içine eklenmez. Auth.js'in CSRF, imzalı
cookie ve production secure-cookie varsayılanları değiştirilmemiştir.

## Google ile giriş

Google Cloud Console içinde OAuth izin ekranını hazırlayın ve uygulama türü
olarak `Web application` istemcisi oluşturun.

Yerel geliştirme için:

- Yetkili JavaScript kaynağı: `http://localhost:3000`
- Yetkili yönlendirme URI'si:
  `http://localhost:3000/api/auth/callback/google`

Production için aynı değerleri gerçek HTTPS alan adıyla ekleyin:

- Yetkili JavaScript kaynağı: `https://alanadiniz.com`
- Yetkili yönlendirme URI'si:
  `https://alanadiniz.com/api/auth/callback/google`

Google Cloud tarafından verilen değerleri `.env.local` ve Coolify ortam
değişkenlerine `AUTH_GOOGLE_ID` ile `AUTH_GOOGLE_SECRET` adıyla ekleyin. Google
e-postası doğrulanmamış hesaplar kabul edilmez. Doğrulanmış e-posta mevcut bir
KAL DEV hesabıyla eşleşiyorsa Google kimliği güvenli biçimde o hesaba bağlanır.

## E-posta doğrulaması

E-posta/şifre ile kayıt sırasında sistem 24 saat geçerli, tek kullanımlık bir
doğrulama bağlantısı üretir. Token veritabanında düz metin değil SHA-256 özeti
olarak tutulur. Bağlantı açılmadan Credentials girişi kabul edilmez.

Production gönderimi için:

1. Resend hesabı oluşturun.
2. Production alan adınızı Resend `Domains` bölümünde ekleyin.
3. Resend'in verdiği DNS kayıtlarını alan adınızın DNS yönetimine ekleyip alan
   adını doğrulayın.
4. Resend API anahtarını `RESEND_API_KEY` olarak Coolify'a ekleyin.
5. Doğrulanmış alan adındaki göndericiyi örneğin
   `KAL DEV <hesap@alanadiniz.com>` biçiminde `EMAIL_FROM` olarak ekleyin.
6. `APP_URL` ve `AUTH_URL` değerlerini production HTTPS adresine ayarlayın.
7. Coolify uygulamasını yeniden dağıtın ve gerçek bir kayıtla teslimatı sınayın.

Doğrulama bağlantısının public adresi Coolify dağıtımında `COOLIFY_URL` veya
`COOLIFY_FQDN` üzerinden çözülür. Production ortamında `localhost` değeri
kullanılmaz. Bağlantı ulaşmazsa kullanıcı giriş ekranındaki
`Doğrulama E-postasını Gönder` eylemiyle 60 saniyelik istek aralığına uyarak
yeni bağlantı isteyebilir.

## IP başına hesap sınırı

Başarılı kayıtlar `AccountRegistration` tablosuna yazılır. Kullanıcı hesabı
silinse bile bu kayıt korunarak limitin sil-yeniden-kayıt yöntemiyle aşılması
engellenir. IP adresi düz metin olarak saklanmaz; `AUTH_SECRET` ile HMAC-SHA256
uygulanarak 64 karakterlik hash halinde tutulur. Serializable transaction
içinde aynı IP hashine ait en fazla üç hesap oluşturulabilir. Bu sınır
`MAX_ACCOUNTS_PER_IP` ile değiştirilebilir. Yerel geliştirmede değişken
tanımlanmadığında test akışlarını engellememek için daha yüksek geliştirme
varsayılanı kullanılır.

Hiçbir proxy başlığı varsayılan olarak production ortamında güvenilir kabul
edilmez. Vercel veya Cloudflare başlığı yalnızca `TRUSTED_PROXY_PROVIDER`
doğru sağlayıcıya ayarlandığında okunur. Kendi reverse proxy'niz istemci
başlığını silip yeniden yazıyorsa `TRUST_PROXY_HEADERS=true` kullanabilirsiniz.

## Güvenlik notları

- E-posta ve kullanıcı adı benzersizdir.
- Uzmanlık rolleri virgüllü metin yerine ilişkisel `UserRole` tablosundadır.
- Giriş hataları kullanıcının var olup olmadığını açıklamaz.
- Şifreler, bağlantı adresleri ve secret değerleri loglanmaz.
- Kayıt limiti transaction içinde tekrar kontrol edilir.
- Google girişi yalnızca gerekli ortam değişkenleri tanımlandığında etkinleşir.
- Discord girişi projeden kaldırılmıştır.
- Şifre sıfırlama henüz uygulanmamıştır.
