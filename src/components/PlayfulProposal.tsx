import {useRef, useState} from 'react';
import {Check, Copy, Heart, Sparkles} from 'lucide-react';
import type {RomanticCanvasHandle} from './RomanticCanvas';

interface PlayfulProposalProps {
  canvasRef: React.RefObject<RomanticCanvasHandle | null>;
  onCelebrate: () => void;
}

const NO_MESSAGES = [
  'Wait — do you still think my crush is someone else?',
  'I literally dropped a hundred hints already!',
  'That button ran away faster than you missed my hints.',
  'Come on, you know we already have the best vibe.',
  'Nice try, miss — there is no other girl, it is you.',
  'Even the 2027 fireworks are begging you to say Yes.',
  'Okay seriously, just tap Yes and let me make your year.',
];

const DATE_IDEAS = [
  {
    id: 'coffee',
    title: 'Late-night coffee & city lights',
    detail: 'Warm mugs, long talks, and no rushing home.',
  },
  {
    id: 'dinner',
    title: 'Candlelit dinner for two',
    detail: 'Good food, soft music, and a proper toast to 2027.',
  },
  {
    id: 'walk',
    title: 'Sunset walk & gelato',
    detail: 'Easy laughter, golden hour, and nowhere else to be.',
  },
  {
    id: 'morning',
    title: 'Bookstore & bakery morning',
    detail: 'Picking books for each other over fresh pastries.',
  },
];

