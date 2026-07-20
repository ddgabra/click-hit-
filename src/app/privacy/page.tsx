import { Header, Footer } from "@/components/layout/Header";

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-2xl px-4 py-12">
        <h1 className="font-display text-3xl font-bold text-arcanum-text">
          Privacy Policy
        </h1>
        <p className="text-arcanum-muted mt-4">Last updated: July 2026</p>

        <section className="mt-8 space-y-6 text-arcanum-muted">
          <div>
            <h2 className="text-xl font-semibold text-arcanum-text mb-2">
              Fully offline by design
            </h2>
            <p>
              Arcanum runs entirely in your browser. There is no backend server,
              no database, no user accounts, and no data sent to the cloud during
              gameplay.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-arcanum-text mb-2">
              Local storage
            </h2>
            <p>
              We use your browser&apos;s local storage to save preferences (theme,
              sound, reduced motion), personal statistics, and in-progress games.
              This data never leaves your device unless you export it yourself.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-arcanum-text mb-2">
              No tracking
            </h2>
            <p>
              Arcanum does not use analytics trackers, advertising networks, or
              third-party cookies.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-arcanum-text mb-2">
              Resetting your data
            </h2>
            <p>
              You can clear all locally stored data at any time from the
              &quot;Reset Local Data&quot; option on the home page.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
