import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { VideoScene } from '../data/videos';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { claimActivePlayback, registerVideoPlayer } from '../lib/videoCoordinator';

const HERO_CANPLAY_TIMEOUT_MS = 4000;
const SCENE_CANPLAY_TIMEOUT_MS = 6000;
const STALL_WINDOW_MS = 10000;
const STALL_THRESHOLD = 2; // Switch when waiting/stalled fires > 2 times within STALL_WINDOW_MS
const QUALITY_STORAGE_KEY = 'z500-quality';
const QUALITY_LOW = 'low';

type StreamQuality = 'high' | 'low';

const lowQualityListeners = new Set<() => void>();

function readSessionLowQuality(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(QUALITY_STORAGE_KEY) === QUALITY_LOW;
  } catch {
    return false;
  }
}

function persistSessionLowQuality(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(QUALITY_STORAGE_KEY, QUALITY_LOW);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
  for (const listener of lowQualityListeners) {
    listener();
  }
}

function isConstrainedConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  const saveData = Boolean(conn?.saveData);
  const slowNet = Boolean(
    conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)
  );
  return saveData || slowNet;
}

function getInitialQuality(): StreamQuality {
  if (readSessionLowQuality() || isConstrainedConnection()) {
    return 'low';
  }
  return 'high';
}

export interface VideoPlayerHandle {
  seekTo: (seconds: number, playAfterSeek?: boolean) => void;
  play: () => void;
  pause: () => void;
  replay: () => void;
}

interface VideoPlayerProps {
  scene: VideoScene;
  variant?: 'default' | 'stage';
  priority?: boolean;
  loop?: boolean;
  autoplayInView?: boolean;
  showControls?: boolean;
  onEnded?: () => void;
  onPlayStart?: () => void;
  onAutoplayBlocked?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  className?: string;
  videoClassName?: string;
  objectPosition?: string;
  vignette?: 'none' | 'light' | 'standard';
  reducedMotionPoster?: string;
}

