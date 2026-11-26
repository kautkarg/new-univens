import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  CORE_STRENGTHS,
  DESKTOP_HERO_SLIDES,
  FAQS,
  WHAT_WE_ARE_NOT,
} from "../data/univensData";
import { cn } from "../lib/utils";
import { CxoBriefSelector } from "../components/CxoBriefSelector";
import heroEditorialDesktop from "../assets/images/univens_hero_desktop_1795091633142.jpg";
import heroEditorialMobile from "../assets/images/univens_hero_mobile_v2_1795091656441.jpg";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";

interface HomePageProps {
  activeStrength: string;
  onSelectStrength: (id: string) => void;
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string
  ) => void;
}

interface HeroSlideMedia {
  src: string;
  videoSrc?: string;
  alt: string;
  positionClass: string;
  hidden?: boolean;
}

interface HeroSlide {
  id: string;
  caption: string;
  desktop?: HeroSlideMedia;
  mobile?: HeroSlideMedia;
}

interface HeroVideoLayerProps {
  src: string;
  poster: string;
  positionClass: string;
  isActive: boolean;
  shouldLoop: boolean;
  onVideoEnded: () => void;
}

const HeroVideoLayer: React.FC<HeroVideoLayerProps> = ({
  src,
  poster,
  positionClass,
  isActive,
  shouldLoop,
  onVideoEnded,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !isActive) return;
    try {
      videoEl.currentTime = 0;
    } catch {
      // Ignore seek failures before metadata is ready
    }
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }, [isActive]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop={shouldLoop}
      playsInline
      preload="auto"
      aria-hidden="true"
      onEnded={() => {
        if (isActive && !shouldLoop) {
          onVideoEnded();
        }
      }}
      className={cn(
        "absolute inset-0 h-full w-full object-cover",
        positionClass
      )}
    />
  );
};

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "executive-collaboration-workspace",
    caption: "Global Leadership & Calm Strategic Collaboration",
    desktop: {
      src: heroEditorialDesktop,
      alt: "Candid documentary photograph of business leaders and builders collaborating at a timber table in a calm sunlit architectural workspace with indoor greenery and open views",
      positionClass: "object-[60%_42%]",
      hidden: true,
    },
    mobile: {
      src: heroEditorialMobile,
      alt: "Vertical documentary photograph of business leaders reviewing plans across a walnut timber table in a serene sunlit architectural workspace with greenery and skyline views",
      positionClass: "object-[50%_44%]",
    },
  },
  {
    id: "modern-infrastructure",
    caption: "Modern Infrastructure & Business Capitals",
    desktop: {
      src: "/assets/hero/horizontal/01-mumbai-infra.jpg",
      alt: "Aerial view of the Mumbai Coastal Road expressway interchange and high-rise financial skyline representing modern Indian infrastructure",
      positionClass: "object-center",
      hidden: true,
    },
    mobile: {
      src: "/assets/hero/vertical/01-sea-link-mumbai.jpg",
      alt: "Vertical architectural view of the Bandra-Worli Sea Link cable-stayed bridge in Mumbai",
      positionClass: "object-center",
    },
  },
  ...DESKTOP_HERO_SLIDES.map((slide) => {
    const mobileExtras: Record<string, HeroSlideMedia> = {
      "renewable-energy": {
        src: "/assets/hero/vertical/06-wind-energy.jpg",
        alt: "Vertical view of a utility-scale wind turbine towering beneath a clear blue sky",
        positionClass: "object-center",
      },
    };
    return {
      id: slide.id,
      caption: slide.caption,
      desktop: {
        src: slide.src,
        ...(slide.videoSrc ? { videoSrc: slide.videoSrc } : {}),
        alt: slide.alt,
        positionClass: slide.positionClass,
      },
      ...(mobileExtras[slide.id] ? { mobile: mobileExtras[slide.id] } : {}),
    };
  }),
  {
    id: "electronics-manufacturing",
    caption: "Precision Electronics & Advanced Manufacturing",
    mobile: {
      src: "/assets/hero/vertical/05-electronics-engineer.jpg",
      alt: "Macro vertical view of a semiconductor microchip and precision electronic circuit assembly",
      positionClass: "object-center",
    },
  },
];

function useIsVerticalViewport(): boolean {
  const computeIsVertical = () => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia("(max-width: 767px), (orientation: portrait)")
        .matches ||
      window.innerWidth <= 767 ||
      window.innerHeight > window.innerWidth
    );
  };

  const [isVertical, setIsVertical] = useState<boolean>(computeIsVertical);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(max-width: 767px), (orientation: portrait)"
    );
    const update = () => {
      setIsVertical(computeIsVertical());
    };
    update();
    mediaQuery.addEventListener("change", update);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && document.documentElement) {
      resizeObserver = new ResizeObserver(update);
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      mediaQuery.removeEventListener("change", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      resizeObserver?.disconnect();
    };
  }, []);

  return isVertical;
}

const INTRO_HEADLINE_WORDS =
  "Running a business requires attention across several fronts. Day-to-day operations need to run, priorities need to be addressed and new opportunities need to be considered.".split(
    " "
  );

const INITIAL_ACTIVE_WORD_COUNT = 2;

interface IntroRevealWordProps {
  word: string;
  index: number;
  progress: MotionValue<number>;
}

const IntroRevealWord: React.FC<IntroRevealWordProps> = ({
  word,
  index,
  progress,
}) => {
  const isInitiallyActive = index < INITIAL_ACTIVE_WORD_COUNT;
  const remainingTotal = Math.max(
    1,
    INTRO_HEADLINE_WORDS.length - INITIAL_ACTIVE_WORD_COUNT
  );
  const stepIndex = Math.max(0, index - INITIAL_ACTIVE_WORD_COUNT);
  const wordWindow = 0.16;
  const finishAt = 1;
  const start =
    remainingTotal > 1
      ? (stepIndex / (remainingTotal - 1)) * (finishAt - wordWindow)
      : 0;
  const end = Math.min(finishAt, start + wordWindow);
  const animatedOpacity = useTransform(progress, [start, end], [0.28, 1]);

  return (
    <motion.span
      style={isInitiallyActive ? undefined : { opacity: animatedOpacity }}
      className="inline-block text-[#15293A]"
    >
      {word}
    </motion.span>
  );
};

const IntroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.8", "start 0.05"],
  });

  // Smoothly damped spring: matches slow scroll 1:1 while gliding visibly across fast flicks,
  // finishing 100% of the reveal cleanly by the time the section fills 100% of the viewport.
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 22,
    mass: 0.45,
    restDelta: 0.001,
  });

  return (
    <section
      ref={sectionRef}
      className="intro-cloud-surface section-viewport relative flex flex-col justify-center px-6 pt-[calc(var(--navbar-height,80px)+1.5rem)] pb-[calc(var(--navbar-height,80px)+1.5rem)] sm:px-12 lg:px-20"
    >
      <div className="mx-auto w-full max-w-[320px] sm:max-w-xl lg:max-w-3xl">
        <h2 className="flex flex-wrap gap-x-[0.25em] gap-y-[0.06em] font-sans text-[24px] font-normal leading-[1.24] tracking-[-0.015em] sm:text-[34px] sm:leading-[1.2] lg:text-[42px] lg:leading-[1.18]">
          {INTRO_HEADLINE_WORDS.map((word, idx) => (
            <IntroRevealWord
              key={`${word}-${idx}`}
              word={word}
              index={idx}
              progress={smoothProgress}
            />
          ))}
        </h2>

        <p className="mt-8 max-w-[315px] font-sans text-[15px] font-normal leading-[1.58] text-[#284054] sm:mt-10 sm:max-w-md sm:text-[17px] lg:mt-12 lg:max-w-xl lg:text-[19px]">
          Univens works alongside business leaders to manage these
          requirements, bring in the right capabilities and help turn
          opportunities into action.
        </p>
      </div>
    </section>
  );
};

interface OfferingsCarouselSectionProps {
  activeStrength: string;
  onSelectStrength: (id: string) => void;
}

function solveCalmKeynoteBezier(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // Cubic-bezier(0.55, 0.03, 0.22, 1): gentle zero-jolt takeoff with long poised settle
  let t = x;
  for (let i = 0; i < 6; i++) {
    const xt = 1.65 * t - 2.64 * t * t + 1.99 * t * t * t;
    const dxt = 1.65 - 5.28 * t + 5.97 * t * t;
    if (Math.abs(dxt) < 1e-6) break;
    t = Math.max(0, Math.min(1, t - (xt - x) / dxt));
  }
  const u = 1 - t;
  return 0.09 * u * u * t + 3 * u * t * t + t * t * t;
}

