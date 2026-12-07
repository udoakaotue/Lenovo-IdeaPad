export interface SpecificationRow {
  label: string;
  value: string;
}

export interface SpecificationGroup {
  id: string;
  index: string;
  category: string;
  rows: SpecificationRow[];
}

export const SPECIFICATION_GROUPS: SpecificationGroup[] = [
  {
    id: 'system',
    index: '01',
    category: 'SYSTEM',
    rows: [{ label: 'PRODUCT', value: 'Lenovo IdeaPad Z500' }]
  },
  {
    id: 'processing',
    index: '02',
    category: 'PROCESSING',
    rows: [{ label: 'PROCESSOR', value: 'Intel Core i7-3632QM' }]
  },
  {
    id: 'graphics',
    index: '03',
    category: 'GRAPHICS',
    rows: [
      { label: 'GRAPHICS', value: 'NVIDIA GeForce GT 740M' },
      { label: 'DEDICATED GRAPHICS MEMORY', value: '2GB VRAM' }
    ]
  },
  {
    id: 'memory',
    index: '04',
    category: 'MEMORY',
    rows: [{ label: 'SYSTEM MEMORY', value: '16GB DDR3 RAM' }]
  },
  {
    id: 'storage',
    index: '05',
    category: 'STORAGE',
    rows: [{ label: 'STORAGE', value: '256GB SSD' }]
  },
  {
    id: 'software',
    index: '06',
    category: 'SOFTWARE',
    rows: [{ label: 'OPERATING SYSTEM', value: 'Windows 10' }]
  }
];

export const INTRO_SPEC_STRIP: SpecificationRow[] = [
  { label: 'PRODUCT', value: 'Lenovo IdeaPad Z500' },
  { label: 'PROCESSOR', value: 'Intel Core i7-3632QM' },
  { label: 'GRAPHICS', value: 'NVIDIA GeForce GT 740M' },
  { label: 'MEMORY', value: '16GB DDR3' },
  { label: 'STORAGE', value: '256GB SSD' }
];

export function formatSpecificationsText(): string {
  const lines = [
    'FORM / 01 — LENOVO IDEAPAD Z500',
    'TECHNICAL SPECIFICATION SUMMARY',
    '----------------------------------------'
  ];

  for (const group of SPECIFICATION_GROUPS) {
    for (const row of group.rows) {
      lines.push(`${row.label}: ${row.value}`);
    }
  }

  return lines.join('\n');
}
