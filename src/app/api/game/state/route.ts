import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/api-utils";
import { getGameState } from "@/lib/game/service";

export async function GET(request: NextRequest) {
  return withRateLimit(request, async () => {
    const gameId = request.nextUrl.searchParams.get("gameId");
    if (!gameId) {
      return Response.json({ error: "gameId required" }, { status: 400 });
    }

    const state = await getGameState(gameId);
    if (!state) {
      return Response.json({ error: "Game not found" }, { status: 404 });
    }

    return Response.json(state);
  });
}
