"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";

interface Submission {
  id: string;
  submittedName: string;
  description: string;
  category: string;
  moderationStatus: string;
  createdAt: string;
}

interface AdminData {
  pendingSubmissions: Submission[];
  pendingReports: unknown[];
  gameStats: { total: number; wins: number };
  charCount: number;
  questionCount: number;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }
    const role = (session?.user as { role?: string })?.role;
    if (status === "authenticated" && role !== "admin" && role !== "moderator") {
      router.push("/");
    }
  }, [status, session, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/admin")
        .then(async (r) => {
          if (!r.ok) throw new Error("Unauthorized");
          return r.json();
        })
        .then(setData)
        .catch(() => setError("Failed to load admin data"));
    }
  }, [session]);

  async function moderate(submissionId: string, action: "approve" | "reject") {
    setLoading(submissionId);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, action }),
      });
      if (!res.ok) throw new Error("Failed");
      const refreshed = await fetch("/api/admin").then((r) => r.json());
      setData(refreshed);
    } catch {
      setError("Moderation action failed");
    } finally {
      setLoading(null);
    }
  }

  if (status === "loading" || !data) {
    return <div className="min-h-dvh bg-arcanum-bg" />;
  }

  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12">
        <h1 className="font-display text-3xl font-bold mb-8">Admin Dashboard</h1>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-arcanum-danger/10 text-arcanum-danger text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <Metric label="Total games" value={data.gameStats.total} />
          <Metric label="Successful guesses" value={data.gameStats.wins} />
          <Metric label="Characters" value={data.charCount} />
          <Metric label="Questions" value={data.questionCount} />
        </div>

        <section>
          <h2 className="font-semibold text-lg mb-4">
            Pending Submissions ({data.pendingSubmissions.length})
          </h2>
          {data.pendingSubmissions.length === 0 ? (
            <p className="text-arcanum-muted text-sm">No pending submissions.</p>
          ) : (
            <div className="space-y-4">
              {data.pendingSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-xl bg-arcanum-surface border border-arcanum-border"
                >
                  <h3 className="font-semibold">{sub.submittedName}</h3>
                  <p className="text-sm text-arcanum-muted mt-1">{sub.description}</p>
                  <p className="text-xs text-arcanum-muted mt-1">
                    Category: {sub.category}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      onClick={() => moderate(sub.id, "approve")}
                      disabled={loading === sub.id}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => moderate(sub.id, "reject")}
                      disabled={loading === sub.id}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-4 rounded-xl bg-arcanum-surface border border-arcanum-border">
      <div className="text-2xl font-bold text-arcanum-accent">{value}</div>
      <div className="text-xs text-arcanum-muted">{label}</div>
    </div>
  );
}