export const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(function VideoPlayer(
  {
    scene,
    variant = 'default',
    priority = false,
    loop = false,
    autoplayInView = true,
    showControls = true,
    onEnded,
    onPlayStart,
    onAutoplayBlocked,
    onTimeUpdate,
    className = '',
    videoClassName = '',
    objectPosition = 'center center',
    vignette = 'standard',
    reducedMotionPoster
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();

  const [isHydrated, setIsHydrated] = useState(priority);
  const [quality, setQuality] = useState<StreamQuality>(() => getInitialQuality());
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [controlsTapped, setControlsTapped] = useState(false);

  const qualityRef = useRef<StreamQuality>(quality);
  qualityRef.current = quality;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const wantAutoplayRef = useRef(false);
  const stallTimestampsRef = useRef<number[]>([]);
  const loadTimerRef = useRef<number | null>(null);
  const pendingSwitchRef = useRef<{ savedTime: number; shouldResume: boolean } | null>(null);

  const clearLoadTimer = useCallback(() => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
  }, []);

  const pauseQuietly = useCallback(() => {
    const vid = videoRef.current;
    if (vid && !vid.paused) {
      vid.pause();
    }
    wantAutoplayRef.current = false;
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return registerVideoPlayer(scene.id, pauseQuietly);
  }, [scene.id, pauseQuietly]);

  const attemptPlay = useCallback(async () => {
    const vid = videoRef.current;
    if (!vid) return;
    setIsHydrated(true);
    wantAutoplayRef.current = true;
    claimActivePlayback(scene.id);
    try {
      await vid.play();
      setIsPlaying(true);
      setHasEnded(false);
      setIsReady(true);
      onPlayStart?.();
    } catch (err) {
      setIsPlaying(false);
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      onAutoplayBlocked?.();
    }
  }, [scene.id, onPlayStart, onAutoplayBlocked]);

  const switchToLowQuality = useCallback(
    (reason: string) => {
      if (qualityRef.current === 'low') return;
      clearLoadTimer();
      stallTimestampsRef.current = [];

      const vid = videoRef.current;
      const savedTime = vid && Number.isFinite(vid.currentTime) ? vid.currentTime : 0;
      const shouldResume = Boolean(
        (vid && !vid.paused && !vid.ended) ||
          isPlayingRef.current ||
          (wantAutoplayRef.current && !hasEnded)
      );

      if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV) {
        console.log(`[video] ${scene.id} -> low quality: ${reason}`);
      }

      // Keep poster visible until the new low-quality source fires canplay
      setIsReady(false);
      setHasError(false);
      qualityRef.current = 'low';
      pendingSwitchRef.current = { savedTime, shouldResume };

      persistSessionLowQuality();
      setQuality('low');
    },
    [clearLoadTimer, hasEnded, scene.id]
  );

  // Sync later, not-yet-hydrated players immediately when another player downgrades the session
  useEffect(() => {
    const onSessionDowngrade = () => {
      if (!isHydrated && qualityRef.current !== 'low') {
        qualityRef.current = 'low';
        setQuality('low');
      }
    };
    lowQualityListeners.add(onSessionDowngrade);
    return () => {
      lowQualityListeners.delete(onSessionDowngrade);
    };
  }, [isHydrated]);

  // Execute seamless source reload right after React commits the low-quality <source>
  useEffect(() => {
    const pending = pendingSwitchRef.current;
    if (quality !== 'low' || !pending) return;
    pendingSwitchRef.current = null;

    const vid = videoRef.current;
    if (!vid) return;

    const { savedTime, shouldResume } = pending;
    const onMetadata = () => {
      if (savedTime > 0) {
        const maxTime =
          Number.isFinite(vid.duration) && vid.duration > 0
            ? vid.duration - 0.05
            : scene.durationSeconds;
        vid.currentTime = Math.min(savedTime, Math.max(0, maxTime));
      }
      if (shouldResume && !reducedMotion) {
        void attemptPlay();
      }
    };

    vid.addEventListener('loadedmetadata', onMetadata, { once: true });
    vid.load();

    return () => {
      vid.removeEventListener('loadedmetadata', onMetadata);
    };
  }, [quality, attemptPlay, reducedMotion, scene.durationSeconds]);

  // Start load timeout timer when high-quality video begins loading
  useEffect(() => {
    clearLoadTimer();
    if (!isHydrated || quality !== 'high' || isReady || hasError || reducedMotion) {
      return;
    }

    const vid = videoRef.current;
    if (vid && vid.readyState >= 3) {
      setIsReady(true);
      return;
    }

    const isHero = priority || scene.id === 'reveal';
    const timeoutMs = isHero ? HERO_CANPLAY_TIMEOUT_MS : SCENE_CANPLAY_TIMEOUT_MS;
    const timeoutSec = Math.round(timeoutMs / 1000);

    loadTimerRef.current = window.setTimeout(() => {
      const currentVid = videoRef.current;
      if (qualityRef.current === 'high' && (!currentVid || currentVid.readyState < 3)) {
        switchToLowQuality(`no canplay in ${timeoutSec}s`);
      }
    }, timeoutMs);

    return clearLoadTimer;
  }, [isHydrated, quality, isReady, hasError, reducedMotion, priority, scene.id, clearLoadTimer, switchToLowQuality]);

  const recordPlaybackStall = useCallback(() => {
    if (qualityRef.current !== 'high' || reducedMotion) return;
    const vid = videoRef.current;
    if (!vid || vid.paused || vid.ended) return;

    const now = Date.now();
    const recent = stallTimestampsRef.current.filter((t) => now - t <= STALL_WINDOW_MS);
    recent.push(now);
    stallTimestampsRef.current = recent;

    if (recent.length > STALL_THRESHOLD) {
      switchToLowQuality(
        `stalled ${recent.length} times in ${Math.round(STALL_WINDOW_MS / 1000)}s`
      );
    }
  }, [reducedMotion, switchToLowQuality]);

  useImperativeHandle(
    ref,
    () => ({
      seekTo(seconds: number, playAfterSeek = true) {
        setIsHydrated(true);
        const applySeek = () => {
          const vid = videoRef.current;
          if (!vid) return;
          const maxTime =
            Number.isFinite(vid.duration) && vid.duration > 0
              ? vid.duration - 0.05
              : scene.durationSeconds;
          vid.currentTime = Math.min(Math.max(0, seconds), maxTime);
          setHasEnded(false);
          if (playAfterSeek) {
            void attemptPlay();
          }
        };

        const vid = videoRef.current;
        if (vid && vid.readyState >= 1) {
          applySeek();
        } else if (vid) {
          vid.addEventListener('loadedmetadata', applySeek, { once: true });
        }
      },
      play() {
        void attemptPlay();
      },
      pause() {
        pauseQuietly();
      },
      replay() {
        const vid = videoRef.current;
        if (!vid) return;
        vid.currentTime = 0;
        setHasEnded(false);
        void attemptPlay();
      }
    }),
    [attemptPlay, pauseQuietly, scene.durationSeconds]
  );

  // Lazy-hydrate non-critical videos within ~1 viewport
  useEffect(() => {
    if (priority || isHydrated) return;
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (readSessionLowQuality() && qualityRef.current !== 'low') {
            qualityRef.current = 'low';
            setQuality('low');
          }
          setIsHydrated(true);
          observer.disconnect();
        }
      },
      { rootMargin: '100% 0px' }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [priority, isHydrated]);

  // Autoplay when >=60% in view; pause when leaving view
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const vid = videoRef.current;
          if (!vid) continue;

          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            if (autoplayInView && !reducedMotion && vid.paused && !hasEnded) {
              void attemptPlay();
            }
          } else if (!entry.isIntersecting && !vid.paused) {
            vid.pause();
            wantAutoplayRef.current = false;
            setIsPlaying(false);
          }
        }
      },
      { threshold: [0, 0.6] }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [autoplayInView, reducedMotion, hasEnded, attemptPlay]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      if (vid.ended || hasEnded) {
        vid.currentTime = 0;
      }
      void attemptPlay();
    } else {
      vid.pause();
      wantAutoplayRef.current = false;
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    setHasEnded(false);
    void attemptPlay();
  };

  const isStage = variant === 'stage';

  // Mobile portrait uses object-contain on #101113 so the laptop is never cropped at 375px;
  // md+ uses full-bleed 100svh object-cover.
  const containerClasses = isStage
    ? `group relative w-full overflow-hidden bg-[#101113] aspect-video md:aspect-auto md:h-[100svh] ${className}`
    : `group relative w-full overflow-hidden bg-[#101113] aspect-video ${className}`;

  const mediaFitClasses = isStage
    ? `h-full w-full object-contain md:object-cover ${videoClassName}`
    : `h-full w-full object-contain ${videoClassName}`;

  const activePosterWebp = reducedMotion && reducedMotionPoster ? reducedMotionPoster : scene.posterWebp;
  const activePosterJpg = reducedMotion && reducedMotionPoster ? reducedMotionPoster : scene.posterJpg;

  return (
    <div
      ref={containerRef}
      className={containerClasses}
      onClick={() => {
        if (isStage && showControls) {
          setControlsTapped((prev) => !prev);
        }
      }}
    >
      {/* Poster layer stays visible until video frame is ready, during quality switch, on reduced motion, or on playback error */}
      <picture
        className={`pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-500 ${
          isReady && !hasError && !reducedMotion ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <source srcSet={activePosterWebp} type="image/webp" />
        <img
          src={activePosterJpg}
          alt={scene.alt}
          width={1920}
          height={1080}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectPosition }}
          className={mediaFitClasses}
        />
      </picture>

      {/* Primary video element */}
      <video
        ref={videoRef}
        muted
        playsInline
        loop={loop}
        preload={priority ? 'auto' : 'metadata'}
        poster={activePosterWebp}
        aria-label={scene.alt}
        style={{ objectPosition }}
        onCanPlay={() => {
          clearLoadTimer();
          setIsReady(true);
        }}
        onPlaying={() => {
          clearLoadTimer();
          setIsReady(true);
          setIsPlaying(true);
          setHasEnded(false);
        }}
        onWaiting={recordPlaybackStall}
        onStalled={recordPlaybackStall}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => {
          const vid = e.currentTarget;
          onTimeUpdate?.(
            vid.currentTime,
            Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : scene.durationSeconds
          );
        }}
        onEnded={() => {
          wantAutoplayRef.current = false;
          setIsPlaying(false);
          setHasEnded(true);
          onEnded?.();
        }}
        onError={() => {
          if (qualityRef.current === 'high') {
            switchToLowQuality('high-quality source error');
          } else {
            setHasError(true);
          }
        }}
        className={`relative z-0 ${mediaFitClasses}`}
      >
        {isHydrated &&
          (quality === 'low' ? (
            <source key="low-mp4" src={scene.mobileMp4} type="video/mp4" />
          ) : (
            <>
              <source key="high-webm" src={scene.desktopWebm} type="video/webm" />
              <source key="high-mp4" src={scene.originalMp4} type="video/mp4" />
            </>
          ))}
      </video>

      {/* #101113 edge vignette so full-bleed footage melts seamlessly into the page */}
      {isStage && vignette !== 'none' && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                vignette === 'light'
                  ? 'radial-gradient(ellipse 85% 80% at 50% 48%, rgba(16,17,19,0) 58%, rgba(16,17,19,0.58) 100%)'
                  : 'radial-gradient(ellipse 80% 76% at 50% 46%, rgba(16,17,19,0) 50%, rgba(16,17,19,0.72) 100%)'
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#101113]/75 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-[#101113] via-[#101113]/55 to-transparent"
          />
        </>
      )}

      {/* Tiny Pause / Replay control in bottom-right, shown on hover or tap only */}
      {showControls && !hasError && !reducedMotion && (
        <div
          className={`pointer-events-none absolute bottom-5 right-5 z-30 transition-opacity duration-300 ${
            controlsTapped
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {hasEnded && !loop ? (
            <button
              type="button"
              onClick={handleReplay}
              className="pointer-events-auto inline-flex h-9 items-center gap-1.5 bg-[#101113]/75 px-3 text-[10px] font-medium tracking-[0.18em] text-[#C7CBD0] uppercase backdrop-blur-sm transition-colors hover:bg-[#191B1E] hover:text-[#F4F3EF]"
              aria-label={`Replay ${scene.label}`}
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
              <span>Replay</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={togglePlay}
              className="pointer-events-auto inline-flex h-9 items-center gap-1.5 bg-[#101113]/75 px-3 text-[10px] font-medium tracking-[0.18em] text-[#C7CBD0] uppercase backdrop-blur-sm transition-colors hover:bg-[#191B1E] hover:text-[#F4F3EF]"
              aria-label={isPlaying ? `Pause ${scene.label}` : `Play ${scene.label}`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3 w-3" strokeWidth={1.5} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" strokeWidth={1.5} />
                  <span>Play</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
});
