import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/api-utils";
import { answerSchema } from "@/lib/validation/schemas";
import { submitAnswer, processGuessIfReady } from "@/lib/game/service";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    const body = await request.json();
    const parsed = answerSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.errors[0]?.message },
        { status: 400 }
      );
    }

    await submitAnswer(
      parsed.data.gameId,
      parsed.data.questionId,
      parsed.data.value
    );

    const state = await processGuessIfReady(parsed.data.gameId);
    return Response.json(state);
  });
}
