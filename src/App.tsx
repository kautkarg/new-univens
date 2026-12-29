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
  "about",
  "offerings",
  "possibilities",
  "case-studies",
  "contact",
];

const CALM_SCROLL_EASE = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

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
  const [prefilledObjective, setPrefilledObjective] = useState<string | null>(
    null
  );
  const [prefilledFiles, setPrefilledFiles] = useState<File[]>([]);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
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
      const vw = window.innerWidth || document.documentElement.clientWidth || 1440;
      const navRaw = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue("--navbar-height");
      const parsedNav = Number.parseFloat(navRaw);
      const navH =
        Number.isFinite(parsedNav) && parsedNav > 0
          ? parsedNav
          : vw < 768
            ? 56
            : 72;
      const canvasH = Math.max(1, window.innerHeight - navH);
      const anchorOffset = navH + canvasH * 0.32;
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
        lenis.scrollTo(0, { duration: 1.25, easing: CALM_SCROLL_EASE });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const target = document.getElementById(section);
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.25, easing: CALM_SCROLL_EASE });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleOpenBrief = (
    defaultMode: "brief" | "opportunities" = "brief",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => {
    setBriefMode(defaultMode);
    setPreselectedStrength(strength ?? null);
    setPrefilledObjective(objective ?? null);
    setPrefilledFiles(files ?? []);
    setBriefDrawerOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col overflow-x-clip bg-white text-[#181A1B]">
        <Navbar
          activeSection={activeSection}
          activeOfferingId={activeStrength}
          onNavigate={handleNavigate}
          onOpenBrief={handleOpenBrief}
        />

        <main className="flex-1 min-w-0">
          <HomePage
            activeStrength={activeStrength}
            onSelectStrength={setActiveStrength}
            onNavigateToOffering={(id) => handleNavigate("offerings", id)}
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
                prefilledObjective={prefilledObjective}
                prefilledFiles={prefilledFiles}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </MotionConfig>
  );
}
