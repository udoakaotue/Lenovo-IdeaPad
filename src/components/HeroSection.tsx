import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDown, Play } from 'lucide-react';
import { VIDEO_SCENES } from '../data/videos';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { VideoPlayer, type VideoPlayerHandle } from './VideoPlayer';

interface HeroSectionProps {
  onRevealChrome: () => void;
}

export function HeroSection({ onRevealChrome }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const textWrapRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<VideoPlayerHandle>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const chromeRevealedRef = useRef(false);

  const reducedMotion = useReducedMotion();
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const triggerChromeReveal = useCallback(() => {
    if (!chromeRevealedRef.current) {
      chromeRevealedRef.current = true;
      onRevealChrome();
    }
  }, [onRevealChrome]);

  useEffect(() => {
    if (reducedMotion) {
      triggerChromeReveal();
      return;
    }

    const section = sectionRef.current;
    const videoWrap = videoWrapRef.current;
    const textWrap = textWrapRef.current;
    const scrollCue = scrollCueRef.current;
    if (!section || !videoWrap || !textWrap || !scrollCue) return;

    const ctx = gsap.context(() => {
      gsap.set(videoWrap, { opacity: 0 });
      gsap.set(textWrap, { opacity: 0, y: 18 });
      gsap.set(scrollCue, { opacity: 0, y: 8 });

      const tl = gsap.timeline({ paused: false });

      // 0.0s -> 1.2s: emerge smoothly from pure #101113 black as the light sweeps the closed lid
      tl.to(videoWrap, {
        opacity: 1,
        duration: 1.2,
        ease: 'power2.out'
      });

      // ~5.4s: laptop has articulated open — reveal editorial lockup underneath + chrome
      tl.call(triggerChromeReveal, [], 5.4);
      tl.to(
        textWrap,
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'power3.out'
        },
        5.4
      );
      tl.to(
        scrollCue,
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power2.out'
        },
        5.7
      );

      timelineRef.current = tl;
    }, section);

    // If visitor scrolls early, ensure chrome & text appear cleanly
    const onEarlyScroll = () => {
      if (window.scrollY > 120) {
        triggerChromeReveal();
        timelineRef.current?.progress(1);
      }
    };
    window.addEventListener('scroll', onEarlyScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onEarlyScroll);
      ctx.revert();
    };
  }, [reducedMotion, triggerChromeReveal]);

  const handleAutoplayBlocked = useCallback(() => {
    setAutoplayBlocked(true);
    triggerChromeReveal();
    if (videoWrapRef.current) {
      gsap.to(videoWrapRef.current, { opacity: 1, duration: 0.8, ease: 'power2.out' });
    }
    if (textWrapRef.current) {
      gsap.to(textWrapRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
    }
    if (scrollCueRef.current) {
      gsap.to(scrollCueRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
    }
  }, [triggerChromeReveal]);

  const handleManualPlay = () => {
    setAutoplayBlocked(false);
    playerRef.current?.play();
  };

  return (
    <section
      id="overview"
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] w-full flex-col justify-center bg-[#101113] md:block md:h-[100svh] md:overflow-hidden"
    >
      {/* Full-bleed video stage */}
      <div
        ref={videoWrapRef}
        className="relative w-full md:absolute md:inset-0 md:h-full"
        style={reducedMotion ? undefined : { opacity: 0 }}
      >
        <VideoPlayer
          ref={playerRef}
          scene={VIDEO_SCENES.reveal}
          variant="stage"
          priority
          loop={false}
          autoplayInView
          showControls={false}
          vignette="standard"
          objectPosition="50% 42%"
          reducedMotionPoster="/stills/act-01-reveal-stance.webp"
          onAutoplayBlocked={handleAutoplayBlocked}
        />

        {/* Autoplay blocked fallback Play button */}
        {autoplayBlocked && !reducedMotion && (
          <div className="absolute inset-0 z-30 flex items-center justify-center">
            <button
              type="button"
              onClick={handleManualPlay}
              className="inline-flex min-h-[44px] items-center gap-2.5 border border-white/20 bg-[#101113]/85 px-5 py-2.5 text-[11px] font-medium tracking-[0.2em] text-[#F4F3EF] uppercase backdrop-blur-sm transition-colors hover:border-[#C7CBD0] hover:bg-[#191B1E]"
            >
              <Play className="h-3.5 w-3.5 text-[#C7CBD0]" strokeWidth={1.5} />
              <span>Play Reveal</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom ~25% gradient scrim on desktop only (<=85% #101113) — never covers the laptop */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:z-20 md:h-[34%]"
        style={{
          background:
            'linear-gradient(to top, rgba(16,17,19,0.85) 0%, rgba(16,17,19,0.55) 55%, rgba(16,17,19,0) 100%)'
        }}
      />

      {/* Editorial lockup: below the video on mobile portrait, anchored in the lower ~25% on desktop */}
      <div className="relative z-20 w-full px-6 pt-8 pb-12 sm:px-10 md:absolute md:inset-x-0 md:bottom-0 md:px-12 md:pt-0 md:pb-10 lg:px-16">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div
            ref={textWrapRef}
            style={reducedMotion ? undefined : { opacity: 0 }}
            className="max-w-3xl"
          >
            <p className="tech-label mb-2 text-[#C7CBD0]">FORM / 01</p>
            <h1
              id="hero-title"
              className="font-display text-3xl font-medium leading-[1.02] tracking-[-0.03em] text-[#F4F3EF] sm:text-5xl lg:text-[3.75rem]"
            >
              LENOVO IDEAPAD Z500
            </h1>
            <p className="mt-2.5 font-display text-sm font-normal tracking-[0.14em] text-[#C7CBD0] uppercase sm:text-base">
              A STUDY IN ENGINEERING.
            </p>
            <p className="mt-1.5 text-[11px] font-normal tracking-[0.18em] text-[#A3A5A8] uppercase">
              AN EXPLORATION OF FORM, FUNCTION AND ENGINEERING.
            </p>
          </div>

          <div
            ref={scrollCueRef}
            style={reducedMotion ? undefined : { opacity: 0 }}
            className="flex shrink-0 items-center md:pb-1"
          >
            <a
              href="#introduction"
              className="group inline-flex min-h-[44px] items-center gap-3 text-[11px] font-medium tracking-[0.2em] text-[#C7CBD0] uppercase transition-colors hover:text-[#F4F3EF]"
            >
              <span>Scroll</span>
              <span className="inline-flex h-8 w-8 items-center justify-center border border-white/15 transition-colors group-hover:border-[#C7CBD0]/60">
                <ArrowDown
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                  strokeWidth={1.5}
                />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
