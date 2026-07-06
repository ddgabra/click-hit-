"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { PauseMenu } from "@/components/game/PauseMenu";
import { VictoryScreen } from "@/components/game/VictoryScreen";
import { DefeatScreen } from "@/components/game/DefeatScreen";
import { GuessScreen } from "@/components/game/GuessScreen";
import { useGame } from "@/hooks/useGame";
import { useSound } from "@/hooks/useSound";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { confidenceLabel } from "@/lib/inference/engine";
import { CATEGORY_LABELS } from "@/data";
import { recordWin, recordLoss } from "@/lib/storage/local";
import { formatDuration } from "@/lib/utils";

export default function GamePage() {
  const router = useRouter();
  const {
    state,
    hydrated,
    answer,
    undo,
    confirmGuess,
    denyGuess,
    concede,
    abandon,
    beginQuestioning,
  } = useGame();
  const sound = useSound();
  const { reducedMotion, developerMode } = usePreferences();
  const [showPause, setShowPause] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const announceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!state) {
      router.replace("/play");
      return;
    }
    if (state.phase === "ready") {
      beginQuestioning();
    }
  }, [hydrated, state, router, beginQuestioning]);

  useEffect(() => {
    if (state?.currentQuestion && announceRef.current) {
      announceRef.current.textContent = `Question ${state.answers.length + 1}: ${state.currentQuestion.text}`;
      sound.playQuestion();
    }
  }, [state?.currentQuestion?.id, state?.currentQuestion?.text, state?.answers.length, sound]);

  useEffect(() => {
    if (state?.phase === "guessing" && state.currentGuess) {
      sound.playGuess();
    }
  }, [state?.phase, state?.currentGuess?.id, state?.currentGuess?.name, sound]);

  useEffect(() => {
    if (!state || recorded) return;
    if (state.phase === "won") {
      const duration = Date.now() - new Date(state.startedAt).getTime();
      recordWin(state.answers.length, duration);
      sound.playCorrect();
      setRecorded(true);
    }
    if (state.phase === "defeat" && state.revealedCharacterName) {
      const duration = Date.now() - new Date(state.startedAt).getTime();
      recordLoss(state.answers.length, duration);
      setRecorded(true);
    }
  }, [state, recorded, sound]);

  const handleAnswer = useCallback(
    (value: boolean) => {
      sound.playSelect();
      answer(value);
    },
    [answer, sound]
  );

  const handleBacktrack = useCallback(() => {
    undo();
  }, [undo]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (showPause || !state) return;
      if (["won", "defeat"].includes(state.phase)) return;

      if (e.key === "Escape") {
        e.preventDefault();
        setShowPause(true);
        return;
      }

      if (state.phase === "guessing") return;

      if (e.key === "y" || e.key === "Y" || e.key === "ArrowRight") {
        e.preventDefault();
        handleAnswer(true);
      }
      if (e.key === "n" || e.key === "N" || e.key === "ArrowLeft") {
        e.preventDefault();
        handleAnswer(false);
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        handleBacktrack();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showPause, state, handleAnswer, handleBacktrack]);

  if (!hydrated || !state) {
    return (
      <div className="min-h-dvh bg-arcanum-bg flex items-center justify-center">
        <LumenMascot size="md" mood="thinking" />
      </div>
    );
  }

  if (state.phase === "won" && state.currentGuess) {
    const duration = Date.now() - new Date(state.startedAt).getTime();
    const competitive = state.scores.filter(
      (s) => !state.rejectedCharacterIds.includes(s.characterId) && s.probability > 0.05
    ).length;
    return (
      <VictoryScreen
        characterName={state.currentGuess.name}
        questionsAsked={state.answers.length}
        durationMs={duration}
        candidatesRemaining={competitive}
        onPlayAgain={() => {
          abandon();
          router.push("/play");
        }}
        onHome={() => {
          abandon();
          router.push("/");
        }}
      />
    );
  }

  if (state.phase === "defeat") {
    return (
      <DefeatScreen
        state={state}
        onConcede={concede}
        onPlayAgain={() => {
          abandon();
          router.push("/play");
        }}
        onHome={() => {
          abandon();
          router.push("/");
        }}
      />
    );
  }

  const progress = Math.min(
    100,
    (state.answers.length / 25) * 100
  );
  const competitiveCount = state.scores.filter(
    (s) => !state.rejectedCharacterIds.includes(s.characterId) && s.probability > 0.02
  ).length;

  return (
    <>
      <div ref={announceRef} className="sr-only" aria-live="polite" aria-atomic="true" />

      <Header showControls>
        <Button variant="ghost" size="sm" onClick={() => setShowPause(true)}>
          Pause
        </Button>
      </Header>

      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-6 flex flex-col min-h-0">
        <ProgressBar
          value={progress}
          label={`Question ${state.answers.length + (state.phase === "questioning" ? 1 : 0)}`}
          className="mb-4"
        />

        {developerMode && (
          <p className="text-xs text-arcanum-muted mb-2 text-center">
            Candidates: {competitiveCount} · Top confidence:{" "}
            {Math.round((state.guessResult.confidence || 0) * 100)}%
          </p>
        )}

        {!developerMode && competitiveCount <= 8 && state.answers.length >= 3 && (
          <p className="text-xs text-arcanum-muted mb-2 text-center">
            Narrowing down… {competitiveCount} possibilities remain
          </p>
        )}

        <div className="flex justify-center mb-6">
          <LumenMascot
            size="md"
            mood={state.phase === "guessing" ? "surprised" : "thinking"}
          />
        </div>

        {state.phase === "guessing" && state.currentGuess ? (
          <GuessScreen
            name={state.currentGuess.name}
            description={state.currentGuess.description}
            category={CATEGORY_LABELS[state.currentGuess.categoryIds[1] ?? "any"] ?? "Character"}
            confidence={state.guessResult.confidence}
            confidenceLabel={confidenceLabel(state.guessResult.confidence)}
            onAccept={() => {
              confirmGuess();
            }}
            onReject={denyGuess}
            reducedMotion={reducedMotion}
          />
        ) : state.currentQuestion ? (
          <div
            className={`flex-1 flex flex-col ${!reducedMotion ? "animate-in fade-in duration-300" : ""}`}
          >
            <h2
              className="font-display text-xl md:text-2xl text-center mb-8 leading-relaxed"
              id="current-question"
            >
              {state.currentQuestion.text}
            </h2>

            <div className="grid grid-cols-2 gap-3 mt-auto max-w-md mx-auto w-full">
              <Button
                size="lg"
                variant="answer"
                onClick={() => handleAnswer(false)}
                aria-keyshortcuts="N ArrowLeft"
                className="!py-6 text-lg font-semibold"
              >
                <span className="flex flex-col items-center gap-1">
                  No
                  <kbd className="hidden sm:inline text-xs opacity-50 font-mono">N</kbd>
                </span>
              </Button>
              <Button
                size="lg"
                variant="answer"
                onClick={() => handleAnswer(true)}
                aria-keyshortcuts="Y ArrowRight"
                className="!py-6 text-lg font-semibold border-arcanum-accent/40"
              >
                <span className="flex flex-col items-center gap-1">
                  Yes
                  <kbd className="hidden sm:inline text-xs opacity-50 font-mono">Y</kbd>
                </span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center flex-1 flex flex-col items-center justify-center">
            <p className="text-arcanum-muted mb-4">
              Lumen has no more useful questions.
            </p>
            <Button onClick={() => concede("")}>Reveal your character</Button>
          </div>
        )}

        <div className="flex justify-between mt-6 pt-4 border-t border-arcanum-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBacktrack}
            disabled={state.answers.length === 0}
            aria-keyshortcuts="Backspace"
          >
            ← Previous
          </Button>
          <span className="text-xs text-arcanum-muted self-center">
            {formatDuration(Date.now() - new Date(state.startedAt).getTime())}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setShowPause(true)}>
            Restart
          </Button>
        </div>
      </main>

      {showPause && (
        <PauseMenu
          onResume={() => setShowPause(false)}
          onRestart={() => {
            abandon();
            router.push("/play");
          }}
          onQuit={() => {
            abandon();
            router.push("/");
          }}
        />
      )}
    </>
  );
}
