import { getGlobalStats, getDailyChallenge } from "@/lib/game/service";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId") ?? "anonymous";

  const [stats, daily] = await Promise.all([
    getGlobalStats(),
    getDailyChallenge(sessionId),
  ]);

  return Response.json({ stats, daily });
}
