'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import {
  isPinpointGuessCorrect,
  pinpointAnswers,
  pinpointAnswerShape,
  pinpointMatchPercent,
  type PinpointGame,
} from '@aidoctor/shared';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogPulseGameCompleted } from '@/lib/dashboard/use-dashboard';
import { cn } from '@/lib/utils';
import { useMessages } from '@/lib/i18n/language-provider';
import { gamesMessages } from '@/lib/i18n/messages/games';
import { GameCompletion } from '../game-completion';
import { GameFeedback } from '../game-feedback';
import { GameShell, useGameTimer } from '../game-shell';
import { HintPanel } from '../hint-panel';

interface Attempt {
  guess: string;
  matchPercent: number;
}

/** Thin-spaces a letter mask so "W····" reads as four blanks, not a squiggle. */
function spaced(mask: string): string {
  return mask.split('').join(' ');
}

export function PinpointGameScreen({
  game,
  difficulty,
}: {
  game: PinpointGame;
  difficulty: 'EASY' | 'STANDARD';
}) {
  const totalClues = game.clues.length;
  const [revealedCount, setRevealedCount] = useState(1);
  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [solved, setSolved] = useState(false);
  const [outOfGuesses, setOutOfGuesses] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const m = useMessages(gamesMessages).pinpoint;

  const shape = useMemo(() => pinpointAnswerShape(game.theme), [game.theme]);
  // The theme plus any accepted alternatives (its English and Hinglish forms for a Hindi game).
  const answers = useMemo(() => pinpointAnswers(game), [game]);
  const finished = solved || outOfGuesses;
  const elapsedMs = useGameTimer(!finished);
  const logCompleted = useLogPulseGameCompleted();
  const hasLogged = useRef(false);

  useEffect(() => {
    if (!solved || hasLogged.current) return;
    hasLogged.current = true;
    logCompleted.mutate({
      gameType: 'PINPOINT',
      durationMs: elapsedMs,
      hintsUsed,
      guessesUsed: attempts.length + 1,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  const lastAttempt = attempts[attempts.length - 1] ?? null;

  function submitGuess(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = guess.trim();
    if (!trimmed || finished) return;

    if (isPinpointGuessCorrect(trimmed, answers)) {
      setSolved(true);
      setRevealedCount(totalClues); // reveal the full set so the connection is visible
      setGuess('');
      return;
    }

    const attempt: Attempt = { guess: trimmed, matchPercent: pinpointMatchPercent(trimmed, answers) };
    const nextAttempts = [...attempts, attempt];
    setAttempts(nextAttempts);
    setGuess('');
    setHintText(null);

    if (revealedCount < totalClues) {
      setRevealedCount((count) => count + 1);
    } else {
      // Every clue is already out and this guess missed — end the round rather
      // than letting the player grind indefinitely against a revealed board.
      setOutOfGuesses(true);
    }
  }

  /**
   * Escalating help, weakest first, never the answer outright:
   *  1. how long the answer is and how it starts
   *  2. a free clue reveal that doesn't cost a guess
   *  3. (only once every clue is out) the full letter skeleton
   *
   * Tier 1 deliberately shows just the first word's shape — spelling out every
   * initial of a phrase like "Words that come before fall" would effectively be
   * the answer, which is the opposite of a hint.
   */
  function requestHint() {
    setHintsUsed((count) => count + 1);

    if (hintsUsed === 0) {
      setHintText(m.shapeHint(shape.wordCount, spaced(shape.masked[0])));
      return;
    }

    if (revealedCount < totalClues) {
      setRevealedCount((count) => count + 1);
      setHintText(m.freeClue);
      return;
    }

    setHintText(m.wholeShape(shape.masked.map(spaced).join('   ')));
  }

  const cluesShown = game.clues.slice(0, revealedCount);

  const board = (
    <div className="w-full max-w-sm">
      <div className="overflow-hidden rounded-xl border shadow-sm">
        {game.clues.map((clue, i) => {
          const revealed = i < revealedCount;
          // Lightest at the top, deepening downward like Pinpoint's own stack —
          // it makes "how far down am I" readable at a glance.
          const depth = totalClues > 1 ? 1 - i / (totalClues - 1) : 1;
          return (
            <div
              key={i}
              className={cn(
                'flex items-center justify-center px-4 py-3.5 text-center text-sm font-semibold transition-all duration-300',
                i > 0 && 'border-t',
                revealed ? 'text-primary-foreground' : 'text-muted-foreground',
              )}
              style={
                revealed
                  ? { backgroundColor: `color-mix(in oklab, var(--primary) ${45 + depth * 45}%, black)` }
                  : undefined
              }
            >
              {revealed ? (
                <span className="animate-in fade-in zoom-in-95 duration-300">{clue}</span>
              ) : (
                <span className="text-xs uppercase tracking-wide">{m.clueN(i + 1)}</span>
              )}
            </div>
          );
        })}

        {solved ? (
          <div className="flex items-center justify-center gap-2 border-t bg-status-good/10 px-4 py-3 text-sm font-semibold animate-in fade-in duration-300">
            <Check className="size-4 shrink-0 text-status-good" aria-hidden="true" />
            <span>{game.theme}</span>
          </div>
        ) : null}
      </div>

      {attempts.length > 0 ? (
        <ul className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {attempts.map((attempt, i) => (
            <li
              key={i}
              className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground"
            >
              <s>{attempt.guess}</s>
              <span className="tabular-nums opacity-70">{attempt.matchPercent}%</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );

  if (finished) {
    return (
      <GameShell
        title="Pinpoint"
        tagline={solved ? m.foundTagline : m.outOfGuesses}
        difficulty={difficulty}
        elapsedMs={elapsedMs}
        timerRunning={false}
        rules={m.rules}
      >
        {board}
        {solved ? (
          <GameCompletion
            title={m.completeTitle}
            gameLabel="Pinpoint"
            elapsedMs={elapsedMs}
            hintsUsed={hintsUsed}
            extraStats={[{ label: m.guesses, value: String(attempts.length + 1) }]}
          />
        ) : (
          <div className="flex w-full flex-col gap-3">
            <GameFeedback tone="warning" message={m.todaysCategory(game.theme)} />
            <Button asChild variant="outline" className="self-center">
              <a href="/dashboard">{m.backToDashboard}</a>
            </Button>
          </div>
        )}
      </GameShell>
    );
  }

  return (
    <GameShell
      title="Pinpoint"
      tagline={m.tagline}
      difficulty={difficulty}
      elapsedMs={elapsedMs}
      timerRunning
      rules={m.rules}
      actions={
        <Button variant="outline" size="sm" onClick={requestHint}>
          <Lightbulb className="size-3.5" aria-hidden="true" />
          {m.hint}
        </Button>
      }
      feedback={
        <div className="flex flex-col gap-3">
          {hintText ? <HintPanel reason={hintText} onDismiss={() => setHintText(null)} /> : null}
          {lastAttempt && !hintText ? (
            <GameFeedback
              tone="warning"
              message={
                lastAttempt.matchPercent >= 50
                  ? m.close(lastAttempt.guess, lastAttempt.matchPercent)
                  : m.wrong(lastAttempt.guess, lastAttempt.matchPercent)
              }
            />
          ) : null}
        </div>
      }
    >
      {board}

      <form onSubmit={submitGuess} className="flex w-full max-w-sm flex-col gap-2">
        <div className="flex items-center gap-2">
          <Input
            value={guess}
            onChange={(event) => setGuess(event.target.value)}
            placeholder={m.placeholder}
            aria-label={m.guessLabel}
            autoComplete="off"
          />
          <Button type="submit" disabled={!guess.trim()}>
            {m.guess}
          </Button>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {m.cluesRevealed(cluesShown.length, totalClues)}
        </p>
      </form>
    </GameShell>
  );
}
