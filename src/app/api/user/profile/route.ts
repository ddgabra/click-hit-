import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const stats = await db
    .select()
    .from(schema.userStats)
    .where(eq(schema.userStats.userId, userId))
    .then((r) => r[0]);

  const games = await db
    .select()
    .from(schema.games)
    .where(eq(schema.games.userId, userId))
    .orderBy(schema.games.startedAt)
    .limit(20);

  return Response.json({
    stats: stats ?? {
      gamesPlayed: 0,
      successfulGuesses: 0,
      totalQuestions: 0,
      fastestGuess: null,
      currentStreak: 0,
      longestStreak: 0,
      achievementsJson: "[]",
      categoriesPlayedJson: "[]",
    },
    recentGames: games.reverse(),
  });
}

export async function DELETE() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  await db
    .update(schema.users)
    .set({ accountStatus: "deleted", displayName: "Deleted User" })
    .where(eq(schema.users.id, userId));

  return Response.json({ success: true });
}
