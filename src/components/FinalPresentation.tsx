import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollReveal } from './ScrollReveal';

const Z500Viewer = lazy(() => import('./Z500Viewer'));

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function selectModelUrl(): string {
  if (typeof window === 'undefined') return '/models/z500.glb';
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  const saveData = Boolean(nav.connection?.saveData);
  const isMobile =
    window.innerWidth < 768 ||
    window.matchMedia('(pointer: coarse)').matches;
  return isMobile || saveData ? '/models/z500-lite.glb' : '/models/z500.glb';
}

function PosterPlaceholder({ isFallback = false }: { isFallback?: boolean }) {
  return (
    <div className="relative h-full w-full bg-[#101113]">
      <img
        src={
          isFallback
            ? '/stills/act-04-reassembly-final-hero.webp'
            : '/posters/z500-3d-poster.webp'
        }
        alt="Lenovo IdeaPad Z500 final assembled front hero presentation"
        loading="lazy"
        decoding="async"
        width={1920}
        height={1080}
        style={{ objectPosition: '50% 42%' }}
        className="h-full w-full object-contain md:object-cover"
      />
      {!isFallback && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-white/10"
        >
          <div className="h-full w-1/5 bg-[#C7CBD0]" />
        </div>
      )}
    </div>
  );
}

export function FinalPresentation() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [viewerFailed, setViewerFailed] = useState(false);
  const [modelUrl] = useState<string>(() => selectModelUrl());

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    // Preload 3D chunk & GLB only once user scrolls near the finale
    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad3D(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    preloadObserver.observe(el);

    // Pause WebGL rendering completely when section is off-screen
    const visObserver = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.02 }
    );
    visObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      visObserver.disconnect();
    };
  }, []);

  const handleViewerError = useCallback(() => {
    setViewerFailed(true);
  }, []);

  const useFallbackStill = !webglSupported || viewerFailed;

  return (
    <section
      ref={sectionRef}
      id="finale"
      aria-labelledby="finale-heading"
      className="relative flex w-full flex-col justify-between bg-[#101113] md:h-[100svh] md:overflow-hidden"
    >
      {/* Full-bleed interactive 3D stage (falls back to original hero still if WebGL unavailable or GLB fails) */}
      <div className="relative h-[60svh] min-h-[360px] w-full overflow-hidden bg-[#101113] md:absolute md:inset-0 md:h-full md:min-h-0">
        {useFallbackStill ? (
          <PosterPlaceholder isFallback />
        ) : shouldLoad3D ? (
          <Suspense fallback={<PosterPlaceholder />}>
            <Z500Viewer
              modelUrl={modelUrl}
              isVisible={isVisible}
              onError={handleViewerError}
            />
          </Suspense>
        ) : (
          <PosterPlaceholder />
        )}

        {/* Top edge blend into preceding section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#101113] to-transparent"
        />
      </div>

      {/* Bottom gradient scrim on desktop so closing copy stays legible without covering the laptop */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block md:absolute md:inset-x-0 md:bottom-0 md:z-10 md:h-[34%]"
        style={{
          background:
            'linear-gradient(to top, rgba(16,17,19,0.92) 0%, rgba(16,17,19,0.55) 55%, rgba(16,17,19,0) 100%)',
        }}
      />

      {/* Closing lockup positioned in the lower dark negative space (below stage on mobile) */}
      <div className="pointer-events-none relative z-20 mt-auto w-full px-6 pt-8 pb-14 sm:px-10 md:absolute md:inset-x-0 md:bottom-0 md:px-12 md:pt-0 md:pb-10 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <ScrollReveal>
            <div className="max-w-3xl">
              <p className="tech-label mb-3 text-[#C7CBD0]">FORM / 01</p>
              <h2
                id="finale-heading"
                className="font-display text-3xl font-medium leading-[1.04] tracking-[-0.03em] text-[#F4F3EF] sm:text-5xl lg:text-[4rem]"
              >
                FORM. FUNCTION. ENGINEERING.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A3A5A8] sm:text-base">
                Lenovo IdeaPad Z500. Examined from the outside in.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/12 pt-5 sm:grid-cols-4">
              <p className="tech-label text-[#C7CBD0]">FORM / 01</p>
              <p className="tech-label text-[#F4F3EF]">LENOVO IDEAPAD Z500</p>
              <p className="tech-label text-[#A3A5A8]">
                A DIGITAL PRODUCT EXPLORATION.
              </p>
              <p className="tech-label text-[#C7CBD0] sm:text-right">
                PROJECT 01.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
