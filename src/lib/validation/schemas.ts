import { z } from "zod";
import { ANSWER_VALUES, CATEGORIES } from "@/types";

export const startGameSchema = z.object({
  category: z.enum(CATEGORIES).default("any"),
  packId: z.string().optional(),
  isDailyChallenge: z.boolean().optional(),
  sessionId: z.string().min(1),
});

export const answerSchema = z.object({
  gameId: z.string().min(1),
  questionId: z.string().min(1),
  value: z.enum(ANSWER_VALUES),
});

export const guessResponseSchema = z.object({
  gameId: z.string().min(1),
  guessId: z.string().min(1),
  accepted: z.boolean(),
  notTheCharacter: z.boolean().optional(),
});

export const teachCharacterSchema = z.object({
  gameId: z.string().min(1),
  name: z.string().min(2).max(100),
  description: z.string().min(10).max(500),
  category: z.enum(CATEGORIES),
  questionAnswers: z
    .array(
      z.object({
        questionText: z.string().min(5).max(200),
        answer: z.enum(ANSWER_VALUES),
      })
    )
    .min(3)
    .max(15),
});

export const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().min(2).max(50),
});

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createPackSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(300).optional(),
  isPublic: z.boolean().default(false),
});

export const moderationSchema = z.object({
  submissionId: z.string(),
  action: z.enum(["approve", "reject"]),
  notes: z.string().max(500).optional(),
});

export const reportSchema = z.object({
  entityType: z.enum(["character", "question", "pack"]),
  entityId: z.string(),
  reason: z.string().min(5).max(200),
  details: z.string().max(500).optional(),
});
