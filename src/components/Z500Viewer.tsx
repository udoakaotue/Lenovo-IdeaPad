import {
  Component,
  type ErrorInfo,
  type KeyboardEvent,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
  useProgress,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useReducedMotion } from '../hooks/useReducedMotion';

export type CameraPreset = 'hero' | 'front' | 'side' | 'top';

interface PresetConfig {
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPreset, PresetConfig> = {
  hero: { position: [-0.46, 0.30, 0.68], target: [0, 0.085, 0] },
  front: { position: [0.0, 0.21, 0.78], target: [0, 0.10, 0] },
  side: { position: [-0.78, 0.17, 0.14], target: [0, 0.085, 0] },
  top: { position: [0.0, 0.84, 0.20], target: [0, 0.05, 0] },
};

const DRACO_PATH = '/draco/';

interface ViewerErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

class ViewerErrorBoundary extends Component<
  ViewerErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface Z500ModelProps {
  url: string;
  lidOpen: boolean;
  reducedMotion: boolean;
  onLoaded: (hasHinge: boolean) => void;
}

function Z500Model({ url, lidOpen, reducedMotion, onLoaded }: Z500ModelProps) {
  const { scene } = useGLTF(url, DRACO_PATH);
  const { invalidate } = useThree();
  const hingeRef = useRef<THREE.Object3D | null>(null);
  const openAngleRef = useRef<number>(-0.349);
  const notifiedRef = useRef(false);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    const hinge = clonedScene.getObjectByName('Hinge_Pivot') ?? null;
    hingeRef.current = hinge;
    if (hinge) {
      openAngleRef.current = hinge.rotation.x;
    }
    if (!notifiedRef.current) {
      notifiedRef.current = true;
      onLoaded(Boolean(hinge));
    }
    invalidate();
  }, [clonedScene, onLoaded, invalidate]);

  useEffect(() => {
    invalidate();
  }, [lidOpen, invalidate]);

  useFrame((_state, delta) => {
    const hinge = hingeRef.current;
    if (!hinge) return;
    // Open is the initial ~110 deg angle (~ -0.349 rad); closed folds flat onto base (~ +1.53 rad)
    const targetX = lidOpen ? openAngleRef.current : 1.53;
    const diff = targetX - hinge.rotation.x;
    if (Math.abs(diff) < 0.001) {
      if (hinge.rotation.x !== targetX) {
        hinge.rotation.x = targetX;
      }
      return;
    }
    if (reducedMotion) {
      hinge.rotation.x = targetX;
    } else {
      const step = 1 - Math.exp(-7.5 * Math.min(delta, 0.05));
      hinge.rotation.x += diff * step;
    }
    invalidate();
  });

  return <primitive object={clonedScene} position={[0, 0.02, 0]} />;
}

interface CameraRigProps {
  preset: CameraPreset;
  presetVersion: number;
  autoRotate: boolean;
  controlsEnabled: boolean;
  reducedMotion: boolean;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
  onFirstInteract: () => void;
}

function CameraRig({
  preset,
  presetVersion,
  autoRotate,
  controlsEnabled,
  reducedMotion,
  controlsRef,
  onFirstInteract,
}: CameraRigProps) {
  const { camera, invalidate } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.position));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.target));
  const isAnimatingPreset = useRef(false);

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    desiredPos.current.set(...cfg.position);
    desiredTarget.current.set(...cfg.target);

    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      isAnimatingPreset.current = false;
      invalidate();
      return;
    }

    isAnimatingPreset.current = true;
    invalidate();
  }, [preset, presetVersion, reducedMotion, camera, controlsRef, invalidate]);

  useFrame((_state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isAnimatingPreset.current) {
      const step = 1 - Math.exp(-6.5 * Math.min(delta, 0.05));
      camera.position.lerp(desiredPos.current, step);
      controls.target.lerp(desiredTarget.current, step);
      controls.update();
      invalidate();

      if (
        camera.position.distanceTo(desiredPos.current) < 0.002 &&
        controls.target.distanceTo(desiredTarget.current) < 0.002
      ) {
        camera.position.copy(desiredPos.current);
        controls.target.copy(desiredTarget.current);
        controls.update();
        isAnimatingPreset.current = false;
      }
      return;
    }

    if (autoRotate && !reducedMotion) {
      controls.update();
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={controlsEnabled}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.72}
      zoomSpeed={0.8}
      minDistance={0.36}
      maxDistance={1.35}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI / 2 - 0.04}
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.55}
      target={CAMERA_PRESETS.hero.target}
      onStart={() => {
        isAnimatingPreset.current = false;
        onFirstInteract();
      }}
      onChange={() => {
        invalidate();
      }}
    />
  );
}

function LoadProgressTracker({
  onProgress,
}: {
  onProgress: (pct: number) => void;
}) {
  const { progress } = useProgress();
  useEffect(() => {
    onProgress(progress);
  }, [progress, onProgress]);
  return null;
}

