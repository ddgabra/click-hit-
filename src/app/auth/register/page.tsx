"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { ArcanumLogo } from "@/components/brand/LumenMascot";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Registration failed");
      setLoading(false);
      return;
    }

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Account created but sign-in failed. Please sign in manually.");
      setLoading(false);
      return;
    }

    router.push("/profile");
  }

  return (
    <>
      <Header showControls={false} />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <ArcanumLogo className="justify-center" />
            <h1 className="font-display text-2xl font-bold mt-4">Create account</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-arcanum-danger/10 text-arcanum-danger text-sm">
                {error}
              </div>
            )}

            <label className="block">
              <span className="text-sm text-arcanum-muted">Display name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                minLength={2}
                className="mt-1 w-full p-3 rounded-xl bg-arcanum-surface border border-arcanum-border focus:border-arcanum-accent outline-none"
              />
            </label>

            <label className="block">
              <span className="text-sm text-arcanum-muted">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 w-full p-3 rounded-xl bg-arcanum-surface border border-arcanum-border focus:border-arcanum-accent outline-none"
              />
            </label>

            <label className="block">
              <span className="text-sm text-arcanum-muted">Password (min 8 characters)</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="mt-1 w-full p-3 rounded-xl bg-arcanum-surface border border-arcanum-border focus:border-arcanum-accent outline-none"
              />
            </label>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <p className="text-center text-sm text-arcanum-muted mt-6">
            Already have an account?{" "}
            <Link href="/auth/signin" className="text-arcanum-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
