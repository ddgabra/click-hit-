import { Header, Footer } from "@/components/layout/Header";

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-2xl px-4 py-12">
        <h1 className="font-display text-3xl font-bold">Terms of Use</h1>
        <p className="text-arcanum-muted mt-4">Last updated: July 2026</p>

        <section className="mt-8 space-y-4 text-arcanum-muted">
          <h2 className="text-xl font-semibold text-arcanum-text">Acceptance</h2>
          <p>
            By using Arcanum, you agree to these terms. If you do not agree, please do
            not use the service.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">Use of the service</h2>
          <p>
            Arcanum is provided for entertainment. You may play as a guest or create an
            account. You agree not to submit offensive, false, or spam content when
            teaching the oracle new characters.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">User contributions</h2>
          <p>
            Character submissions are reviewed before being added to the database.
            We reserve the right to reject or remove any content that violates these
            terms or community standards.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">Disclaimer</h2>
          <p>
            Arcanum is provided &quot;as is&quot; without warranties. We are not liable for
            any damages arising from use of the service.
          </p>

          <h2 className="text-xl font-semibold text-arcanum-text">Intellectual property</h2>
          <p>
            Arcanum, its branding, mascot (Lumen), and original content are owned by
            the project. Character names and descriptions refer to publicly known figures
            for gameplay purposes.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
