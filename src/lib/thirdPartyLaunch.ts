import { apiConfig } from "@/config/site";
import { apiJson, isApiStatusFailure, readApiMessage } from "@/lib/api";

// POST /launch_third_party → one-time test_system (agent) auto-login URL.
// Caller must pass the member token from the HttpOnly cookie (BFF only).

export type ThirdPartyLaunch =
  | { url: string; expiresIn?: number }
  | { error: "signin" | "failed"; message?: string };

const REQUEST_TIMEOUT_MS = 15000;
const DEFAULT_PATH = "/launch_third_party";
const SIGNIN_RE = /please[_\s-]?login|unauthenticated|unauthorized|sign\s*in/i;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readLaunchUrl(payload: unknown): string {
  const root = asRecord(payload);
  if (!root) return "";
  const data = asRecord(root.data);
  return text(data?.launch_url) || text(root.launch_url);
}

function readExpiresIn(payload: unknown): number | undefined {
  const root = asRecord(payload);
  if (!root) return undefined;
  const data = asRecord(root.data);
  const value = data?.expires_in ?? root.expires_in;
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

// Never throws.
export async function getThirdPartyLaunch(opts: { token?: string | null }): Promise<ThirdPartyLaunch> {
  if (!opts.token) return { error: "signin" };
  const path = apiConfig.launchThirdPartyPath || DEFAULT_PATH;
  try {
    const payload = await apiJson(path, {
      method: "POST",
      auth: false,
      headers: {
        Authorization: `Bearer ${opts.token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (isApiStatusFailure(payload)) {
      const message = readApiMessage(payload) ?? undefined;
      if (message && SIGNIN_RE.test(message)) return { error: "signin", message };
      return { error: "failed", message };
    }
    const url = readLaunchUrl(payload);
    if (!url) return { error: "failed", message: readApiMessage(payload) ?? undefined };
    const expiresIn = readExpiresIn(payload);
    return expiresIn !== undefined ? { url, expiresIn } : { url };
  } catch {
    return { error: "failed" };
  }
}