export default function PlayfulProposal({canvasRef, onCelebrate}: PlayfulProposalProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const yesRef = useRef<HTMLButtonElement | null>(null);
  const noRef = useRef<HTMLButtonElement | null>(null);
  const lastDodgeRef = useRef(0);

  const [noPos, setNoPos] = useState<{x: number; y: number} | null>(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [selectedDate, setSelectedDate] = useState(DATE_IDEAS[0].id);
  const [copied, setCopied] = useState(false);

  const dodgeNoButton = () => {
    const now = performance.now();
    if (now - lastDodgeRef.current < 160) return;
    lastDodgeRef.current = now;

    const arena = arenaRef.current;
    const noBtn = noRef.current;
    const yesBtn = yesRef.current;
    if (!arena || !noBtn) return;

    const noRect = noBtn.getBoundingClientRect();
    canvasRef.current?.petalPuff(noRect.left + noRect.width / 2, noRect.top + noRect.height / 2);

    const arenaRect = arena.getBoundingClientRect();
    const padX = 16;
    const padTop = 16;
    const padBottom = 56;
    const maxX = Math.max(padX, arenaRect.width - noRect.width - padX);
    const maxY = Math.max(padTop, arenaRect.height - noRect.height - padBottom);

    let yesCenterX = arenaRect.width * 0.35;
    let yesCenterY = arenaRect.height * 0.45;
    if (yesBtn) {
      const yRect = yesBtn.getBoundingClientRect();
      yesCenterX = yRect.left - arenaRect.left + yRect.width / 2;
      yesCenterY = yRect.top - arenaRect.top + yRect.height / 2;
    }

    const prevX = noPos?.x ?? noRect.left - arenaRect.left;
    const prevY = noPos?.y ?? noRect.top - arenaRect.top;

    let bestX = prevX;
    let bestY = prevY;
    let bestScore = -1;

    // Sample candidate positions so the fleeing button jumps cleanly away from both itself and Yes
    for (let i = 0; i < 24; i++) {
      const candX = padX + Math.random() * (maxX - padX);
      const candY = padTop + Math.random() * (maxY - padTop);
      const distFromPrev = Math.hypot(candX - prevX, candY - prevY);
      const distFromYes = Math.hypot(
        candX + noRect.width / 2 - yesCenterX,
        candY + noRect.height / 2 - yesCenterY,
      );
      if (distFromYes < 128) continue;
      const score = distFromPrev + distFromYes * 0.4;
      if (score > bestScore) {
        bestScore = score;
        bestX = candX;
        bestY = candY;
      }
    }

    setNoPos({x: Math.round(bestX), y: Math.round(bestY)});
    setDodgeCount((c) => c + 1);
  };

  const handleYes = () => {
    setAccepted(true);
    onCelebrate();
    canvasRef.current?.launchCelebration();
  };

  const handleCopyTicket = async () => {
    const chosen = DATE_IDEAS.find((d) => d.id === selectedDate) ?? DATE_IDEAS[0];
    const message = `Happy New Year 2027! Okay, I finally caught the hint — it's a YES! Let's do: ${chosen.title}.`;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const yesScale = Math.min(1 + dodgeCount * 0.045, 1.24);
  const currentCaption =
    dodgeCount > 0 ? NO_MESSAGES[(dodgeCount - 1) % NO_MESSAGES.length] : null;
  const chosenDate = DATE_IDEAS.find((d) => d.id === selectedDate) ?? DATE_IDEAS[0];

  if (accepted) {
    return (
      <div className="animate-fade-in-up mx-auto max-w-3xl border border-[#e2c290]/35 bg-[#17111c]/90 p-8 text-center backdrop-blur-md sm:p-12">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#f0a7b5]/40 bg-[#d96b7f]/20 text-[#f0a7b5]">
          <Heart className="h-6 w-6 fill-[#f0a7b5]" />
        </div>

        <p className="text-xs font-medium tracking-[0.2em] text-[#e2c290]">
          Happy New Year 2027
        </p>

        <h3 className="font-display mt-3 text-balance text-4xl font-medium text-[#fff6ec] sm:text-5xl">
          Finally! You just made my entire 2027.
        </h3>

        <p className="font-serif-body mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#d9ccc1]">
          Guess all those late-night texts and terrible hints were worth it after all. Thank you
          for saying yes — I can&apos;t wait to start this new year with you.
        </p>

        <div className="my-8 h-px w-full bg-gradient-to-r from-transparent via-[#e2c290]/35 to-transparent" />

        <div className="text-left">
          <p className="mb-4 text-center text-sm text-[#c7b9ae]">
            Pick our first little date of 2027:
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {DATE_IDEAS.map((idea) => {
              const active = idea.id === selectedDate;
              return (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => {
                    setSelectedDate(idea.id);
                    canvasRef.current?.launchFirework(undefined, undefined, false);
                  }}
                  className={`border px-5 py-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c290] ${
                    active
                      ? 'border-[#e2c290] bg-[#e2c290]/12 text-[#fff6ec]'
                      : 'border-[#f5ede4]/12 bg-[#0f0b12]/45 text-[#d9ccc1] hover:border-[#e2c290]/45 hover:text-[#fff6ec]'
                  }`}
                >
                  <span className="font-display block text-xl font-medium">{idea.title}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-[#c7b9ae]">
                    {idea.detail}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#f5ede4]/12 pt-6 sm:flex-row">
          <p className="font-display text-lg italic text-[#f0d9b5]">
            First date pick: {chosenDate.title}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => canvasRef.current?.launchCelebration()}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#e2c290]/40 px-5 py-2.5 text-sm font-medium text-[#f0d9b5] transition-colors hover:border-[#e2c290] hover:bg-[#e2c290]/10 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c290]"
            >
              <Sparkles className="h-4 w-4" />
              Replay fireworks
            </button>

            <button
              type="button"
              onClick={handleCopyTicket}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#e2c290] px-5 py-2.5 text-sm font-semibold text-[#17111c] transition-transform hover:scale-[1.02] hover:bg-[#f0d9b5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fff6ec]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied your reply' : 'Copy reply'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl border border-[#f5ede4]/14 bg-[#17111c]/82 p-7 text-center backdrop-blur-md sm:p-12">
      <p className="text-xs font-medium tracking-[0.2em] text-[#e2c290]">
        No more guessing games
      </p>

      <h3 className="font-display mx-auto mt-4 max-w-2xl text-balance text-4xl font-medium leading-tight text-[#fff6ec] sm:text-5xl">
        Now that you know it&apos;s always been you — will you be mine in 2027?
      </h3>

      <p className="font-serif-body mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#c7b9ae]">
        No more &ldquo;who is your crush?&rdquo; texts. Just you and me, starting the new year
        for real.
      </p>

      {/* Bounded arena for the playful fleeing No button */}
      <div
        ref={arenaRef}
        className="relative mt-8 flex min-h-[210px] w-full flex-col items-center justify-center overflow-hidden rounded-sm border border-[#f5ede4]/8 bg-[#0f0b12]/45 px-4 py-8 sm:min-h-[220px]"
      >
        <div
          className={`flex items-center justify-center gap-4 sm:gap-6 ${
            noPos ? 'w-full' : ''
          }`}
        >
          <button
            ref={yesRef}
            type="button"
            onClick={handleYes}
            style={{transform: `scale(${yesScale})`}}
            className="relative z-10 inline-flex min-h-[48px] items-center justify-center gap-2 bg-gradient-to-r from-[#e2c290] via-[#eed4ab] to-[#e2c290] px-7 py-3 text-sm font-semibold text-[#17111c] shadow-[0_10px_30px_rgba(226,194,144,0.28)] transition-transform duration-300 ease-out hover:brightness-105 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fff6ec]"
          >
            <Heart className="h-4 w-4 fill-[#9e3a52] text-[#9e3a52]" />
            Yes, I&apos;d love to
          </button>

          <button
            ref={noRef}
            type="button"
            onMouseEnter={dodgeNoButton}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') dodgeNoButton();
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              dodgeNoButton();
            }}
            onFocus={dodgeNoButton}
            onClick={(e) => {
              e.preventDefault();
              dodgeNoButton();
            }}
            style={
              noPos
                ? {
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    transform: `translate3d(${noPos.x}px, ${noPos.y}px, 0)`,
                  }
                : undefined
            }
            className="z-20 inline-flex min-h-[48px] items-center justify-center border border-[#f5ede4]/25 bg-[#221726]/95 px-7 py-3 text-sm font-medium text-[#e7dcd2] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#f0a7b5]/60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0a7b5]"
          >
            No
          </button>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-0 right-0 px-4 text-center">
          <p
            aria-live="polite"
            className={`font-display text-lg italic transition-opacity duration-300 ${
              currentCaption ? 'text-[#f0a7b5] opacity-100' : 'text-[#c7b9ae]/60 opacity-100'
            }`}
          >
            {currentCaption ?? 'Go ahead, choose honestly.'}
          </p>
        </div>
      </div>
    </div>
  );
}
