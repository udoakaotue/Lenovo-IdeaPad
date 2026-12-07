import { useCallback, useState } from 'react';
import { EngineeringSection } from './components/EngineeringSection';
import { ExteriorShowcase } from './components/ExteriorShowcase';
import { FinalPresentation } from './components/FinalPresentation';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProductIntroduction } from './components/ProductIntroduction';
import { ReassemblySection } from './components/ReassemblySection';
import { ScrollProgress } from './components/ScrollProgress';
import { SpecificationSheet } from './components/SpecificationSheet';
import { useReducedMotion } from './hooks/useReducedMotion';

export function App() {
  const reducedMotion = useReducedMotion();
  const [chromeVisible, setChromeVisible] = useState(false);

  const handleRevealChrome = useCallback(() => {
    setChromeVisible(true);
  }, []);

  const isChromeShown = reducedMotion || chromeVisible;

  return (
    <div id="top" className="min-h-screen bg-[#101113] text-[#F4F3EF]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <ScrollProgress visible={isChromeShown} />
      <Navbar visible={isChromeShown} />

      <main id="main-content">
        <HeroSection onRevealChrome={handleRevealChrome} />
        <ProductIntroduction />
        <ExteriorShowcase />
        <EngineeringSection />
        <SpecificationSheet />
        <ReassemblySection />
        <FinalPresentation />
      </main>

      <Footer />
    </div>
  );
}

export default App;
