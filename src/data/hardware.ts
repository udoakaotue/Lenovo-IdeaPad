export interface HardwareComponent {
  id: string;
  index: string;
  annotation: string;
  controlLabel: string;
  name: string;
  specification: string;
  subSpec?: string;
  explanation: string;
  architectureNote: string;
  still: string;
  stillAlt: string;
  seekTime: number;
}

export const HARDWARE_COMPONENTS: HardwareComponent[] = [
  {
    id: 'processor',
    index: '01',
    annotation: '01 / PROCESSING',
    controlLabel: 'PROCESSOR',
    name: 'Intel Core i7-3632QM',
    specification: 'Intel Core i7-3632QM',
    subSpec: 'CENTRAL PROCESSING UNIT',
    explanation:
      'The central processing unit responsible for executing instructions, coordinating system operations, and handling general computing workloads across applications.',
    architectureNote:
      'Mounted directly to the main logic board beneath the primary thermal transfer assembly.',
    still: '/stills/act-03-engineering-bga-silicon.webp',
    stillAlt: 'Exposed silicon package on the Lenovo IdeaPad Z500 main logic board',
    seekTime: 11.8
  },
  {
    id: 'graphics',
    index: '02',
    annotation: '02 / GRAPHICS',
    controlLabel: 'GRAPHICS',
    name: 'NVIDIA GeForce GT 740M',
    specification: 'NVIDIA GeForce GT 740M',
    subSpec: '2GB DEDICATED VRAM',
    explanation:
      'Dedicated graphics processing hardware with 2GB of VRAM designed to accelerate visual workloads, rendering pipelines, and media playback independently of main system memory.',
    architectureNote:
      'Coupled with the shared copper heatpipe path to manage thermal output during sustained visual tasks.',
    still: '/stills/act-03-engineering-exploded-layers.webp',
    stillAlt: 'Main logic board suspended between upper deck and lower enclosure',
    seekTime: 6.2
  },
  {
    id: 'memory',
    index: '03',
    annotation: '03 / MEMORY',
    controlLabel: 'MEMORY',
    name: '16GB DDR3 RAM',
    specification: '16GB DDR3 RAM',
    subSpec: 'DUAL-CHANNEL SYSTEM MEMORY',
    explanation:
      'High-capacity system memory that holds active applications, working datasets, and operating system processes in fast volatile storage to keep multitasking responsive.',
    architectureNote:
      'Seated horizontally in dual keyed SO-DIMM retention connectors on the mainboard.',
    still: '/stills/act-03-engineering-sodimm-memory.webp',
    stillAlt: 'Dual populated SO-DIMM memory modules on the logic board',
    seekTime: 12.9
  },
  {
    id: 'storage',
    index: '04',
    annotation: '04 / STORAGE',
    controlLabel: 'STORAGE',
    name: '256GB SSD',
    specification: '256GB SSD',
    subSpec: 'SOLID-STATE DRIVE',
    explanation:
      'Solid-state storage providing persistent data retention with rapid read and write access, significantly improving boot times, application launches, and overall system responsiveness compared with traditional mechanical hard drives.',
    architectureNote:
      'Housed within the lower enclosure drive bay with zero moving mechanical platters.',
    still: '/stills/act-03-engineering-exploded-layers.webp',
    stillAlt: 'Lower enclosure storage bay visible during three-plane separation',
    seekTime: 5.5
  },
  {
    id: 'cooling',
    index: '05',
    annotation: '05 / THERMAL MANAGEMENT',
    controlLabel: 'COOLING',
    name: 'Cooling System',
    specification: 'Radial Fan & Heatpipe Assembly',
    subSpec: 'ACTIVE THERMAL TRANSFER',
    explanation:
      'A shrouded centrifugal blower fan paired with a copper heat-transfer assembly draws thermal energy away from the processor and graphics silicon and exhausts it through the side vent stack.',
    architectureNote:
      'Engineered to balance airflow and heat dissipation within the slim tapered chassis.',
    still: '/stills/act-03-engineering-thermal-fan.webp',
    stillAlt: 'Centrifugal cooling fan and copper heatpipes inside the Lenovo IdeaPad Z500',
    seekTime: 10.0
  },
  {
    id: 'battery',
    index: '06',
    annotation: '06 / POWER SYSTEM',
    controlLabel: 'BATTERY',
    name: 'Internal Power System',
    specification: 'Integrated Battery & Power Delivery',
    subSpec: 'PORTABLE OPERATION',
    explanation:
      'Supplies regulated electrical power for portable operation when unplugged, working alongside board-level voltage regulation circuitry to distribute stable current across internal subsystems.',
    architectureNote:
      'Positioned inside the lower chassis plane alongside board-mounted power management controllers.',
    still: '/stills/act-03-engineering-vrm-power.webp',
    stillAlt: 'Board-level power delivery circuitry and surface-mount components',
    seekTime: 14.1
  }
];
