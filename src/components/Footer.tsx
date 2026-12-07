import { ArrowUp } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/12 bg-[#101113] py-10">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center sm:px-10 lg:px-16">
        <p className="tech-label text-[#A3A5A8]">
          DESIGNED AND DEVELOPED AS AN INTERACTIVE PRODUCT SHOWCASE.
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <a
            href="#overview"
            className="tech-label text-[#A3A5A8] transition-colors hover:text-[#F4F3EF]"
          >
            OVERVIEW
          </a>
          <a
            href="#design"
            className="tech-label text-[#A3A5A8] transition-colors hover:text-[#F4F3EF]"
          >
            DESIGN
          </a>
          <a
            href="#engineering"
            className="tech-label text-[#A3A5A8] transition-colors hover:text-[#F4F3EF]"
          >
            ENGINEERING
          </a>
          <a
            href="#specifications"
            className="tech-label text-[#A3A5A8] transition-colors hover:text-[#F4F3EF]"
          >
            SPECIFICATIONS
          </a>
          <a
            href="#top"
            className="tech-label inline-flex items-center gap-1.5 text-[#C7CBD0] transition-colors hover:text-[#F4F3EF]"
            aria-label="Back to top"
          >
            <span>TOP</span>
            <ArrowUp className="h-3 w-3" strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </footer>
  );
}
