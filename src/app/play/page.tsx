"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { CATEGORIES } from "@/data";
import { useGame } from "@/hooks/useGame";
import { loadLastCategory } from "@/lib/storage/local";
import { CategoryId } from "@/types";

export default function PlayPage() {
  const router = useRouter();
  const { newGame, hydrated } = useGame();
  const [category, setCategory] = useState<CategoryId>("any");

  useEffect(() => {
    setCategory(loadLastCategory());
  }, []);

  function handleContinue() {
    newGame(category);
    router.push("/play/ready");
  }

  if (!hydrated) {
    return <div className="min-h-dvh bg-arcanum-bg" />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-lg px-4 py-10">
        <div className="text-center mb-8">
          <LumenMascot size="md" mood="thinking" className="mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold mb-2">Choose a category</h1>
          <p className="text-arcanum-muted text-sm">
            Optional — helps Lumen focus its questions. Default is any character.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id as CategoryId)}
              className={`p-3 rounded-xl text-sm text-left border transition-all ${
                category === cat.id
                  ? "border-arcanum-accent bg-arcanum-accent/10 text-arcanum-text"
                  : "border-arcanum-border bg-arcanum-surface text-arcanum-muted hover:border-arcanum-accent/30"
              }`}
            >
              <span className="font-medium block">{cat.label}</span>
              <span className="text-xs opacity-70">{cat.description}</span>
            </button>
          ))}
        </div>

        <Button size="lg" className="w-full" onClick={handleContinue}>
          Continue
        </Button>
      </main>
      <Footer />
    </>
  );
}