const OfferingsCarouselSection: React.FC<OfferingsCarouselSectionProps> = ({
  activeStrength,
  onSelectStrength,
}) => {
  const total = CORE_STRENGTHS.length;
  const activeIndex = Math.max(
    0,
    CORE_STRENGTHS.findIndex((pillar) => pillar.id === activeStrength)
  );
  const infiniteCards = useMemo(
    () => [...CORE_STRENGTHS, ...CORE_STRENGTHS, ...CORE_STRENGTHS],
    []
  );

  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const virtualIndexRef = useRef(total + activeIndex);
  const pendingVirtualTargetRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const scrollDrivenRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);

  // Scroll-linked Keynote Deck Intro: calm, deliberate stage arrival as viewer scrolls into #offerings
  const { scrollYProgress: sectionScrollProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.88", "start 0.16"],
  });
  const keynoteIntroProgress = useSpring(sectionScrollProgress, {
    stiffness: 52,
    damping: 20,
    mass: 0.85,
    restDelta: 0.001,
  });

  const headingOpacity = useTransform(keynoteIntroProgress, [0, 0.48], [0, 1]);
  const headingY = useTransform(keynoteIntroProgress, [0, 0.48], [24, 0]);
  const deckOpacity = useTransform(keynoteIntroProgress, [0.22, 0.88], [0, 1]);
  const deckY = useTransform(keynoteIntroProgress, [0.22, 0.88], [22, 0]);
  const deckX = useTransform(keynoteIntroProgress, [0.22, 1], [64, 0]);

  const getCycleWidth = React.useCallback(() => {
    const firstMid = cardRefs.current[total];
    const firstRight = cardRefs.current[total * 2];
    if (!firstMid || !firstRight) return 0;
    return firstRight.offsetLeft - firstMid.offsetLeft;
  }, [total]);

  const isDesktopTrack = React.useCallback(
    () => typeof window !== "undefined" && window.innerWidth >= 1024,
    []
  );

  const getAlignedLeft = React.useCallback(
    (vIdx: number) => {
      const track = trackRef.current;
      const card = cardRefs.current[vIdx];
      if (!track || !card) return 0;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (isDesktopTrack()) {
        return Math.max(0, Math.min(maxScroll, card.offsetLeft));
      }
      const raw = card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;
      return Math.max(0, Math.min(maxScroll, raw));
    },
    [isDesktopTrack]
  );

  const cancelGlide = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    pendingVirtualTargetRef.current = null;
    isProgrammaticScrollRef.current = false;
  }, []);

  const scrollToVirtualIndex = React.useCallback(
    (targetVirtualIdx: number) => {
      const track = trackRef.current;
      if (!track || !cardRefs.current[targetVirtualIdx]) return;

      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }

      let vIdx = targetVirtualIdx;
      const cycleWidth = getCycleWidth();

      if (cycleWidth > 0) {
        if (vIdx <= 1) {
          track.scrollLeft += cycleWidth;
          vIdx += total;
        } else if (vIdx >= total * 3 - 2) {
          track.scrollLeft -= cycleWidth;
          vIdx -= total;
        }
      }

      const targetLeft = getAlignedLeft(vIdx);
      const startLeft = track.scrollLeft;
      const distance = targetLeft - startLeft;

      const normalizeIntoCenterSet = (settledVIdx: number, settledLeft: number) => {
        const cWidth = getCycleWidth();
        let nextVIdx = settledVIdx;
        let nextLeft = settledLeft;
        if (cWidth > 0) {
          if (nextVIdx < total) {
            nextVIdx += total;
            nextLeft += cWidth;
          } else if (nextVIdx >= total * 2) {
            nextVIdx -= total;
            nextLeft -= cWidth;
          }
        }
        track.scrollLeft = nextLeft;
        virtualIndexRef.current = nextVIdx;
      };

      if (Math.abs(distance) < 1) {
        normalizeIntoCenterSet(vIdx, targetLeft);
        return;
      }

      const prefersReducedMotion =
        shouldReduceMotion ||
        (typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      if (prefersReducedMotion) {
        normalizeIntoCenterSet(vIdx, targetLeft);
        return;
      }

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      isProgrammaticScrollRef.current = true;
      virtualIndexRef.current = vIdx;

      // Calm, deliberate ~1s keynote cadence; shorter settle gently when only finishing a small manual nudge
      const duration = Math.min(1080, Math.max(620, Math.round(620 + Math.abs(distance) * 0.85)));
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = solveCalmKeynoteBezier(progress);
        track.scrollLeft = startLeft + distance * eased;

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          normalizeIntoCenterSet(vIdx, targetLeft);
          isProgrammaticScrollRef.current = false;
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [getAlignedLeft, getCycleWidth, shouldReduceMotion, total]
  );

  // Position middle copy synchronously before initial paint (leftmost on desktop, centered on mobile)
  useLayoutEffect(() => {
    const track = trackRef.current;
    const initialVirtual = total + activeIndex;
    const card = cardRefs.current[initialVirtual];
    if (!track || !card) return;
    track.scrollLeft = getAlignedLeft(initialVirtual);
    virtualIndexRef.current = initialVirtual;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (isProgrammaticScrollRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      track.scrollLeft = getAlignedLeft(virtualIndexRef.current);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [getAlignedLeft]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (scrollDrivenRef.current) {
      scrollDrivenRef.current = false;
      pendingVirtualTargetRef.current = null;
      return;
    }

    let targetVIdx = pendingVirtualTargetRef.current;
    pendingVirtualTargetRef.current = null;

    if (targetVIdx === null || targetVIdx % total !== activeIndex) {
      const candidates = [
        activeIndex,
        activeIndex + total,
        activeIndex + total * 2,
      ];
      const currentVIdx = virtualIndexRef.current;
      targetVIdx = candidates.reduce((best, cand) =>
        Math.abs(cand - currentVIdx) < Math.abs(best - currentVIdx)
          ? cand
          : best
      );
    }

    scrollToVirtualIndex(targetVIdx);
  }, [activeIndex, scrollToVirtualIndex, total]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  const handleStep = (direction: -1 | 1) => {
    scrollDrivenRef.current = false;
    const nextVirtual = virtualIndexRef.current + direction;
    const nextReal = ((nextVirtual % total) + total) % total;
    pendingVirtualTargetRef.current = nextVirtual;
    onSelectStrength(CORE_STRENGTHS[nextReal].id);
  };

  const handleTrackScroll = () => {
    if (isProgrammaticScrollRef.current) return;
    const track = trackRef.current;
    if (!track) return;

    const desktop = isDesktopTrack();
    const focalEdge = desktop
      ? track.scrollLeft
      : track.scrollLeft + track.clientWidth / 2;

    let closestVIdx = virtualIndexRef.current;
    let closestDistance = Infinity;
    cardRefs.current.forEach((card, vIdx) => {
      if (!card) return;
      const cardAnchor = desktop
        ? card.offsetLeft
        : card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardAnchor - focalEdge);
      if (dist < closestDistance) {
        closestDistance = dist;
        closestVIdx = vIdx;
      }
    });

    // Silently wrap only once deep inside outer buffer copies to prevent mid-swipe glitches
    const cycleWidth = getCycleWidth();
    if (cycleWidth > 0) {
      if (closestVIdx <= 2) {
        track.scrollLeft += cycleWidth;
        closestVIdx += total;
      } else if (closestVIdx >= total * 2 + 2) {
        track.scrollLeft -= cycleWidth;
        closestVIdx -= total;
      }
    }

    virtualIndexRef.current = closestVIdx;

    const realIdx = ((closestVIdx % total) + total) % total;
    const matchedPillar = CORE_STRENGTHS[realIdx];
    if (matchedPillar && matchedPillar.id !== activeStrength) {
      scrollDrivenRef.current = true;
      onSelectStrength(matchedPillar.id);
    }

    // Gently settle active card to center once manual scroll momentum finishes (without abrupt CSS snap)
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      if (!isProgrammaticScrollRef.current) {
        scrollToVirtualIndex(virtualIndexRef.current);
      }
    }, 220);
  };

  return (
    <section
      ref={sectionRef}
      id="offerings"
      aria-label="Our core strengths"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          handleStep(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          handleStep(1);
        }
      }}
      className="architectural-grid-surface section-viewport flex flex-col justify-center overflow-x-clip border-y border-[#15293A]/10 pt-[calc(var(--navbar-height,64px)+2.5rem)] pb-12 text-[#15293A] sm:pt-[calc(var(--navbar-height,72px)+3rem)] sm:pb-16"
    >
      {/* Beat 1: Heading & Scroll Switch Buttons in Same Row */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { opacity: headingOpacity, y: headingY }
        }
        className="mx-auto flex w-full max-w-[1920px] items-center justify-between gap-4 px-5 will-change-transform sm:px-10 lg:px-16"
      >
        <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#15293A] sm:text-4xl">
          Our core strengths
        </h2>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous service cluster"
            className="inline-flex h-9 w-9 items-center justify-center rounded-none border border-[#15293A]/15 bg-[#F4F4F4] text-[#15293A]/80 transition-colors duration-300 ease-[cubic-bezier(0.55,0.03,0.22,1)] hover:border-[#15293A]/35 hover:bg-[#E5E8E6] hover:text-[#15293A] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] sm:h-10 sm:w-10"
          >
            <ArrowLeft className="h-4.5 w-4.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next service cluster"
            className="inline-flex h-9 w-9 items-center justify-center rounded-none border border-[#15293A]/15 bg-[#F4F4F4] text-[#15293A]/80 transition-colors duration-300 ease-[cubic-bezier(0.55,0.03,0.22,1)] hover:border-[#15293A]/35 hover:bg-[#E5E8E6] hover:text-[#15293A] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] sm:h-10 sm:w-10"
          >
            <ArrowRight className="h-4.5 w-4.5" strokeWidth={1.5} />
          </button>
        </div>
      </motion.div>

      {/* Beat 2: Infinite Horizontal Cluster Cards Track */}
      <div className="mx-auto mt-8 w-full max-w-[1920px] px-5 sm:mt-10 sm:px-10 lg:mt-12 lg:px-16">
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : { opacity: deckOpacity, x: deckX, y: deckY }
          }
          className="will-change-transform"
        >
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            onTouchStart={cancelGlide}
            onWheel={cancelGlide}
            className="relative flex gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 lg:gap-7 xl:gap-8"
          >
            {infiniteCards.map((pillar, vIdx) => {
              const realIdx = vIdx % total;
              const copyIdx = Math.floor(vIdx / total);
              const isActive = realIdx === activeIndex;

              return (
                <div
                  key={`copy-${copyIdx}-${pillar.id}`}
                  ref={(el) => {
                    cardRefs.current[vIdx] = el;
                  }}
                  role="button"
                  tabIndex={copyIdx === 1 ? 0 : -1}
                  aria-hidden={copyIdx !== 1}
                  onClick={() => {
                    scrollDrivenRef.current = false;
                    pendingVirtualTargetRef.current = vIdx;
                    onSelectStrength(pillar.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      scrollDrivenRef.current = false;
                      pendingVirtualTargetRef.current = vIdx;
                      onSelectStrength(pillar.id);
                    }
                  }}
                  aria-pressed={isActive}
                  className={cn(
                    "group flex w-[84%] shrink-0 flex-col text-left transition-opacity duration-[950ms] ease-[cubic-bezier(0.55,0.03,0.22,1)] focus-visible:outline-none sm:w-[62%] lg:w-[460px] xl:w-[500px] cursor-pointer",
                    isActive ? "opacity-100" : "opacity-65 hover:opacity-90"
                  )}
                >
                  {/* Sleek & Robust Flat Card: 2px Green Outline for Active Card, Subtle Neutral Frame for Adjacent */}
                  <div
                    className={cn(
                      "flex flex-1 min-h-[360px] w-full flex-col justify-between rounded-[6px] border-2 p-6 transition-[background-color,border-color] duration-[950ms] ease-[cubic-bezier(0.55,0.03,0.22,1)] sm:min-h-[395px] sm:p-8 lg:min-h-[420px] lg:p-10",
                      isActive
                        ? "border-[#135126] bg-white"
                        : "border-[#15293A]/12 bg-[#F4F5F2] group-hover:border-[#15293A]/25 group-hover:bg-white/95"
                    )}
                  >
                    <div className="mb-8 sm:mb-10 lg:mb-12">
                      <h3
                        className={cn(
                          "font-display text-2xl font-bold leading-tight tracking-tight transition-colors duration-[950ms] ease-[cubic-bezier(0.55,0.03,0.22,1)] sm:text-[26px]",
                          isActive ? "text-[#135126]" : "text-[#15293A]"
                        )}
                      >
                        {pillar.name}
                      </h3>
                      <p
                        className={cn(
                          "mt-2.5 font-sans text-[14.5px] font-medium leading-[1.45] tracking-[-0.01em] transition-colors duration-[950ms] ease-[cubic-bezier(0.55,0.03,0.22,1)] sm:mt-3 sm:text-[15.5px] lg:text-[16px]",
                          isActive ? "text-[#15293A]/90" : "text-[#284054]/85"
                        )}
                      >
                        {pillar.tagline}
                      </p>
                    </div>

                    <ul className="divide-y divide-[#15293A]/10 border-t border-[#15293A]/12">
                      {pillar.deliverables.map((service) => (
                        <li
                          key={service}
                          className="py-3 font-sans text-[14px] font-medium leading-snug text-[#15293A] last:pb-0 sm:py-3.5 sm:text-[15px] lg:text-[15.5px]"
                        >
                          {service}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const VALUE_PROP_INTENTS = [
  {
    id: "needs",
    tab: "Needs",
    heading: "We understand their needs",
    description:
      "Whether an executive brings a growth target, an operational bottleneck, or an early business priority, we clarify the real requirement before resources are committed.",
    actionLabel: "Share a requirement",
    strength: "Direction",
  },
  {
    id: "deliverables",
    tab: "Deliverables",
    heading: "Define clear deliverables",
    description:
      "We translate broad executive priorities into an explicit scope, clear milestones, and measurable outcomes so there is zero ambiguity on what ships.",
    actionLabel: "Define a scope",
    strength: "Direction",
  },
  {
    id: "expertise",
    tab: "Expertise",
    heading: "Bring together the right expertise when needed",
    description:
      "Rather than forcing one rigid team, we assemble vetted engineering, design, automation, and commercial specialists tailored precisely to the problem.",
    actionLabel: "Explore specialist capabilities",
    strength: "Products",
  },
  {
    id: "ownership",
    tab: "Ownership",
    heading: "Take ownership of getting things done",
    description:
      "Univens stays your single accountable execution partner from strategy through delivery—keeping momentum high without adding daily management overhead.",
    actionLabel: "Start with Univens",
    strength: "Systems",
  },
] as const;

const INTENT_CYCLE_DURATION_MS = 20000;

export const HomePage: React.FC<HomePageProps> = ({
  activeStrength,
  onSelectStrength,
  onOpenBrief,
}) => {
  const isVerticalViewport = useIsVerticalViewport();
  const [activeIntentIndex, setActiveIntentIndex] = useState(0);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const section3Ref = useRef<HTMLElement | null>(null);
  const valuePropCardRef = useRef<HTMLDivElement | null>(null);
  const isValuePropInView = useInView(valuePropCardRef, { amount: 0.25 });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const heroMediaY = useTransform(heroScrollProgress, [0, 1], ["-3%", "8%"]);
  const heroCopyY = useTransform(heroScrollProgress, [0, 1], [0, -28]);
  const heroCopyOpacity = useTransform(heroScrollProgress, [0, 0.78], [1, 0.12]);

  const { scrollYProgress: horizonScrollProgress } = useScroll({
    target: section3Ref,
    offset: ["start end", "end start"],
  });
  const horizonHillsY = useTransform(horizonScrollProgress, [0, 1], [-18, 18]);

  const intentTimerProgress = useMotionValue(0);
  const intentProgressWidth = useTransform(
    intentTimerProgress,
    (v) => `${Math.min(100, Math.max(0, v * 100))}%`
  );
  const intentElapsedRef = useRef(0);
  const [{ activeSlide, prevSlide }, setSlideState] = useState<{
    activeSlide: number;
    prevSlide: number | null;
  }>({ activeSlide: 0, prevSlide: null });

  const activeIntent = VALUE_PROP_INTENTS[activeIntentIndex];

  useEffect(() => {
    if (!isValuePropInView) {
      intentElapsedRef.current = 0;
      intentTimerProgress.set(0);
      return;
    }

    intentElapsedRef.current = 0;
    intentTimerProgress.set(0);
    let lastFrameTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const delta = Math.min(Math.max(0, now - lastFrameTime), 100);
      lastFrameTime = now;
      intentElapsedRef.current += delta;

      if (intentElapsedRef.current >= INTENT_CYCLE_DURATION_MS) {
        intentElapsedRef.current = 0;
        intentTimerProgress.set(0);
        setActiveIntentIndex(
          (prev) => (prev + 1) % VALUE_PROP_INTENTS.length
        );
      } else {
        intentTimerProgress.set(
          intentElapsedRef.current / INTENT_CYCLE_DURATION_MS
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isValuePropInView, intentTimerProgress]);

  const handleSelectIntent = (index: number) => {
    intentElapsedRef.current = 0;
    intentTimerProgress.set(0);
    setActiveIntentIndex(index);
  };

  const visibleSlides = useMemo(
    () =>
      HERO_SLIDES.filter((slide) => {
        const media = isVerticalViewport ? slide.mobile : slide.desktop;
        return Boolean(media && !media.hidden);
      }),
    [isVerticalViewport]
  );

  useEffect(() => {
    setSlideState({ activeSlide: 0, prevSlide: null });
  }, [visibleSlides.length]);

  const safeActiveSlide =
    visibleSlides.length > 0 ? activeSlide % visibleSlides.length : 0;
  const safePrevSlide =
    prevSlide !== null && prevSlide < visibleSlides.length ? prevSlide : null;

  const advanceHeroSlide = React.useCallback(() => {
    if (visibleSlides.length <= 1) return;
    setSlideState((prev) => ({
      activeSlide: (prev.activeSlide + 1) % visibleSlides.length,
      prevSlide: prev.activeSlide,
    }));
  }, [visibleSlides.length]);

  useEffect(() => {
    if (visibleSlides.length <= 1) return;
    const currentSlide = visibleSlides[safeActiveSlide];
    const currentMedia = isVerticalViewport
      ? currentSlide?.mobile
      : currentSlide?.desktop;

    // Video slides advance naturally via onEnded after their full duration;
    // keep a generous fallback timeout only in case playback stalls or is blocked.
    const timeoutMs = currentMedia?.videoSrc ? 32000 : 7500;
    const timer = window.setTimeout(advanceHeroSlide, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [safeActiveSlide, visibleSlides, isVerticalViewport, advanceHeroSlide]);

  return (
    <div className="w-full">
      {/* 1. HERO SECTION — Full-Bleed 100dvh Edge-to-Edge Canvas */}
      <section
        ref={heroSectionRef}
        id="home"
        data-hero-section
        className="hero-viewport relative flex w-full flex-col justify-end overflow-hidden bg-[#202823]"
      >
        <div className="relative flex min-h-0 flex-1 w-full flex-col justify-end overflow-hidden">
          {/* Continuous Lap-Dissolve Slideshow with Subtle Scroll Parallax */}
          <motion.div
            aria-hidden="true"
            style={{ y: heroMediaY }}
            className="absolute -inset-y-[8%] inset-x-0 z-0 will-change-transform"
          >
            {visibleSlides.map((slide, idx) => {
              const isActive = idx === safeActiveSlide;
              const isPrev = idx === safePrevSlide;
              const isVisible = isActive || isPrev;
              const media = isVerticalViewport ? slide.mobile! : slide.desktop!;

              return (
                <motion.div
                  key={slide.id}
                  initial={{ opacity: idx === 0 ? 1 : 0 }}
                  animate={{ opacity: isVisible ? 1 : 0 }}
                  transition={{
                    duration: isActive ? 2.6 : 0,
                    ease: [0.37, 0, 0.25, 1],
                  }}
                  className={cn(
                    "absolute inset-0 transform-gpu overflow-hidden will-change-[opacity]",
                    isActive ? "z-[2]" : isPrev ? "z-[1]" : "z-0"
                  )}
                >
                  <img
                    key={media.src}
                    src={media.src}
                    alt={media.alt}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={cn(
                      "h-full w-full object-cover",
                      media.positionClass
                    )}
                  />
                  {media.videoSrc && (
                    <HeroVideoLayer
                      key={media.videoSrc}
                      src={media.videoSrc}
                      poster={media.src}
                      positionClass={media.positionClass}
                      isActive={isActive}
                      shouldLoop={visibleSlides.length <= 1}
                      onVideoEnded={advanceHeroSlide}
                    />
                  )}
                </motion.div>
              );
            })}

            {/* Whisper-light 35mm grain & localized scrim strictly behind typography */}
            <div className="hero-documentary-grain pointer-events-none absolute inset-0 z-[3]" />
            <div className="hero-portra-scrim pointer-events-none absolute inset-0 z-[3]" />
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[4] h-20 bg-gradient-to-b from-black/38 via-black/10 to-transparent" />
          </motion.div>

          {/* Bottom-Left Editorial Content */}
          <motion.div
            style={{ y: heroCopyY, opacity: heroCopyOpacity }}
            className="relative z-10 mx-auto w-full max-w-[1920px] px-4 pt-16 pb-4 will-change-transform sm:px-8 sm:pt-24 sm:pb-8 lg:px-10 lg:pb-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl text-left"
            >
              <h1 className="mb-4 font-sans text-[30px] font-medium leading-[1.42] tracking-[0.03em] [word-spacing:0.06em] text-white/95 sm:mb-6 sm:text-[44px] sm:leading-[1.4] lg:mb-7 lg:text-[52px] lg:leading-[1.38]">
                Global ambition, Indian capabilities
              </h1>

              <p className="mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-white/85 sm:mt-4 sm:text-base lg:text-lg">
                Connect with India&apos;s talent, business ecosystem and
                opportunities to turn business priorities into accountable
                execution.
              </p>

              {/* Primary Action Button */}
              <div className="mt-4 flex flex-row items-center justify-start sm:mt-7">
                <button
                  type="button"
                  onClick={() => onOpenBrief("brief")}
                  className="inline-flex h-10 items-center justify-center rounded-[4px] bg-white px-4 text-xs font-semibold text-[#15293A] whitespace-nowrap shadow-sm transition-all duration-150 hover:bg-[#FFF9EB] active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBB40] sm:h-11 sm:px-6 sm:text-sm"
                >
                  Explore Possibilities
                </button>
              </div>
            </motion.div>

            {/* Integrated Bottom-Left Client Dummy Logos Strip */}
            <div className="mt-4 border-t border-white/15 pt-3.5 sm:mt-8 sm:pt-5">
              <div className="flex flex-nowrap items-center justify-between gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-start sm:gap-10 lg:gap-12">
                {/* Logo 1 */}
                <div className="inline-flex shrink-0 items-center gap-1 text-white/80 whitespace-nowrap select-none sm:gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 sm:h-5 sm:w-5"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="8"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M12 4V20M4 12H20"
                      stroke="currentColor"
                      strokeWidth="1.75"
                    />
                  </svg>
                  <span className="font-display text-[10.5px] font-semibold tracking-tight sm:text-sm">
                    meridian
                  </span>
                </div>

                {/* Logo 2 */}
                <div className="inline-flex shrink-0 items-center gap-1 text-white/85 whitespace-nowrap select-none sm:gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 sm:h-4 sm:w-4"
                  >
                    <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
                  </svg>
                  <span className="font-display text-[11px] font-medium tracking-tight sm:text-base">
                    luminous
                  </span>
                </div>

                {/* Logo 3 */}
                <div className="inline-flex shrink-0 items-center gap-1 text-white/85 whitespace-nowrap select-none sm:gap-2">
                  <svg
                    viewBox="0 0 28 20"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-2.5 w-3.5 shrink-0 sm:h-4 sm:w-6"
                  >
                    <circle cx="9" cy="10" r="6" fillOpacity="0.45" />
                    <circle cx="17" cy="10" r="6" />
                  </svg>
                  <span className="font-display text-[11px] font-semibold tracking-tight sm:text-base">
                    Verve
                  </span>
                </div>

                {/* Logo 4 */}
                <div className="inline-flex shrink-0 items-center gap-1 text-white/85 whitespace-nowrap select-none sm:gap-2">
                  <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] bg-white text-[8.5px] font-bold text-[#15293A] sm:h-5 sm:w-5 sm:text-[11px]">
                    K
                  </span>
                  <span className="font-display text-[10px] font-semibold tracking-[0.06em] uppercase sm:text-sm sm:tracking-[0.14em]">
                    Kinetix
                  </span>
                </div>

                {/* Logo 5 */}
                <div className="inline-flex shrink-0 items-center gap-1 text-white/80 whitespace-nowrap select-none sm:gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 sm:h-4 sm:w-4"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="8"
                      height="8"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <rect
                      x="13"
                      y="13"
                      width="8"
                      height="8"
                      fill="currentColor"
                    />
                    <rect
                      x="13"
                      y="3"
                      width="8"
                      height="8"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="font-display text-[10px] font-bold tracking-[0.06em] uppercase sm:text-sm sm:tracking-[0.16em]">
                    Aranya
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. INTRODUCTION SECTION — Mobile-First Editorial Scroll Reveal */}
      <IntroSection />

      {/* 3. VALUE PROPOSITION — Crisp White Card over Light Blue Sky, Diffused Hills & Tactile Grain */}
      <section
        ref={section3Ref}
        id="how-we-work"
        className="horizon-gradient-surface section-viewport relative flex items-center justify-center overflow-hidden px-4 pt-[calc(var(--navbar-height,56px)+0.75rem)] pb-6 sm:px-10 sm:pt-[calc(var(--navbar-height,72px)+0.75rem)] sm:pb-[calc(var(--navbar-height,72px)+0.75rem)] lg:px-16"
      >
        {/* Atmospheric Backdrop: Softly Diffused Rolling Hills + Tactile Stipple Grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          {/* Multi-Layered Softly Diffused Rolling Hills (Univens Brand Palette) */}
          <motion.div
            style={{ y: horizonHillsY }}
            className="absolute -inset-y-6 inset-x-0 will-change-transform"
          >
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMax slice"
            className="h-full w-full"
          >
            <defs>
              <filter
                id="univens-hill-blur-far"
                x="-12%"
                y="-15%"
                width="124%"
                height="130%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation="15" />
              </filter>
              <filter
                id="univens-hill-blur-mid"
                x="-12%"
                y="-15%"
                width="124%"
                height="130%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation="11" />
              </filter>
              <filter
                id="univens-hill-blur-near"
                x="-12%"
                y="-15%"
                width="124%"
                height="130%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation="7.5" />
              </filter>

              {/* Distant horizon peak: airy Green/20 mist deepening into Green/40–60 */}
              <linearGradient id="univens-hill-far-grad" x1="35%" y1="0%" x2="72%" y2="100%">
                <stop offset="0%" stopColor="#DEEFE4" stopOpacity="0.92" />
                <stop offset="48%" stopColor="#A1B9A8" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#71977D" stopOpacity="0.94" />
              </linearGradient>

              {/* Distant right ridge: soft sage Green/20 -> Green/40 -> Green/80 */}
              <linearGradient id="univens-hill-right-grad" x1="20%" y1="0%" x2="88%" y2="100%">
                <stop offset="0%" stopColor="#DEEFE4" stopOpacity="0.88" />
                <stop offset="45%" stopColor="#71977D" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#427451" stopOpacity="0.95" />
              </linearGradient>

              {/* Left-center sunlit meadow ridge: warm Yellow/20–40 crest blending into Green/40–60 */}
              <linearGradient id="univens-hill-sunlit-grad" x1="12%" y1="0%" x2="76%" y2="100%">
                <stop offset="0%" stopColor="#FEF8DF" stopOpacity="0.92" />
                <stop offset="30%" stopColor="#FDF1BE" stopOpacity="0.82" />
                <stop offset="68%" stopColor="#A1B9A8" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#427451" stopOpacity="0.94" />
              </linearGradient>

              {/* Mid-right shadowed fold: cool slate-sage into deep forest Green/100 */}
              <linearGradient id="univens-hill-mid-grad" x1="65%" y1="0%" x2="25%" y2="100%">
                <stop offset="0%" stopColor="#A1B9A8" stopOpacity="0.82" />
                <stop offset="38%" stopColor="#71977D" stopOpacity="0.9" />
                <stop offset="76%" stopColor="#427451" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#135126" stopOpacity="0.98" />
              </linearGradient>

              {/* Foreground grounding slope: sunlit Yellow/60-100 left highlight into Green/100 & Black #15293A */}
              <linearGradient id="univens-hill-near-grad" x1="6%" y1="12%" x2="86%" y2="96%">
                <stop offset="0%" stopColor="#FBEA9E" stopOpacity="0.95" />
                <stop offset="16%" stopColor="#FFBB40" stopOpacity="0.58" />
                <stop offset="42%" stopColor="#427451" stopOpacity="0.94" />
                <stop offset="74%" stopColor="#135126" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#15293A" stopOpacity="0.96" />
              </linearGradient>

              {/* Soft horizon valley glow */}
              <radialGradient id="univens-valley-mist" cx="34%" cy="68%" r="48%">
                <stop offset="0%" stopColor="#FFFCEF" stopOpacity="0.72" />
                <stop offset="48%" stopColor="#FDF1BE" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#DEEFE4" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Layer 1: Distant left-center peak & sweeping saddle */}
            <path
              d="M -120 620 C 120 585, 315 446, 515 456 C 725 466, 860 568, 1085 552 C 1275 538, 1410 492, 1560 518 L 1560 1020 L -120 1020 Z"
              fill="url(#univens-hill-far-grad)"
              filter="url(#univens-hill-blur-far)"
            />

            {/* Layer 2: Soft right-hand ridge overlapping the distant saddle */}
            <path
              d="M 480 680 C 710 618, 910 518, 1135 512 C 1310 507, 1445 552, 1560 578 L 1560 1020 L 480 1020 Z"
              fill="url(#univens-hill-right-grad)"
              filter="url(#univens-hill-blur-far)"
            />

            {/* Layer 3: Sunlit left rolling slope */}
            <path
              d="M -120 532 C 85 524, 240 576, 455 612 C 675 648, 880 618, 1120 658 C 1300 688, 1450 676, 1560 662 L 1560 1020 L -120 1020 Z"
              fill="url(#univens-hill-sunlit-grad)"
              filter="url(#univens-hill-blur-mid)"
            />

            {/* Soft luminous mist settled along the mid-valley fold */}
            <ellipse
              cx="460"
              cy="648"
              rx="520"
              ry="135"
              fill="url(#univens-valley-mist)"
              filter="url(#univens-hill-blur-far)"
            />

            {/* Layer 4: Mid-right lush emerald contour */}
            <path
              d="M -120 755 C 140 732, 375 646, 610 644 C 845 642, 1045 696, 1275 654 C 1395 632, 1495 606, 1560 598 L 1560 1020 L -120 1020 Z"
              fill="url(#univens-hill-mid-grad)"
              filter="url(#univens-hill-blur-mid)"
            />

            {/* Layer 5: Grounding foreground slope with warm sunlit left crest */}
            <path
              d="M -120 704 C 95 690, 295 724, 520 778 C 770 838, 1065 764, 1345 734 C 1435 724, 1505 728, 1560 738 L 1560 1020 L -120 1020 Z"
              fill="url(#univens-hill-near-grad)"
              filter="url(#univens-hill-blur-near)"
            />
          </svg>
          </motion.div>

          {/* Tactile Speckled Stipple Grain (faint in sky, vivid across hills) */}
          <div className="horizon-stipple-grain absolute inset-0" />
        </div>

        <motion.div
          ref={valuePropCardRef}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex min-h-[468px] w-full flex-col justify-between overflow-hidden rounded-[6px] border border-[#D0CDD3]/90 bg-white px-6 py-9 text-[#15293A] shadow-[0_24px_60px_-18px_rgba(21,41,58,0.14)] sm:max-w-[760px] sm:min-h-[min(450px,calc(100dvh-var(--navbar-height,72px)-5.5rem))] sm:p-9 lg:max-w-[920px] lg:min-h-[min(495px,calc(100dvh-var(--navbar-height,72px)-5.5rem))] lg:p-11"
        >
          {/* Top-Left Display Statement */}
          <div className="max-w-[310px] sm:max-w-[520px] lg:max-w-[620px]">
            <h2 className="font-sans text-[19px] font-normal leading-[1.38] tracking-[-0.005em] [word-spacing:0.02em] text-[#15293A] sm:text-[26px] sm:leading-[1.32] lg:text-[31px] lg:leading-[1.28]">
              CXOs like Sharad, Shahana and Harsh approach us with specific
              business requirements across different domains.
            </h2>
          </div>

          {/* Bottom Descriptive Intent Switcher */}
          <div className="mt-9 w-full max-w-[330px] sm:mt-9 sm:max-w-none lg:mt-11">
            <div className="relative">
              <div
                role="tablist"
                aria-label="How Univens partners with leaders"
                className="flex items-center justify-between sm:justify-start sm:gap-6 lg:gap-8"
              >
                {VALUE_PROP_INTENTS.map((intent, idx) => {
                  const isActive = idx === activeIntentIndex;
                  return (
                    <button
                      key={intent.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectIntent(idx)}
                      className={cn(
                        "relative min-h-[40px] px-2 pb-2.5 pt-2 font-sans text-[12.5px] tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#135126] sm:min-h-[42px] sm:px-3 sm:text-[14px] lg:px-3.5 lg:pb-2.5 lg:pt-2 lg:text-[15px]",
                        isActive
                          ? "font-semibold text-[#15293A]"
                          : "font-normal text-[#334A5C] hover:text-[#15293A]"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="valuePropActiveTabBg"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 34,
                          }}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-t-[4px] bg-[#DEEFE4]/55"
                        />
                      )}
                      <span className="relative z-10">{intent.tab}</span>
                    </button>
                  );
                })}
              </div>

              {/* Complete Full-Width Futuristic Timer Rail (Left -> Right Active Line) */}
              <div
                aria-hidden="true"
                className="relative h-[1px] w-full overflow-hidden bg-[#15293A]/15 sm:h-[2px]"
              >
                <motion.span
                  key={activeIntent.id}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  style={{ width: intentProgressWidth }}
                  className="relative block h-full overflow-hidden bg-[#135126]"
                >
                  <span className="pointer-events-none absolute inset-y-0 right-0 w-[3px] bg-[#2BB65C]" />
                </motion.span>
              </div>
            </div>

            <div className="min-h-[156px] pt-6 sm:min-h-[118px] sm:pt-6 lg:min-h-[124px] lg:pt-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIntent.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-10"
                >
                  <p className="font-sans text-[15px] font-normal leading-snug text-[#15293A] sm:text-[17px] lg:col-span-5 lg:text-[19px] lg:leading-[1.35] lg:tracking-[-0.01em]">
                    {activeIntent.heading}
                  </p>
                  <div className="lg:col-span-7">
                    <p className="mt-2 font-sans text-[13px] font-normal leading-[1.58] tracking-[0.005em] text-[#284054] sm:text-[14.5px] lg:mt-0 lg:text-[15.5px] lg:leading-[1.58]">
                      {activeIntent.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenBrief("brief", activeIntent.strength)}
                      className="group mt-3.5 inline-flex items-center gap-1.5 font-sans text-[12.5px] font-medium text-[#135126] transition-colors duration-150 hover:text-[#15293A] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#135126] sm:mt-3.5 sm:text-[13.5px] lg:mt-4 lg:border-b lg:border-[#135126]/35 lg:pb-0.5 lg:text-[14.5px] lg:font-semibold lg:hover:border-[#15293A]"
                    >
                      <span>{activeIntent.actionLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 lg:h-4 lg:w-4" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 4. OUR CORE STRENGTHS — Forest-Green Cluster Carousel */}
      <OfferingsCarouselSection
        activeStrength={activeStrength}
        onSelectStrength={onSelectStrength}
      />

      {/* 5. POSSIBILITIES — Minimal Section Strictly Using Provided Copy */}
      <section
        id="possibilities"
        className="border-b border-[#D0CDD3]/80 bg-[#EDF5FA] py-20 sm:py-24 lg:py-28"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[1920px] px-4 sm:px-6 lg:px-10"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#15293A] sm:text-4xl">
                Possibilities
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="max-w-xl text-base leading-relaxed text-[#284054] sm:text-lg">
                Ideas with planning-to-impact flow showcasing how businesses can
                leverage Univens capabilities.
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 6. CASE STUDIES — Minimal Section Strictly Using Provided Copy */}
      <section
        id="case-studies"
        className="border-b border-[#D0CDD3]/80 bg-white py-20 sm:py-24 lg:py-28"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[1920px] px-4 sm:px-6 lg:px-10"
        >
          <div className="flex flex-col items-start justify-between gap-6 border-t border-[#D0CDD3] pt-8 sm:flex-row sm:items-end">
            <h2 className="max-w-2xl font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#15293A] sm:text-4xl">
              See how Univens is helping their clients.
            </h2>
            <button
              type="button"
              onClick={() => onOpenBrief("brief")}
              className="group inline-flex shrink-0 items-center gap-2 border-b border-[#135126] pb-1 text-sm font-semibold text-[#135126] transition-colors hover:border-[#15293A] hover:text-[#15293A] cursor-pointer"
            >
              <span>Let&apos;s explore what&apos;s possible</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* 7. ABOUT / OPERATING PRINCIPLES — Strictly Provided Copy */}
      <section
        id="about"
        className="border-b border-[#D0CDD3]/80 bg-[#FAFBF7] py-20 sm:py-24 lg:py-28"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[1920px] px-4 sm:px-6 lg:px-10"
        >
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#15293A] sm:text-4xl">
                Connect opportunity with capability.
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-[#284054] sm:text-lg">
                Univens connects business opportunities with the capabilities
                required to pursue them. We help businesses access specialist
                expertise, execute technology-led initiatives and move forward
                without having to build every capability in-house.
              </p>
              <blockquote className="border-t border-[#D0CDD3] pt-6 font-display text-xl font-medium leading-[1.35] text-[#15293A] sm:text-2xl">
                &ldquo;Clarity comes first. Complexity comes later. Trust is
                built through consistent action.&rdquo;
              </blockquote>
            </div>

            <div className="lg:col-span-5 lg:col-start-8 space-y-8 border-t border-[#D0CDD3] pt-6 lg:border-t-0 lg:border-l lg:pl-12 lg:pt-0">
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#15293A]">
                  Univens is not:
                </h3>
                <ol className="divide-y divide-[#D0CDD3]/70 border-y border-[#D0CDD3]/70">
                  {WHAT_WE_ARE_NOT.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-baseline gap-4 py-3.5 text-sm sm:text-base text-[#15293A]"
                    >
                      <span className="font-display text-sm font-medium text-[#135126] tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-1.5 pt-2">
                <p className="font-display text-base font-semibold text-[#15293A]">
                  &ldquo;We help turn business priorities into execution.&rdquo;
                </p>
                <p className="text-sm text-[#284054]">
                  Practical. Connected. Accountable.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS — Exact 8 Questions & Answers Verbatim */}
      <section className="border-b border-[#D0CDD3]/80 bg-[#EDF5FA] py-20 sm:py-24 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[1920px] px-4 sm:px-6 lg:px-10"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#15293A] sm:text-4xl">
                Frequently asked questions
              </h2>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <Accordion type="single" collapsible className="w-full">
                {FAQS.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id}>
                    <AccordionTrigger className="py-3.5 text-sm sm:text-base">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-sm leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 9. FINAL CALL TO ACTION — Register to Stay Updated */}
      <section
        id="contact"
        className="sage-mist-band py-20 sm:py-24 lg:py-28"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[1920px] px-4 sm:px-6 lg:px-10"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-[#15293A] sm:text-4xl">
                Register to stay updated with opportunities of your interest
              </h2>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <CxoBriefSelector initialMode="opportunities" />
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
