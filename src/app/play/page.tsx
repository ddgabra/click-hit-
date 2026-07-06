"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { CATEGORIES, CATEGORY_LABELS, Category } from "@/types";
import { useSessionId, saveActiveGame } from "@/hooks/useSession";
import { Suspense } from "react";

function PlaySetup() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = useSessionId();
  const isDaily = searchParams.get("daily") === "true";
  const [category, setCategory] = useState<Category>("any");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startGame() {
    if (!sessionId) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          category,
          isDailyChallenge: isDaily,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to start game");

      saveActiveGame(data.gameId);
      router.push(`/game/${data.gameId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-lg px-4 py-12">
        <div className="text-center mb-8">
          <LumenMascot size="md" mood="thinking" className="mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold mb-2">
            {isDaily ? "Daily Challenge" : "Choose a category"}
          </h1>
          <p className="text-arcanum-muted">
            {isDaily
              ? "Answer as the daily character would. Fewer questions = better score."
              : "Optional — helps Arcanum focus its questions."}
          </p>
        </div>

        {!isDaily && (
          <div className="grid grid-cols-2 gap-2 mb-8">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`p-3 rounded-xl text-sm text-left border transition-all ${
                  category === cat
                    ? "border-arcanum-accent bg-arcanum-accent/10 text-arcanum-text"
                    : "border-arcanum-border bg-arcanum-surface text-arcanum-muted hover:border-arcanum-accent/30"
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-arcanum-danger/10 text-arcanum-danger text-sm">
            {error}
          </div>
        )}

        <Button
          size="lg"
          className="w-full"
          onClick={startGame}
          disabled={loading || !sessionId}
        >
          {loading ? "Summoning the oracle..." : "Begin"}
        </Button>

        <p className="text-center text-xs text-arcanum-muted mt-6">
          Think of your character now. Don&apos;t tell anyone!
        </p>
      </main>
      <Footer />
    </>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-arcanum-bg" />}>
      <PlaySetup />
    </Suspense>
  );
}
