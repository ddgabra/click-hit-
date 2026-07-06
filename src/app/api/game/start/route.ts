import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/api-utils";
import { startGameSchema } from "@/lib/validation/schemas";
import { startGame } from "@/lib/game/service";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    const body = await request.json();
    const parsed = startGameSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.errors[0]?.message },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    const result = await startGame({
      sessionId: parsed.data.sessionId,
      userId: session?.user
        ? (session.user as { id?: string }).id
        : undefined,
      category: parsed.data.category,
      packId: parsed.data.packId,
      isDailyChallenge: parsed.data.isDailyChallenge,
    });

    return Response.json(result);
  });
}
