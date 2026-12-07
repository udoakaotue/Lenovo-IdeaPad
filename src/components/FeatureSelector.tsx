import { useState, type KeyboardEvent } from 'react';
import type { ExteriorFeature } from '../data/exterior';

interface FeatureSelectorProps {
  features: ExteriorFeature[];
  activeId: string;
  onSelect: (feature: ExteriorFeature) => void;
}

export function FeatureSelector({ features, activeId, onSelect }: FeatureSelectorProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeFeature = features.find((f) => f.id === activeId) ?? features[0];
  const hoveredFeature = hoveredId ? features.find((f) => f.id === hoveredId) : null;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      onSelect(features[(currentIndex + 1) % features.length]);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      onSelect(features[(currentIndex - 1 + features.length) % features.length]);
    }
  };

  return (
    <div className="relative w-full">
      {/* Subtle desktop hover preview thumbnail using existing stills */}
      {hoveredFeature && (
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block md:absolute md:right-0 md:bottom-full md:mb-4 md:w-52 overflow-hidden border border-white/15 bg-[#101113]/90 shadow-2xl"
        >
          <div className="aspect-video w-full overflow-hidden">
            <img
              src={hoveredFeature.still}
              alt=""
              width={320}
              height={180}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between border-t border-white/12 px-2.5 py-1.5">
            <span className="text-[10px] tracking-[0.16em] text-[#C7CBD0] uppercase">
              {hoveredFeature.category}
            </span>
            <span className="text-[10px] tracking-[0.14em] text-[#A3A5A8]">
              {hoveredFeature.index}
            </span>
          </div>
        </div>
      )}

      {/* One-line active caption */}
      <div
        key={activeFeature.id}
        role="tabpanel"
        id={`exterior-panel-${activeFeature.id}`}
        aria-labelledby={`exterior-tab-${activeFeature.id}`}
        className="panel-fade-in mb-4 flex flex-col gap-1 md:flex-row md:items-baseline md:gap-4"
      >
        <span className="tech-label shrink-0 text-[#C7CBD0]">
          {activeFeature.index} / {activeFeature.category}
        </span>
        <p className="text-sm leading-relaxed text-[#F4F3EF]/90 md:truncate">
          <span className="font-medium text-[#F4F3EF]">{activeFeature.title}</span>
          <span className="mx-2 text-[#A3A5A8]/60">—</span>
          <span className="text-[#A3A5A8]">{activeFeature.description}</span>
        </p>
      </div>

      {/* Slim bottom rail of 6 feature labels */}
      <div
        role="tablist"
        aria-label="Exterior design features"
        className="grid grid-cols-3 border-t border-white/15 sm:grid-cols-6"
      >
        {features.map((feature, idx) => {
          const isActive = feature.id === activeFeature.id;
          return (
            <button
              key={feature.id}
              role="tab"
              id={`exterior-tab-${feature.id}`}
              aria-selected={isActive}
              aria-controls={`exterior-panel-${feature.id}`}
              tabIndex={isActive ? 0 : -1}
              type="button"
              onClick={() => onSelect(feature)}
              onMouseEnter={() => setHoveredId(feature.id)}
              onMouseLeave={() => setHoveredId(null)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative flex min-h-[44px] items-center justify-between px-2 py-3 text-left transition-colors sm:px-3 ${
                isActive
                  ? 'text-[#F4F3EF]'
                  : 'text-[#A3A5A8] hover:text-[#F4F3EF]'
              }`}
            >
              {/* Active top silver indicator bar */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[1.5px] transition-opacity duration-300 ${
                  isActive ? 'bg-[#C7CBD0] opacity-100' : 'opacity-0'
                }`}
              />
              <span className="text-[10px] font-medium tracking-[0.16em] uppercase sm:text-[11px]">
                {feature.category}
              </span>
              <span className="hidden text-[10px] tracking-[0.12em] text-[#A3A5A8]/60 lg:inline">
                {feature.index}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
