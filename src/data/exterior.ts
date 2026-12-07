export interface ExteriorFeature {
  id: string;
  index: string;
  category: string;
  title: string;
  description: string;
  detailNote: string;
  still: string;
  stillAlt: string;
  seekTime?: number;
}

export const EXTERIOR_FEATURES: ExteriorFeature[] = [
  {
    id: 'display',
    index: '01',
    category: 'DISPLAY',
    title: 'Framed for Focus',
    description:
      'A matte dark display bezel surrounds the widescreen panel, keeping distractions low while carrying the Z500 designation and metallic Lenovo mark along the lower frame.',
    detailNote: 'Lower bezel framing and top-centered integrated webcam aperture.',
    still: '/stills/act-02-details-bezel-mark.webp',
    stillAlt: 'Lenovo IdeaPad Z500 lower display bezel with Z500 and Lenovo markings',
    seekTime: 1.75
  },
  {
    id: 'keyboard',
    index: '02',
    category: 'KEYBOARD',
    title: 'Sculpted Island Deck',
    description:
      'A full-width island keyboard with curved lower keycap profiles and an integrated numeric keypad sits recessed into the brushed deck for comfortable, everyday typing.',
    detailNote: 'High-contrast primary legends paired with secondary function controls and a flush circular power button.',
    still: '/stills/act-02-details-keycaps.webp',
    stillAlt: 'Close-up of the Lenovo IdeaPad Z500 sculpted island keyboard',
    seekTime: 3.15
  },
  {
    id: 'touchpad',
    index: '03',
    category: 'TOUCHPAD',
    title: 'Flush Precision Surface',
    description:
      'Positioned cleanly within the hairline-brushed palmrest, the one-piece touchpad maintains an uninterrupted profile with a subtle lower click division.',
    detailNote: 'Directional brushed metallic surround with understated status indicators along the front edge.',
    still: '/stills/act-02-details-palmrest.webp',
    stillAlt: 'Hairline-brushed palmrest and flush touchpad on the Lenovo IdeaPad Z500',
    seekTime: 4.25
  },
  {
    id: 'chassis',
    index: '04',
    category: 'CHASSIS',
    title: 'Tapered Industrial Form',
    description:
      'A dark soft-touch outer lid meets a subtly tapered lower enclosure, contrasting the tactile exterior shell against the directional metallic finish inside.',
    detailNote: 'Clean perimeter seams designed to visually slim the profile from every angle.',
    still: '/stills/act-01-reveal-lid.webp',
    stillAlt: 'Closed matte outer lid of the Lenovo IdeaPad Z500 in studio lighting',
    seekTime: 0.25
  },
  {
    id: 'hinges',
    index: '05',
    category: 'HINGES',
    title: 'Controlled Articulation',
    description:
      'The rear spine hinge anchors the display cleanly into the main deck, guiding the lid smoothly into its open working posture without awkward rear overhang.',
    detailNote: 'Balanced tension across the central hinge barrel for steady screen positioning.',
    still: '/stills/act-01-reveal-hinge-open.webp',
    stillAlt: 'Articulating rear hinge of the Lenovo IdeaPad Z500',
    seekTime: 1.9
  },
  {
    id: 'connectivity',
    index: '06',
    category: 'CONNECTIVITY',
    title: 'Full-Size Everyday I/O',
    description:
      'Both lateral rails accommodate practical workstation connectivity—power input, VGA, RJ-45 Ethernet, HDMI, USB Type-A ports, SD card reader, audio jack, and an optical drive bay.',
    detailNote: 'Ports recessed neatly along the tapered side edges for direct cable access.',
    still: '/stills/act-02-details-ports-left.webp',
    stillAlt: 'Side connectivity rail showing VGA, Ethernet, HDMI, USB, and SD card slot',
    seekTime: 0.3
  }
];
