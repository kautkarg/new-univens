import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Clock,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  CORE_STRENGTHS,
  DESKTOP_HERO_SLIDES,
  HomeSection,
} from "../data/univensData";
import { cn } from "../lib/utils";
import { UnivensLogo } from "./UnivensLogo";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";

interface NavbarProps {
  activeSection: HomeSection;
  activeOfferingId?: string | null;
  onNavigate: (section: HomeSection, offeringId?: string) => void;
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string
  ) => void;
}

const NAV_LINKS: { label: string; route: HomeSection }[] = [
  { label: "Home", route: "home" },
  { label: "About Us", route: "about" },
  { label: "Offerings", route: "offerings" },
  { label: "Possibilities", route: "possibilities" },
  { label: "Case Studies", route: "case-studies" },
];

const MOBILE_NAV_ITEMS: {
  label: string;
  route: HomeSection;
}[] = [
  { label: "Home", route: "home" },
  { label: "About Us", route: "about" },
  { label: "Offerings", route: "offerings" },
  { label: "Possibilities", route: "possibilities" },
  { label: "Case Studies", route: "case-studies" },
  { label: "Contact", route: "contact" },
];

interface CoverVideoLayerProps {
  src: string;
  poster: string;
  positionClass: string;
  isActive: boolean;
  shouldLoop: boolean;
  onVideoEnded: () => void;
}

const CoverVideoLayer: React.FC<CoverVideoLayerProps> = ({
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
      // Ignore seek errors before metadata loads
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
      preload="metadata"
      aria-hidden="true"
      onEnded={() => {
        if (isActive && !shouldLoop) {
          onVideoEnded();
        }
      }}
      className={cn(
        "absolute inset-0 h-full w-full scale-105 object-cover",
        positionClass
      )}
    />
  );
};

function formatIndiaTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    const istDate = new Date(Date.now() + 330 * 60 * 1000);
    const hh = String(istDate.getUTCHours()).padStart(2, "0");
    const mm = String(istDate.getUTCMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  activeOfferingId,
  onNavigate,
  onOpenBrief,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [showGlassBackdrop, setShowGlassBackdrop] = useState(false);
  const [localTime, setLocalTime] = useState<string>(formatIndiaTime);
  const [previewStrengthId, setPreviewStrengthId] = useState<string>(
    activeOfferingId || CORE_STRENGTHS[0].id
  );
  const [{ activeSlide: coverSlide, prevSlide: prevCoverSlide }, setCoverSlide] =
    useState<{ activeSlide: number; prevSlide: number | null }>({
      activeSlide: 0,
      prevSlide: null,
    });

  const [drawerDragY, setDrawerDragY] = useState(0);
  const [isDraggingDrawer, setIsDraggingDrawer] = useState(false);
  const [isDismissingDrawer, setIsDismissingDrawer] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const dismissTimerRef = useRef<number | null>(null);
  const suppressCoverClickRef = useRef(false);
  const dragSessionRef = useRef<{
    pointerId: number;
    startY: number;
    lastY: number;
    lastTime: number;
    velocityY: number;
    hasMoved: boolean;
  } | null>(null);

  useEffect(() => {
    if (activeOfferingId) {
      setPreviewStrengthId(activeOfferingId);
    }
  }, [activeOfferingId]);

  useEffect(() => {
    if (!mobileOpen) {
      if (dismissTimerRef.current) {
        window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
      dragSessionRef.current = null;
      suppressCoverClickRef.current = false;
      setDrawerDragY(0);
      setIsDraggingDrawer(false);
      setIsDismissingDrawer(false);
    }
  }, [mobileOpen]);

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current) {
        window.clearTimeout(dismissTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setLocalTime(formatIndiaTime());
    const interval = window.setInterval(() => {
      setLocalTime(formatIndiaTime());
    }, 5000);
    return () => window.clearInterval(interval);
  }, []);

  const advanceCoverSlide = React.useCallback(() => {
    if (DESKTOP_HERO_SLIDES.length <= 1) return;
    setCoverSlide((prev) => ({
      activeSlide: (prev.activeSlide + 1) % DESKTOP_HERO_SLIDES.length,
      prevSlide: prev.activeSlide,
    }));
  }, []);

  useEffect(() => {
    if (DESKTOP_HERO_SLIDES.length <= 1) return;
    const currentCover = DESKTOP_HERO_SLIDES[coverSlide];
    const timeoutMs = currentCover?.videoSrc ? 24000 : 7500;
    const timer = window.setTimeout(advanceCoverSlide, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [coverSlide, advanceCoverSlide]);

  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    const updateNavbarHeight = () => {
      const nextHeight = Math.round(headerEl.getBoundingClientRect().height);
      if (nextHeight > 0) {
        document.documentElement.style.setProperty(
          "--navbar-height",
          `${nextHeight}px`
        );
      }
    };

    updateNavbarHeight();

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateNavbarHeight);
      resizeObserver.observe(headerEl);
    }

    window.addEventListener("resize", updateNavbarHeight, { passive: true });
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateNavbarHeight);
    };
  }, []);

  useEffect(() => {
    let rafId: number | null = null;

    const updateBackdropVisibility = () => {
      const heroEl = document.querySelector<HTMLElement>("[data-hero-section]");
      if (!heroEl) {
        setShowGlassBackdrop(window.scrollY >= window.innerHeight * 0.5);
        return;
      }

      const rect = heroEl.getBoundingClientRect();
      const heroScrolledUp = -rect.top;
      setShowGlassBackdrop(
        rect.height > 0 && heroScrolledUp >= rect.height * 0.5
      );
    };

    const scheduleCheck = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateBackdropVisibility();
      });
    };

    updateBackdropVisibility();
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inHeader = headerRef.current?.contains(target);
      const inMega = megaMenuRef.current?.contains(target);
      if (!inHeader && !inMega) {
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const openMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaOpen(true);
  };

  const scheduleCloseMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 180);
  };

  const handleLinkClick = (section: HomeSection, offeringId?: string) => {
    setMegaOpen(false);
    setMobileOpen(false);
    onNavigate(section, offeringId);
  };

  const handleOfferingSelect = (strengthId: string | null) => {
    setMegaOpen(false);
    setMobileOpen(false);
    onNavigate("offerings", strengthId ?? undefined);
  };

  const handleCoverPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDismissingDrawer) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    suppressCoverClickRef.current = false;
    dragSessionRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocityY: 0,
      hasMoved: false,
    };
  };

  const handleCoverPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || e.pointerId !== session.pointerId || isDismissingDrawer) {
      return;
    }

    const totalDy = e.clientY - session.startY;
    if (!session.hasMoved) {
      if (Math.abs(totalDy) < 6) return;
      if (totalDy <= 0) {
        dragSessionRef.current = null;
        return;
      }
      session.hasMoved = true;
      suppressCoverClickRef.current = true;
      setIsDraggingDrawer(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on synthetic pointer events
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - session.lastTime);
    const instantVelocity = (e.clientY - session.lastY) / dt;
    session.velocityY = session.velocityY * 0.4 + instantVelocity * 0.6;
    session.lastY = e.clientY;
    session.lastTime = now;

    setDrawerDragY(Math.max(0, totalDy));
  };

  const finishCoverDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || e.pointerId !== session.pointerId) return;

    const totalDy = Math.max(0, e.clientY - session.startY);
    const shouldClose =
      session.hasMoved &&
      (totalDy > 85 || (totalDy > 28 && session.velocityY > 0.32));

    if (session.hasMoved) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release failures
      }
      window.setTimeout(() => {
        suppressCoverClickRef.current = false;
      }, 60);
    }

    dragSessionRef.current = null;
    setIsDraggingDrawer(false);

    if (shouldClose) {
      const targetHeight = mobileDrawerRef.current?.offsetHeight ?? 620;
      setIsDismissingDrawer(true);
      setDrawerDragY(targetHeight + 24);
      dismissTimerRef.current = window.setTimeout(() => {
        dismissTimerRef.current = null;
        setMobileOpen(false);
      }, 220);
    } else {
      setDrawerDragY(0);
    }
  };

  const handleCoverClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressCoverClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressCoverClickRef.current = false;
    }
  };

  const previewStrength =
    CORE_STRENGTHS.find((s) => s.id === previewStrengthId) ?? CORE_STRENGTHS[0];

  const renderOfferingsTrigger = () => {
    const isActive = activeSection === "offerings";
    return (
      <div
        key="offerings"
        onMouseEnter={openMegaMenu}
        onMouseLeave={scheduleCloseMegaMenu}
        className="relative inline-flex h-14 md:h-[72px] items-center"
      >
        <a
          href="#offerings"
          aria-current={isActive ? "page" : undefined}
          aria-expanded={megaOpen}
          aria-haspopup="true"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              openMegaMenu();
            }
          }}
          onClick={(e) => {
            e.preventDefault();
            if (!megaOpen) {
              openMegaMenu();
            } else {
              handleLinkClick("offerings");
            }
          }}
          className={cn(
            "group relative inline-flex min-h-[40px] items-center gap-1 py-1.5 rounded-[4px] text-[13.5px] lg:text-[14px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2",
            showGlassBackdrop
              ? "focus-visible:ring-[#15293A]"
              : "focus-visible:ring-white",
            showGlassBackdrop
              ? isActive || megaOpen
                ? "font-semibold text-[#15293A]"
                : "font-medium text-[#284054] hover:text-[#15293A]"
              : isActive || megaOpen
                ? "font-semibold text-white"
                : "font-medium text-white/85 hover:text-white"
          )}
        >
          <span>Offerings</span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 opacity-80 transition-transform duration-200",
              megaOpen && "rotate-180 opacity-100"
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-1 h-[1.5px] origin-left transition-[transform,background-color] duration-250 ease-out",
              showGlassBackdrop ? "bg-[#135126]" : "bg-white",
              isActive || megaOpen
                ? "scale-x-100"
                : "scale-x-0 group-hover:scale-x-100"
            )}
          />
        </a>
      </div>
    );
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-40 w-full bg-transparent"
      >
        {/* White frosted-glass backdrop: hidden until 50% of Hero section scrolls up */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 border-b border-[#15293A]/12 bg-white/92 backdrop-blur-2xl backdrop-saturate-[160%] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.98),0_12px_32px_-12px_rgba(21,41,58,0.12)] transition-opacity duration-500 ease-[cubic-bezier(0.45,0,0.25,1)]",
            showGlassBackdrop ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/30 to-white/10" />
        </div>

        <div className="relative z-10 mx-auto flex h-14 md:h-[72px] w-full max-w-[1920px] items-center justify-between gap-8 px-4 sm:px-6 md:px-8 lg:px-10">
          {/* Left Zone: Clean wordmark + left-aligned editorial nav links */}
          <div className="flex items-center gap-10 lg:gap-16 xl:gap-20 min-w-0">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("home");
              }}
              className={cn(
                "inline-flex min-h-[40px] items-center rounded-[4px] py-1 whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-85 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2",
                showGlassBackdrop
                  ? "focus-visible:ring-[#15293A]"
                  : "focus-visible:ring-white"
              )}
              aria-label="Univens Home"
            >
              <UnivensLogo
                variant="topbar"
                surface={showGlassBackdrop ? "light" : "dark"}
                hideMarkOnMobile
              />
            </a>

            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-6 lg:gap-7"
            >
              {NAV_LINKS.map((item) => {
                if (item.route === "offerings") {
                  return renderOfferingsTrigger();
                }
                const isActive = activeSection === item.route;
                return (
                  <a
                    key={item.route}
                    href={`#${item.route}`}
                    aria-current={isActive ? "page" : undefined}
                    onMouseEnter={scheduleCloseMegaMenu}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.route);
                    }}
                    className={cn(
                      "group relative inline-flex min-h-[40px] items-center py-1.5 rounded-[4px] text-[13.5px] lg:text-[14px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2",
                      showGlassBackdrop
                        ? "focus-visible:ring-[#15293A]"
                        : "focus-visible:ring-white",
                      showGlassBackdrop
                        ? isActive
                          ? "font-semibold text-[#15293A]"
                          : "font-medium text-[#284054] hover:text-[#15293A]"
                        : isActive
                          ? "font-semibold text-white"
                          : "font-medium text-white/85 hover:text-white"
                    )}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-x-0 bottom-1 h-[1.5px] origin-left transition-[transform,background-color] duration-250 ease-out",
                        showGlassBackdrop ? "bg-[#135126]" : "bg-white",
                        isActive
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Right Zone: Quiet live India (IST) timestamp + crisp underlined action CTA + mobile drawer trigger */}
          <div className="flex items-center gap-6 lg:gap-10 xl:gap-14 shrink-0">
            <div
              title="Indian Standard Time (UTC+05:30)"
              aria-label={`India local time ${localTime} IST`}
              className={cn(
                "hidden lg:inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.005em] whitespace-nowrap select-none transition-colors duration-300",
                showGlassBackdrop ? "text-[#284054]" : "text-white/85"
              )}
            >
              <Clock
                className="h-3.5 w-3.5 shrink-0 opacity-85"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>India</span>
              <span className="tabular-nums">{localTime}</span>
              <span>IST</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setMegaOpen(false);
                onOpenBrief("brief");
              }}
              className={cn(
                "group hidden md:inline-flex min-h-[40px] items-center rounded-[4px] py-1.5 text-[13.5px] lg:text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2",
                showGlassBackdrop
                  ? "text-[#15293A] hover:text-[#135126] focus-visible:ring-[#15293A]"
                  : "text-white hover:text-[#FFE27A] focus-visible:ring-white"
              )}
            >
              <span
                className={cn(
                  "border-b-[1.5px] pb-[2px] transition-colors duration-300",
                  showGlassBackdrop
                    ? "border-[#15293A]/80 group-hover:border-[#135126]"
                    : "border-white/85 group-hover:border-[#FFE27A]"
                )}
              >
                Explore Possibilities
              </span>
            </button>

            <div className="flex items-center gap-4 md:hidden">
              <button
                type="button"
                onClick={() => onOpenBrief("brief")}
                className={cn(
                  "inline-flex min-h-[40px] items-center rounded-[4px] py-1 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-[color,opacity,transform] duration-300 hover:opacity-85 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2",
                  showGlassBackdrop
                    ? "text-[#15293A] focus-visible:ring-[#15293A]"
                    : "text-white focus-visible:ring-white"
                )}
              >
                <span
                  className={cn(
                    "border-b-[1.5px] pb-[1px] transition-colors duration-300",
                    showGlassBackdrop ? "border-[#15293A]/80" : "border-white/85"
                  )}
                >
                  Explore Possibilities
                </span>
              </button>

              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open navigation menu"
                    className={cn(
                      "-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-[4px] bg-transparent transition-[color,opacity,transform] duration-300 hover:opacity-75 active:scale-[0.96] cursor-pointer focus-visible:outline-none focus-visible:ring-2",
                      showGlassBackdrop
                        ? "text-[#15293A] focus-visible:ring-[#15293A]"
                        : "text-white focus-visible:ring-white"
                    )}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="h-5 w-5"
                    >
                      <path
                        d="M4 8.5H20M10 15.5H20"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </SheetTrigger>
                <SheetContent
                  ref={mobileDrawerRef}
                  side="bottom"
                  hideCloseButton
                  overlayClassName="bg-[#15293A]/30 backdrop-blur-[2px]"
                  style={
                    isDraggingDrawer || isDismissingDrawer || drawerDragY > 0
                      ? {
                          transform: `translate3d(0, ${drawerDragY}px, 0)`,
                          transition: isDraggingDrawer
                            ? "none"
                            : isDismissingDrawer
                              ? "transform 220ms cubic-bezier(0.32, 0, 0.67, 0)"
                              : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }
                      : undefined
                  }
                  className="inset-x-2.5 flex min-h-[68dvh] flex-col gap-0 overflow-y-auto rounded-t-[6px] rounded-b-none border border-b-0 border-[#15293A]/12 bg-white p-0 text-[#15293A] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.98),0_-18px_48px_-12px_rgba(21,41,58,0.18)] md:hidden"
                >
                  <SheetTitle className="sr-only">
                    Univens Mobile Navigation
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Browse Univens offerings, homepage sections, and capability blueprints.
                  </SheetDescription>

                  {/* Top Full-Bleed Desktop Slideshow Cover Banner with Frosted Glass & Slide-Down Close Gesture */}
                  <div
                    onPointerDown={handleCoverPointerDown}
                    onPointerMove={handleCoverPointerMove}
                    onPointerUp={finishCoverDrag}
                    onPointerCancel={finishCoverDrag}
                    onClickCapture={handleCoverClickCapture}
                    className="relative flex h-[95px] w-full shrink-0 touch-none select-none flex-col justify-between overflow-hidden rounded-t-[6px] border-b border-[#15293A]/12 bg-[#1B262C] px-5 pt-2.5 pb-3.5 cursor-grab active:cursor-grabbing"
                  >
                    {/* Continuous Lap-Dissolve Desktop Hero Slideshow */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
                      {DESKTOP_HERO_SLIDES.map((slide, idx) => {
                        const isActive = idx === coverSlide;
                        const isPrev = idx === prevCoverSlide;
                        const isVisible = isActive || isPrev;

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
                              "absolute inset-0 overflow-hidden will-change-[opacity]",
                              isActive ? "z-[2]" : isPrev ? "z-[1]" : "z-0"
                            )}
                          >
                            <img
                              src={slide.src}
                              alt=""
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={cn(
                                "h-full w-full scale-105 object-cover",
                                slide.positionClass
                              )}
                            />
                            {slide.videoSrc && (
                              <CoverVideoLayer
                                key={slide.videoSrc}
                                src={slide.videoSrc}
                                poster={slide.src}
                                positionClass={slide.positionClass}
                                isActive={isActive}
                                shouldLoop={DESKTOP_HERO_SLIDES.length <= 1}
                                onVideoEnded={advanceCoverSlide}
                              />
                            )}
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Subtle Frosted Glass Veil — keeps photography recognizable with crisp text contrast */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-[3] bg-[#0F202E]/18 backdrop-blur-[2.5px] backdrop-saturate-[115%] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.34)]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-[4] bg-gradient-to-b from-black/[0.16] via-black/[0.10] to-[#0A1824]/[0.48]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-px bg-white/30"
                    />

                    {/* Top Row: Subtle Dismiss Action */}
                    <div className="relative z-10 flex items-center justify-end">
                      <SheetClose
                        aria-label="Close navigation menu"
                        className="-mr-1.5 inline-flex h-7 w-7 items-center justify-center rounded-[4px] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <X className="h-4 w-4" strokeWidth={2} />
                      </SheetClose>
                    </div>

                    {/* Bottom Letterhead Masthead Row: Logo + Title on Left, IST Timing on Right */}
                    <div className="relative z-10 flex items-end justify-between gap-3 drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
                      <button
                        type="button"
                        onClick={() => handleLinkClick("home")}
                        aria-label="Univens Home"
                        className="inline-flex items-center rounded-[4px] py-0.5 text-left transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <UnivensLogo
                          variant="horizontal"
                          surface="dark"
                          size="compact"
                        />
                      </button>

                      <div className="inline-flex shrink-0 items-center gap-1.5 pb-0.5 text-[11.5px] font-medium text-white tabular-nums whitespace-nowrap">
                        <Clock
                          className="h-3 w-3 opacity-90"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>India {localTime} IST</span>
                      </div>
                    </div>
                  </div>

                  {/* Drawer White Body — Minimal Navigation */}
                  <div className="relative z-10 flex flex-1 flex-col justify-end bg-white pt-8 pb-3">
                    <nav aria-label="Mobile Navigation" className="w-full">
                      <ul className="border-t border-[#15293A]/12 divide-y divide-[#15293A]/12">
                        {MOBILE_NAV_ITEMS.map((item) => {
                          const isActive = activeSection === item.route;
                          return (
                            <li key={item.route}>
                              <button
                                type="button"
                                onClick={() => handleLinkClick(item.route)}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                  "group flex min-h-[56px] w-full items-center justify-between px-5 py-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#15293A]",
                                  isActive
                                    ? "bg-[#F4F9F6]"
                                    : "bg-white hover:bg-[#F7FAFC]"
                                )}
                              >
                                <span
                                  className={cn(
                                    "font-display text-[15.5px] leading-tight tracking-[-0.015em] transition-colors",
                                    isActive
                                      ? "font-semibold text-[#135126]"
                                      : "font-medium text-[#15293A] group-hover:text-[#135126]"
                                  )}
                                >
                                  {item.label}
                                </span>

                                <ArrowUpRight
                                  className={cn(
                                    "h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                                    isActive
                                      ? "text-[#135126]"
                                      : "text-[#334A5C]/45 group-hover:text-[#135126]"
                                  )}
                                  strokeWidth={1.75}
                                />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Offerings Desktop Mega Menu — Floating White Frosted-Glass Editorial Drawer */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            ref={megaMenuRef}
            key="offerings-mega-menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMegaMenu}
            className="fixed left-0 right-0 top-[var(--navbar-height,72px)] z-40 hidden pt-2.5 px-4 md:block md:px-8 lg:px-10"
          >
            <div className="relative mx-auto w-full max-w-[1920px] overflow-hidden rounded-[6px] border border-[#15293A]/12 bg-white/92 text-[#15293A] backdrop-blur-2xl backdrop-saturate-[165%] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.98),0_28px_64px_-14px_rgba(21,41,58,0.20)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/75 via-white/25 to-[#EBF5FA]/40"
              />

              <div className="relative z-10 px-6 py-8 lg:px-10 lg:py-10">
                <div className="grid grid-cols-12 gap-8 lg:gap-12">
                  {/* Column 1: Core Strengths */}
                  <div className="col-span-3 flex flex-col justify-between">
                    <div>
                      <p className="mb-4 text-xs font-medium text-[#334A5C]">
                        Our core strengths
                      </p>
                      <ul className="space-y-1.5">
                        {CORE_STRENGTHS.map((pillar) => {
                          const isHovered = previewStrength.id === pillar.id;
                          const isSelectedRoute = activeOfferingId === pillar.id;
                          return (
                            <li key={pillar.id}>
                              <button
                                type="button"
                                onMouseEnter={() =>
                                  setPreviewStrengthId(pillar.id)
                                }
                                onFocus={() => setPreviewStrengthId(pillar.id)}
                                onClick={() => handleOfferingSelect(pillar.id)}
                                className={cn(
                                  "group flex w-full items-center justify-between py-1 text-left font-display text-[17px] transition-colors duration-150 cursor-pointer focus-visible:outline-none",
                                  isHovered || isSelectedRoute
                                    ? "font-semibold text-[#135126]"
                                    : "font-normal text-[#284054] hover:text-[#15293A]"
                                )}
                              >
                                <span>{pillar.name}</span>
                                <ChevronRight
                                  className={cn(
                                    "h-4 w-4 transition-all duration-150",
                                    isHovered || isSelectedRoute
                                      ? "opacity-100 translate-x-0"
                                      : "opacity-0 -translate-x-1 group-hover:opacity-65 group-hover:translate-x-0"
                                  )}
                                />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOfferingSelect(null)}
                      className="mt-6 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#15293A] transition-colors hover:text-[#135126] cursor-pointer"
                    >
                      <span>View all offerings</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Column 2: Capabilities under selected strength */}
                  <div className="col-span-5 border-l border-[#15293A]/10 pl-8">
                    <p className="font-display text-lg font-semibold text-[#15293A]">
                      {previewStrength.name}
                    </p>
                    <p className="mt-1 text-sm text-[#284054]">
                      {previewStrength.tagline}
                    </p>
                    <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
                      {previewStrength.deliverables.map((deliverable) => (
                        <li key={deliverable}>
                          <button
                            type="button"
                            onClick={() =>
                              handleOfferingSelect(previewStrength.id)
                            }
                            className="text-left text-sm text-[#284054] transition-colors duration-150 hover:text-[#15293A] cursor-pointer focus-visible:outline-none"
                          >
                            {deliverable}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Column 3: Direct Action */}
                  <div className="col-span-4 flex flex-col justify-between border-l border-[#15293A]/10 pl-8">
                    <div className="space-y-2">
                      <p className="font-display text-base font-semibold text-[#15293A]">
                        Connect opportunity with capability.
                      </p>
                      <p className="text-sm leading-relaxed text-[#284054]">
                        We help turn business priorities into execution.
                      </p>
                    </div>

                    <div className="mt-6 flex flex-col items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setMegaOpen(false);
                          onOpenBrief("brief", previewStrength.name);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#135126] transition-colors hover:text-[#15293A] cursor-pointer"
                      >
                        <span>Let&apos;s explore what&apos;s possible</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
