"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";

interface UserStats {
  gamesPlayed: number;
  successfulGuesses: number;
  totalQuestions: number;
  fastestGuess: number | null;
  currentStreak: number;
  longestStreak: number;
  achievementsJson: string;
  categoriesPlayedJson: string;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/user/profile")
        .then((r) => r.json())
        .then((data) => setStats(data.stats))
        .catch(() => {});
    }
  }, [session]);

  if (status === "loading") {
    return <div className="min-h-dvh bg-arcanum-bg" />;
  }

  const achievements: string[] = stats
    ? JSON.parse(stats.achievementsJson)
    : [];

  const achievementLabels: Record<string, string> = {
    first_win: "First successful guess",
    quick_15: "Guessed in under 15 questions",
    quick_10: "Guessed in under 10 questions",
    five_categories: "Played 5 different categories",
  };

  return (
    <>
      <Header>
        <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
          Sign out
        </Button>
      </Header>

      <main className="flex-1 mx-auto max-w-2xl px-4 py-12">
        <h1 className="font-display text-3xl font-bold mb-2">
          {session?.user?.name ?? "Player"}
        </h1>
        <p className="text-arcanum-muted mb-8">{session?.user?.email}</p>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <StatBox label="Games" value={stats.gamesPlayed} />
            <StatBox label="Wins" value={stats.successfulGuesses} />
            <StatBox
              label="Avg questions"
              value={
                stats.successfulGuesses > 0
                  ? Math.round(stats.totalQuestions / stats.successfulGuesses)
                  : "—"
              }
            />
            <StatBox label="Best streak" value={stats.longestStreak} />
          </div>
        )}

        {achievements.length > 0 && (
          <section className="mb-8">
            <h2 className="font-semibold text-lg mb-4">Achievements</h2>
            <div className="grid gap-2">
              {achievements.map((a) => (
                <div
                  key={a}
                  className="p-3 rounded-xl bg-arcanum-surface border border-arcanum-border text-sm"
                >
                  {achievementLabels[a] ?? a}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex gap-4">
          <Link href="/play">
            <Button>Play Now</Button>
          </Link>
          {(session?.user as { role?: string })?.role === "admin" && (
            <Link href="/admin">
              <Button variant="secondary">Admin Dashboard</Button>
            </Link>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-xl bg-arcanum-surface border border-arcanum-border text-center">
      <div className="text-2xl font-bold text-arcanum-accent">{value}</div>
      <div className="text-xs text-arcanum-muted mt-1">{label}</div>
    </div>
  );
}
