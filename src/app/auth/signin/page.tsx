"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Header, Footer } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { ArcanumLogo } from "@/components/brand/LumenMascot";
import { Suspense } from "react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password");
      setLoading(false);
      return;
    }

    router.push(callbackUrl);
  }

  return (
    <>
      <Header showControls={false} />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <ArcanumLogo className="justify-center" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-arcanum-danger/10 text-arcanum-danger text-sm">
                {error}
              </div>
            )}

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
              <span className="text-sm text-arcanum-muted">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 w-full p-3 rounded-xl bg-arcanum-surface border border-arcanum-border focus:border-arcanum-accent outline-none"
              />
            </label>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="text-center text-sm text-arcanum-muted mt-6">
            No account?{" "}
            <Link href="/auth/register" className="text-arcanum-accent hover:underline">
              Create one
            </Link>
          </p>

          <p className="text-center text-sm text-arcanum-muted mt-4">
            <Link href="/play" className="hover:underline">
              Continue as guest
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
