# KAL DEV

KAL DEV; oyun geliştiricileri, tasarımcılar, sanatçılar ve ekip arayan projeler
için geliştirilen Türkçe bir üretim ve topluluk platformudur.

## Teknoloji

- Next.js App Router ve React
- TypeScript strict
- Tailwind CSS
- Auth.js
- Prisma ve Neon PostgreSQL

## Yerel kurulum

1. Node.js 20 veya daha yeni bir sürüm kullanın.
2. `.env.example` dosyasını `.env` olarak kopyalayın ve gerçek değerleri yalnızca
   yerel dosyada doldurun.
3. Bağımlılıkları ve Prisma istemcisini hazırlayın:

```powershell
npm.cmd install
npx.cmd prisma generate
```

4. Mevcut migration'ları uygulayın:

```powershell
npx.cmd prisma migrate deploy
```

5. Geliştirme sunucusunu başlatın:

```powershell
npm.cmd run dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde açılır.

## Komutlar

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

Vitest ve Playwright komutları Aşama 0 test bağımlılıkları kurulduğunda bu
listeye eklenecektir.

## Uygulama alanları

- `/`: Tanıtım sayfası
- `/giris` ve `/kayit`: Kimlik doğrulama
- `/app`: Giriş gerektiren çalışma alanı
- `/app/projeler`: Proje yönetimi
- `/app/ekip-bul`: Açık ekip rolleri
- `/app/basvurularim`: Kullanıcının ekip başvuruları

## Veritabanı

Prisma migration dosyaları `prisma/migrations` altında tutulur. Yeni şema
değişiklikleri geliştirme ortamında açıklayıcı bir migration adıyla oluşturulur;
paylaşılan ortamlarda yalnızca `prisma migrate deploy` kullanılır.

## Güvenlik

- Gerçek bağlantı adresleri ve anahtarlar repoya eklenmez.
- `.env` dosyası git tarafından yok sayılır.
- Daha önce paylaşılmış bir anahtar yeni değerle değiştirilmeden güvenli kabul
  edilmez.
- Veritabanı parolası Neon panelinden yenilendiğinde hem pooled hem direct
  bağlantı adresleri birlikte güncellenir.

## Yol haritası

Güncel aşama, engeller ve kalite sonuçları
[`docs/KALDEV_ROADMAP.md`](docs/KALDEV_ROADMAP.md) dosyasında izlenir. Yeni bir
geliştirme çalışması bu belge okunmadan başlatılmaz ve çalışma sonunda belge
güncellenir.

## Coolify ile production yayını

Proje, Docker Compose üzerinden Coolify’da çalışacak şekilde hazırlanmıştır.
Container açılışında Prisma migration’ları uygulanır ve kullanıcı yüklemeleri
kalıcı Docker hacminde korunur.

Kurulum, ortam değişkenleri ve otomatik GitHub dağıtımı için
[`docs/COOLIFY_DEPLOYMENT.md`](docs/COOLIFY_DEPLOYMENT.md) belgesini izleyin.
