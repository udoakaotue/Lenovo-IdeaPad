import { useCallback, useRef, useState } from 'react';
import { EXTERIOR_FEATURES, type ExteriorFeature } from '../data/exterior';
import { VIDEO_SCENES } from '../data/videos';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { FeatureSelector } from './FeatureSelector';
import { VideoPlayer, type VideoPlayerHandle } from './VideoPlayer';

export function ExteriorShowcase() {
  const [activeId, setActiveId] = useState<string>(EXTERIOR_FEATURES[0].id);
  const [headlineDimmed, setHeadlineDimmed] = useState(false);
  const videoRef = useRef<VideoPlayerHandle>(null);
  const reducedMotion = useReducedMotion();

  const handleSelectFeature = (feature: ExteriorFeature) => {
    setActiveId(feature.id);
    setHeadlineDimmed(true);
    if (typeof feature.seekTime === 'number') {
      videoRef.current?.seekTo(feature.seekTime, true);
    }
  };

  const handleTimeUpdate = useCallback((currentTime: number) => {
    if (currentTime > 2.8) {
      setHeadlineDimmed(true);
    } else if (currentTime < 0.4) {
      setHeadlineDimmed(false);
    }
  }, []);

  return (
    <section
      id="design"
      aria-labelledby="exterior-heading"
      className="relative w-full bg-[#101113] md:h-[100svh] md:overflow-hidden"
    >
      {/* Full-bleed video stage */}
      <div className="relative w-full md:absolute md:inset-0 md:h-full">
        <VideoPlayer
          ref={videoRef}
          scene={VIDEO_SCENES.details}
          variant="stage"
          autoplayInView
          loop={false}
          showControls
          vignette="standard"
          objectPosition="50% 48%"
          onTimeUpdate={handleTimeUpdate}
        />
      </div>

      {/* Top headline overlay on desktop (fades over the first seconds so footage stays unobstructed) */}
      <div
        className={`pointer-events-none relative z-20 px-6 pt-8 pb-4 transition-opacity duration-700 sm:px-10 md:absolute md:inset-x-0 md:top-0 md:px-12 md:pt-24 md:pb-0 lg:px-16 ${
          headlineDimmed && !reducedMotion ? 'md:opacity-20' : 'md:opacity-100'
        }`}
      >
        <div className="mx-auto max-w-[1440px]">
          <p className="tech-label mb-3 text-[#C7CBD0]">02 / THE DESIGN</p>
          <h2
            id="exterior-heading"
            className="font-display text-3xl font-medium leading-[1.04] tracking-[-0.025em] text-[#F4F3EF] sm:text-5xl lg:text-[3.5rem]"
          >
            EVERY DETAIL HAS A PURPOSE.
          </h2>
        </div>
      </div>

      {/* Bottom gradient scrim on desktop (<=85% #101113) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:z-20 md:h-[32%]"
        style={{
          background:
            'linear-gradient(to top, rgba(16,17,19,0.85) 0%, rgba(16,17,19,0.5) 55%, rgba(16,17,19,0) 100%)'
        }}
      />

      {/* Slim 6-feature bottom rail (below video on mobile, anchored along bottom edge on desktop) */}
      <div className="relative z-20 w-full px-6 pt-4 pb-12 sm:px-10 md:absolute md:inset-x-0 md:bottom-0 md:px-12 md:pt-0 md:pb-7 lg:px-16">
        <div className="mx-auto max-w-[1440px] md:pr-24">
          <FeatureSelector
            features={EXTERIOR_FEATURES}
            activeId={activeId}
            onSelect={handleSelectFeature}
          />
        </div>
      </div>
    </section>
  );
}
