import { getPrisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ assetId: string }> },
) {
  const { assetId } = await params;
  const asset = await getPrisma().mediaAsset.findUnique({
    where: { id: assetId },
    select: {
      data: true,
      contentType: true,
      sizeBytes: true,
    },
  });

  if (!asset?.data) {
    return new Response("Görsel bulunamadı.", { status: 404 });
  }

  return new Response(Buffer.from(asset.data), {
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": String(asset.sizeBytes),
      "Content-Type": asset.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
