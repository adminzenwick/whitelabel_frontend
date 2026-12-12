import { NextResponse } from "next/server";
import { getAuthTokenFromCookie } from "@/lib/authCookie";
import { getThirdPartyLaunch } from "@/lib/thirdPartyLaunch";

// POST -> { url, expiresIn? } or { error, message? }.
// Token stays in the HttpOnly cookie; browser never sees the member Bearer token.
export async function POST() {
  const result = await getThirdPartyLaunch({
    token: await getAuthTokenFromCookie(),
  });
  const status = "error" in result ? (result.error === "signin" ? 401 : 502) : 200;
  return NextResponse.json(result, { status, headers: { "Cache-Control": "no-store" } });
}
