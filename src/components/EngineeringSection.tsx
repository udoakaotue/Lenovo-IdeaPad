import { useCallback, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { HARDWARE_COMPONENTS, type HardwareComponent } from '../data/hardware';
import { VIDEO_SCENES } from '../data/videos';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { HardwareExplorer } from './HardwareExplorer';
import { ScrollReveal } from './ScrollReveal';
import { VideoPlayer, type VideoPlayerHandle } from './VideoPlayer';

export function EngineeringSection() {
  const [activeId, setActiveId] = useState<string>(HARDWARE_COMPONENTS[0].id);
  const [videoFinished, setVideoFinished] = useState(false);
  const [introFaded, setIntroFaded] = useState(false);
  const videoRef = useRef<VideoPlayerHandle>(null);
  const explorerWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const handleVideoEnded = useCallback(() => {
    setVideoFinished(true);
  }, []);

  const handleTimeUpdate = useCallback((currentTime: number) => {
    if (currentTime > 3.6) {
      setIntroFaded(true);
    } else if (currentTime < 0.4) {
      setIntroFaded(false);
    }
  }, []);

  const handleSelectComponent = (component: HardwareComponent) => {
    setActiveId(component.id);
    videoRef.current?.seekTo(component.seekTime, false);
  };

  const scrollToExplorer = () => {
    explorerWrapRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
  };

  return (
    <section id="engineering" aria-labelledby="engineering-heading" className="bg-[#101113]">
      {/* Full-bleed 100svh video stage (720p source: light vignette, capped at 1920px on ultra-wide to prevent excess upscaling) */}
      <div className="relative w-full bg-[#101113] md:h-[100svh] md:overflow-hidden">
        <div className="relative mx-auto w-full max-w-[1920px] md:h-full">
          <VideoPlayer
            ref={videoRef}
            scene={VIDEO_SCENES.engineering}
            variant="stage"
            autoplayInView
            loop={false}
            showControls
            vignette="light"
            objectPosition="50% 50%"
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
          />
        </div>

        {/* Bottom scrim on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:z-20 md:h-[34%]"
          style={{
            background:
              'linear-gradient(to top, rgba(16,17,19,0.85) 0%, rgba(16,17,19,0.45) 55%, rgba(16,17,19,0) 100%)'
          }}
        />

        {/* Opening title overlay — fades out as the 3-tier disassembly & macro flyover progress */}
        <div
          className={`relative z-20 px-6 pt-8 pb-10 transition-opacity duration-700 sm:px-10 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:px-12 md:pt-0 md:pb-12 lg:px-16 ${
            introFaded && !reducedMotion ? 'md:opacity-0' : 'md:opacity-100'
          }`}
        >
          <div className="mx-auto flex max-w-[1440px] flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="tech-label mb-3 text-[#C7CBD0]">03 / THE ENGINEERING</p>
              <h2
                id="engineering-heading"
                className="font-display text-4xl font-medium leading-[1.02] tracking-[-0.03em] text-[#F4F3EF] sm:text-6xl lg:text-[4.25rem]"
              >
                BEYOND
                <br />
                THE
                <br />
                SURFACE.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-[1.75] text-[#A3A5A8] sm:text-base md:text-right">
              Every machine has a story beneath its exterior. This is where the engineering begins.
            </p>
          </div>
        </div>

        {/* Subtle continuation cue once engineering footage finishes */}
        {videoFinished && (
          <div className="hidden md:flex md:absolute md:inset-x-0 md:bottom-8 md:z-20 md:justify-center">
            <button
              type="button"
              onClick={scrollToExplorer}
              className="inline-flex min-h-[40px] items-center gap-2.5 border border-white/15 bg-[#101113]/80 px-4 py-2 text-[11px] font-medium tracking-[0.18em] text-[#C7CBD0] uppercase backdrop-blur-sm transition-colors hover:border-[#C7CBD0]/60 hover:text-[#F4F3EF]"
            >
              <span>Inspect Hardware</span>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>

      {/* Document-style Hardware Explorer directly below the stage */}
      <div
        ref={explorerWrapRef}
        className="scroll-mt-16 border-y border-white/12 bg-[#191B1E] py-20 sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
          <ScrollReveal>
            <HardwareExplorer
              components={HARDWARE_COMPONENTS}
              activeId={activeId}
              onSelect={handleSelectComponent}
              highlighted={videoFinished}
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
