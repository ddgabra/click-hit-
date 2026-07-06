import { Header, Footer } from "@/components/layout/Header";
import { LumenMascot } from "@/components/brand/LumenMascot";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

const STEPS = [
  {
    icon: "🧠",
    title: "Think of a character",
    text: "Anyone — a hero, musician, athlete, historical figure, or game icon.",
  },
  {
    icon: "❓",
    title: "Answer Yes or No",
    text: "Lumen asks clever questions. Answer honestly with only Yes or No.",
  },
  {
    icon: "✨",
    title: "Watch the oracle narrow down",
    text: "Each answer eliminates possibilities until Lumen makes a guess.",
  },
  {
    icon: "🎯",
    title: "See if it guessed right",
    text: "Confirm or deny the guess. The oracle can try again up to three times.",
  },
];

export default function HowToPlayPage() {
  return (
    <>
      <Header />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-12">
        <div className="text-center mb-10">
          <LumenMascot size="md" mood="idle" className="mx-auto mb-4" />
          <h1 className="font-display text-3xl font-bold mb-2">How to Play</h1>
          <p className="text-arcanum-muted">Four simple steps — no tutorial required.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-12">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="bg-arcanum-surface border border-arcanum-border rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl" aria-hidden="true">
                  {step.icon}
                </span>
                <span className="text-xs font-bold text-arcanum-accent">
                  STEP {i + 1}
                </span>
              </div>
              <h2 className="font-semibold text-lg mb-2">{step.title}</h2>
              <p className="text-sm text-arcanum-muted">{step.text}</p>
            </div>
          ))}
        </div>

        <div className="bg-arcanum-surface border border-arcanum-border rounded-2xl p-6 mb-8">
          <h2 className="font-semibold mb-3">Keyboard shortcuts</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-arcanum-muted">Yes</dt>
            <dd>Y or →</dd>
            <dt className="text-arcanum-muted">No</dt>
            <dd>N or ←</dd>
            <dt className="text-arcanum-muted">Previous question</dt>
            <dd>Backspace</dd>
            <dt className="text-arcanum-muted">Pause menu</dt>
            <dd>Escape</dd>
          </dl>
        </div>

        <div className="text-center">
          <Link href="/play">
            <Button size="lg">Start Playing</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
