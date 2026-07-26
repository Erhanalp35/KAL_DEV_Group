import { randomBytes, randomInt } from "node:crypto";
import { hash } from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";

const MAX_IDENTITY_RETRIES = 6;
const PASSWORD_HASH_ROUNDS = 12;

type GoogleIdentity = {
  providerAccountId: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
};

const googleUserSelect = {
  id: true,
  email: true,
  username: true,
  displayName: true,
  kalCode: true,
  avatarUrl: true,
  accountStatus: true,
} satisfies Prisma.UserSelect;

export function isGoogleAuthConfigured() {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() &&
      process.env.AUTH_GOOGLE_SECRET?.trim(),
  );
}

function createKalCode() {
  return `KD-${randomInt(0, 1_000_000_000).toString().padStart(9, "0")}`;
}

function createUsernameBase(displayName: string, email: string) {
  const source = displayName.trim() || email.split("@")[0] || "kaldev";
  const normalized = source
    .replaceAll("ı", "i")
    .replaceAll("İ", "i")
    .replaceAll("ğ", "g")
    .replaceAll("Ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("Ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("Ş", "s")
    .replaceAll("ö", "o")
    .replaceAll("Ö", "o")
    .replaceAll("ç", "c")
    .replaceAll("Ç", "c")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 16);

  return normalized.length >= 3 ? normalized : "kaldev";
}

function isUniqueConflict(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function resolveGoogleUser(identity: GoogleIdentity) {
  const prisma = getPrisma();
  const normalizedEmail = identity.email.trim().toLowerCase();
  const linkedAccount = await prisma.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "google",
        providerAccountId: identity.providerAccountId,
      },
    },
    select: { user: { select: googleUserSelect } },
  });

  if (linkedAccount) {
    return linkedAccount.user;
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: {
      ...googleUserSelect,
      name: true,
      image: true,
    },
  });

  if (existingUser) {
    return prisma.$transaction(async (transaction) => {
      await transaction.account.create({
        data: {
          userId: existingUser.id,
          type: "oidc",
          provider: "google",
          providerAccountId: identity.providerAccountId,
        },
      });

      return transaction.user.update({
        where: { id: existingUser.id },
        data: {
          emailVerified: new Date(),
          name: existingUser.name ?? identity.displayName,
          image: existingUser.image ?? identity.avatarUrl,
          avatarUrl: existingUser.avatarUrl ?? identity.avatarUrl,
        },
        select: googleUserSelect,
      });
    });
  }

  const usernameBase = createUsernameBase(
    identity.displayName,
    normalizedEmail,
  );
  const passwordHash = await hash(
    randomBytes(32).toString("base64url"),
    PASSWORD_HASH_ROUNDS,
  );

  for (let attempt = 0; attempt < MAX_IDENTITY_RETRIES; attempt += 1) {
    const suffix = randomInt(1_000, 1_000_000).toString();
    const username = `${usernameBase.slice(0, 23 - suffix.length)}_${suffix}`;

    try {
      return await prisma.user.create({
        data: {
          email: normalizedEmail,
          emailVerified: new Date(),
          passwordHash,
          username,
          displayName: identity.displayName,
          name: identity.displayName,
          kalCode: createKalCode(),
          avatarUrl: identity.avatarUrl,
          image: identity.avatarUrl,
          accounts: {
            create: {
              type: "oidc",
              provider: "google",
              providerAccountId: identity.providerAccountId,
            },
          },
        },
        select: googleUserSelect,
      });
    } catch (error) {
      if (isUniqueConflict(error) && attempt < MAX_IDENTITY_RETRIES - 1) {
        const account = await prisma.account.findUnique({
          where: {
            provider_providerAccountId: {
              provider: "google",
              providerAccountId: identity.providerAccountId,
            },
          },
          select: { user: { select: googleUserSelect } },
        });

        if (account) return account.user;
        continue;
      }

      throw error;
    }
  }

  throw new Error("GOOGLE_IDENTITY_CONFLICT");
}
