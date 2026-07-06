import { NextRequest } from "next/server";
import { withRateLimit } from "@/lib/api-utils";
import { teachCharacterSchema } from "@/lib/validation/schemas";
import { submitCharacter } from "@/lib/game/service";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanitizeText } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  return withRateLimit(request, async () => {
    const body = await request.json();
    const parsed = teachCharacterSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.errors[0]?.message },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    const sessionId = body.sessionId as string;
    if (!sessionId) {
      return Response.json({ error: "sessionId required" }, { status: 400 });
    }

    const result = await submitCharacter({
      gameId: parsed.data.gameId,
      name: sanitizeText(parsed.data.name),
      description: sanitizeText(parsed.data.description),
      category: parsed.data.category,
      questionAnswers: parsed.data.questionAnswers.map((qa) => ({
        questionText: sanitizeText(qa.questionText),
        answer: qa.answer,
      })),
      submitterId: session?.user
        ? (session.user as { id?: string }).id
        : undefined,
      submitterSessionId: sessionId,
    });

    return Response.json(result);
  });
}