export interface Z500ViewerProps {
  modelUrl: string;
  isVisible: boolean;
  onError: () => void;
}

export function Z500Viewer({ modelUrl, isVisible, onError }: Z500ViewerProps) {
  const reducedMotion = useReducedMotion();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPreset>('hero');
  const [presetVersion, setPresetVersion] = useState(0);
  const [lidOpen, setLidOpen] = useState(true);
  const [hasHinge, setHasHinge] = useState(false);

  // Detect coarse pointer (touch device) so 1-finger drag never traps page scroll until tapped
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });
  const [touchActive, setTouchActive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
    setIsTouchDevice(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Release touch capture when user scrolls away
  useEffect(() => {
    if (!isVisible && touchActive) {
      setTouchActive(false);
    }
  }, [isVisible, touchActive]);

  const controlsEnabled = !isTouchDevice || touchActive;
  const shouldAutoRotate = isVisible && loaded && !hasInteracted && !reducedMotion;

  const handleFirstInteract = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handleLoaded = useCallback((hingePresent: boolean) => {
    setHasHinge(hingePresent);
    setLoaded(true);
  }, []);

  const selectPreset = useCallback((next: CameraPreset) => {
    setHasInteracted(true);
    setActivePreset(next);
    setPresetVersion((v) => v + 1);
  }, []);

  const handleReset = useCallback(() => {
    setLidOpen(true);
    setActivePreset('hero');
    setPresetVersion((v) => v + 1);
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const controls = controlsRef.current;
      if (!controls) return;

      const rotStep = 0.14;
      const zoomFactor = 0.9;

      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === '+' ||
        e.key === '=' ||
        e.key === '-' ||
        e.key === '_' ||
        e.key === 'r' ||
        e.key === 'R'
      ) {
        e.preventDefault();
        setHasInteracted(true);
      } else {
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        handleReset();
        return;
      }

      const cam = controls.object as THREE.PerspectiveCamera;
      const offset = cam.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);

      if (e.key === 'ArrowLeft') spherical.theta -= rotStep;
      if (e.key === 'ArrowRight') spherical.theta += rotStep;
      if (e.key === 'ArrowUp') {
        spherical.phi = Math.max(0.18, spherical.phi - rotStep);
      }
      if (e.key === 'ArrowDown') {
        spherical.phi = Math.min(Math.PI / 2 - 0.04, spherical.phi + rotStep);
      }
      if (e.key === '+' || e.key === '=') {
        spherical.radius = Math.max(0.36, spherical.radius * zoomFactor);
      }
      if (e.key === '-' || e.key === '_') {
        spherical.radius = Math.min(1.35, spherical.radius / zoomFactor);
      }

      offset.setFromSpherical(spherical);
      cam.position.copy(controls.target).add(offset);
      controls.update();
    },
    [handleReset]
  );

  return (
    <div
      className="relative h-full w-full select-none bg-[#101113]"
      style={{ touchAction: touchActive ? 'none' : 'pan-y' }}
    >
      {/* Loading placeholder poster + hairline progress bar */}
      <div
        aria-hidden={loaded}
        className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-700 ease-out ${
          loaded ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src="/posters/z500-3d-poster.webp"
          alt="Lenovo IdeaPad Z500 3D studio preview"
          width={1920}
          height={1080}
          style={{ objectPosition: '50% 42%' }}
          className="h-full w-full object-contain md:object-cover"
        />
        {!loaded && (
          <div className="absolute inset-x-0 top-0 h-[1.5px] bg-white/10">
            <div
              className="h-full bg-[#C7CBD0] transition-[width] duration-200 ease-out"
              style={{ width: `${Math.max(8, Math.round(loadProgress))}%` }}
            />
          </div>
        )}
      </div>

      {/* Interactive keyboard-accessible 3D canvas stage */}
      <div
        role="img"
        tabIndex={0}
        aria-label="Interactive 3D model of the Lenovo IdeaPad Z500. Drag or use arrow keys to rotate, scroll or press plus and minus to zoom, and press R to reset view."
        onKeyDown={handleKeyDown}
        className={`h-full w-full cursor-grab active:cursor-grabbing focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#C7CBD0] transition-opacity duration-700 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ touchAction: touchActive ? 'none' : 'pan-y' }}
      >
        <ViewerErrorBoundary onError={onError}>
          <Canvas
            dpr={[1, 2]}
            frameloop={isVisible ? 'demand' : 'never'}
            camera={{
              fov: 34,
              near: 0.02,
              far: 20,
              position: CAMERA_PRESETS.hero.position,
            }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (ev) => {
                ev.preventDefault();
                onError();
              });
            }}
          >
            <color attach="background" args={['#101113']} />

            {/* Subtle studio IBL with procedural lightformers (zero external HDRI fetch) */}
            <Environment resolution={128} frames={1} environmentIntensity={0.42}>
              <Lightformer
                form="rect"
                intensity={2.2}
                color="#f4f6fa"
                scale={[2.4, 1.4, 1]}
                position={[-1.4, 1.8, 1.4]}
                target={[0, 0.08, 0]}
              />
              <Lightformer
                form="rect"
                intensity={2.0}
                color="#cfe0f5"
                scale={[2.6, 0.5, 1]}
                position={[0.8, 1.3, -1.8]}
                target={[0, 0.1, 0]}
              />
              <Lightformer
                form="rect"
                intensity={0.8}
                color="#dce3ee"
                scale={[1.8, 1.0, 1]}
                position={[1.8, 0.9, 0.6]}
                target={[0, 0.06, 0]}
              />
            </Environment>

            {/* One soft key light + subtle cool rim */}
            <directionalLight
              position={[-1.4, 2.2, 1.8]}
              intensity={1.3}
              color="#f6f8fc"
            />
            <directionalLight
              position={[1.2, 1.5, -2.0]}
              intensity={0.75}
              color="#cfe0f5"
            />

            <Suspense fallback={<LoadProgressTracker onProgress={setLoadProgress} />}>
              <Z500Model
                url={modelUrl}
                lidOpen={lidOpen}
                reducedMotion={reducedMotion}
                onLoaded={handleLoaded}
              />
            </Suspense>

            <ContactShadows
              position={[0, 0.0205, 0]}
              opacity={0.55}
              scale={1.05}
              blur={2.4}
              far={0.45}
              frames={1}
              resolution={256}
              color="#000000"
            />

            <CameraRig
              preset={activePreset}
              presetVersion={presetVersion}
              autoRotate={shouldAutoRotate}
              controlsEnabled={controlsEnabled}
              reducedMotion={reducedMotion}
              controlsRef={controlsRef}
              onFirstInteract={handleFirstInteract}
            />
          </Canvas>
        </ViewerErrorBoundary>
      </div>

      {/* Touch-device non-blocking scroll shield: tap to engage 3D rotation */}
      {isTouchDevice && !touchActive && loaded && (
        <button
          type="button"
          onClick={() => {
            setTouchActive(true);
            setHasInteracted(true);
          }}
          className="absolute inset-0 z-20 flex items-center justify-center bg-transparent"
          aria-label="Enable interactive 3D rotation"
          style={{ touchAction: 'pan-y' }}
        >
          <span className="tech-label border border-white/15 bg-[#101113]/80 px-3.5 py-2 text-[#C7CBD0] backdrop-blur-xs">
            TAP TO ROTATE 3D
          </span>
        </button>
      )}

      {/* Subtle DRAG TO ROTATE hint (fades after first interaction on desktop) */}
      {!isTouchDevice && loaded && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-20 left-6 z-20 transition-opacity duration-500 sm:left-10 md:top-24 md:left-12 lg:left-16 ${
            hasInteracted ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="tech-label text-[#C7CBD0]/80">DRAG TO ROTATE</span>
        </div>
      )}

      {/* Minimal silver controls in the site's tech-label style */}
      {loaded && (
        <div
          role="toolbar"
          aria-label="3D model camera controls"
          className="absolute top-20 right-6 z-30 flex flex-wrap items-center justify-end gap-1.5 sm:right-10 md:top-24 md:right-12 lg:right-16"
        >
          {(['front', 'side', 'top'] as const).map((preset) => {
            const isActive = activePreset === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => selectPreset(preset)}
                aria-pressed={isActive}
                className={`tech-label cursor-pointer border px-2.5 py-1.5 transition-colors duration-200 ${
                  isActive
                    ? 'border-[#C7CBD0]/60 bg-[#222529]/85 text-[#F4F3EF]'
                    : 'border-white/12 bg-[#101113]/75 text-[#C7CBD0] hover:border-white/30 hover:text-[#F4F3EF]'
                }`}
              >
                {preset}
              </button>
            );
          })}

          {hasHinge && (
            <button
              type="button"
              onClick={() => {
                setHasInteracted(true);
                setLidOpen((open) => !open);
              }}
              aria-pressed={!lidOpen}
              className="tech-label cursor-pointer border border-white/12 bg-[#101113]/75 px-2.5 py-1.5 text-[#C7CBD0] transition-colors duration-200 hover:border-white/30 hover:text-[#F4F3EF]"
            >
              {lidOpen ? 'CLOSE LID' : 'OPEN LID'}
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="tech-label cursor-pointer border border-white/12 bg-[#101113]/75 px-2.5 py-1.5 text-[#C7CBD0] transition-colors duration-200 hover:border-white/30 hover:text-[#F4F3EF]"
          >
            RESET
          </button>

          {isTouchDevice && touchActive && (
            <button
              type="button"
              onClick={() => setTouchActive(false)}
              className="tech-label cursor-pointer border border-[#C7CBD0]/50 bg-[#222529]/90 px-2.5 py-1.5 text-[#F4F3EF]"
            >
              DONE
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default Z500Viewer;
