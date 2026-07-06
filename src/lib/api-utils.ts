import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/security/rate-limit";

export function apiError(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function withRateLimit(
  request: NextRequest,
  handler: () => Promise<Response>
): Promise<Response> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0] ??
    request.headers.get("x-real-ip") ??
    "unknown";

  const limit = rateLimit(ip);
  if (!limit.allowed) {
    return apiError("Too many requests. Please try again later.", 429);
  }

  try {
    return await handler();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("API error:", message);
    if (message.includes("not found") || message.includes("Not found")) {
      return apiError(message, 404);
    }
    if (message.includes("not active") || message.includes("Unauthorized")) {
      return apiError(message, 403);
    }
    return apiError(message, 500);
  }
}
