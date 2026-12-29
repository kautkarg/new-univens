import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { CASE_STUDIES, CaseStudyItem } from "../data/univensData";
import { cn } from "../lib/utils";

const solveSoothingGlideEase = (t: number) => {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3.2);
};

const ClientBannerLogo: React.FC<{ variant: CaseStudyItem["logoVariant"] }> = ({
  variant,
}) => {
  if (variant === "zesh") {
    return (
      <div className="inline-flex items-center gap-2 text-white select-none sm:gap-2.5">
        <svg
          viewBox="0 0 38 26"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-4 w-6 shrink-0 sm:h-6 sm:w-9"
        >
          <path
            d="M2 4H17.5L6.5 22H18.5"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M20.5 22L27.8 4L35.2 22"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
        <span className="font-display text-base tracking-[0.04em] uppercase sm:text-[22px]">
          <span className="font-semibold">ZESH</span>{" "}
          <span className="font-light">AGENCY</span>
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center text-white select-none">
      <svg
        viewBox="0 0 64 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="-mb-1 h-5 w-12 sm:h-7 sm:w-16"
      >
        <path
          d="M32 25C25 25 14 19 10 8C20 7 30 13 32 25Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        <path
          d="M32 25C36 14 45 6 56 5C53 16 43 24 32 25Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex items-start leading-none">
        <span className="font-serif text-[22px] font-medium tracking-[0.06em] uppercase sm:text-[32px]">
          SPRUCE
        </span>
        <span className="ml-0.5 mt-0.5 font-sans text-[8px] font-medium opacity-90 sm:text-[10px]">
          ®
        </span>
      </div>
      <span className="self-end pr-2.5 font-sans text-[10px] font-normal tracking-[0.04em] text-white/95 sm:pr-3 sm:text-xs">
        Lifeskills
      </span>
    </div>
  );
};

const CalloutEditorialArt: React.FC<{
  variant: CaseStudyItem["calloutVariant"];
  idSuffix: string;
  compactMobile?: boolean;
}> = ({ variant, compactMobile = false }) => {
  const widthClass = compactMobile
    ? "w-[56px] sm:w-[76px]"
    : "w-[72px] sm:w-[84px]";

  if (variant === "warm-amber") {
    return (
      <div
        aria-hidden="true"
        className={`relative shrink-0 overflow-hidden bg-[#FFBB40] ${widthClass}`}
      >
        <svg
          viewBox="0 0 120 140"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <rect width="120" height="140" fill="#FDF1BE" />
          <path d="M0 92L120 34V140H0Z" fill="#FBEA9E" />
          <path d="M0 118L120 74V140H0Z" fill="#FFBB40" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative shrink-0 overflow-hidden bg-[#DEEFE4] ${widthClass}`}
    >
      <svg
        viewBox="0 0 120 140"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <rect width="120" height="140" fill="#DEEFE4" />
        <path d="M0 140L96 24L120 52V140Z" fill="#A1B9A8" />
        <path d="M36 140L120 72V140Z" fill="#71977D" />
      </svg>
    </div>
  );
};

interface CaseStudiesSectionProps {
  isDarkSurface?: boolean;
}

export const CaseStudiesSection: React.FC<CaseStudiesSectionProps> = ({
  isDarkSurface = false,
}) => {
  const total = CASE_STUDIES.length;
  const infiniteSlides = useMemo(
    () => [...CASE_STUDIES, ...CASE_STUDIES, ...CASE_STUDIES],
    []
  );

  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const mobileSlideRefs = useRef<(HTMLElement | null)[]>([]);
  const virtualIndexRef = useRef(total);
  const rafRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const snapIdleTimerRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileActiveIndex, setMobileActiveIndex] = useState(0);

  const getCycleWidth = useCallback(() => {
    const firstMid = slideRefs.current[total];
    const firstRight = slideRefs.current[total * 2];
    if (!firstMid || !firstRight) return 0;
    return firstRight.offsetLeft - firstMid.offsetLeft;
  }, [total]);

  const getSlideLeft = useCallback((vIdx: number) => {
    const slide = slideRefs.current[vIdx];
    return slide ? slide.offsetLeft : 0;
  }, []);

  const normalizeIntoCenterSet = useCallback(
    (settledVIdx: number) => {
      const track = trackRef.current;
      const cycleWidth = getCycleWidth();
      if (!track || cycleWidth <= 0) return;

      let nextVIdx = settledVIdx;
      let nextLeft = track.scrollLeft;

      if (nextVIdx < total) {
        nextVIdx += total;
        nextLeft += cycleWidth;
      } else if (nextVIdx >= total * 2) {
        nextVIdx -= total;
        nextLeft -= cycleWidth;
      }

      if (nextVIdx !== settledVIdx) {
        track.scrollLeft = nextLeft;
      }
      virtualIndexRef.current = nextVIdx;
      setActiveIndex(nextVIdx % total);
    },
    [getCycleWidth, total]
  );

  const scrollToVirtualIndex = useCallback(
    (targetVirtualIdx: number) => {
      const track = trackRef.current;
      if (!track || !slideRefs.current[targetVirtualIdx]) return;

      let vIdx = targetVirtualIdx;
      const cycleWidth = getCycleWidth();

      if (cycleWidth > 0) {
        if (vIdx <= 0) {
          track.scrollLeft += cycleWidth;
          vIdx += total;
        } else if (vIdx >= total * 3 - 1) {
          track.scrollLeft -= cycleWidth;
          vIdx -= total;
        }
      }

      const targetLeft = getSlideLeft(vIdx);
      const startLeft = track.scrollLeft;
      const distance = targetLeft - startLeft;

      if (Math.abs(distance) < 1) {
        track.scrollLeft = targetLeft;
        normalizeIntoCenterSet(vIdx);
        return;
      }

      const prefersReducedMotion =
        shouldReduceMotion ||
        (typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      if (prefersReducedMotion) {
        track.scrollLeft = targetLeft;
        normalizeIntoCenterSet(vIdx);
        return;
      }

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      isProgrammaticScrollRef.current = true;
      virtualIndexRef.current = vIdx;
      setActiveIndex(vIdx % total);

      const duration = Math.min(
        920,
        Math.max(620, Math.round(580 + Math.abs(distance) * 0.2))
      );
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = solveSoothingGlideEase(progress);
        track.scrollLeft = startLeft + distance * eased;

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          track.scrollLeft = targetLeft;
          normalizeIntoCenterSet(vIdx);
          isProgrammaticScrollRef.current = false;
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [
      getCycleWidth,
      getSlideLeft,
      normalizeIntoCenterSet,
      shouldReduceMotion,
      total,
    ]
  );

  // Position synchronously onto the first card of the center copy on mount
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const initialVirtual = total;
    track.scrollLeft = getSlideLeft(initialVirtual);
    virtualIndexRef.current = initialVirtual;
  }, [getSlideLeft, total]);

  // Keep slide aligned on desktop resize
  useEffect(() => {
    const handleResize = () => {
      if (isProgrammaticScrollRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      track.scrollLeft = getSlideLeft(virtualIndexRef.current);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [getSlideLeft]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (snapIdleTimerRef.current !== null) {
        window.clearTimeout(snapIdleTimerRef.current);
      }
    };
  }, []);

  // Infinite seamless wrapping & slide settling for horizontal wheel/trackpad scroll
  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || isProgrammaticScrollRef.current) return;

    const cycleWidth = getCycleWidth();
    if (cycleWidth > 0) {
      if (track.scrollLeft <= cycleWidth * 0.4) {
        track.scrollLeft += cycleWidth;
      } else if (track.scrollLeft >= cycleWidth * 1.85) {
        track.scrollLeft -= cycleWidth;
      }
    }

    const slideWidth = track.clientWidth;
    if (slideWidth <= 0) return;
    const nearestIdx = Math.round(track.scrollLeft / slideWidth);
    const boundedIdx = Math.max(0, Math.min(infiniteSlides.length - 1, nearestIdx));
    virtualIndexRef.current = boundedIdx;
    setActiveIndex(boundedIdx % total);

    if (snapIdleTimerRef.current !== null) {
      window.clearTimeout(snapIdleTimerRef.current);
    }
    snapIdleTimerRef.current = window.setTimeout(() => {
      if (!isProgrammaticScrollRef.current && trackRef.current) {
        const targetLeft = getSlideLeft(virtualIndexRef.current);
        if (Math.abs(trackRef.current.scrollLeft - targetLeft) > 2) {
          scrollToVirtualIndex(virtualIndexRef.current);
        }
      }
    }, 150);
  };

  const handleMobileTrackScroll = () => {
    const mobileTrack = mobileTrackRef.current;
    if (!mobileTrack || mobileTrack.clientWidth <= 0) return;
    const nextIdx = Math.round(
      mobileTrack.scrollLeft / mobileTrack.clientWidth
    );
    const bounded = Math.max(0, Math.min(total - 1, nextIdx));
    setMobileActiveIndex(bounded);
  };

  const handleStep = (delta: number) => {
    const desktopTrack = trackRef.current;
    if (desktopTrack && desktopTrack.offsetParent !== null) {
      scrollToVirtualIndex(virtualIndexRef.current + delta);
      return;
    }

    const mobileTrack = mobileTrackRef.current;
    if (!mobileTrack) return;
    const nextIdx = (mobileActiveIndex + delta + total) % total;
    const targetSlide = mobileSlideRefs.current[nextIdx];
    const targetLeft = targetSlide ? targetSlide.offsetLeft : 0;
    mobileTrack.scrollTo({
      left: targetLeft,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
    setMobileActiveIndex(nextIdx);
  };

  return (
    <section
      ref={sectionRef}
      id="case-studies"
      className="relative flex min-h-[100dvh] flex-col justify-center overflow-x-clip bg-white pt-[calc(var(--navbar-height,56px)+1rem)] pb-5 sm:pt-[calc(var(--navbar-height,72px)+1.5rem)] sm:pb-6 lg:pt-[calc(var(--navbar-height,72px)+1.5rem)] lg:pb-8"
    >
      {/* Synced Solid Dark Background while Possibilities content remains in view */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: "#181A1B" }}
        className={cn(
          "pointer-events-none absolute inset-0 z-0 transition-opacity duration-[620ms] ease-in will-change-[opacity]",
          isDarkSurface ? "opacity-100" : "opacity-0"
        )}
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-[1920px] flex-col px-4 sm:px-8 lg:px-12"
      >
        {/* Top Header Row */}
        <div className="flex shrink-0 items-center justify-between gap-4 sm:items-end">
          <h2
            className={cn(
              "max-w-2xl font-display text-[21px] font-normal leading-[1.25] tracking-[-0.01em] transition-colors duration-[620ms] ease-in sm:text-[28px] lg:text-[28px] xl:text-[30px]",
              isDarkSurface ? "text-white" : "text-[#181A1B]"
            )}
          >
            See how Univens is helping their clients.
          </h2>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous case study"
              className={cn(
                "group inline-flex h-9 w-9 items-center justify-center bg-transparent cursor-pointer transition-colors duration-[620ms] ease-in focus-visible:outline-none focus-visible:ring-2 sm:h-10 sm:w-10",
                isDarkSurface
                  ? "text-white focus-visible:ring-white"
                  : "text-[#181A1B] focus-visible:ring-[#135126]"
              )}
            >
              <ArrowLeft
                className={cn(
                  "h-4 w-4 transition-colors duration-200",
                  isDarkSurface
                    ? "group-hover:text-[#FFBB40]"
                    : "group-hover:text-[#135126]"
                )}
                strokeWidth={1.65}
              />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next case study"
              className={cn(
                "group inline-flex h-9 w-9 items-center justify-center bg-transparent cursor-pointer transition-colors duration-[620ms] ease-in focus-visible:outline-none focus-visible:ring-2 sm:h-10 sm:w-10",
                isDarkSurface
                  ? "text-white focus-visible:ring-white"
                  : "text-[#181A1B] focus-visible:ring-[#135126]"
              )}
            >
              <ArrowRight
                className={cn(
                  "h-4 w-4 transition-colors duration-200",
                  isDarkSurface
                    ? "group-hover:text-[#FFBB40]"
                    : "group-hover:text-[#135126]"
                )}
                strokeWidth={1.65}
              />
            </button>
          </div>
        </div>

        {/* MOBILE / TABLET VIEW (< lg): Single-Card-Per-View Snap Carousel Fitted to Viewport */}
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileTrackScroll}
          className="mt-4 flex w-full min-w-0 gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-5 lg:hidden"
        >
          {CASE_STUDIES.map((study, idx) => {
            const pairedRows = study.workDeliveredLeft.map((leftItem, rIdx) => ({
              left: leftItem,
              right: study.workDeliveredRight[rIdx] ?? "",
            }));

            return (
              <article
                key={study.id}
                ref={(el) => {
                  mobileSlideRefs.current[idx] = el;
                }}
                className={cn(
                  "flex w-full shrink-0 snap-center flex-col overflow-hidden rounded-[4px] border bg-white transition-colors duration-[620ms] ease-in",
                  isDarkSurface ? "border-white/25" : "border-[#D0CDD3]"
                )}
              >
                {/* Compact 7:2 cover banner */}
                <div className="relative aspect-[7/2] w-full shrink-0 overflow-hidden bg-[#181A1B] sm:aspect-[3/1]">
                  <img
                    src={study.heroImage}
                    alt={study.heroAlt}
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover ${study.heroPositionClass ?? "object-center"}`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#181A1B]/45"
                  />
                  <div className="absolute inset-0 z-10 flex items-center justify-center px-6">
                    <ClientBannerLogo variant={study.logoVariant} />
                  </div>
                </div>

                {/* Compact Engagement & Status Band */}
                <div className="flex items-start justify-between gap-3 bg-[#103018] px-4 py-2 text-white sm:px-6 sm:py-3">
                  <div className="min-w-0 flex-1">
                    <span className="block font-sans text-[10.5px] font-normal leading-tight text-[#A1B9A8] sm:text-[11px]">
                      Engagement
                    </span>
                    <span className="mt-0.5 block font-sans text-[11.5px] font-medium leading-snug text-white sm:text-[13px]">
                      {study.engagement}
                    </span>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block font-sans text-[10.5px] font-normal leading-tight text-[#A1B9A8] sm:text-[11px]">
                      Status
                    </span>
                    <span className="mt-0.5 block font-sans text-[11.5px] font-medium leading-snug text-white sm:text-[13px]">
                      {study.status}
                    </span>
                  </div>
                </div>

                {/* Compact Editorial Body Fitted to Mobile Viewport */}
                <div className="flex flex-1 flex-col bg-white px-4 pt-3 pb-3.5 sm:px-6 sm:pt-5 sm:pb-6">
                  <h3 className="font-display text-[20px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#181A1B] sm:text-[26px]">
                    {study.client}
                  </h3>

                  {study.subtitle && (
                    <p className="mt-0.5 font-sans text-[11px] font-normal text-[#666A6E] sm:text-xs">
                      {study.subtitle}
                    </p>
                  )}

                  <div className="mt-2.5 sm:mt-4">
                    <h4 className="font-sans text-[11.5px] font-semibold leading-[1.3] text-[#181A1B] sm:text-sm">
                      Challenge:
                    </h4>
                    <p className="mt-0.5 font-sans text-[12px] font-normal leading-[1.42] text-[#333638] sm:text-sm sm:leading-[1.55]">
                      {study.challenge}
                    </p>
                  </div>

                  <div className="mt-2 sm:mt-3.5">
                    <h4 className="font-sans text-[11.5px] font-semibold leading-[1.3] text-[#181A1B] sm:text-sm">
                      Our Role:
                    </h4>
                    <p className="mt-0.5 font-sans text-[12px] font-normal leading-[1.42] text-[#333638] sm:text-sm sm:leading-[1.55]">
                      {study.role}
                    </p>
                  </div>

                  <div className="mt-2.5 sm:mt-4">
                    <h4 className="font-sans text-[11.5px] font-semibold leading-[1.3] text-[#181A1B] sm:text-sm">
                      Work Delivered
                    </h4>
                    <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 sm:mt-2 sm:gap-x-6 sm:gap-y-1.5">
                      {pairedRows.map((row, idx) => (
                        <React.Fragment key={`${study.id}-mobile-row-${idx}`}>
                          <span className="min-w-0 break-words font-sans text-[11.5px] font-normal leading-[1.32] text-[#555555] sm:text-[13px]">
                            {row.left}
                          </span>
                          <span className="min-w-0 break-words font-sans text-[11.5px] font-normal leading-[1.32] text-[#555555] sm:text-[13px]">
                            {row.right}
                          </span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 sm:mt-5">
                    <div className="flex items-stretch overflow-hidden bg-[#103018]">
                      <CalloutEditorialArt
                        variant={study.calloutVariant}
                        idSuffix={`${study.id}-mobile`}
                        compactMobile
                      />
                      <div className="flex flex-1 items-center px-3 py-2 sm:px-4 sm:py-3">
                        <p className="font-sans text-[11.5px] font-normal leading-[1.38] text-white/95 sm:text-xs sm:leading-[1.5]">
                          {study.summaryQuote}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* DESKTOP VIEW (>= lg): Sleek Enterprise Dossier Infinite-Scroll Carousel */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Client case studies"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              handleStep(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              handleStep(1);
            }
          }}
          className="hidden lg:mt-5 lg:flex lg:flex-col xl:mt-6"
        >
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className={cn(
              "relative flex w-full overflow-x-auto rounded-[4px] border bg-white transition-colors duration-[620ms] ease-in [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:min-h-[420px] xl:min-h-[456px]",
              isDarkSurface ? "border-white/25" : "border-[#D0CDD3]"
            )}
          >
            {infiniteSlides.map((study, vIdx) => {
              const copyIdx = Math.floor(vIdx / total);
              const isCenterActive =
                copyIdx === 1 && vIdx % total === activeIndex;
              const deliverables = [
                ...study.workDeliveredLeft,
                ...study.workDeliveredRight,
              ];

              return (
                <article
                  key={`copy-${copyIdx}-${study.id}`}
                  ref={(el) => {
                    slideRefs.current[vIdx] = el;
                  }}
                  aria-hidden={!isCenterActive}
                  className="grid h-full w-full shrink-0 grid-cols-12 overflow-hidden bg-white"
                >
                  {/* Left Dossier Column: Sleek 3:1 Image + Client Header + Engagement Ledger + Takeaway */}
                  <div className="col-span-5 flex min-h-0 flex-col justify-between border-r border-[#D0CDD3]/70 bg-white p-6 xl:p-7">
                    <div className="space-y-4">
                      {/* Crisp 3:1 Image Frame */}
                      <div className="relative aspect-[3/1] w-full shrink-0 overflow-hidden rounded-[2px] bg-[#181A1B]">
                        <img
                          src={study.heroImage}
                          alt={study.heroAlt}
                          loading="lazy"
                          decoding="async"
                          className={`absolute inset-0 h-full w-full object-cover ${study.heroPositionClass ?? "object-center"}`}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[#181A1B]/45"
                        />
                        <div className="absolute inset-0 z-10 flex items-center justify-center px-6">
                          <ClientBannerLogo variant={study.logoVariant} />
                        </div>
                      </div>

                      {/* Client Identity & Unboxed Metadata */}
                      <div>
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#181A1B] xl:text-[26px]">
                            {study.client}
                          </h3>
                          <span className="font-sans text-[11px] font-medium tracking-[0.02em] text-[#135126] whitespace-nowrap">
                            {study.strength}
                          </span>
                        </div>
                        {study.subtitle && (
                          <p className="mt-1 font-sans text-xs font-normal text-[#555555]">
                            {study.subtitle}
                          </p>
                        )}
                      </div>

                      {/* Sleek Hairline Engagement & Status Ledger */}
                      <div className="grid grid-cols-2 divide-x divide-[#D0CDD3]/70 border-y border-[#D0CDD3]/70 py-2.5">
                        <div className="pr-3">
                          <span className="block font-sans text-[11px] font-normal text-[#555555]">
                            Engagement
                          </span>
                          <span className="mt-0.5 block font-sans text-[12.5px] font-medium leading-snug text-[#181A1B] xl:text-[13px]">
                            {study.engagement}
                          </span>
                        </div>
                        <div className="pl-4">
                          <span className="block font-sans text-[11px] font-normal text-[#555555]">
                            Status
                          </span>
                          <span className="mt-0.5 block font-sans text-[12.5px] font-medium leading-snug text-[#135126] tabular-nums xl:text-[13px]">
                            {study.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Grounded Executive Takeaway */}
                    <div className="mt-4 flex items-stretch overflow-hidden rounded-[2px] bg-[#103018]">
                      <CalloutEditorialArt
                        variant={study.calloutVariant}
                        idSuffix={`${study.id}-copy-${copyIdx}-desktop`}
                        compactMobile
                      />
                      <div className="flex flex-1 items-center px-4 py-2.5 xl:py-3">
                        <p className="font-sans text-[11.5px] font-normal leading-[1.48] text-white/95 xl:text-xs">
                          {study.summaryQuote}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Execution Column: Clean Editorial Narrative + Structured Deliverable Matrix */}
                  <div className="col-span-7 flex min-h-0 flex-col justify-between bg-white p-6 xl:p-8">
                    <div className="grid grid-cols-1 gap-5 xl:gap-6">
                      <div className="grid grid-cols-12 gap-4 border-b border-[#D0CDD3]/65 pb-4 xl:pb-5">
                        <div className="col-span-3">
                          <h4 className="font-sans text-xs font-semibold tracking-[0.01em] text-[#181A1B] xl:text-[13px]">
                            Challenge
                          </h4>
                        </div>
                        <div className="col-span-9">
                          <p className="font-sans text-[13px] font-normal leading-[1.6] text-[#333638] xl:text-[14px]">
                            {study.challenge}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-12 gap-4 border-b border-[#D0CDD3]/65 pb-4 xl:pb-5">
                        <div className="col-span-3">
                          <h4 className="font-sans text-xs font-semibold tracking-[0.01em] text-[#181A1B] xl:text-[13px]">
                            Our Role
                          </h4>
                        </div>
                        <div className="col-span-9">
                          <p className="font-sans text-[13px] font-normal leading-[1.6] text-[#333638] xl:text-[14px]">
                            {study.role}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Structured Work Delivered Matrix */}
                    <div className="pt-4">
                      <div className="flex items-baseline justify-between">
                        <h4 className="font-sans text-xs font-semibold tracking-[0.01em] text-[#181A1B] xl:text-[13px]">
                          Work Delivered
                        </h4>
                        <span className="font-sans text-[11px] font-normal text-[#555555] tabular-nums">
                          {deliverables.length} workstreams
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2.5">
                        {deliverables.map((item) => (
                          <div
                            key={`${study.id}-copy-${copyIdx}-deliv-${item}`}
                            className="flex items-center gap-2.5 border-b border-[#D0CDD3]/45 pb-2"
                          >
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 bg-[#135126]"
                            />
                            <span className="font-sans text-[12.5px] font-medium leading-tight text-[#181A1B] xl:text-[13.5px]">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
};
