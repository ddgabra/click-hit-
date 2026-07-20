"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { useGame } from "@/hooks/useGame";

export default function ReadyPage() {
  const router = useRouter();
  const { state, hydrated, beginQuestioning } = useGame();

  useEffect(() => {
    if (hydrated && !state) {
      router.replace("/play");
    }
  }, [hydrated, state, router]);

  function handleReady() {
    beginQuestioning();
    router.push("/game");
  }

  if (!hydrated || !state) {
    return (
      <div className="min-h-dvh bg-arcanum-bg flex items-center justify-center">
        <LumenMascot size="md" mood="thinking" />
      </div>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-lg px-4 py-12 flex flex-col items-center text-center">
        <LumenMascot size="lg" mood="idle" className="mb-8 animate-float" />

        <h1 className="font-display text-3xl font-bold mb-4">Think of a character</h1>

        <ul className="text-arcanum-muted space-y-3 mb-10 text-left max-w-sm">
          <li className="flex gap-3">
            <span className="text-arcanum-accent font-bold">1.</span>
            Choose one specific character and hold them in your mind.
          </li>
          <li className="flex gap-3">
            <span className="text-arcanum-accent font-bold">2.</span>
            Do not change characters once the oracle begins.
          </li>
          <li className="flex gap-3">
            <span className="text-arcanum-accent font-bold">3.</span>
            Answer every question honestly with Yes or No only.
          </li>
        </ul>

        <Button size="lg" className="w-full max-w-xs" onClick={handleReady}>
          I&apos;m Ready
        </Button>

        <button
          onClick={() => router.push("/play")}
          className="mt-4 text-sm text-arcanum-muted hover:text-arcanum-text"
        >
          Change category
        </button>
      </main>
    </>
  );
}
