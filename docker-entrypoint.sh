#!/bin/sh
set -eu

mkdir -p /app/public/uploads/showcase

if [ -d /app/public-seed/uploads ]; then
  cp -Rn /app/public-seed/uploads/. /app/public/uploads/ 2>/dev/null || true
fi

chown -R nextjs:nodejs /app/public/uploads

echo "KAL DEV veritabanı migration'ları uygulanıyor..."
su-exec nextjs ./node_modules/.bin/prisma migrate deploy

echo "KAL DEV uygulaması başlatılıyor..."
exec su-exec nextjs "$@"
