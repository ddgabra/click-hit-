"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { useSessionId } from "@/hooks/useSession";

interface GlobalStats {
  gamesPlayed: number;
  successfulGuesses: number;
  charactersKnown: number;
}

export default function HomePage() {
  const sessionId = useSessionId();
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [dailyCompleted, setDailyCompleted] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    fetch(`/api/stats?sessionId=${sessionId}`)
      .then((r) => r.json())
      .then((data) => {
        setStats(data.stats);
        setDailyCompleted(data.daily?.completed ?? false);
      })
      .catch(() => {});
  }, [sessionId]);

  return (
    <>
      <Header>
        <Link href="/auth/signin">
          <Button variant="ghost" size="sm">
            Sign in
          </Button>
        </Link>
      </Header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-16 md:py-24 text-center">
          <div className="flex justify-center mb-8">
            <LumenMascot size="lg" mood="idle" />
          </div>

          <h1 className="font-display text-4xl md:text-6xl font-bold mb-4">
            <span className="text-gradient">Arcanum</span>
          </h1>
          <p className="text-xl md:text-2xl text-arcanum-muted mb-2">
            The Mind Oracle
          </p>
          <p className="text-lg text-arcanum-muted max-w-xl mx-auto mb-10">
            Think of any character — real or fictional. Answer a few questions,
            and watch the oracle divine who hides in your thoughts.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/play">
              <Button size="lg" className="w-full sm:w-auto min-w-[200px]">
                Play Now
              </Button>
            </Link>
            {!dailyCompleted && (
              <Link href="/play?daily=true">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Daily Challenge
                </Button>
              </Link>
            )}
          </div>

          {stats && (
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-16">
              <StatCard label="Games played" value={stats.gamesPlayed} />
              <StatCard label="Characters known" value={stats.charactersKnown} />
              <StatCard
                label="Success rate"
                value={
                  stats.gamesPlayed > 0
                    ? `${Math.round((stats.successfulGuesses / stats.gamesPlayed) * 100)}%`
                    : "—"
                }
              />
            </div>
          )}
        </section>

        <section className="bg-arcanum-surface border-y border-arcanum-border">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-12">
              How it works
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <Step
                number={1}
                title="Think of a character"
                description="Anyone — a movie hero, musician, athlete, historical figure, or game character."
              />
              <Step
                number={2}
                title="Answer questions"
                description="Arcanum asks clever questions. Answer honestly with Yes, Probably, Don't know, Probably not, or No."
              />
              <Step
                number={3}
                title="The oracle reveals"
                description="When confident enough, Arcanum makes its guess. Correct it if wrong, or teach it someone new."
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-arcanum-bg rounded-xl p-4 border border-arcanum-border">
      <div className="text-2xl font-bold text-arcanum-accent">{value}</div>
      <div className="text-xs text-arcanum-muted mt-1">{label}</div>
    </div>
  );
}

function Step({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="w-10 h-10 rounded-full bg-arcanum-accent/10 text-arcanum-accent font-bold flex items-center justify-center mx-auto mb-4">
        {number}
      </div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-arcanum-muted text-sm">{description}</p>
    </div>
  );
}
