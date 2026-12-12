import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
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

type NavbarBackdropMode =
  | "hero"
  | "light"
  | "dark"
  | "services-light"
  | "services-dark";

function parseCssRgba(color: string): [number, number, number, number] | null {
  const match = color.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d*(?:\.\d+)?))?\s*\)$/i
  );
  if (!match) return null;
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    match[4] !== undefined ? Number(match[4]) : 1,
  ];
}

function getRelativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function parseObjectPositionAxis(
  token: string,
  containerSize: number,
  renderedSize: number
): number {
  const trimmed = token.trim().toLowerCase();
  if (trimmed.endsWith("%")) {
    const pct = Number.parseFloat(trimmed);
    if (Number.isFinite(pct)) {
      return (containerSize - renderedSize) * (pct / 100);
    }
  } else if (trimmed.endsWith("px")) {
    const px = Number.parseFloat(trimmed);
    if (Number.isFinite(px)) return px;
  } else if (trimmed === "left" || trimmed === "top") {
    return 0;
  } else if (trimmed === "right" || trimmed === "bottom") {
    return containerSize - renderedSize;
  }
  return (containerSize - renderedSize) * 0.5;
}

function sampleHeroRegionLuminance(
  heroEl: HTMLElement,
  regionRect: { left: number; top: number; right: number; bottom: number; width: number; height: number },
  canvasRef: React.MutableRefObject<HTMLCanvasElement | null>
): number | null {
  if (regionRect.width <= 0 || regionRect.height <= 0) return null;

  let canvas = canvasRef.current;
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 8;
    canvasRef.current = canvas;
  }

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const CW = canvas.width;
  const CH = canvas.height;

  const slideNodes = Array.from(
    heroEl.querySelectorAll<HTMLElement>("[data-hero-slide]")
  );
  if (slideNodes.length === 0) return null;

  const visibleSlides = slideNodes
    .map((el) => {
      const cs = window.getComputedStyle(el);
      const opacity = Number.parseFloat(cs.opacity || "1");
      const zIndexRaw = Number.parseInt(cs.zIndex || "0", 10);
      return {
        el,
        opacity: Number.isFinite(opacity) ? opacity : 0,
        zIndex: Number.isFinite(zIndexRaw) ? zIndexRaw : 0,
        hidden: cs.visibility === "hidden",
      };
    })
    .filter((s) => !s.hidden && s.opacity > 0.01)
    .sort((a, b) => a.zIndex - b.zIndex);

  if (visibleSlides.length === 0) return null;

  ctx.globalAlpha = 1;
  ctx.fillStyle = "#181A1B";
  ctx.fillRect(0, 0, CW, CH);

  let drewDrawable = false;

  for (const slide of visibleSlides) {
    const videoEl = slide.el.querySelector("video");
    const imgEl = slide.el.querySelector("img");

    let mediaEl: HTMLVideoElement | HTMLImageElement | null = null;
    let natW = 0;
    let natH = 0;

    if (
      videoEl &&
      videoEl.readyState >= 2 &&
      videoEl.videoWidth > 0 &&
      videoEl.videoHeight > 0
    ) {
      mediaEl = videoEl;
      natW = videoEl.videoWidth;
      natH = videoEl.videoHeight;
    } else if (
      imgEl &&
      imgEl.complete &&
      imgEl.naturalWidth > 0 &&
      imgEl.naturalHeight > 0
    ) {
      mediaEl = imgEl;
      natW = imgEl.naturalWidth;
      natH = imgEl.naturalHeight;
    }

    if (!mediaEl || natW <= 0 || natH <= 0) continue;

    const mediaRect = mediaEl.getBoundingClientRect();
    if (mediaRect.width <= 0 || mediaRect.height <= 0) continue;

    const ixLeft = Math.max(regionRect.left, mediaRect.left);
    const ixTop = Math.max(regionRect.top, mediaRect.top);
    const ixRight = Math.min(regionRect.right, mediaRect.right);
    const ixBottom = Math.min(regionRect.bottom, mediaRect.bottom);
    if (ixRight <= ixLeft || ixBottom <= ixTop) continue;

    const mediaStyle = window.getComputedStyle(mediaEl);
    const posTokens = (mediaStyle.objectPosition || "50% 50%").split(/\s+/);
    const posXToken = posTokens[0] || "50%";
    const posYToken = posTokens[1] || posTokens[0] || "50%";

    const scale = Math.max(mediaRect.width / natW, mediaRect.height / natH);
    const renW = natW * scale;
    const renH = natH * scale;
    const offsetX = parseObjectPositionAxis(posXToken, mediaRect.width, renW);
    const offsetY = parseObjectPositionAxis(posYToken, mediaRect.height, renH);

    const rawSrcX = (ixLeft - mediaRect.left - offsetX) / scale;
    const rawSrcY = (ixTop - mediaRect.top - offsetY) / scale;
    const rawSrcW = (ixRight - ixLeft) / scale;
    const rawSrcH = (ixBottom - ixTop) / scale;

    const srcX = Math.max(0, Math.min(natW - 0.01, rawSrcX));
    const srcY = Math.max(0, Math.min(natH - 0.01, rawSrcY));
    const srcW = Math.max(0.01, Math.min(natW - srcX, rawSrcW));
    const srcH = Math.max(0.01, Math.min(natH - srcY, rawSrcH));

    const dstX = ((ixLeft - regionRect.left) / regionRect.width) * CW;
    const dstY = ((ixTop - regionRect.top) / regionRect.height) * CH;
    const dstW = ((ixRight - ixLeft) / regionRect.width) * CW;
    const dstH = ((ixBottom - ixTop) / regionRect.height) * CH;

    try {
      ctx.globalAlpha = Math.max(0, Math.min(1, slide.opacity));
      ctx.drawImage(mediaEl, srcX, srcY, srcW, srcH, dstX, dstY, dstW, dstH);
      drewDrawable = true;
    } catch {
      // Skip drawable if frame is not ready yet
    }
  }

  ctx.globalAlpha = 1;
  if (!drewDrawable) return null;

  try {
    const { data } = ctx.getImageData(0, 0, CW, CH);
    const pixelCount = data.length / 4;
    if (pixelCount <= 0) return null;

    let lumSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      lumSum += getRelativeLuminance(data[i], data[i + 1], data[i + 2]);
    }
    return lumSum / pixelCount;
  } catch {
    return null;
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
  const [backdropMode, setBackdropMode] = useState<NavbarBackdropMode>("hero");
  const [heroContrast, setHeroContrast] = useState<{
    leftIsDark: boolean;
    rightIsDark: boolean;
  }>({ leftIsDark: true, rightIsDark: true });
  const isServicesSection =
    backdropMode === "services-light" || backdropMode === "services-dark";
  const isDarkSectionSurface =
    backdropMode === "dark" || backdropMode === "services-dark";
  const leftIsDarkSurface =
    backdropMode === "hero" ? heroContrast.leftIsDark : isDarkSectionSurface;
  const rightIsDarkSurface =
    backdropMode === "hero" ? heroContrast.rightIsDark : isDarkSectionSurface;
  const surfaceTransitionClass = isServicesSection
    ? "duration-[620ms] ease-in"
    : "duration-300";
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
  const servicesDarkLayerRef = useRef<HTMLDivElement>(null);
  const leftZoneRef = useRef<HTMLDivElement>(null);
  const rightZoneRef = useRef<HTMLDivElement>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroZoneDarkRef = useRef<{ leftIsDark: boolean; rightIsDark: boolean }>({
    leftIsDark: true,
    rightIsDark: true,
  });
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

  const evaluateHeroZones = React.useCallback(() => {
    if (document.hidden) return;
    const headerEl = headerRef.current;
    const heroEl = document.querySelector<HTMLElement>("[data-hero-section]");
    if (!headerEl || !heroEl) return;

    const headerRect = headerEl.getBoundingClientRect();
    if (headerRect.height <= 0) return;

    const applyHysteresis = (wasDark: boolean, luminance: number | null): boolean => {
      if (luminance === null) return wasDark;
      if (wasDark) return luminance <= 0.30;
      return luminance < 0.21;
    };

    const leftRect = leftZoneRef.current?.getBoundingClientRect();
    const rightRect = rightZoneRef.current?.getBoundingClientRect();

    const leftLum = leftRect
      ? sampleHeroRegionLuminance(
          heroEl,
          {
            left: leftRect.left,
            top: headerRect.top,
            right: leftRect.right,
            bottom: headerRect.bottom,
            width: leftRect.width,
            height: headerRect.height,
          },
          heroCanvasRef
        )
      : null;

    const rightLum = rightRect
      ? sampleHeroRegionLuminance(
          heroEl,
          {
            left: rightRect.left,
            top: headerRect.top,
            right: rightRect.right,
            bottom: headerRect.bottom,
            width: rightRect.width,
            height: headerRect.height,
          },
          heroCanvasRef
        )
      : null;

    const prev = heroZoneDarkRef.current;
    const nextLeft = applyHysteresis(prev.leftIsDark, leftLum);
    const nextRight = applyHysteresis(prev.rightIsDark, rightLum);

    if (nextLeft !== prev.leftIsDark || nextRight !== prev.rightIsDark) {
      const next = { leftIsDark: nextLeft, rightIsDark: nextRight };
      heroZoneDarkRef.current = next;
      setHeroContrast(next);
    }
  }, []);

  useEffect(() => {
    let rafId: number | null = null;

    const sampleBackgroundLuminanceAt = (
      x: number,
      y: number,
      headerEl: HTMLElement | null,
      megaEl: HTMLElement | null
    ): number => {
      if (typeof document.elementsFromPoint !== "function") return 1;
      const elements = document.elementsFromPoint(x, y);
      let r = 255;
      let g = 255;
      let b = 255;

      for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (
          (headerEl && (el === headerEl || headerEl.contains(el))) ||
          (megaEl && (el === megaEl || megaEl.contains(el)))
        ) {
          continue;
        }

        const isBackgroundCarrier =
          el.tagName === "SECTION" ||
          el.tagName === "FOOTER" ||
          el.tagName === "MAIN" ||
          el.tagName === "BODY" ||
          el.hasAttribute("data-hero-section") ||
          el.hasAttribute("data-dusk-bg") ||
          el.hasAttribute("data-navbar-dark") ||
          (el instanceof HTMLElement && el.dataset.navbarSurface === "dark");

        if (!isBackgroundCarrier) continue;

        if (el.hasAttribute("data-hero-section")) {
          r = 24;
          g = 26;
          b = 27;
          continue;
        }

        if (el.hasAttribute("data-dusk-bg")) {
          const parentSection = el.closest("[data-dusk-section]");
          const isDuskActive =
            parentSection?.getAttribute("data-dusk-active") === "true";
          if (!isDuskActive) continue;
          const cs = window.getComputedStyle(el);
          if (cs.visibility === "hidden") continue;
          const parsed = parseCssRgba(cs.backgroundColor);
          if (parsed && parsed[3] > 0.01) {
            const a = Math.min(1, parsed[3]);
            r = parsed[0] * a + r * (1 - a);
            g = parsed[1] * a + g * (1 - a);
            b = parsed[2] * a + b * (1 - a);
          }
          continue;
        }

        const cs = window.getComputedStyle(el);
        if (cs.visibility === "hidden") continue;

        const elOpacity = Number.parseFloat(cs.opacity || "1");
        if (!Number.isFinite(elOpacity) || elOpacity <= 0.01) continue;

        const parsed = parseCssRgba(cs.backgroundColor);
        if (parsed && parsed[3] > 0.01) {
          const a = Math.min(1, parsed[3] * elOpacity);
          r = parsed[0] * a + r * (1 - a);
          g = parsed[1] * a + g * (1 - a);
          b = parsed[2] * a + b * (1 - a);
        }

        if (
          el.hasAttribute("data-navbar-dark") ||
          (el instanceof HTMLElement && el.dataset.navbarSurface === "dark")
        ) {
          const a = Math.min(1, elOpacity);
          r = 24 * a + r * (1 - a);
          g = 26 * a + g * (1 - a);
          b = 27 * a + b * (1 - a);
        }
      }

      return getRelativeLuminance(r, g, b);
    };

    const updateBackdropContrast = () => {
      const headerEl = headerRef.current;
      const megaEl = megaMenuRef.current;
      const headerHeight = headerEl
        ? headerEl.getBoundingClientRect().height
        : 72;
      const sampleY = Math.max(
        8,
        Math.min(window.innerHeight - 1, Math.round(headerHeight * 0.5))
      );

      const heroEl = document.querySelector<HTMLElement>("[data-hero-section]");
      if (heroEl) {
        const heroRect = heroEl.getBoundingClientRect();
        if (heroRect.height > 0 && heroRect.bottom > sampleY) {
          setBackdropMode((prev) => (prev === "hero" ? prev : "hero"));
          evaluateHeroZones();
          return;
        }
      }

      const duskSections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-dusk-section]")
      );
      for (const duskEl of duskSections) {
        const duskRect = duskEl.getBoundingClientRect();
        const isDuskActive =
          duskEl.getAttribute("data-dusk-active") === "true";
        const isOnDuskSection =
          duskRect.height > 0 &&
          duskRect.bottom > sampleY &&
          (duskRect.top <= sampleY || isDuskActive);

        if (isOnDuskSection) {
          if (servicesDarkLayerRef.current) {
            const offsetTop = Math.min(0, duskRect.top);
            servicesDarkLayerRef.current.style.height = `${Math.round(duskRect.height)}px`;
            servicesDarkLayerRef.current.style.transform = `translate3d(0, ${offsetTop}px, 0)`;
          }
          const nextMode: NavbarBackdropMode = isDuskActive
            ? "services-dark"
            : "services-light";
          setBackdropMode((prev) => (prev === nextMode ? prev : nextMode));
          return;
        }
      }

      const vw = window.innerWidth || document.documentElement.clientWidth || 1200;
      const sampleXs = [
        Math.max(8, Math.round(vw * 0.03)),
        Math.round(vw * 0.5),
        Math.max(8, Math.round(vw * 0.97)),
      ];

      let darkHits = 0;
      for (const sx of sampleXs) {
        if (sampleBackgroundLuminanceAt(sx, sampleY, headerEl, megaEl) < 0.24) {
          darkHits++;
        }
      }

      const nextMode: NavbarBackdropMode = darkHits >= 2 ? "dark" : "light";
      setBackdropMode((prev) => (prev === nextMode ? prev : nextMode));
    };

    const scheduleCheck = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateBackdropContrast();
      });
    };

    updateBackdropContrast();
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });

    const duskSections = document.querySelectorAll<HTMLElement>(
      "[data-dusk-section]"
    );
    let mutationObserver: MutationObserver | undefined;
    if (duskSections.length > 0 && typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver(scheduleCheck);
      duskSections.forEach((sec) => {
        mutationObserver?.observe(sec, {
          attributes: true,
          attributeFilter: ["style", "data-dusk-active"],
        });
      });
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
      mutationObserver?.disconnect();
    };
  }, [evaluateHeroZones]);

  useEffect(() => {
    if (backdropMode !== "hero") return;

    evaluateHeroZones();
    const intervalId = window.setInterval(evaluateHeroZones, 140);

    const heroEl = document.querySelector<HTMLElement>("[data-hero-section]");
    const handleMediaEvent = () => {
      evaluateHeroZones();
    };

    if (heroEl) {
      heroEl.addEventListener("load", handleMediaEvent, true);
      heroEl.addEventListener("loadeddata", handleMediaEvent, true);
      heroEl.addEventListener("playing", handleMediaEvent, true);
    }
    document.addEventListener("visibilitychange", handleMediaEvent);

    let slideObserver: MutationObserver | undefined;
    if (heroEl && typeof MutationObserver !== "undefined") {
      slideObserver = new MutationObserver(handleMediaEvent);
      slideObserver.observe(heroEl, {
        subtree: true,
        attributes: true,
        attributeFilter: ["data-slide-active"],
      });
    }

    return () => {
      window.clearInterval(intervalId);
      if (heroEl) {
        heroEl.removeEventListener("load", handleMediaEvent, true);
        heroEl.removeEventListener("loadeddata", handleMediaEvent, true);
        heroEl.removeEventListener("playing", handleMediaEvent, true);
      }
      document.removeEventListener("visibilitychange", handleMediaEvent);
      slideObserver?.disconnect();
    };
  }, [backdropMode, evaluateHeroZones]);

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
            "group relative inline-flex min-h-[40px] items-center gap-1 py-1.5 rounded-[2px] text-[14px] lg:text-[15px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2",
            surfaceTransitionClass,
            leftIsDarkSurface
              ? "focus-visible:ring-white"
              : "focus-visible:ring-[#181A1B]",
            leftIsDarkSurface
              ? isActive || megaOpen
                ? "font-medium text-white"
                : "font-normal text-white/85 hover:text-white"
              : isActive || megaOpen
                ? "font-medium text-[#181A1B]"
                : backdropMode === "hero"
                  ? "font-normal text-[#181A1B]/85 hover:text-[#181A1B]"
                  : "font-normal text-[#555555] hover:text-[#181A1B]"
          )}
        >
          <span>Offerings</span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 opacity-80 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              megaOpen && "rotate-180 opacity-100"
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-1 h-[1.5px] origin-left transition-[transform,background-color] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              leftIsDarkSurface
                ? "bg-white"
                : backdropMode === "hero"
                  ? "bg-[#181A1B]"
                  : "bg-[#135126]",
              megaOpen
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
        {/* Services-only exact backdrop layers (mirrors #offerings white base + dusk radial glow & stipple grain) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 bg-white transition-opacity will-change-[opacity]",
            isServicesSection
              ? "duration-[620ms] ease-in opacity-100"
              : "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] opacity-0"
          )}
        />
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden transition-opacity will-change-[opacity]",
            isServicesSection
              ? "duration-[620ms] ease-in"
              : "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            backdropMode === "services-dark" ? "opacity-100" : "opacity-0"
          )}
        >
          <div
            ref={servicesDarkLayerRef}
            style={{
              backgroundColor: "#181A1B",
            }}
            className="absolute inset-x-0 top-0 min-h-full will-change-transform"
          />
        </div>

        {/* Standard light/dark section backdrops outside hero & services */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 bg-white border-b border-[#D0CDD3]/60 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity]",
            backdropMode === "light" ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 bg-[#181A1B] border-b border-white/10 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity]",
            backdropMode === "dark" ? "opacity-100" : "opacity-0"
          )}
        />

        <div className="relative z-10 mx-auto flex h-14 md:h-[72px] w-full max-w-[1920px] items-center justify-between gap-2.5 sm:gap-6 px-4 sm:px-8 lg:px-12">
          {/* Left Zone: Page 27 Horizontal Lockup + Left-Aligned Editorial Nav Links */}
          <div
            ref={leftZoneRef}
            className="flex items-center gap-6 lg:gap-12 xl:gap-16 min-w-0"
          >
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("home");
              }}
              className={cn(
                "inline-flex min-h-[40px] items-center rounded-[2px] py-1 whitespace-nowrap shrink-0 transition-opacity duration-300 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2",
                leftIsDarkSurface
                  ? "focus-visible:ring-white"
                  : "focus-visible:ring-[#181A1B]"
              )}
              aria-label="Univens Home"
            >
              <UnivensLogo
                variant="topbar"
                surface={leftIsDarkSurface ? "dark" : "light"}
                transitionClassName={
                  isServicesSection
                    ? "duration-[620ms] ease-in"
                    : undefined
                }
              />
            </a>

            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-5 lg:gap-7"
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
                      "group relative inline-flex min-h-[40px] items-center py-1.5 rounded-[2px] text-[14px] lg:text-[15px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2",
                      surfaceTransitionClass,
                      leftIsDarkSurface
                        ? "focus-visible:ring-white"
                        : "focus-visible:ring-[#181A1B]",
                      leftIsDarkSurface
                        ? isActive
                          ? "font-medium text-white"
                          : "font-normal text-white/85 hover:text-white"
                        : isActive
                          ? "font-medium text-[#181A1B]"
                          : backdropMode === "hero"
                            ? "font-normal text-[#181A1B]/85 hover:text-[#181A1B]"
                            : "font-normal text-[#555555] hover:text-[#181A1B]"
                    )}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-x-0 bottom-1 h-[1.5px] origin-left transition-[transform,background-color] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                        leftIsDarkSurface
                          ? "bg-white"
                          : backdropMode === "hero"
                            ? "bg-[#181A1B]"
                            : "bg-[#135126]",
                        "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </a>
                );
              })}
            </nav>
          </div>

          {/* Right Zone: Explore Possibilities button + mobile drawer trigger */}
          <div
            ref={rightZoneRef}
            className="flex items-center gap-4 lg:gap-6 shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                setMegaOpen(false);
                onOpenBrief("brief");
              }}
              className={cn(
                "hidden md:inline-flex h-9 lg:h-10 items-center justify-center rounded-[2px] px-4 text-[13.5px] lg:text-[14px] font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.99] transition-[background-color,color,transform] focus-visible:outline-none focus-visible:ring-2",
                surfaceTransitionClass,
                rightIsDarkSurface
                  ? "bg-white text-[#181A1B] hover:bg-[#FAFBF7] focus-visible:ring-white"
                  : "bg-[#181A1B] text-white hover:bg-[#135126] focus-visible:ring-[#181A1B]"
              )}
            >
              Explore Possibilities
            </button>

            <div className="flex items-center md:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open navigation menu"
                    className={cn(
                      "-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-[2px] bg-transparent transition-[color,opacity] hover:opacity-75 cursor-pointer focus-visible:outline-none focus-visible:ring-2",
                      surfaceTransitionClass,
                      rightIsDarkSurface
                        ? "text-white focus-visible:ring-white"
                        : "text-[#181A1B] focus-visible:ring-[#181A1B]"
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
                  overlayClassName="bg-[#181A1B]/45"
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
                  className="inset-x-2.5 flex min-h-[68dvh] flex-col gap-0 overflow-y-auto rounded-t-[4px] rounded-b-none border border-b-0 border-[#D0CDD3] bg-white p-0 text-[#181A1B] md:hidden"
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
                    className="relative flex h-[95px] w-full shrink-0 touch-none select-none flex-col justify-between overflow-hidden rounded-t-[4px] border-b border-[#181A1B]/12 bg-[#181A1B] px-5 pt-2.5 pb-3.5 cursor-grab active:cursor-grabbing"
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

                    {/* Flat scrim — keeps photography recognizable with crisp text contrast */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-[3] bg-[#181A1B]/40"
                    />

                    {/* Top Row: Subtle Dismiss Action */}
                    <div className="relative z-10 flex items-center justify-end">
                      <SheetClose
                        aria-label="Close navigation menu"
                        className="-mr-1.5 inline-flex h-7 w-7 items-center justify-center bg-transparent text-white/90 transition-opacity hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <X className="h-4 w-4" strokeWidth={2} />
                      </SheetClose>
                    </div>

                    {/* Bottom Letterhead Masthead Row: Logo + Title on Left */}
                    <div className="relative z-10 flex items-end justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleLinkClick("home")}
                        aria-label="Univens Home"
                        className="inline-flex items-center rounded-[2px] py-0.5 text-left transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <UnivensLogo
                          variant="horizontal"
                          surface="dark"
                          size="compact"
                        />
                      </button>
                    </div>
                  </div>

                  {/* Drawer White Body — Minimal Navigation */}
                  <div className="relative z-10 flex flex-1 flex-col justify-end bg-white pt-8 pb-3">
                    <nav aria-label="Mobile Navigation" className="w-full">
                      <ul className="border-t border-[#181A1B]/12 divide-y divide-[#181A1B]/12">
                        {MOBILE_NAV_ITEMS.map((item) => {
                          const isActive = activeSection === item.route;
                          return (
                            <li key={item.route}>
                              <button
                                type="button"
                                onClick={() => handleLinkClick(item.route)}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                  "group flex min-h-[56px] w-full items-center justify-between px-4 py-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#181A1B]",
                                  isActive
                                    ? "bg-[#DEEFE4]/45"
                                    : "bg-white hover:bg-[#181A1B]/[0.04]"
                                )}
                              >
                                <span
                                  className={cn(
                                    "font-display text-[16px] leading-tight tracking-[-0.015em] transition-colors",
                                    isActive
                                      ? "font-medium text-[#135126]"
                                      : "font-normal text-[#181A1B] group-hover:text-[#135126]"
                                  )}
                                >
                                  {item.label}
                                </span>

                                <ArrowUpRight
                                  className={cn(
                                    "h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                                    isActive
                                      ? "text-[#135126]"
                                      : "text-[#555555]/65 group-hover:text-[#135126]"
                                  )}
                                  strokeWidth={1.75}
                                />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </nav>

                    <div className="px-4 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)]">
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          onOpenBrief("brief");
                        }}
                        className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[2px] bg-[#181A1B] px-5 text-[15px] font-medium tracking-[-0.01em] text-white whitespace-nowrap transition-[background-color,transform] hover:bg-[#135126] active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181A1B]"
                      >
                        Explore Possibilities
                      </button>
                    </div>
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
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMegaMenu}
            className="fixed left-0 right-0 top-[calc(var(--navbar-height,72px)-4px)] z-40 hidden px-4 md:block sm:px-8 lg:px-12"
          >
            <div className="relative mx-auto w-full max-w-[1920px] overflow-hidden rounded-[4px] border border-[#181A1B]/12 bg-white text-[#181A1B]">

              <div className="relative z-10 px-6 py-8 lg:px-10 lg:py-10">
                <div className="grid grid-cols-12 gap-8 lg:gap-12">
                  {/* Column 1: Core Strengths */}
                  <div className="col-span-3 flex flex-col justify-between">
                    <div>
                      <p className="mb-4 text-xs font-semibold tracking-[0.12em] text-[#555555]">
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
                                  "group flex w-full items-center justify-between py-1 text-left font-display text-base transition-colors duration-300 cursor-pointer focus-visible:outline-none",
                                  isHovered || isSelectedRoute
                                    ? "font-medium text-[#135126]"
                                    : "font-normal text-[#555555] hover:text-[#181A1B]"
                                )}
                              >
                                <span>{pillar.name}</span>
                                <ChevronRight
                                  className={cn(
                                    "h-4 w-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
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
                      className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[#181A1B] transition-colors hover:text-[#135126] cursor-pointer"
                    >
                      <span>View all offerings</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Column 2: Capabilities under selected strength */}
                  <div className="col-span-5 border-l border-[#D0CDD3] pl-8">
                    <p className="font-display text-lg font-medium text-[#181A1B]">
                      {previewStrength.name}
                    </p>
                    <p className="mt-1 text-sm font-light text-[#555555]">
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
                            className="text-left text-sm font-normal text-[#555555] transition-colors duration-150 hover:text-[#181A1B] cursor-pointer focus-visible:outline-none"
                          >
                            {deliverable}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Column 3: Direct Action */}
                  <div className="col-span-4 flex flex-col justify-between border-l border-[#D0CDD3] pl-8">
                    <div className="space-y-2">
                      <p className="font-display text-lg font-normal text-[#181A1B]">
                        Connect opportunity with capability.
                      </p>
                      <p className="text-sm font-light leading-relaxed text-[#555555]">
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
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#135126] transition-colors hover:text-[#181A1B] cursor-pointer"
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
