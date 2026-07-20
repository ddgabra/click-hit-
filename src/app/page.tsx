"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { ThemeToggle, SoundToggle } from "@/components/ui/Toggles";
import {
  getStatsSummary,
  hasResumableGame,
  resetAllLocalData,
} from "@/lib/storage/local";
import { CHARACTERS, QUESTIONS } from "@/data";

export default function HomePage() {
  const router = useRouter();
  const [stats, setStats] = useState<ReturnType<typeof getStatsSummary> | null>(null);
  const [canResume, setCanResume] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setStats(getStatsSummary());
    setCanResume(hasResumableGame());
  }, []);

  function handleReset() {
    resetAllLocalData();
    setStats(getStatsSummary());
    setCanResume(false);
    setShowResetConfirm(false);
  }

  return (
    <>
      <Header showControls={false}>
        <div className="flex items-center gap-2">
          <SoundToggle />
          <ThemeToggle />
        </div>
      </Header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-12 md:py-20 text-center">
          <div className="flex justify-center mb-6">
            <LumenMascot size="lg" mood="idle" />
          </div>

          <h1 className="font-display text-4xl md:text-6xl font-bold mb-3">
            <span className="text-gradient">Arcanum</span>
          </h1>
          <p className="text-xl md:text-2xl text-arcanum-muted mb-2">
            The Mind Oracle
          </p>
          <p className="text-base md:text-lg text-arcanum-muted max-w-lg mx-auto mb-8">
            Think of any character. Answer Yes or No. Watch Lumen divine who hides
            in your thoughts.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
            <Link href="/play">
              <Button size="lg" className="w-full sm:w-auto min-w-[220px] text-lg">
                Play
              </Button>
            </Link>
            {canResume && (
              <Button
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
                onClick={() => router.push("/game")}
              >
                Resume Game
              </Button>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-sm text-arcanum-muted mb-12">
            <Link href="/how-to-play" className="hover:text-arcanum-accent transition-colors">
              How to Play
            </Link>
            <Link href="/credits" className="hover:text-arcanum-accent transition-colors">
              Credits
            </Link>
            <Link href="/privacy" className="hover:text-arcanum-accent transition-colors">
              Privacy
            </Link>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="hover:text-arcanum-danger transition-colors"
            >
              Reset Local Data
            </button>
          </div>

          {stats && stats.gamesPlayed > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto mb-12">
              <StatCard label="Games played" value={stats.gamesPlayed} />
              <StatCard label="Oracle wins" value={stats.correctGuesses} />
              <StatCard label="Accuracy" value={`${stats.accuracy}%`} />
              <StatCard
                label="Best guess"
                value={stats.bestQuestionCount ?? "—"}
                suffix={stats.bestQuestionCount ? " questions" : ""}
              />
            </div>
          )}

          <p className="text-xs text-arcanum-muted max-w-md mx-auto">
            {CHARACTERS.length} characters · {QUESTIONS.length} questions · Runs
            entirely offline in your browser. No accounts, no servers.
          </p>
        </section>
      </main>

      <Footer />

      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm reset"
        >
          <div className="bg-arcanum-surface rounded-2xl p-6 w-full max-w-sm border border-arcanum-border">
            <h2 className="font-display text-xl font-bold mb-3">Reset local data?</h2>
            <p className="text-sm text-arcanum-muted mb-6">
              This clears your statistics, preferences, and any saved game on this
              device. It cannot be undone.
            </p>
            <div className="grid gap-2">
              <Button variant="danger" onClick={handleReset}>
                Yes, reset everything
              </Button>
              <Button variant="ghost" onClick={() => setShowResetConfirm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function StatCard({
  label,
  value,
  suffix = "",
}: {
  label: string;
  value: string | number;
  suffix?: string;
}) {
  return (
    <div className="bg-arcanum-surface rounded-xl p-3 border border-arcanum-border">
      <div className="text-xl font-bold text-arcanum-accent">
        {value}
        {suffix && <span className="text-sm font-normal">{suffix}</span>}
      </div>
      <div className="text-xs text-arcanum-muted mt-1">{label}</div>
    </div>
  );
}
