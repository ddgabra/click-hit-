import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { eq, desc, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { slugify, normalizeQuestion } from "@/lib/utils";
import { AnswerValue } from "@/types";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string })?.role;
  if (!session || !isAdmin(role)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function GET() {
  try {
    await requireAdmin();
    const db = getDb();

    const pendingSubmissions = await db
      .select()
      .from(schema.characterSubmissions)
      .where(eq(schema.characterSubmissions.moderationStatus, "pending"))
      .orderBy(desc(schema.characterSubmissions.createdAt));

    const pendingReports = await db
      .select()
      .from(schema.reports)
      .where(eq(schema.reports.status, "pending"));

    const gameStats = await db
      .select({
        total: sql<number>`count(*)`,
        wins: sql<number>`sum(case when final_result = 'correct' then 1 else 0 end)`,
      })
      .from(schema.games);

    const charCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.characters)
      .where(eq(schema.characters.moderationStatus, "approved"));

    const questionCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.questions)
      .where(eq(schema.questions.moderationStatus, "approved"));

    return Response.json({
      pendingSubmissions,
      pendingReports,
      gameStats: gameStats[0],
      charCount: charCount[0]?.count ?? 0,
      questionCount: questionCount[0]?.count ?? 0,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return Response.json({ error: msg }, { status: msg === "Unauthorized" ? 403 : 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { submissionId, action, notes } = body;

    if (!submissionId || !["approve", "reject"].includes(action)) {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const db = getDb();
    const submission = await db
      .select()
      .from(schema.characterSubmissions)
      .where(eq(schema.characterSubmissions.id, submissionId))
      .then((r) => r[0]);

    if (!submission) {
      return Response.json({ error: "Submission not found" }, { status: 404 });
    }

    if (action === "reject") {
      await db
        .update(schema.characterSubmissions)
        .set({
          moderationStatus: "rejected",
          moderatorNotes: notes ?? null,
        })
        .where(eq(schema.characterSubmissions.id, submissionId));
      return Response.json({ success: true, action: "rejected" });
    }

    const charId = nanoid();
    const now = new Date();
    const slug = slugify(submission.submittedName) + "-" + charId.slice(0, 6);

    await db.insert(schema.characters).values({
      id: charId,
      name: submission.submittedName,
      slug,
      description: submission.description,
      category: submission.category,
      isReal: false,
      moderationStatus: "approved",
      createdBy: submission.submitterId,
      createdAt: now,
      updatedAt: now,
    });

    const qas = JSON.parse(submission.questionsJson) as Array<{
      questionText: string;
      answer: AnswerValue;
    }>;

    for (const qa of qas) {
      const norm = normalizeQuestion(qa.questionText);
      let question = await db
        .select()
        .from(schema.questions)
        .where(eq(schema.questions.normalizedText, norm))
        .then((r) => r[0]);

      if (!question) {
        const qId = nanoid();
        await db.insert(schema.questions).values({
          id: qId,
          text: qa.questionText,
          normalizedText: norm,
          category: submission.category,
          moderationStatus: "approved",
          createdAt: now,
        });
        question = { id: qId } as typeof question;
      }

      await db.insert(schema.characterQuestions).values({
        characterId: charId,
        questionId: question.id,
        expectedValue: qa.answer,
        confidence: 0.7,
        confirmationCount: 1,
        lastUpdated: now,
      });
    }

    await db
      .update(schema.characterSubmissions)
      .set({
        moderationStatus: "approved",
        moderatorNotes: notes ?? "Approved and character created",
      })
      .where(eq(schema.characterSubmissions.id, submissionId));

    return Response.json({ success: true, action: "approved", characterId: charId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return Response.json({ error: msg }, { status: msg === "Unauthorized" ? 403 : 500 });
  }
}
