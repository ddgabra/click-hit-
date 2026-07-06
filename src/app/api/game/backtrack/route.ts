import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/api-utils";
import { backtrackAnswer } from "@/lib/game/service";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    const { gameId } = await request.json();
    if (!gameId) {
      return Response.json({ error: "gameId required" }, { status: 400 });
    }

    const state = await backtrackAnswer(gameId);
    return Response.json(state);
  });
}
