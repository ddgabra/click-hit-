import { Header, Footer } from "@/components/layout/Header";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { CHARACTERS, QUESTIONS } from "@/data";

export default function CreditsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-2xl px-4 py-12">
        <div className="text-center mb-10">
          <LumenMascot size="md" mood="happy" className="mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold mb-2">Credits</h1>
        </div>

        <section className="space-y-6 text-arcanum-muted">
          <div>
            <h2 className="text-lg font-semibold text-arcanum-text mb-2">Arcanum</h2>
            <p>
              An original character-guessing game created as a fully offline web
              experience. The crystalline oracle <strong className="text-arcanum-text">Lumen</strong>{" "}
              guides players through Yes/No questions to divine hidden characters.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-arcanum-text mb-2">Game data</h2>
            <p>
              {CHARACTERS.length} characters and {QUESTIONS.length} original questions,
              bundled locally. Character names refer to publicly known figures for
              gameplay purposes.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-arcanum-text mb-2">Technology</h2>
            <p>
              Built with Next.js, React, TypeScript, and Tailwind CSS. The inference
              engine uses information-gain question selection and probabilistic
              candidate scoring — all running client-side in your browser.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-arcanum-text mb-2">Sound</h2>
            <p>
              Procedural sound effects generated via the Web Audio API. No external
              audio files required.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-arcanum-text mb-2">License</h2>
            <p>Original work. All rights reserved.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
