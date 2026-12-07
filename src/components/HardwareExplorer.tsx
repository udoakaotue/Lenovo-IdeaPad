import type { KeyboardEvent } from 'react';
import type { HardwareComponent } from '../data/hardware';

interface HardwareExplorerProps {
  components: HardwareComponent[];
  activeId: string;
  onSelect: (component: HardwareComponent) => void;
  highlighted?: boolean;
}

export function HardwareExplorer({
  components,
  activeId,
  onSelect,
  highlighted = false
}: HardwareExplorerProps) {
  const active = components.find((c) => c.id === activeId) ?? components[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      onSelect(components[(currentIndex + 1) % components.length]);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      onSelect(components[(currentIndex - 1 + components.length) % components.length]);
    }
  };

  return (
    <div
      id="hardware-explorer"
      className={`transition-opacity duration-500 ${
        highlighted ? 'opacity-100' : 'opacity-95'
      }`}
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-block h-px w-6 bg-[#C7CBD0]/60" aria-hidden="true" />
          <span className="tech-label text-[#C7CBD0]">INTERNAL HARDWARE EXPLORER</span>
        </div>
        <span className="tech-label text-[#A3A5A8]">SELECT SUBSYSTEM</span>
      </div>

      {/* Horizontal / responsive component selector strip */}
      <div
        role="tablist"
        aria-label="Internal hardware components"
        className="grid grid-cols-2 border border-white/12 sm:grid-cols-3 lg:grid-cols-6"
      >
        {components.map((item, idx) => {
          const isActive = item.id === active.id;
          return (
            <button
              key={item.id}
              role="tab"
              id={`hardware-tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`hardware-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              type="button"
              onClick={() => onSelect(item)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`group flex min-h-[56px] flex-col items-start justify-between border-b border-r border-white/12 px-4 py-3 text-left transition-colors lg:border-b-0 last:border-r-0 ${
                isActive
                  ? 'bg-[#222529] text-[#F4F3EF]'
                  : 'bg-[#101113] text-[#A3A5A8] hover:bg-[#191B1E] hover:text-[#F4F3EF]'
              }`}
            >
              <span
                className={`text-[10px] tracking-[0.16em] ${
                  isActive ? 'text-[#C7CBD0]' : 'text-[#A3A5A8]/55'
                }`}
              >
                {item.index}
              </span>
              <span className="mt-1 text-[11px] font-medium tracking-[0.16em] uppercase">
                {item.controlLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Industrial engineering document readout — reversed split (details left, visual reference right) */}
      <div
        key={active.id}
        role="tabpanel"
        id={`hardware-panel-${active.id}`}
        aria-labelledby={`hardware-tab-${active.id}`}
        className="panel-fade-in mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12"
      >
        <div className="flex flex-col justify-between lg:col-span-6">
          <div className="border-b border-white/12 pb-6">
            <p className="tech-label mb-3 text-[#C7CBD0]">{active.annotation}</p>
            <h3 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#F4F3EF] sm:text-4xl">
              {active.name}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 border-b border-white/12 py-5 sm:grid-cols-2">
            <div>
              <p className="tech-label mb-1.5 text-[#A3A5A8]">VERIFIED SPECIFICATION</p>
              <p className="font-display text-base font-medium text-[#F4F3EF]">
                {active.specification}
              </p>
            </div>
            {active.subSpec && (
              <div>
                <p className="tech-label mb-1.5 text-[#A3A5A8]">CLASSIFICATION</p>
                <p className="font-display text-sm font-medium tracking-[0.04em] text-[#C7CBD0]">
                  {active.subSpec}
                </p>
              </div>
            )}
          </div>

          <div className="pt-6">
            <p className="text-sm leading-[1.8] text-[#A3A5A8] sm:text-[0.96875rem]">
              {active.explanation}
            </p>
            <p className="mt-5 border-l border-[#C7CBD0]/40 pl-4 text-xs leading-relaxed text-[#A3A5A8]/85">
              {active.architectureNote}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <figure className="border border-white/12 bg-[#101113]">
            <div className="aspect-video w-full overflow-hidden">
              <img
                src={active.still}
                alt={active.stillAlt}
                loading="lazy"
                decoding="async"
                width={960}
                height={540}
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="flex items-center justify-between border-t border-white/12 px-4 py-3">
              <span className="tech-label text-[#C7CBD0]">{active.annotation}</span>
              <span className="tech-label text-[#A3A5A8]">INTERNAL FOOTAGE FRAME</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
