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
import { TESTIMONIALS } from "../data/univensData";

const AUTO_ADVANCE_MS = 6000;

const solveSoothingGlideEase = (t: number) => {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3.2);
};

const TestimonialCompanyLogos: React.FC<{
  testimonialId: string;
  organization: string;
}> = ({ testimonialId, organization }) => {
  if (testimonialId === "spruce-testimonial") {
    return (
      <div
        aria-label={organization}
        className="flex shrink-0 items-center justify-end gap-2.5 select-none sm:gap-5"
      >
        <div className="flex flex-col leading-none">
          <span className="font-serif text-[10.5px] font-semibold tracking-[0.07em] uppercase text-[#181A1B] sm:text-[13px]">
            SPRUCE
          </span>
          <span className="mt-0.5 self-end font-sans text-[8px] font-normal tracking-[0.02em] text-[#555555] sm:text-[9.5px]">
            Lifeskills
          </span>
        </div>
        <span aria-hidden="true" className="h-4 w-px bg-[#D0CDD3] sm:h-5" />
        <div className="flex flex-col leading-none">
          <span className="font-serif text-[10.5px] font-semibold tracking-[0.07em] uppercase text-[#181A1B] sm:text-[13px]">
            SPRUCE
          </span>
          <span className="mt-0.5 self-end font-sans text-[8px] font-normal tracking-[0.02em] text-[#555555] sm:text-[9.5px]">
            Academia
          </span>
        </div>
      </div>
    );
  }

  if (testimonialId === "zesh-testimonial") {
    return (
      <div
        aria-label={organization}
        className="flex shrink-0 items-center justify-end gap-2 select-none sm:gap-5"
      >
        <span className="font-display text-[9.5px] tracking-[0.06em] uppercase text-[#181A1B] whitespace-nowrap sm:text-[12px] sm:tracking-[0.08em]">
          <span className="font-semibold">ZESH</span>{" "}
          <span className="font-light text-[#555555]">AGENCY</span>
        </span>
        <span aria-hidden="true" className="h-3.5 w-px bg-[#D0CDD3] sm:h-4" />
        <span className="font-display text-[9.5px] tracking-[0.06em] uppercase text-[#181A1B] whitespace-nowrap sm:text-[12px] sm:tracking-[0.08em]">
          <span className="font-semibold">ZESH</span>{" "}
          <span className="font-light text-[#555555]">CARBON</span>
        </span>
      </div>
    );
  }

  if (testimonialId === "infound-testimonial") {
    return (
      <div
        aria-label={organization}
        className="inline-flex shrink-0 items-center gap-1.5 select-none sm:gap-2"
      >
        <span
          aria-hidden="true"
          className="relative flex h-3 w-3 items-center justify-center rounded-[2px] border-[1.6px] border-[#181A1B] sm:h-3.5 sm:w-3.5 sm:border-[1.75px]"
        >
          <span className="h-1 w-1 bg-[#135126]" />
        </span>
        <span className="font-display text-[13px] font-semibold tracking-[-0.02em] text-[#181A1B] whitespace-nowrap sm:text-[15px]">
          Infound
        </span>
      </div>
    );
  }

  if (testimonialId === "okpharma-testimonial") {
    return (
      <div
        aria-label={organization}
        className="inline-flex shrink-0 items-center gap-1.5 select-none sm:gap-2"
      >
        <span
          aria-hidden="true"
          className="relative flex h-3 w-3 items-center justify-center sm:h-3.5 sm:w-3.5"
        >
          <span className="absolute h-2.5 w-[1.6px] bg-[#135126] sm:h-3 sm:w-[1.75px]" />
          <span className="absolute h-[1.6px] w-2.5 bg-[#135126] sm:h-[1.75px] sm:w-3" />
        </span>
        <span className="font-display text-[13px] tracking-[-0.02em] text-[#181A1B] whitespace-nowrap sm:text-[15px]">
          <span className="font-semibold text-[#135126]">Ok</span>
          <span className="font-medium">Pharma</span>
        </span>
      </div>
    );
  }

  if (testimonialId === "bookstaken-testimonial") {
    return (
      <div
        aria-label={organization}
        className="inline-flex shrink-0 items-center gap-1.5 select-none sm:gap-2"
      >
        <span
          aria-hidden="true"
          className="flex h-3 items-end gap-[2px] sm:h-3.5"
        >
          <span className="h-3 w-[1.75px] bg-[#181A1B] sm:h-3.5 sm:w-[2px]" />
          <span className="h-2 w-[1.75px] bg-[#555555] sm:h-2.5 sm:w-[2px]" />
          <span className="h-3 w-[1.75px] bg-[#181A1B] sm:h-3.5 sm:w-[2px]" />
        </span>
        <span className="font-serif text-[13px] font-semibold tracking-[-0.01em] text-[#181A1B] whitespace-nowrap sm:text-[15px]">
          Bookstaken
        </span>
      </div>
    );
  }

  return (
    <div
      aria-label={organization}
      className="inline-flex shrink-0 items-center gap-1.5 select-none sm:gap-2"
    >
      <span
        aria-hidden="true"
        className="relative flex h-3 w-3 items-center justify-center rounded-full border-[1.6px] border-[#181A1B] sm:h-3.5 sm:w-3.5 sm:border-[1.75px]"
      >
        <span className="h-1 w-1 rounded-full bg-[#135126]" />
      </span>
      <span className="font-display text-[12.5px] font-medium tracking-[0.01em] text-[#181A1B] whitespace-nowrap sm:text-[14px]">
        Cycle Sync
      </span>
    </div>
  );
};

