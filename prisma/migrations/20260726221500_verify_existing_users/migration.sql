-- E-posta doğrulaması zorunlu hâle gelmeden önce oluşturulmuş hesapların
-- erişimini koru. Bu migration sonrasında açılan hesaplar doğrulanmamış başlar.
UPDATE "User"
SET "emailVerified" = NOW()
WHERE "emailVerified" IS NULL;
