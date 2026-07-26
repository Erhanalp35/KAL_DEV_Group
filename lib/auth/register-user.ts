import { randomInt } from "node:crypto";
import { hash } from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { RegisterInput } from "@/lib/validation/auth";

const DEFAULT_PRODUCTION_ACCOUNT_LIMIT = 3;
const DEFAULT_DEVELOPMENT_ACCOUNT_LIMIT = 50;
const PASSWORD_HASH_ROUNDS = 12;
const MAX_TRANSACTION_RETRIES = 4;

function getMaxAccountsPerIp() {
  const configuredLimit = Number(process.env.MAX_ACCOUNTS_PER_IP);

  if (Number.isSafeInteger(configuredLimit) && configuredLimit > 0) {
    return configuredLimit;
  }

  return process.env.NODE_ENV === "production"
    ? DEFAULT_PRODUCTION_ACCOUNT_LIMIT
    : DEFAULT_DEVELOPMENT_ACCOUNT_LIMIT;
}

export type RegistrationErrorCode =
  | "EMAIL_EXISTS"
  | "USERNAME_EXISTS"
  | "IP_LIMIT_REACHED"
  | "REGISTRATION_CONFLICT";

export class RegistrationError extends Error {
  constructor(public readonly code: RegistrationErrorCode) {
    super(code);
    this.name = "RegistrationError";
  }
}

function createKalCode() {
  return `KD-${randomInt(0, 1_000_000_000).toString().padStart(9, "0")}`;
}

function getUniqueTarget(error: Prisma.PrismaClientKnownRequestError) {
  const target = error.meta?.target;

  return Array.isArray(target) ? target.map(String) : [String(target ?? "")];
}

async function assertRegistrationAvailable(
  ipHash: string,
  email: string,
  username: string,
) {
  const prisma = getPrisma();
  const [existingUser, registrationCount] = await Promise.all([
    prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
      select: { email: true, username: true },
    }),
    prisma.accountRegistration.count({ where: { ipHash } }),
  ]);

  if (existingUser?.email === email) {
    throw new RegistrationError("EMAIL_EXISTS");
  }

  if (existingUser?.username === username) {
    throw new RegistrationError("USERNAME_EXISTS");
  }

  if (registrationCount >= getMaxAccountsPerIp()) {
    throw new RegistrationError("IP_LIMIT_REACHED");
  }
}

export async function registerUser(input: RegisterInput, ipHash: string) {
  const prisma = getPrisma();

  await assertRegistrationAvailable(ipHash, input.email, input.username);
  const passwordHash = await hash(input.password, PASSWORD_HASH_ROUNDS);

  for (let attempt = 0; attempt < MAX_TRANSACTION_RETRIES; attempt += 1) {
    const kalCode = createKalCode();

    try {
      return await prisma.$transaction(
        async (transaction) => {
          const [existingUser, registrationCount] = await Promise.all([
            transaction.user.findFirst({
              where: {
                OR: [{ email: input.email }, { username: input.username }],
              },
              select: { email: true, username: true },
            }),
            transaction.accountRegistration.count({ where: { ipHash } }),
          ]);

          if (existingUser?.email === input.email) {
            throw new RegistrationError("EMAIL_EXISTS");
          }

          if (existingUser?.username === input.username) {
            throw new RegistrationError("USERNAME_EXISTS");
          }

          if (registrationCount >= getMaxAccountsPerIp()) {
            throw new RegistrationError("IP_LIMIT_REACHED");
          }

          return transaction.user.create({
            data: {
              email: input.email,
              passwordHash,
              username: input.username,
              displayName: input.displayName,
              name: input.displayName,
              kalCode,
              registrations: {
                create: { ipHash },
              },
            },
            select: {
              id: true,
              email: true,
              username: true,
              displayName: true,
              kalCode: true,
              createdAt: true,
            },
          });
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        },
      );
    } catch (error) {
      if (error instanceof RegistrationError) {
        throw error;
      }

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        const uniqueTarget = getUniqueTarget(error);

        if (error.code === "P2002" && uniqueTarget.includes("email")) {
          throw new RegistrationError("EMAIL_EXISTS");
        }

        if (error.code === "P2002" && uniqueTarget.includes("username")) {
          throw new RegistrationError("USERNAME_EXISTS");
        }

        const canRetry =
          error.code === "P2034" ||
          (error.code === "P2002" && uniqueTarget.includes("kalCode"));

        if (canRetry && attempt < MAX_TRANSACTION_RETRIES - 1) {
          continue;
        }
      }

      throw error;
    }
  }

  throw new RegistrationError("REGISTRATION_CONFLICT");
}
