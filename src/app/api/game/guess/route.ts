import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/api-utils";
import { guessResponseSchema } from "@/lib/validation/schemas";
import { respondToGuess } from "@/lib/game/service";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    const body = await request.json();
    const parsed = guessResponseSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.errors[0]?.message },
        { status: 400 }
      );
    }

    const result = await respondToGuess(
      parsed.data.gameId,
      parsed.data.guessId,
      parsed.data.accepted,
      parsed.data.notTheCharacter
    );

    return Response.json(result);
  });
}