export const TestimonialsSection: React.FC = () => {
  const total = TESTIMONIALS.length;
  const infiniteSlides = useMemo(
    () => [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS],
    []
  );

  const shouldReduceMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const virtualIndexRef = useRef(total);
  const rafRef = useRef<number | null>(null);
  const snapIdleTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const isPausedRef = useRef(false);
  const isInViewRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>(
    {}
  );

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

      const prefersReduced =
        shouldReduceMotion ||
        (typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      if (prefersReduced) {
        track.scrollLeft = targetLeft;
        normalizeIntoCenterSet(vIdx);
        return;
      }

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      isProgrammaticScrollRef.current = true;
      track.style.scrollSnapType = "none";
      virtualIndexRef.current = vIdx;
      setActiveIndex(vIdx % total);

      const duration = Math.min(
        760,
        Math.max(480, Math.round(440 + Math.abs(distance) * 0.2))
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
          track.style.scrollSnapType = "x mandatory";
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

  const scheduleAutoAdvance = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    if (shouldReduceMotion) return;

    autoTimerRef.current = window.setInterval(() => {
      if (isPausedRef.current || !isInViewRef.current) return;
      if (isProgrammaticScrollRef.current) return;
      scrollToVirtualIndex(virtualIndexRef.current + 1);
    }, AUTO_ADVANCE_MS);
  }, [scrollToVirtualIndex, shouldReduceMotion]);

  // Synchronously land on first card of the center copy on mount
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollLeft = getSlideLeft(total);
    virtualIndexRef.current = total;
  }, [getSlideLeft, total]);

  // Re-align slide on resize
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

  // Track section visibility & manage auto-advance lifecycle
  useEffect(() => {
    const sectionEl = sectionRef.current;
    let observer: IntersectionObserver | undefined;

    if (sectionEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isInViewRef.current = Boolean(entry && entry.isIntersecting);
        },
        { threshold: 0.25 }
      );
      observer.observe(sectionEl);
    } else {
      isInViewRef.current = true;
    }

    scheduleAutoAdvance();

    return () => {
      observer?.disconnect();
      if (autoTimerRef.current !== null) {
        window.clearInterval(autoTimerRef.current);
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (snapIdleTimerRef.current !== null) {
        window.clearTimeout(snapIdleTimerRef.current);
      }
    };
  }, [scheduleAutoAdvance]);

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

    // Reset auto-change timer cleanly after user finger/trackpad swipe
    scheduleAutoAdvance();

    if (snapIdleTimerRef.current !== null) {
      window.clearTimeout(snapIdleTimerRef.current);
    }
    snapIdleTimerRef.current = window.setTimeout(() => {
      if (!isProgrammaticScrollRef.current && trackRef.current) {
        normalizeIntoCenterSet(virtualIndexRef.current);
      }
    }, 160);
  };

  const handleStep = (delta: number) => {
    scrollToVirtualIndex(virtualIndexRef.current + delta);
    scheduleAutoAdvance();
  };

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="flex min-h-[100dvh] flex-col justify-center overflow-x-clip bg-white pt-[calc(var(--navbar-height,56px)+1.75rem)] pb-8 sm:pt-[calc(var(--navbar-height,72px)+2.25rem)] sm:pb-10"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Client leadership testimonials"
        onMouseEnter={() => {
          isPausedRef.current = true;
        }}
        onMouseLeave={() => {
          isPausedRef.current = false;
        }}
        onFocus={() => {
          isPausedRef.current = true;
        }}
        onBlur={() => {
          isPausedRef.current = false;
        }}
        onTouchStart={() => {
          isPausedRef.current = true;
        }}
        onTouchEnd={() => {
          isPausedRef.current = false;
          scheduleAutoAdvance();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            handleStep(-1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            handleStep(1);
          }
        }}
        className="mx-auto w-full max-w-[1920px] px-4 sm:px-8 lg:px-12"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left Column: Title aligned with page left gutter & FAQ heading below */}
          <div className="flex min-w-0 items-center justify-between gap-4 lg:col-span-4 lg:block">
            <h2 className="font-display text-[22px] font-normal leading-[1.3] tracking-[-0.01em] text-[#181A1B] sm:text-[28px] lg:text-[30px]">
              Testimonials
            </h2>

            {/* Mobile Controls aligned with page right gutter (< lg) */}
            <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous client testimonial"
                className="group inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-transparent text-[#181A1B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
              >
                <ArrowLeft
                  className="h-4 w-4 transition-colors duration-200 group-hover:text-[#135126]"
                  strokeWidth={1.65}
                />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next client testimonial"
                className="group inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-transparent text-[#181A1B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
              >
                <ArrowRight
                  className="h-4 w-4 transition-colors duration-200 group-hover:text-[#135126]"
                  strokeWidth={1.65}
                />
              </button>
            </div>
          </div>

          {/* Right Column: Narrowed Reading Stage aligned with page right gutter */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            {/* Desktop Controls aligned with page right gutter (>= lg) */}
            <div className="hidden items-center justify-end gap-1.5 pb-4 lg:flex">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous client testimonial"
                className="group inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-transparent text-[#181A1B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
              >
                <ArrowLeft
                  className="h-4 w-4 transition-colors duration-200 group-hover:text-[#135126]"
                  strokeWidth={1.65}
                />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next client testimonial"
                className="group inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-transparent text-[#181A1B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
              >
                <ArrowRight
                  className="h-4 w-4 transition-colors duration-200 group-hover:text-[#135126]"
                  strokeWidth={1.65}
                />
              </button>
            </div>

            {/* Finger-Scrollable Horizontal Editorial Track */}
            <div
              ref={trackRef}
              onScroll={handleTrackScroll}
              aria-live="polite"
              className="flex w-full overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {infiniteSlides.map((item, vIdx) => {
                const copyIdx = Math.floor(vIdx / total);
                const isCenterActive =
                  copyIdx === 1 && vIdx % total === activeIndex;

                return (
                  <div
                    key={`copy-${copyIdx}-${item.id}`}
                    ref={(el) => {
                      slideRefs.current[vIdx] = el;
                    }}
                    aria-hidden={!isCenterActive}
                    className="w-full shrink-0 snap-center"
                  >
                    <p className="mb-5 font-sans text-xs font-medium tracking-[0.01em] text-[#135126] sm:mb-6 sm:text-[13px]">
                      {item.outcomeValue}
                    </p>

                    <blockquote className="font-display text-[20px] font-normal leading-[1.48] tracking-[-0.015em] text-[#181A1B] sm:text-[24px] lg:text-[25px]">
                      “{item.quote}”
                    </blockquote>

                    <div className="mt-9 flex flex-wrap items-center justify-between gap-x-3 gap-y-3 border-t border-[#D0CDD3]/65 pt-6 sm:mt-12 sm:flex-nowrap sm:gap-6 sm:pt-7">
                      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[4px] bg-[#103018] ring-1 ring-[#D0CDD3]/80 sm:h-12 sm:w-12">
                          {!failedAvatars[item.id] ? (
                            <img
                              src={item.avatarSrc}
                              alt={`${item.author}, ${item.role}`}
                              referrerPolicy="no-referrer"
                              draggable={false}
                              onError={() =>
                                setFailedAvatars((prev) => ({
                                  ...prev,
                                  [item.id]: true,
                                }))
                              }
                              className="h-full w-full object-cover object-[50%_20%]"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="flex h-full w-full items-center justify-center font-display text-xs font-medium tracking-[0.04em] text-white"
                            >
                              {item.initials}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-display text-[13.5px] font-semibold leading-tight tracking-[-0.01em] text-[#181A1B] sm:text-base">
                            {item.author}
                          </p>
                          <p className="mt-1 truncate font-sans text-[11.5px] font-normal text-[#555555] sm:text-[13px]">
                            {item.role}
                          </p>
                        </div>
                      </div>

                      <TestimonialCompanyLogos
                        testimonialId={item.id}
                        organization={item.organization}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
