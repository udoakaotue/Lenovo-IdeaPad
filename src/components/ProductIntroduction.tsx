import { INTRO_SPEC_STRIP } from '../data/specifications';
import { ScrollReveal } from './ScrollReveal';

export function ProductIntroduction() {
  return (
    <section
      id="introduction"
      aria-labelledby="intro-heading"
      className="border-y border-white/12 bg-[#191B1E] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <ScrollReveal>
          <div className="mb-10 flex items-center justify-between border-b border-white/12 pb-5">
            <span className="tech-label text-[#C7CBD0]">PRODUCT STUDY / 001</span>
            <span className="tech-label text-[#A3A5A8]">OVERVIEW</span>
          </div>

          {/* Asymmetric editorial split */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h2
                id="intro-heading"
                className="font-display text-3xl font-medium leading-[1.08] tracking-[-0.025em] text-[#F4F3EF] sm:text-5xl lg:text-[3.5rem]"
              >
                BUILT TO DO MORE
                <br />
                THAN LOOK THE PART.
              </h2>
            </div>

            <div className="flex flex-col justify-end lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-[1.75] text-[#A3A5A8] sm:text-[1.0625rem]">
                An exploration of the Lenovo IdeaPad Z500, examining the design, hardware and
                engineering behind a machine built for everyday computing.
              </p>
            </div>
          </div>

          {/* Restrained product information strip with thin hairline dividers */}
          <div className="mt-16 border-t border-white/12 pt-8 sm:mt-20 lg:mt-24">
            <dl className="grid grid-cols-1 gap-y-6 sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-white/12">
              {INTRO_SPEC_STRIP.map((item, idx) => (
                <div
                  key={item.label}
                  className={`flex flex-col gap-2 ${
                    idx > 0 ? 'lg:pl-6' : ''
                  } ${idx < INTRO_SPEC_STRIP.length - 1 ? 'lg:pr-6' : ''}`}
                >
                  <dt className="tech-label text-[#A3A5A8]">{item.label}</dt>
                  <dd className="font-display text-sm font-medium tracking-[-0.01em] text-[#F4F3EF] sm:text-[0.9375rem]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
