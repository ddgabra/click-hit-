"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { LumenMascot } from "@/components/brand/LumenMascot";
import {
  ANSWER_VALUES,
  ANSWER_LABELS,
  ANSWER_SHORTCUTS,
  AnswerValue,
  Category,
  CATEGORY_LABELS,
} from "@/types";
import { useSound } from "@/hooks/useSound";
import { useSessionId, saveActiveGame } from "@/hooks/useSession";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { formatDuration } from "@/lib/utils";

interface GameState {
  game: {
    id: string;
    status: string;
    questionCount: number;
    startedAt: string;
    category: string;
  };
  currentQuestion: { id: string; text: string } | null;
  guessCharacter: {
    id: string;
    name: string;
    description: string;
    category: string;
    imageUrl: string | null;
    confidence: number;
    confidenceLabel: string;
  } | null;
  shouldGuess: boolean;
  questionNumber: number;
  progress: number;
  guesses: Array<{ id: string; characterId: string; confidence: number }>;
  answers: Array<{
    questionId: string;
    questionText: string;
    value: AnswerValue;
    order: number;
  }>;
}

export default function GamePage({ params }: { params: Promise<{ id: string }> }) {
  const [gameId, setGameId] = useState<string>("");
  const [state, setState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPause, setShowPause] = useState(false);
  const [victory, setVictory] = useState<{
    character: { name: string; description: string; category: string };
    questionsAsked: number;
    durationMs: number;
    confidence: number;
  } | null>(null);
  const [teaching, setTeaching] = useState(false);

  const router = useRouter();
  const sessionId = useSessionId();
  const sound = useSound();
  const { reducedMotion } = usePreferences();
  const announceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    params.then((p) => setGameId(p.id));
  }, [params]);

  const loadState = useCallback(async () => {
    if (!gameId) return;
    try {
      const res = await fetch(`/api/game/state?gameId=${gameId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState(data);
      saveActiveGame(gameId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load game");
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  useEffect(() => {
    if (state?.currentQuestion && announceRef.current) {
      announceRef.current.textContent = `Question ${state.questionNumber}: ${state.currentQuestion.text}`;
      sound.playQuestion();
    }
  }, [state?.currentQuestion?.id, state?.questionNumber, sound]);

  useEffect(() => {
    if (state?.shouldGuess && state.guessCharacter) {
      sound.playGuess();
    }
  }, [state?.shouldGuess, state?.guessCharacter?.id, sound]);

  const handleAnswer = async (value: AnswerValue) => {
    if (!state?.currentQuestion || submitting) return;
    setSubmitting(true);
    sound.playSelect();

    try {
      const res = await fetch("/api/game/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          questionId: state.currentQuestion.id,
          value,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit answer");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBacktrack = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/game/backtrack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to undo");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuessResponse = async (
    accepted: boolean,
    notTheCharacter?: boolean
  ) => {
    if (!state?.guesses.length) return;
    const latestGuess = state.guesses[state.guesses.length - 1];
    setSubmitting(true);

    try {
      const res = await fetch("/api/game/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          guessId: latestGuess.id,
          accepted,
          notTheCharacter,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.status === "won") {
        sound.playCorrect();
        setVictory({
          character: data.character,
          questionsAsked: data.questionsAsked,
          durationMs: data.durationMs,
          confidence: data.confidence,
        });
      } else if (data.status === "teaching") {
        setTeaching(true);
      } else {
        if (!accepted) sound.playIncorrect();
        setState(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process guess");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (showPause || victory || teaching) {
        if (e.key === "Escape") setShowPause(false);
        return;
      }

      if (state?.shouldGuess) return;

      const answer = ANSWER_SHORTCUTS[e.key];
      if (answer && state?.currentQuestion) {
        e.preventDefault();
        handleAnswer(answer);
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        handleBacktrack();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setShowPause(true);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  if (loading) {
    return (
      <div className="min-h-dvh bg-arcanum-bg flex items-center justify-center">
        <LumenMascot size="md" mood="thinking" />
      </div>
    );
  }

  if (error && !state) {
    return (
      <div className="min-h-dvh bg-arcanum-bg flex flex-col items-center justify-center p-4">
        <p className="text-arcanum-danger mb-4">{error}</p>
        <Button onClick={() => router.push("/play")}>Start new game</Button>
      </div>
    );
  }

  if (victory) {
    return (
      <VictoryScreen
        victory={victory}
        onPlayAgain={() => router.push("/play")}
      />
    );
  }

  if (teaching) {
    return (
      <TeachFlow
        gameId={gameId}
        sessionId={sessionId}
        onComplete={() => router.push("/")}
      />
    );
  }

  const showingGuess = state?.shouldGuess && state.guessCharacter;

  return (
    <>
      <div ref={announceRef} className="sr-only" aria-live="polite" aria-atomic="true" />

      <Header showControls>
        <Button variant="ghost" size="sm" onClick={() => setShowPause(true)}>
          Pause
        </Button>
      </Header>

      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-6 flex flex-col">
        <ProgressBar
          value={state?.progress ?? 0}
          label={`Question ${state?.questionNumber ?? 0}`}
          className="mb-6"
        />

        <div className="flex justify-center mb-6">
          <LumenMascot
            size="md"
            mood={showingGuess ? "surprised" : submitting ? "thinking" : "idle"}
          />
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-arcanum-danger/10 text-arcanum-danger text-sm text-center">
            {error}
            <button
              className="ml-2 underline"
              onClick={() => {
                setError("");
                loadState();
              }}
            >
              Retry
            </button>
          </div>
        )}

        {showingGuess ? (
          <GuessScreen
            character={state.guessCharacter!}
            onAccept={() => handleGuessResponse(true)}
            onReject={() => handleGuessResponse(false)}
            onNotCharacter={() => handleGuessResponse(false, true)}
            disabled={submitting}
          />
        ) : state?.currentQuestion ? (
          <div
            className={`flex-1 flex flex-col ${!reducedMotion ? "animate-in fade-in duration-300" : ""}`}
          >
            <h2 className="font-display text-xl md:text-2xl text-center mb-8 leading-relaxed">
              {state.currentQuestion.text}
            </h2>

            <div className="grid gap-2 mt-auto">
              {ANSWER_VALUES.map((value, i) => (
                <Button
                  key={value}
                  variant="answer"
                  onClick={() => handleAnswer(value)}
                  disabled={submitting}
                  aria-keyshortcuts={`${i + 1}`}
                >
                  <span className="flex items-center gap-3 w-full">
                    <kbd className="hidden sm:inline-flex w-6 h-6 items-center justify-center rounded bg-arcanum-border text-xs font-mono">
                      {i + 1}
                    </kbd>
                    {ANSWER_LABELS[value]}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-arcanum-muted mb-4">No more questions available.</p>
            <Button onClick={() => handleGuessResponse(false, true)}>
              Teach Arcanum a new character
            </Button>
          </div>
        )}

        <div className="flex justify-between mt-6 pt-4 border-t border-arcanum-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBacktrack}
            disabled={submitting || !state?.answers.length}
          >
            ← Previous
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/play")}
          >
            Restart
          </Button>
        </div>
      </main>

      {showPause && (
        <PauseMenu
          onResume={() => setShowPause(false)}
          onRestart={() => router.push("/play")}
          onQuit={() => router.push("/")}
        />
      )}
    </>
  );
}

function GuessScreen({
  character,
  onAccept,
  onReject,
  onNotCharacter,
  disabled,
}: {
  character: NonNullable<GameState["guessCharacter"]>;
  onAccept: () => void;
  onReject: () => void;
  onNotCharacter: () => void;
  disabled: boolean;
}) {
  return (
    <div className="text-center flex-1 flex flex-col">
      <p className="text-arcanum-muted text-sm mb-2">I believe you are thinking of...</p>
      <h2 className="font-display text-3xl font-bold text-gradient mb-2">
        {character.name}
      </h2>
      <p className="text-sm text-arcanum-accent mb-4">{character.confidenceLabel}</p>
      <p className="text-arcanum-muted text-sm mb-6 max-w-md mx-auto">
        {character.description}
      </p>
      <p className="text-xs text-arcanum-muted mb-8">
        Category: {character.category.replace(/_/g, " ")}
      </p>

      <div className="grid gap-2 mt-auto">
        <Button size="lg" onClick={onAccept} disabled={disabled}>
          Yes, that&apos;s correct!
        </Button>
        <Button variant="secondary" onClick={onReject} disabled={disabled}>
          No, keep asking
        </Button>
        <Button variant="ghost" onClick={onNotCharacter} disabled={disabled}>
          Not the character I meant
        </Button>
      </div>
    </div>
  );
}

function VictoryScreen({
  victory,
  onPlayAgain,
}: {
  victory: {
    character: { name: string; description: string; category: string };
    questionsAsked: number;
    durationMs: number;
    confidence: number;
  };
  onPlayAgain: () => void;
}) {
  const [shared, setShared] = useState(false);

  const handleShare = async (includeCharacter: boolean) => {
    const text = includeCharacter
      ? `Arcanum guessed my character (${victory.character.name}) in ${victory.questionsAsked} questions. Can it guess yours?`
      : `Arcanum guessed my character in ${victory.questionsAsked} questions. Can it guess yours?`;

    if (navigator.share) {
      await navigator.share({ text });
    } else {
      await navigator.clipboard.writeText(text);
      setShared(true);
    }
  };

  return (
    <div className="min-h-dvh bg-arcanum-bg flex flex-col items-center justify-center p-4">
      <LumenMascot size="lg" mood="happy" className="mb-6" />
      <h1 className="font-display text-3xl font-bold text-gradient mb-2">
        Oracle Prevails!
      </h1>
      <p className="text-arcanum-muted mb-8">
        It was <strong className="text-arcanum-text">{victory.character.name}</strong>
      </p>

      <div className="grid grid-cols-3 gap-4 mb-8 w-full max-w-sm">
        <div className="text-center p-3 bg-arcanum-surface rounded-xl border border-arcanum-border">
          <div className="text-2xl font-bold text-arcanum-accent">
            {victory.questionsAsked}
          </div>
          <div className="text-xs text-arcanum-muted">Questions</div>
        </div>
        <div className="text-center p-3 bg-arcanum-surface rounded-xl border border-arcanum-border">
          <div className="text-2xl font-bold text-arcanum-accent">
            {formatDuration(victory.durationMs)}
          </div>
          <div className="text-xs text-arcanum-muted">Time</div>
        </div>
        <div className="text-center p-3 bg-arcanum-surface rounded-xl border border-arcanum-border">
          <div className="text-2xl font-bold text-arcanum-accent">
            {Math.round(victory.confidence * 100)}%
          </div>
          <div className="text-xs text-arcanum-muted">Confidence</div>
        </div>
      </div>

      <div className="flex flex-col gap-2 w-full max-w-sm">
        <Button size="lg" onClick={onPlayAgain}>
          Play Again
        </Button>
        <Button variant="secondary" onClick={() => handleShare(false)}>
          {shared ? "Copied!" : "Share Result"}
        </Button>
        <Button variant="ghost" onClick={() => handleShare(true)}>
          Share with Character Name
        </Button>
      </div>
    </div>
  );
}

function TeachFlow({
  gameId,
  sessionId,
  onComplete,
}: {
  gameId: string;
  sessionId: string;
  onComplete: () => void;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("any");
  const [questions, setQuestions] = useState<
    Array<{ questionText: string; answer: AnswerValue }>
  >([
    { questionText: "", answer: "yes" },
    { questionText: "", answer: "yes" },
    { questionText: "", answer: "no" },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const addQuestion = () => {
    if (questions.length < 10) {
      setQuestions([...questions, { questionText: "", answer: "yes" }]);
    }
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/game/teach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          sessionId,
          name,
          description,
          category,
          questionAnswers: questions.filter((q) => q.questionText.trim()),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      setDone(true);
    } catch {
      /* handle error silently for now */
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-dvh bg-arcanum-bg flex flex-col items-center justify-center p-4 text-center">
        <LumenMascot size="md" mood="happy" className="mb-6" />
        <h2 className="font-display text-2xl font-bold mb-4">Thank you!</h2>
        <p className="text-arcanum-muted max-w-md mb-8">
          Your submission has been received and will be reviewed. Arcanum grows
          wiser with every contribution.
        </p>
        <Button onClick={onComplete}>Return Home</Button>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-arcanum-bg">
      <Header />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h2 className="font-display text-2xl font-bold mb-6">Teach Arcanum</h2>

        {step === 0 && (
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm text-arcanum-muted">Character name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full p-3 rounded-xl bg-arcanum-surface border border-arcanum-border focus:border-arcanum-accent outline-none"
                placeholder="Who were you thinking of?"
              />
            </label>
            <Button
              className="w-full"
              disabled={name.length < 2}
              onClick={() => setStep(1)}
            >
              Continue
            </Button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm text-arcanum-muted">Short description</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full p-3 rounded-xl bg-arcanum-surface border border-arcanum-border focus:border-arcanum-accent outline-none h-24"
                placeholder="A brief description..."
              />
            </label>
            <label className="block">
              <span className="text-sm text-arcanum-muted">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="mt-1 w-full p-3 rounded-xl bg-arcanum-surface border border-arcanum-border"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <Button
              className="w-full"
              disabled={description.length < 10}
              onClick={() => setStep(2)}
            >
              Continue
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-arcanum-muted">
              Add distinguishing questions and their answers for this character:
            </p>
            {questions.map((q, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  value={q.questionText}
                  onChange={(e) => {
                    const next = [...questions];
                    next[i].questionText = e.target.value;
                    setQuestions(next);
                  }}
                  className="flex-1 p-2 rounded-lg bg-arcanum-surface border border-arcanum-border text-sm"
                  placeholder={`Question ${i + 1}`}
                />
                <select
                  value={q.answer}
                  onChange={(e) => {
                    const next = [...questions];
                    next[i].answer = e.target.value as AnswerValue;
                    setQuestions(next);
                  }}
                  className="p-2 rounded-lg bg-arcanum-surface border border-arcanum-border text-sm"
                >
                  {ANSWER_VALUES.map((v) => (
                    <option key={v} value={v}>
                      {ANSWER_LABELS[v]}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            {questions.length < 10 && (
              <Button variant="ghost" size="sm" onClick={addQuestion}>
                + Add question
              </Button>
            )}
            <Button
              className="w-full"
              disabled={
                submitting ||
                questions.filter((q) => q.questionText.trim()).length < 3
              }
              onClick={submit}
            >
              {submitting ? "Submitting..." : "Submit for Review"}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

function PauseMenu({
  onResume,
  onRestart,
  onQuit,
}: {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pause menu"
    >
      <div className="bg-arcanum-surface rounded-2xl p-6 w-full max-w-sm border border-arcanum-border">
        <h2 className="font-display text-xl font-bold mb-6 text-center">Paused</h2>
        <div className="grid gap-2">
          <Button onClick={onResume}>Resume</Button>
          <Button variant="secondary" onClick={onRestart}>
            New Game
          </Button>
          <Button variant="ghost" onClick={onQuit}>
            Quit to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
