import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { REPOS_TAG } from "@/lib/github";

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Refreshes the GitHub data right away instead of waiting for the 10-minute refresh.
 * Accepts either ?secret=REVALIDATE_SECRET (for a bookmark) or a signed GitHub webhook.
 */
async function handle(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: "REVALIDATE_SECRET is not set" }, { status: 500 });

  const query = req.nextUrl.searchParams.get("secret") ?? "";
  let authorised = query !== "" && same(query, secret);

  const signature = req.headers.get("x-hub-signature-256");
  if (!authorised && signature && req.method === "POST") {
    const body = await req.text();
    const expected = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
    authorised = same(signature, expected);
  }

  if (!authorised) return Response.json({ error: "Unauthorised" }, { status: 401 });
  revalidateTag(REPOS_TAG, { expire: 0 });
  return Response.json({ revalidated: true, at: new Date().toISOString() });
}

export const GET = handle;
export const POST = handle;
