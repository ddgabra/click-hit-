import { Header, Footer } from "@/components/layout/Header";

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-2xl px-4 py-12 prose prose-invert">
        <h1 className="font-display text-3xl font-bold text-arcanum-text">
          Privacy Policy
        </h1>
        <p className="text-arcanum-muted mt-4">
          Last updated: July 2026
        </p>

        <section className="mt-8 space-y-4 text-arcanum-muted">
          <h2 className="text-xl font-semibold text-arcanum-text">What we collect</h2>
          <p>
            Arcanum collects minimal data to provide the game experience. Guest players
            are identified by an anonymous session ID stored in your browser. Registered
            users provide an email address and display name.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">Game data</h2>
          <p>
            We store game sessions, answers, and guess outcomes to improve the oracle
            and provide statistics. This data is not sold to third parties.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">Cookies and storage</h2>
          <p>
            We use local storage for preferences (theme, sound) and session identification.
            Authentication uses secure session cookies when you sign in.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">Your rights</h2>
          <p>
            You may delete your account at any time from your profile page. This removes
            your personal information while preserving anonymized game statistics.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">Contact</h2>
          <p>
            For privacy inquiries, contact admin@arcanum.local.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
