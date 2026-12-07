import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { SPECIFICATION_GROUPS, formatSpecificationsText } from '../data/specifications';
import { ChapterLabel } from './ChapterLabel';
import { ScrollReveal } from './ScrollReveal';

export function SpecificationSheet() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatSpecificationsText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <section
      id="specifications"
      aria-labelledby="specs-heading"
      className="bg-[#101113] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <ScrollReveal>
          <ChapterLabel
            chapter="04 / THE SPECIFICATIONS"
            annotation="TECHNICAL DATASHEET / 004"
            className="mb-10"
          />

          <div className="mb-16 flex flex-col justify-between gap-8 border-b border-white/12 pb-10 sm:flex-row sm:items-end">
            <div>
              <h2
                id="specs-heading"
                className="font-display text-3xl font-medium leading-[1.06] tracking-[-0.025em] text-[#F4F3EF] sm:text-5xl lg:text-[3.5rem]"
              >
                THE SPECIFICATIONS.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-[1.75] text-[#A3A5A8]">
                Verified hardware configuration for the Lenovo IdeaPad Z500 unit documented in this
                study.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center justify-center gap-2.5 self-start border border-white/12 bg-[#191B1E] px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-[#F4F3EF] uppercase transition-colors hover:border-[#C7CBD0]/50 hover:bg-[#222529] sm:self-end"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#C7CBD0]" strokeWidth={1.5} />
                  <span>Copied Summary</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#C7CBD0]" strokeWidth={1.5} />
                  <span>Copy Specifications</span>
                </>
              )}
            </button>
          </div>

          {/* Industrial product datasheet groups */}
          <div className="space-y-12 sm:space-y-16">
            {SPECIFICATION_GROUPS.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-6 border-t border-white/12 pt-8 lg:grid-cols-12 lg:gap-12"
              >
                <div className="flex items-baseline gap-4 lg:col-span-4">
                  <span className="tech-label text-[#C7CBD0]">{group.index}</span>
                  <h3 className="tech-label text-[#F4F3EF]">{group.category}</h3>
                </div>

                <dl className="divide-y divide-white/12 lg:col-span-8">
                  {group.rows.map((row) => (
                    <div
                      key={row.label}
                      className="group grid grid-cols-1 gap-2 py-5 transition-colors first:pt-0 last:pb-0 hover:bg-[#191B1E]/60 sm:grid-cols-12 sm:items-baseline sm:px-4 sm:-mx-4"
                    >
                      <dt className="tech-label text-[#A3A5A8] sm:col-span-5">{row.label}</dt>
                      <dd className="font-display text-xl font-medium tracking-[-0.015em] text-[#F4F3EF] sm:col-span-7 sm:text-2xl">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
