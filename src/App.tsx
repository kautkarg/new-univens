import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { CORE_STRENGTHS, HomeSection } from "./data/univensData";
import { CxoBriefSelector } from "./components/CxoBriefSelector";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./components/ui/sheet";
import { HomePage } from "./pages/HomePage";

const TRACKED_SECTIONS: HomeSection[] = [
  "home",
  "offerings",
  "possibilities",
  "case-studies",
  "about",
  "contact",
];

const FRAMER_SCROLL_EASE = (t: number) => 1 - Math.pow(1 - t, 4);

export default function App() {
  const [activeSection, setActiveSection] = useState<HomeSection>("home");
  const [activeStrength, setActiveStrength] = useState<string>(
    CORE_STRENGTHS[0].id
  );
  const [briefDrawerOpen, setBriefDrawerOpen] = useState(false);
  const [briefMode, setBriefMode] = useState<"brief" | "opportunities">("brief");
  const [preselectedStrength, setPreselectedStrength] = useState<string | null>(
    null
  );
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1,
      autoRaf: false,
      prevent: (node) =>
        Boolean(node.closest('[role="dialog"], [data-lenis-prevent]')),
    });

    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        window.cancelAnimationFrame(rafId);
        lenis.destroy();
        lenisRef.current = null;
      }
    };
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (briefDrawerOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [briefDrawerOpen]);

  useEffect(() => {
    let rafId: number | null = null;

    const updateActiveSection = () => {
      const anchorOffset = window.innerHeight * 0.35;
      let current: HomeSection = "home";

      for (const sectionId of TRACKED_SECTIONS) {
        const el = document.getElementById(sectionId);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorOffset) {
          current = sectionId;
        }
      }

      setActiveSection(current);
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateActiveSection();
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  const handleNavigate = (section: HomeSection, offeringId?: string) => {
    if (offeringId) {
      setActiveStrength(offeringId);
    }
    setActiveSection(section);

    const lenis = lenisRef.current;

    if (section === "home") {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.15, easing: FRAMER_SCROLL_EASE });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const target = document.getElementById(section);
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.15, easing: FRAMER_SCROLL_EASE });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleOpenBrief = (
    defaultMode: "brief" | "opportunities" = "brief",
    strength?: string
  ) => {
    setBriefMode(defaultMode);
    setPreselectedStrength(strength ?? null);
    setBriefDrawerOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAFBF7] text-[#15293A]">
        <Navbar
          activeSection={activeSection}
          activeOfferingId={activeStrength}
          onNavigate={handleNavigate}
          onOpenBrief={handleOpenBrief}
        />

        <main className="flex-1">
          <HomePage
            activeStrength={activeStrength}
            onSelectStrength={setActiveStrength}
            onOpenBrief={handleOpenBrief}
          />
        </main>

        <Footer
          onNavigate={(section) => handleNavigate(section)}
          onOpenBrief={(mode) => handleOpenBrief(mode)}
        />

        {/* Global Interactive CXO Brief & Opportunity Selector Drawer */}
        <Sheet open={briefDrawerOpen} onOpenChange={setBriefDrawerOpen}>
          <SheetContent side="right">
            <SheetHeader className="pb-4 border-b border-[#D0CDD3]">
              <SheetTitle>
                {briefMode === "brief"
                  ? "Let's explore what's possible"
                  : "Register to stay updated with opportunities of your interest"}
              </SheetTitle>
              <SheetDescription>
                Tell us what you are working on, what you need to achieve or
                where you need support.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-5">
              <CxoBriefSelector
                compact
                initialMode={briefMode}
                preselectedStrength={preselectedStrength}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </MotionConfig>
  );
}
