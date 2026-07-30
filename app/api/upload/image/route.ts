import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json(
      { message: "Görsel yüklemek için giriş yapmalısın." },
      { status: 401 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const requestedKind = String(formData.get("kind") ?? "PROJECT_IMAGE");
  const allowedKinds = new Set([
    "PROJECT_IMAGE",
    "POST_IMAGE",
    "AVATAR",
    "BANNER",
    "MESSAGE_ATTACHMENT",
  ]);
  const kind = allowedKinds.has(requestedKind)
    ? (requestedKind as
        | "PROJECT_IMAGE"
        | "POST_IMAGE"
        | "AVATAR"
        | "BANNER"
        | "MESSAGE_ATTACHMENT")
    : "PROJECT_IMAGE";

  if (!(file instanceof File) || !ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { message: "Yalnızca JPG, PNG veya WebP görselleri yükleyebilirsin." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { message: "Görsel en fazla 5 MB olabilir." },
      { status: 400 },
    );
  }

  const extension =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";
  const fileName = `${randomUUID()}.${extension}`;
  const relativeDirectory = path.join("uploads", "showcase");
  const targetDirectory = path.join(process.cwd(), "public", relativeDirectory);
  const targetPath = path.join(targetDirectory, fileName);
  const publicUrl = `/${relativeDirectory.replaceAll("\\", "/")}/${fileName}`;

  await mkdir(targetDirectory, { recursive: true });
  await writeFile(targetPath, Buffer.from(await file.arrayBuffer()));

  const prisma = getPrisma();
  const appliedToProfile = kind === "AVATAR" || kind === "BANNER";

  await prisma.$transaction(async (transaction) => {
    await transaction.mediaAsset.create({
      data: {
        ownerId: session.user.id,
        kind,
        objectKey: `local/${relativeDirectory.replaceAll("\\", "/")}/${fileName}`,
        originalName: file.name || fileName,
        contentType: file.type,
        sizeBytes: file.size,
        publicUrl,
      },
      select: { id: true },
    });

    if (kind === "AVATAR") {
      await transaction.user.update({
        where: { id: session.user.id },
        data: { avatarUrl: publicUrl },
        select: { id: true },
      });
    } else if (kind === "BANNER") {
      await transaction.user.update({
        where: { id: session.user.id },
        data: { bannerUrl: publicUrl },
        select: { id: true },
      });
    }
  });

  if (appliedToProfile) {
    revalidatePath("/app", "layout");
    revalidatePath("/app/profil");
  }

  return NextResponse.json({ url: publicUrl, appliedToProfile });
}
