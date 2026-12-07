import { useCallback, useState } from 'react';
import { VIDEO_SCENES } from '../data/videos';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { VideoPlayer } from './VideoPlayer';

export function ReassemblySection() {
  const [revealHeadline, setRevealHeadline] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const reducedMotion = useReducedMotion();

  const handleTimeUpdate = useCallback((currentTime: number, duration: number) => {
    if (currentTime >= Math.max(5.2, duration - 2.6)) {
      setRevealHeadline(true);
    } else if (currentTime < 0.5) {
      setRevealHeadline(false);
      setFadingOut(false);
    }
  }, []);

  const handleEnded = useCallback(() => {
    setRevealHeadline(true);
    setFadingOut(true);
  }, []);

  const showHeadline = reducedMotion || revealHeadline;

  return (
    <section
      id="reassembly"
      aria-labelledby="reassembly-heading"
      className="relative w-full bg-[#101113] md:h-[100svh] md:overflow-hidden"
    >
      {/* Full-bleed Scene 04 stage */}
      <div className="relative w-full md:absolute md:inset-0 md:h-full">
        <VideoPlayer
          scene={VIDEO_SCENES.reassembly}
          variant="stage"
          autoplayInView
          loop={false}
          showControls
          vignette="standard"
          objectPosition="50% 48%"
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        />
      </div>

      {/* Subtle fade-through-black veil at playback completion leading into Final Presentation */}
      <div
        aria-hidden="true"
        className={`pointer-events-none hidden md:block md:absolute md:inset-0 md:z-10 bg-[#101113] transition-opacity duration-1000 ${
          fadingOut && !reducedMotion ? 'opacity-45' : 'opacity-0'
        }`}
      />

      {/* Bottom scrim on desktop (<=85% #101113) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:z-20 md:h-[34%]"
        style={{
          background:
            'linear-gradient(to top, rgba(16,17,19,0.85) 0%, rgba(16,17,19,0.5) 55%, rgba(16,17,19,0) 100%)'
        }}
      />

      {/* Headline overlays at the end of reassembly (below video on mobile) */}
      <div
        className={`relative z-20 px-6 pt-8 pb-12 transition-all duration-1000 sm:px-10 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:px-12 md:pt-0 md:pb-12 lg:px-16 ${
          showHeadline ? 'md:opacity-100 md:translate-y-0' : 'md:opacity-0 md:translate-y-4'
        }`}
      >
        <div className="mx-auto max-w-[1440px]">
          <p className="tech-label mb-3 text-[#C7CBD0]">05 / THE REASSEMBLY</p>
          <h2
            id="reassembly-heading"
            className="font-display text-3xl font-medium leading-[1.04] tracking-[-0.025em] text-[#F4F3EF] sm:text-5xl lg:text-[3.75rem]"
          >
            EVERY COMPONENT. ONE MACHINE.
          </h2>
        </div>
      </div>
    </section>
  );
}
