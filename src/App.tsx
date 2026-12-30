/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowDown, Flame, Heart, Send, Sparkles, Volume2, VolumeX} from 'lucide-react';
import MediaFrame from './components/MediaFrame';
import PlayfulProposal from './components/PlayfulProposal';
import RomanticCanvas, {type RomanticCanvasHandle} from './components/RomanticCanvas';
import {musicBox} from './utils/audio';

const HERO_IMAGE = '/src/assets/images/hero_midnight_champagne_1798615397091.jpg';
const LETTER_IMAGE = '/src/assets/images/letter_roses_candlelight_1798615397895.jpg';
const SPARKLERS_IMAGE = '/src/assets/images/new_year_sparklers_2027_1798615396881.jpg';

const LITTLE_THINGS = [
  {
    index: '01',
    title: 'Every late-night text',
    preview: 'Why I never take long to text you back.',
    note: 'I always acted casual about it, but honestly I was just smiling at my phone waiting for your next message.',
  },
  {
    index: '02',
    title: 'All the missed hints',
    preview: 'Somehow you guessed literally everyone else.',
    note: 'I dropped hint after hint hoping you would catch on, and every time you asked who my crush was, I could not believe it.',
  },
  {
    index: '03',
    title: 'Your name on my screen',
    preview: 'My favorite notification of the whole day.',
    note: 'Doesn’t matter how busy or tired I am — the second a text from you pops up, my whole mood shifts.',
  },
  {
    index: '04',
    title: 'The real plot twist',
    preview: 'There was never another girl.',
    note: 'Not even close. Every time I talked about someone special, every late-night hint, every smile — it was always about you.',
  },
];

