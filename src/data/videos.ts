export interface VideoScene {
  id: 'reveal' | 'details' | 'engineering' | 'reassembly';
  sceneNumber: string;
  label: string;
  durationSeconds: number;
  originalMp4: string;
  desktopWebm: string;
  mobileMp4: string;
  posterWebp: string;
  posterJpg: string;
  alt: string;
}

/**
 * Verified narrative video mapping for FORM / 01 — Lenovo IdeaPad Z500.
 * Original files in `public/videos/` are preserved untouched:
 * - `scene-03-engineering.mp4` contains the closed-lid opening reveal (Scene 01).
 * - `scene-02-details.mp4` contains the exterior surface & I/O detail passes (Scene 02).
 * - `scene-01-reveal.mp4` contains the 3-tier disassembly & internal PCB macro flyover (Scene 03).
 * - `scene-04-reassembly.mp4` contains the structural convergence & final hero portrait (Scene 04).
 */
export const VIDEO_SCENES: Record<VideoScene['id'], VideoScene> = {
  reveal: {
    id: 'reveal',
    sceneNumber: '01',
    label: 'The Reveal',
    durationSeconds: 7.93,
    originalMp4: '/videos/scene-03-engineering.mp4',
    desktopWebm: '/videos/optimized/act-01-reveal.webm',
    mobileMp4: '/videos/optimized/act-01-reveal-540p.mp4',
    posterWebp: '/posters/act-01-reveal.webp',
    posterJpg: '/posters/act-01-reveal.jpg',
    alt: 'Lenovo IdeaPad Z500 opening reveal in studio lighting'
  },
  details: {
    id: 'details',
    sceneNumber: '02',
    label: 'The Details',
    durationSeconds: 7.93,
    originalMp4: '/videos/scene-02-details.mp4',
    desktopWebm: '/videos/optimized/act-02-details.webm',
    mobileMp4: '/videos/optimized/act-02-details-540p.mp4',
    posterWebp: '/posters/act-02-details.webp',
    posterJpg: '/posters/act-02-details.jpg',
    alt: 'Close-range exterior details of the Lenovo IdeaPad Z500'
  },
  engineering: {
    id: 'engineering',
    sceneNumber: '03',
    label: 'Engineering & Hardware',
    durationSeconds: 16.04,
    originalMp4: '/videos/scene-01-reveal.mp4',
    desktopWebm: '/videos/optimized/act-03-engineering.webm',
    mobileMp4: '/videos/optimized/act-03-engineering-540p.mp4',
    posterWebp: '/posters/act-03-engineering.webp',
    posterJpg: '/posters/act-03-engineering.jpg',
    alt: 'Three-tier chassis separation and internal logic board of the Lenovo IdeaPad Z500'
  },
  reassembly: {
    id: 'reassembly',
    sceneNumber: '04',
    label: 'The Reassembly',
    durationSeconds: 7.93,
    originalMp4: '/videos/scene-04-reassembly.mp4',
    desktopWebm: '/videos/optimized/act-04-reassembly.webm',
    mobileMp4: '/videos/optimized/act-04-reassembly-540p.mp4',
    posterWebp: '/posters/act-04-reassembly.webp',
    posterJpg: '/posters/act-04-reassembly.jpg',
    alt: 'Structural reassembly of the Lenovo IdeaPad Z500 into its finished state'
  }
};
