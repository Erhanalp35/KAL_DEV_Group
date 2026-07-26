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
- `TRUSTED_PROXY_PROVIDER`: Doğrudan Vercel veya Cloudflare arkasında
  çalışıyorsanız sırasıyla `vercel` ya da `cloudflare`; diğer durumlarda
  `none` olmalıdır.
- `TRUST_PROXY_HEADERS`: Yalnızca kontrol ettiğiniz reverse proxy
  `x-forwarded-for` başlığını güvenilir biçimde yeniden yazıyorsa `true` yapın.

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

Credentials provider ile JWT session kullanılır. Başarılı girişte JWT yalnızca
kullanıcı kimliği, kullanıcı adı ve KAL kodunu taşır. `passwordHash` hiçbir
zaman token, session veya API response içine eklenmez. Auth.js'in CSRF, imzalı
cookie ve production secure-cookie varsayılanları değiştirilmemiştir.

## IP başına hesap sınırı

Başarılı kayıtlar `AccountRegistration` tablosuna yazılır. Kullanıcı hesabı
silinse bile bu kayıt korunarak limitin sil-yeniden-kayıt yöntemiyle aşılması
engellenir. IP adresi düz metin olarak saklanmaz; `AUTH_SECRET` ile HMAC-SHA256
uygulanarak 64 karakterlik hash halinde tutulur. Serializable transaction
içinde aynı IP hashine ait en fazla üç hesap oluşturulabilir.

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
- Google/Discord ve şifre sıfırlama henüz yalnızca pasif arayüzdür.