function getCountdownTo2027(now: number) {
  const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const diff = target - now;
  if (diff <= 0) {
    return {arrived: true, days: 0, hours: 0, minutes: 0, seconds: 0};
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {arrived: false, days, hours, minutes, seconds};
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export default function App() {
  const canvasRef = useRef<RomanticCanvasHandle | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [sealOpened, setSealOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [activeThing, setActiveThing] = useState<string>(LITTLE_THINGS[0].index);
  const [wishText, setWishText] = useState('');
  const [lanternCount, setLanternCount] = useState(0);
  const [celebrated, setCelebrated] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const countdown = useMemo(() => getCountdownTo2027(nowMs), [nowMs]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / docHeight)));
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {threshold: 0.14, rootMargin: '0px 0px -40px 0px'},
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      musicBox.stop();
    };
  }, []);

  const toggleMusic = () => {
    if (musicOn) {
      musicBox.stop();
      setMusicOn(false);
    } else {
      musicBox.start();
      setMusicOn(true);
    }
  };

  const handleBreakSeal = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSealOpened(true);
    canvasRef.current?.petalPuff(rect.left + rect.width / 2, rect.top + rect.height / 2, true);
    canvasRef.current?.launchFirework(undefined, window.innerHeight * 0.25, false);
    const letterEl = document.getElementById('the-letter');
    letterEl?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const handleLaunchLantern = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishText.trim();
    canvasRef.current?.launchWishLantern(trimmed || 'Happy New Year 2027');
    canvasRef.current?.launchFirework(undefined, window.innerHeight * 0.22, false);
    setWishText('');
    setLanternCount((c) => c + 1);
  };

  return (
    <div className="relative min-h-screen bg-[#0f0b12] text-[#f5ede4]">
      {/* Fixed ambient romantic canvas: stars, rose petals, fireworks, wish lanterns */}
      <RomanticCanvas ref={canvasRef} />

      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[#f5ede4]/10 bg-[#0f0b12]/72 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
          <a
            href="#top"
            className="font-display text-2xl font-medium tracking-wide text-[#fff6ec] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c290]"
          >
            Before 2027
          </a>

          <nav
            aria-label="Page sections"
            className="hidden items-center gap-7 text-sm text-[#c7b9ae] md:flex"
          >
            <a
              href="#the-letter"
              className="transition-colors hover:text-[#fff6ec] whitespace-nowrap shrink-0"
            >
              The Letter
            </a>
            <a
              href="#little-things"
              className="transition-colors hover:text-[#fff6ec] whitespace-nowrap shrink-0"
            >
              Little Things
            </a>
            <a
              href="#new-year-2027"
              className="transition-colors hover:text-[#fff6ec] whitespace-nowrap shrink-0"
            >
              New Year 2027
            </a>
            <a
              href="#the-question"
              className="transition-colors hover:text-[#fff6ec] whitespace-nowrap shrink-0"
            >
              The Question
            </a>
          </nav>

          <button
            type="button"
            onClick={toggleMusic}
            aria-pressed={musicOn}
            className="inline-flex min-h-[40px] items-center gap-2 border border-[#e2c290]/35 px-4 py-2 text-xs font-medium tracking-wide text-[#f0d9b5] transition-colors hover:border-[#e2c290] hover:bg-[#e2c290]/10 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c290]"
          >
            {musicOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {musicOn ? 'Music On' : 'Play Music'}
          </button>
        </div>

        {/* Hairline reading progress bar */}
        <div
          aria-hidden="true"
          className="h-[1px] w-full origin-left bg-gradient-to-r from-[#d96b7f] via-[#e2c290] to-[#f0d9b5]"
          style={{transform: `scaleX(${scrollProgress})`}}
        />
      </header>

      <main id="top" className="relative z-20">
        {/* HERO SECTION */}
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-20 pb-16">
          <div className="absolute inset-0 z-0">
            <MediaFrame
              src={HERO_IMAGE}
              alt="Soft champagne fireworks glowing over distant midnight city lights"
              aspectClass="h-full w-full"
              imgClassName="object-cover object-center opacity-70"
              fallbackTitle="Midnight Eve 2026"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0f0b12]/72 via-[#0f0b12]/55 to-[#0f0b12]" />
            <div className="ambient-glow absolute inset-0" />
          </div>

          <div className="relative z-10 mx-auto max-w-4xl text-center">
            <p className="animate-fade-in-up text-xs font-medium tracking-[0.26em] text-[#e2c290]">
              December 31, 2026 &nbsp;·&nbsp; Midnight Eve
            </p>

            <h1 className="font-display animate-fade-in-up mt-6 text-balance text-5xl font-medium leading-[1.06] text-[#fff6ec] sm:text-6xl lg:text-7xl">
              Before <span className="champagne-text italic">2027</span> begins, there is something
              I have to tell you.
            </h1>

            <p className="font-serif-body mx-auto mt-7 max-w-xl text-base leading-relaxed text-[#e1d4c8] sm:text-lg">
              We have been texting for so long, and I have dropped every hint I know — yet you
              still think my crush is someone else. So let me finally say it clearly.
            </p>

            <div className="mt-11 flex flex-col items-center gap-5">
              <button
                type="button"
                onClick={handleBreakSeal}
                className="seal-glow group inline-flex min-h-[54px] items-center gap-3 rounded-full border border-[#f0a7b5]/40 bg-gradient-to-r from-[#8f2d46] via-[#a93b56] to-[#8f2d46] px-8 py-3.5 text-sm font-medium tracking-wide text-[#fff6ec] transition-transform duration-300 hover:scale-[1.03] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c290]"
              >
                <Heart className="h-4 w-4 fill-[#ffd6de] text-[#ffd6de] transition-transform duration-300 group-hover:scale-110" />
                {sealOpened ? 'Read my letter again' : 'Open the letter'}
              </button>

              <a
                href="#the-letter"
                aria-label="Scroll down to the letter"
                className="gentle-float mt-2 inline-flex items-center gap-2 text-xs tracking-[0.18em] text-[#c7b9ae] transition-colors hover:text-[#f0d9b5]"
              >
                <ArrowDown className="h-4 w-4" />
                Scroll slowly
              </a>
            </div>
          </div>
        </section>

        {/* CHAPTER I — THE CONFESSION LETTER */}
        <section id="the-letter" className="relative scroll-mt-20 px-6 py-24 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Reading Column */}
              <article className="reveal lg:col-span-7">
                <p className="text-xs font-medium tracking-[0.2em] text-[#e2c290]">
                  Chapter 01 &nbsp;·&nbsp; The Letter
                </p>

                <h2 className="font-display mt-3 text-balance text-4xl font-medium text-[#fff6ec] sm:text-5xl">
                  Spoiler: it was never someone else
                </h2>

                <div className="my-7 h-px w-full bg-gradient-to-r from-[#e2c290]/45 via-[#f5ede4]/15 to-transparent" />

                <div className="font-serif-body max-w-prose space-y-5 text-[16px] leading-[1.85] text-[#e2d6ca]">
                  <p className="letter-drop-cap">
                    I honestly have to laugh a little while writing this. We have been texting for
                    a while now, and I swear I dropped every single hint I could think of — and
                    somehow, you still think I like somebody else.
                  </p>

                  <p>
                    So I am done being subtle. There is no mystery girl. It is not someone you have
                    to guess. It is the girl reading this right now — the one I stay up texting, the
                    one whose name makes me smile the second it shows up on my screen, and the one
                    who quietly became the best part of my day without even trying.
                  </p>

                  <blockquote className="my-8 border-y border-[#e2c290]/25 py-6 text-center">
                    <p className="font-display text-balance text-2xl italic leading-snug text-[#f5dec0] sm:text-3xl">
                      &ldquo;Every single hint I dropped was pointing straight at you. It has
                      always been you.&rdquo;
                    </p>
                  </blockquote>

                  <p>
                    I didn&apos;t want to leave this stuck in another guessing game when 2026 ends.
                    I really, genuinely like you — for your energy, your vibe, every conversation we
                    share, and the way even a normal day feels better once I&apos;ve talked to you.
                    No more reading between the lines. Just me, being completely honest with you
                    before 2027 begins.
                  </p>
                </div>

                <p className="font-display mt-8 text-2xl italic text-[#e2c290]">
                  — The guy who finally stopped dropping hints
                </p>
              </article>

              {/* Editorial Artwork Plate */}
              <figure className="reveal lg:col-span-5">
                <div className="overflow-hidden border border-[#f5ede4]/14 bg-[#17111c] p-3">
                  <MediaFrame
                    src={LETTER_IMAGE}
                    alt="Cream handmade cotton envelope sealed with a burgundy wax seal beside blush garden roses and a warm brass candle"
                    aspectClass="aspect-[4/3]"
                    imgClassName="object-cover hover:scale-[1.03]"
                    fallbackTitle="A Sealed Note"
                  />
                </div>
                <figcaption className="font-serif-body mt-3 text-center text-xs italic text-[#b9a99d]">
                  Fig. 1 — Every word meant, sealed just before midnight.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* CHAPTER II — LITTLE THINGS I ADORE */}
        <section
          id="little-things"
          className="relative scroll-mt-20 border-y border-[#f5ede4]/8 bg-[#140e18]/65 px-6 py-24 sm:py-28"
        >
          <div className="mx-auto max-w-6xl">
            <div className="reveal mx-auto max-w-2xl text-center">
              <p className="text-xs font-medium tracking-[0.2em] text-[#e2c290]">
                Chapter 02 &nbsp;·&nbsp; Little Things
              </p>
              <h2 className="font-display mt-3 text-balance text-4xl font-medium text-[#fff6ec] sm:text-5xl">
                A few reasons why it&apos;s you
              </h2>
              <p className="font-serif-body mt-4 text-base text-[#c7b9ae]">
                Tap any note below to read what I notice most.
              </p>
            </div>

            <div className="reveal mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {LITTLE_THINGS.map((item) => {
                const isActive = activeThing === item.index;
                return (
                  <button
                    key={item.index}
                    type="button"
                    onClick={() => {
                      setActiveThing(item.index);
                      canvasRef.current?.launchFirework(undefined, window.innerHeight * 0.28, false);
                    }}
                    className={`flex h-full flex-col justify-between border p-6 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c290] ${
                      isActive
                        ? 'border-[#e2c290]/65 bg-[#201626]/92 shadow-[0_14px_38px_rgba(0,0,0,0.28)]'
                        : 'border-[#f5ede4]/12 bg-[#0f0b12]/55 hover:border-[#e2c290]/35 hover:bg-[#1a1220]/80'
                    }`}
                  >
                    <div>
                      <span className="text-xs tabular-nums tracking-[0.18em] text-[#e2c290]">
                        {item.index}
                      </span>
                      <h3 className="font-display mt-3 text-3xl font-medium text-[#fff6ec]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#c7b9ae]">{item.preview}</p>
                    </div>

                    <div
                      className={`mt-5 border-t pt-4 transition-opacity duration-300 ${
                        isActive
                          ? 'border-[#e2c290]/30 opacity-100'
                          : 'border-[#f5ede4]/10 opacity-70'
                      }`}
                    >
                      <p className="font-serif-body text-sm leading-relaxed text-[#eaded2]">
                        {isActive ? item.note : 'Tap to open this note'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* CHAPTER III — HAPPY NEW YEAR 2027 */}
        <section id="new-year-2027" className="relative scroll-mt-20 px-6 py-24 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="reveal grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="h-full overflow-hidden border border-[#f5ede4]/14 bg-[#17111c] p-3">
                  <MediaFrame
                    src={SPARKLERS_IMAGE}
                    alt="Warm golden New Year sparklers glowing brightly in the night air"
                    aspectClass="aspect-[16/10] lg:h-full"
                    imgClassName="object-cover"
                    fallbackTitle="Cheers to 2027"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-medium tracking-[0.2em] text-[#e2c290]">
                  Chapter 03 &nbsp;·&nbsp; Midnight Toast
                </p>

                <h2 className="font-display mt-3 text-balance text-4xl font-medium text-[#fff6ec] sm:text-5xl lg:text-6xl">
                  Happy New Year, <span className="champagne-text italic">2027</span>
                </h2>

                <p className="font-serif-body mt-5 max-w-xl text-base leading-[1.85] text-[#dfd2c6]">
                  Let&apos;s leave all the guessing games in 2026. I hope 2027 treats you with
                  endless warmth, big laughs, quiet happiness, and dreams coming true — and if
                  you&apos;ll let me, I&apos;d really love to be part of it with you.
                </p>

                {/* Countdown strip */}
                <div className="mt-8 border-y border-[#e2c290]/25 py-5">
                  {countdown.arrived ? (
                    <p className="font-display text-2xl italic text-[#f0d9b5]">
                      The clock has turned — welcome to 2027.
                    </p>
                  ) : (
                    <div className="grid grid-cols-4 gap-4 text-center">
                      {[
                        {label: 'Days', value: pad2(countdown.days)},
                        {label: 'Hours', value: pad2(countdown.hours)},
                        {label: 'Minutes', value: pad2(countdown.minutes)},
                        {label: 'Seconds', value: pad2(countdown.seconds)},
                      ].map((unit) => (
                        <div key={unit.label}>
                          <div className="font-display text-3xl font-medium tabular-nums text-[#fff6ec] sm:text-4xl">
                            {unit.value}
                          </div>
                          <div className="mt-1 text-xs tracking-[0.14em] text-[#b9a99d]">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Wish Lantern launcher */}
                <form onSubmit={handleLaunchLantern} className="mt-8">
                  <label
                    htmlFor="wish-lantern-input"
                    className="mb-2 block text-xs tracking-[0.14em] text-[#c7b9ae]"
                  >
                    Send a wish up into the 2027 sky
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      id="wish-lantern-input"
                      type="text"
                      maxLength={42}
                      value={wishText}
                      onChange={(e) => setWishText(e.target.value)}
                      placeholder="Write a tiny wish for 2027..."
                      className="min-h-[46px] flex-1 border border-[#f5ede4]/20 bg-[#17111c]/80 px-4 py-2.5 text-sm text-[#fff6ec] placeholder-[#9c8d83] transition-colors focus:border-[#e2c290] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#e2c290]/50 bg-[#e2c290]/14 px-5 py-2.5 text-sm font-medium text-[#f0d9b5] transition-colors hover:border-[#e2c290] hover:bg-[#e2c290]/24 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2c290]"
                    >
                      <Flame className="h-4 w-4 text-[#f5c282]" />
                      Release lantern
                    </button>
                  </div>
                  {lanternCount > 0 && (
                    <p className="font-display mt-3 text-base italic text-[#f0d9b5]">
                      {lanternCount === 1
                        ? 'Your first lantern is drifting into the sky.'
                        : `${lanternCount} wish lanterns are glowing overhead.`}
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER IV — THE QUESTION (WITH PLAYFUL MOVING "NO" BUTTON) */}
        <section
          id="the-question"
          className="relative scroll-mt-20 px-6 pt-12 pb-28 sm:pt-16 sm:pb-36"
        >
          <div className="ambient-glow pointer-events-none absolute inset-0" />
          <div className="reveal relative z-10 mx-auto max-w-5xl">
            <div className="mb-10 text-center">
              <p className="text-xs font-medium tracking-[0.2em] text-[#e2c290]">
                Chapter 04 &nbsp;·&nbsp; Your Turn
              </p>
              <h2 className="font-display mt-3 text-balance text-4xl font-medium text-[#fff6ec] sm:text-5xl">
                {celebrated ? 'Best start to 2027 ever' : 'Okay, no more hints left'}
              </h2>
            </div>

            <PlayfulProposal
              canvasRef={canvasRef}
              onCelebrate={() => setCelebrated(true)}
            />
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-20 border-t border-[#f5ede4]/10 bg-[#0d0910]/90 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-[#b5a59a] sm:flex-row">
          <p className="tracking-wide">
            Made with heart for you &nbsp;·&nbsp; Happy New Year 2027
          </p>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => canvasRef.current?.launchFirework(undefined, undefined, true)}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f0d9b5] whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Light a firework
            </button>

            <a
              href="#top"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f0d9b5] whitespace-nowrap shrink-0"
            >
              <Send className="h-3 w-3 -rotate-45" />
              Back to top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
