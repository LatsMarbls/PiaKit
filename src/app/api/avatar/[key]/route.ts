import { getEnv } from "@/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const object = await getEnv().AVATARS.get(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers as never);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=3600, immutable");

  return new Response(object.body as unknown as BodyInit, { headers });
}
