import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  BrainCircuit,
  CalendarCheck,
  ClipboardCheck,
  Code2,
  Cog,
  Compass,
  Crosshair,
  Database,
  FileText,
  Gauge,
  GitBranch,
  GitMerge,
  Globe,
  Handshake,
  Layers,
  LayoutTemplate,
  LineChart,
  Link2,
  MapPin,
  Megaphone,
  MousePointerClick,
  Package,
  Puzzle,
  Route,
  Search,
  Server,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  SwatchBook,
  Terminal,
  TrendingUp,
  UserPlus,
  Workflow,
} from "lucide-react";
import {
  MotionValue,
  motion,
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
} from "../data/univensData";
import { cn } from "../lib/utils";
import { CaseStudiesSection } from "../components/CaseStudiesSection";
import { PossibilitiesComposer } from "../components/PossibilitiesComposer";
import { RegisterCtaSection } from "../components/RegisterCtaSection";
import { UnivensMark } from "../components/UnivensLogo";
import aboutEtherealHands from "../assets/images/about_hands_univens_light_1796671201906.jpg";
import adamSculpturalHands from "../assets/images/creation_adam_hands_univens_1797017561127.jpg";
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
    strength?: string,
    objective?: string,
    files?: File[]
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

const HIGHLIGHTED_INTRO_WORDS = new Set([4, 20]); // "attention", "opportunities"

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
  const isHighlighted = HIGHLIGHTED_INTRO_WORDS.has(index);

  return (
    <motion.span
      style={isInitiallyActive ? undefined : { opacity: animatedOpacity }}
      className="relative inline-block text-[#181A1B]"
    >
      <span className="relative z-10">{word}</span>
      {isHighlighted && (
        <span
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(90deg, rgba(255, 187, 64, 0.42) 0%, rgba(255, 187, 64, 0.64) 5%, rgba(255, 187, 64, 0.60) 95%, rgba(255, 187, 64, 0.40) 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 187, 64, 0.32), inset 0 -1px 0 rgba(235, 162, 28, 0.24)",
          }}
          className="pointer-events-none absolute -left-[0.06em] -right-[0.06em] bottom-[0.02em] z-0 h-[0.29em] rounded-none sm:bottom-[0.03em] sm:h-[0.30em]"
        />
      )}
    </motion.span>
  );
};

interface HandTexturePair {
  aboutUpperLight: string;
  aboutLowerLight: string;
  adamUpperLight: string;
  adamLowerLight: string;
  adamUpperDark: string;
  adamLowerDark: string;
}

let cachedHandTexturesPromise: Promise<HandTexturePair> | null = null;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface RegionTextureResult {
  light: string;
  dark: string;
}

function buildSourceRegions(
  src: string,
  splitMode: "horizontal" | "diagonal",
  withDark: boolean
): Promise<{ upper: RegionTextureResult; lower: RegionTextureResult }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const srcW = Math.min(1376, img.naturalWidth || 1376);
        const srcH = Math.round(
          ((img.naturalHeight || 768) / (img.naturalWidth || 1376)) * srcW
        );

        const srcCanvas = document.createElement("canvas");
        srcCanvas.width = srcW;
        srcCanvas.height = srcH;
        const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
        if (!srcCtx) throw new Error("2D context unavailable");
        srcCtx.drawImage(img, 0, 0, srcW, srcH);

        const srcData = srcCtx.getImageData(0, 0, srcW, srcH).data;
        const lumGrid = new Float32Array(srcW * srcH);
        const distGrid = new Float32Array(srcW * srcH);

        for (let i = 0; i < srcW * srcH; i++) {
          const p = i * 4;
          const r = srcData[p];
          const g = srcData[p + 1];
          const b = srcData[p + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const minCh = Math.min(r, g, b);
          lumGrid[i] = lum;
          distGrid[i] = Math.max(255 - minCh, (255 - lum) * 1.45);
        }

        // Smooth 3x3 distance field + border flood-fill so bright finger highlights stay 100% opaque
        const smoothDistGrid = new Float32Array(srcW * srcH);
        for (let y = 0; y < srcH; y++) {
          const y0s = Math.max(0, y - 1);
          const y1s = Math.min(srcH - 1, y + 1);
          for (let x = 0; x < srcW; x++) {
            const x0s = Math.max(0, x - 1);
            const x1s = Math.min(srcW - 1, x + 1);
            let sum = 0;
            let count = 0;
            for (let yy = y0s; yy <= y1s; yy++) {
              const row = yy * srcW;
              for (let xx = x0s; xx <= x1s; xx++) {
                sum += distGrid[row + xx];
                count++;
              }
            }
            smoothDistGrid[y * srcW + x] = sum / count;
          }
        }

        const isBg = new Uint8Array(srcW * srcH);
        const bfsQueue = new Int32Array(srcW * srcH);
        let qHead = 0;
        let qTail = 0;
        const bgCutoff = 4.6;

        const trySeedBg = (idx: number) => {
          if (!isBg[idx] && smoothDistGrid[idx] < bgCutoff) {
            isBg[idx] = 1;
            bfsQueue[qTail++] = idx;
          }
        };

        for (let x = 0; x < srcW; x++) {
          trySeedBg(x);
          trySeedBg((srcH - 1) * srcW + x);
        }
        for (let y = 0; y < srcH; y++) {
          trySeedBg(y * srcW);
          trySeedBg(y * srcW + (srcW - 1));
        }

        while (qHead < qTail) {
          const cur = bfsQueue[qHead++];
          const cx = cur % srcW;
          const cy = (cur - cx) / srcW;
          if (cx > 0) trySeedBg(cur - 1);
          if (cx < srcW - 1) trySeedBg(cur + 1);
          if (cy > 0) trySeedBg(cur - srcW);
          if (cy < srcH - 1) trySeedBg(cur + srcW);
        }

        // 0 = exterior bg, 1 = outer 1px rim, 2 = 2px inner rim, 3 = sealed opaque interior
        const edgeZone = new Uint8Array(srcW * srcH);
        for (let y = 0; y < srcH; y++) {
          for (let x = 0; x < srcW; x++) {
            const i = y * srcW + x;
            if (isBg[i]) {
              edgeZone[i] = 0;
              continue;
            }
            const touchesBg1 =
              (x > 0 && isBg[i - 1]) ||
              (x < srcW - 1 && isBg[i + 1]) ||
              (y > 0 && isBg[i - srcW]) ||
              (y < srcH - 1 && isBg[i + srcW]);
            if (touchesBg1) {
              edgeZone[i] = 1;
            } else {
              const touchesBg2 =
                (x > 1 && isBg[i - 2]) ||
                (x < srcW - 2 && isBg[i + 2]) ||
                (y > 1 && isBg[i - 2 * srcW]) ||
                (y < srcH - 2 && isBg[i + 2 * srcW]);
              edgeZone[i] = touchesBg2 ? 2 : 3;
            }
          }
        }

        const getDiagonalSplitY = (px: number): number => {
          if (px <= 0.43) return 0.6;
          if (px >= 0.57) return 0.34;
          return 0.6 - ((px - 0.43) / 0.14) * 0.26;
        };

        const buildRegion = (
          rx0: number,
          ry0: number,
          rx1: number,
          ry1: number,
          wristEdge: "left" | "right",
          handRole: "upper" | "lower"
        ): RegionTextureResult => {
          const x0 = Math.floor(rx0 * srcW);
          const y0 = Math.floor(ry0 * srcH);
          const x1 = Math.ceil(rx1 * srcW);
          const y1 = Math.ceil(ry1 * srcH);
          const cw = x1 - x0;
          const ch = y1 - y0;

          const lightCrop = document.createElement("canvas");
          lightCrop.width = cw;
          lightCrop.height = ch;
          const lightCtx = lightCrop.getContext("2d");

          const darkCrop = withDark ? document.createElement("canvas") : null;
          if (darkCrop) {
            darkCrop.width = cw;
            darkCrop.height = ch;
          }
          const darkCtx = darkCrop ? darkCrop.getContext("2d") : null;

          if (!lightCtx || (withDark && !darkCtx)) {
            return { light: "", dark: "" };
          }

          const lightImg = lightCtx.createImageData(cw, ch);
          const darkImg = darkCtx ? darkCtx.createImageData(cw, ch) : null;
          const lOut = lightImg.data;
          const dOut = darkImg ? darkImg.data : null;

          for (let y = 0; y < ch; y++) {
            const sy = y0 + y;
            const py = sy / srcH;

            for (let x = 0; x < cw; x++) {
              const sx = x0 + x;
              const px = sx / srcW;
              const outIdx = (y * cw + x) * 4;

              if (splitMode === "diagonal") {
                const splitY = getDiagonalSplitY(px);
                if (
                  (handRole === "upper" && py >= splitY) ||
                  (handRole === "lower" && py < splitY)
                ) {
                  lOut[outIdx + 3] = 0;
                  if (dOut) dOut[outIdx + 3] = 0;
                  continue;
                }
              }

              const idx = sy * srcW + sx;
              const zone = edgeZone[idx];
              if (zone === 0) {
                lOut[outIdx + 3] = 0;
                if (dOut) dOut[outIdx + 3] = 0;
                continue;
              }

              const sDist = smoothDistGrid[idx];
              const lightAlphaBase =
                zone >= 2 ? 1 : smoothstep(2.8, 10.5, sDist);

              const uX = x / Math.max(1, cw - 1);
              const uY = y / Math.max(1, ch - 1);
              const lightWristFade =
                wristEdge === "left"
                  ? smoothstep(0.0, 0.08, uX)
                  : Math.min(smoothstep(1.0, 0.92, uX), smoothstep(1.0, 0.93, uY));

              const r = srcData[idx * 4];
              const g = srcData[idx * 4 + 1];
              const b = srcData[idx * 4 + 2];

              // Light texture: cool celadon sage & warm amber translucency on white
              lOut[outIdx] = Math.max(0, Math.min(255, Math.round(r * 0.96 - 4)));
              lOut[outIdx + 1] = Math.max(0, Math.min(255, Math.round(g * 0.97 - 2)));
              lOut[outIdx + 2] = Math.max(0, Math.min(255, Math.round(b * 0.96 - 4)));
              lOut[outIdx + 3] = Math.round(lightAlphaBase * lightWristFade * 244);

              if (dOut) {
                // Solid interior (zone 3) + seamless anti-aliased edge preserving exact celadon/amber tint
                const lum = lumGrid[idx];
                const cr = r - lum;
                const cg = g - lum;
                const cb = b - lum;

                const darkAlphaBase =
                  zone === 3
                    ? 1
                    : zone === 2
                      ? Math.max(0.88, smoothstep(3.5, 11, sDist))
                      : smoothstep(3.8, 12, sDist) * 0.84;

                const reach = wristEdge === "left" ? uX : 1 - uX;
                const wristGrounding = 0.56 + 0.44 * smoothstep(0.02, 0.52, reach);
                const edgeClean =
                  zone === 3 ? 1 : 0.84 + 0.16 * smoothstep(4, 14, sDist);
                const darkWristFade =
                  wristEdge === "left"
                    ? smoothstep(0.0, 0.14, uX)
                    : Math.min(smoothstep(1.0, 0.94, uX), smoothstep(1.0, 0.94, uY));

                const targetLum = Math.max(
                  16,
                  Math.min(238, (lum * 0.9 - 6) * wristGrounding * edgeClean)
                );

                dOut[outIdx] = Math.max(0, Math.min(255, Math.round(targetLum + cr * 1.15)));
                dOut[outIdx + 1] = Math.max(0, Math.min(255, Math.round(targetLum + cg * 1.15)));
                dOut[outIdx + 2] = Math.max(0, Math.min(255, Math.round(targetLum + cb * 1.15)));
                dOut[outIdx + 3] = Math.round(darkAlphaBase * darkWristFade * 250);
              }
            }
          }

          lightCtx.putImageData(lightImg, 0, 0);
          if (darkCtx && darkImg) {
            darkCtx.putImageData(darkImg, 0, 0);
          }

          const bakeSquare = (cropCanvas: HTMLCanvasElement): string => {
            const sq = document.createElement("canvas");
            const size = 480;
            sq.width = size;
            sq.height = size;
            const sqCtx = sq.getContext("2d");
            if (!sqCtx) return "";
            const drawW = 442;
            const drawH = Math.round((ch / cw) * drawW);
            const dx = Math.round((size - drawW) / 2);
            const dy = Math.round((size - drawH) / 2);
            sqCtx.drawImage(cropCanvas, dx, dy, drawW, drawH);
            return sq.toDataURL("image/png");
          };

          return {
            light: bakeSquare(lightCrop),
            dark: darkCrop ? bakeSquare(darkCrop) : "",
          };
        };

        const upper =
          splitMode === "diagonal"
            ? buildRegion(0.0, 0.04, 0.57, 0.58, "left", "upper")
            : buildRegion(0.0, 0.0, 0.54, 0.465, "left", "upper");
        const lower =
          splitMode === "diagonal"
            ? buildRegion(0.46, 0.38, 1.0, 1.0, "right", "lower")
            : buildRegion(0.36, 0.465, 1.0, 1.0, "right", "lower");

        resolve({ upper, lower });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = reject;
    img.src = src;
  });
}

function extractHandTexturePair(aboutSrc: string, adamSrc: string): Promise<HandTexturePair> {
  if (cachedHandTexturesPromise) return cachedHandTexturesPromise;

  cachedHandTexturesPromise = Promise.all([
    buildSourceRegions(aboutSrc, "horizontal", false),
    buildSourceRegions(adamSrc, "diagonal", true),
  ]).then(([aboutRegions, adamRegions]) => ({
    aboutUpperLight: aboutRegions.upper.light,
    aboutLowerLight: aboutRegions.lower.light,
    adamUpperLight: adamRegions.upper.light,
    adamLowerLight: adamRegions.lower.light,
    adamUpperDark: adamRegions.upper.dark,
    adamLowerDark: adamRegions.lower.dark,
  }));

  return cachedHandTexturesPromise;
}

const HAND_SQUARE_BASE_PX = 480;

interface IntroSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  textures: HandTexturePair | null;
  reducedMotionStatic: boolean;
}

const IntroSection: React.FC<IntroSectionProps> = ({
  sectionRef,
  textures,
  reducedMotionStatic,
}) => {
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.82", "start 0.12"],
  });

  const { scrollYProgress: handsScrollProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 78,
    damping: 26,
    mass: 0.5,
    restDelta: 0.001,
  });

  const smoothHandsProgress = useSpring(handsScrollProgress, {
    stiffness: 68,
    damping: 26,
    mass: 0.6,
    restDelta: 0.001,
  });

  const shouldReduceMotion = useReducedMotion();
  const textParallaxY = useTransform(smoothHandsProgress, [0, 0.5, 1], [46, 0, -46]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative flex min-h-[100dvh] flex-col justify-center overflow-hidden bg-transparent px-4 pt-[calc(var(--navbar-height,56px)+1.25rem)] pb-10 sm:px-8 sm:pt-[calc(var(--navbar-height,72px)+1.5rem)] sm:pb-14 lg:px-12"
    >
      {/* Static fallback hands when user prefers reduced motion */}
      {reducedMotionStatic && textures && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          <img
            src={textures.aboutUpperLight}
            alt=""
            className="absolute -left-[6%] top-[6%] h-[300px] w-[300px] object-contain opacity-85 sm:left-[2%] sm:h-[440px] sm:w-[440px] lg:left-[4%] lg:h-[520px] lg:w-[520px]"
          />
          <img
            src={textures.aboutLowerLight}
            alt=""
            className="absolute -right-[6%] bottom-[6%] h-[300px] w-[300px] object-contain opacity-85 sm:right-[2%] sm:h-[440px] sm:w-[440px] lg:right-[4%] lg:h-[520px] lg:w-[520px]"
          />
        </div>
      )}

      <motion.div
        style={shouldReduceMotion ? undefined : { y: textParallaxY }}
        className="relative z-20 mx-auto w-full max-w-[1920px] will-change-transform"
      >
        <div className="mx-auto max-w-[310px] text-center sm:max-w-[540px] lg:max-w-[630px] xl:max-w-[680px]">
          <h2 className="font-display flex flex-wrap justify-center gap-x-[0.23em] gap-y-[0.08em] text-[22px] font-normal leading-[1.26] tracking-[-0.015em] sm:text-[28px] lg:text-[33px] lg:leading-[1.22]">
            {INTRO_HEADLINE_WORDS.map((word, idx) => (
              <IntroRevealWord
                key={`${word}-${idx}`}
                word={word}
                index={idx}
                progress={smoothProgress}
              />
            ))}
          </h2>

          <p className="mx-auto mt-6 max-w-[310px] font-sans text-[15px] font-normal leading-[1.6] text-[#555555] sm:mt-7 sm:max-w-[490px] sm:text-base lg:mt-8 lg:max-w-[560px] lg:text-[17px]">
            Univens works alongside business leaders to manage these
            requirements, bring in the right capabilities and help turn
            opportunities into action.
          </p>
        </div>
      </motion.div>
    </section>
  );
};

interface OfferingsCarouselSectionProps {
  sectionId?: string;
  variant?: "light" | "dark-reveal";
  activeStrength: string;
  onSelectStrength: (id: string) => void;
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}

type CardIconComponent = React.ComponentType<{
  className?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}>;

const STRENGTH_ICONS: Record<string, CardIconComponent> = {
  presence: Globe,
  acquisition: TrendingUp,
  systems: Workflow,
  products: Layers,
  expansion: GitMerge,
  direction: Compass,
};

const CoverDesignMotif: React.FC<{
  pillarId: string;
  tone: "dark" | "light" | "light-minimal";
}> = ({ pillarId, tone }) => {
  const isLight = tone === "light";
  const isMinimalLight = tone === "light-minimal";
  const primary = isMinimalLight ? "#135126" : isLight ? "#FFFCEF" : "#DEEFE4";
  const secondary = isMinimalLight
    ? "#71977D"
    : isLight
      ? "#DEEFE4"
      : "#A1B9A8";
  const accent = isMinimalLight ? "#181A1B" : "#FFBB40";
  const emerald = isMinimalLight
    ? "#427451"
    : isLight
      ? "#A1B9A8"
      : "#427451";
  const surfaceFill = isMinimalLight
    ? "#FFFFFF"
    : isLight
      ? "#103018"
      : "#101413";
  const frameClass = cn(
    "absolute right-0 top-0 h-full w-[66%]",
    isMinimalLight
      ? "opacity-[0.22]"
      : isLight
        ? "opacity-[0.34]"
        : "opacity-[0.26]"
  );

  switch (pillarId) {
    case "presence":
      return (
        <svg
          viewBox="0 0 260 120"
          fill="none"
          className={frameClass}
          preserveAspectRatio="xMaxYMid slice"
        >
          {/* Globe meridians & latitude horizon */}
          <circle cx="212" cy="60" r="46" stroke={emerald} strokeWidth="1.25" strokeOpacity="0.65" />
          <ellipse cx="212" cy="60" rx="22" ry="46" stroke={secondary} strokeWidth="1" strokeOpacity="0.55" />
          <ellipse cx="212" cy="60" rx="46" ry="16" stroke={secondary} strokeWidth="1" strokeOpacity="0.45" />
          <line x1="166" y1="60" x2="258" y2="60" stroke={primary} strokeWidth="0.9" strokeOpacity="0.38" />
          {/* Floating browser / digital canvas frame */}
          <rect
            x="118"
            y="24"
            width="86"
            height="58"
            rx="5"
            fill={surfaceFill}
            fillOpacity={isMinimalLight ? 0.85 : 0.42}
            stroke={primary}
            strokeWidth="1.25"
            strokeOpacity="0.65"
          />
          <line x1="118" y1="36" x2="204" y2="36" stroke={primary} strokeWidth="0.9" strokeOpacity="0.4" />
          <circle cx="127" cy="30" r="1.6" fill={accent} fillOpacity="0.85" />
          <circle cx="133" cy="30" r="1.6" fill={secondary} fillOpacity="0.65" />
          <circle cx="139" cy="30" r="1.6" fill={secondary} fillOpacity="0.45" />
          {/* Editorial wireframe bars inside viewport */}
          <rect x="128" y="44" width="38" height="4" rx="2" fill={primary} fillOpacity="0.55" />
          <rect x="128" y="53" width="52" height="2.5" rx="1.25" fill={secondary} fillOpacity="0.42" />
          <rect x="128" y="60" width="30" height="12" rx="2" stroke={accent} strokeWidth="1" strokeOpacity="0.6" />
          <rect x="164" y="60" width="30" height="12" rx="2" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.45" />
          {/* Beacon signal node */}
          <circle cx="232" cy="34" r="3" fill={accent} fillOpacity="0.9" />
          <circle cx="232" cy="34" r="8" stroke={accent} strokeWidth="1" strokeOpacity="0.45" />
        </svg>
      );

    case "acquisition":
      return (
        <svg
          viewBox="0 0 260 120"
          fill="none"
          className={frameClass}
          preserveAspectRatio="xMaxYMid slice"
        >
          {/* Baseline & horizon reference grid */}
          <line x1="104" y1="94" x2="248" y2="94" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.38" />
          <line x1="118" y1="68" x2="248" y2="68" stroke={secondary} strokeWidth="0.7" strokeDasharray="3 4" strokeOpacity="0.28" />
          <line x1="138" y1="42" x2="248" y2="42" stroke={secondary} strokeWidth="0.7" strokeDasharray="3 4" strokeOpacity="0.28" />
          {/* Demand momentum histogram bars */}
          <rect x="126" y="76" width="12" height="18" rx="2" fill={emerald} fillOpacity="0.45" />
          <rect x="146" y="64" width="12" height="30" rx="2" fill={emerald} fillOpacity="0.55" />
          <rect x="166" y="52" width="12" height="42" rx="2" fill={secondary} fillOpacity="0.45" />
          <rect x="186" y="38" width="12" height="56" rx="2" fill={primary} fillOpacity="0.38" />
          <rect x="206" y="24" width="12" height="70" rx="2" fill={accent} fillOpacity="0.42" />
          {/* Ascending growth trajectory spline */}
          <path
            d="M112 86 C144 82, 166 64, 186 46 C202 32, 218 26, 234 22"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.9"
          />
          <path
            d="M112 92 C152 88, 178 74, 234 32"
            stroke={primary}
            strokeWidth="1.1"
            strokeDasharray="2 3"
            strokeOpacity="0.5"
          />
          {/* Expanding audience reach waves radiating from peak beacon */}
          <circle cx="234" cy="22" r="3.5" fill={accent} />
          <circle cx="234" cy="22" r="12" stroke={accent} strokeWidth="1.1" strokeOpacity="0.55" />
          <circle cx="234" cy="22" r="24" stroke={primary} strokeWidth="1" strokeOpacity="0.35" />
          <circle cx="234" cy="22" r="38" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.22" />
        </svg>
      );

    case "systems":
      return (
        <svg
          viewBox="0 0 260 120"
          fill="none"
          className={frameClass}
          preserveAspectRatio="xMaxYMid slice"
        >
          {/* Interlocking precision ring gear */}
          <circle cx="218" cy="58" r="34" stroke={emerald} strokeWidth="1.5" strokeOpacity="0.6" />
          <circle
            cx="218"
            cy="58"
            r="26"
            stroke={primary}
            strokeWidth="3.5"
            strokeDasharray="4 6"
            strokeOpacity="0.45"
          />
          <circle cx="218" cy="58" r="12" stroke={accent} strokeWidth="1.4" strokeOpacity="0.75" />
          <circle cx="218" cy="58" r="3.5" fill={accent} fillOpacity="0.9" />
          {/* Orthogonal automation pipeline traces */}
          <path
            d="M108 38 H144 L158 52 H188"
            stroke={primary}
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
          <path
            d="M122 82 H154 L168 66 H192"
            stroke={secondary}
            strokeWidth="1.25"
            strokeOpacity="0.55"
          />
          <path
            d="M144 38 V22 H218 V24"
            stroke={accent}
            strokeWidth="1.1"
            strokeOpacity="0.55"
          />
          {/* Connected processor & data nodes */}
          <rect
            x="100"
            y="30"
            width="16"
            height="16"
            rx="3"
            fill={surfaceFill}
            fillOpacity={isMinimalLight ? 0.92 : 0.55}
            stroke={primary}
            strokeWidth="1.25"
            strokeOpacity="0.75"
          />
          <rect
            x="114"
            y="74"
            width="16"
            height="16"
            rx="3"
            fill={surfaceFill}
            fillOpacity={isMinimalLight ? 0.92 : 0.55}
            stroke={secondary}
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />
          <rect
            x="152"
            y="50"
            width="18"
            height="18"
            rx="3"
            transform="rotate(45 161 59)"
            fill={surfaceFill}
            fillOpacity={isMinimalLight ? 0.92 : 0.6}
            stroke={accent}
            strokeWidth="1.25"
            strokeOpacity="0.85"
          />
          <circle cx="161" cy="59" r="2.2" fill={accent} />
        </svg>
      );

    case "products":
      return (
        <svg
          viewBox="0 0 260 120"
          fill="none"
          className={frameClass}
          preserveAspectRatio="xMaxYMid slice"
        >
          {/* Isometric modular architecture stack (Infra -> Logic -> Interface) */}
          {/* Bottom layer */}
          <polygon
            points="182,70 232,88 182,106 132,88"
            fill={emerald}
            fillOpacity="0.22"
            stroke={secondary}
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
          {/* Middle layer */}
          <polygon
            points="182,48 232,66 182,84 132,66"
            fill={isMinimalLight ? "#FFFFFF" : isLight ? "#103018" : "#16201B"}
            fillOpacity={isMinimalLight ? 0.85 : 0.5}
            stroke={primary}
            strokeWidth="1.35"
            strokeOpacity="0.65"
          />
          {/* Top flagship product interface layer */}
          <polygon
            points="182,22 234,41 182,60 130,41"
            fill={accent}
            fillOpacity="0.16"
            stroke={accent}
            strokeWidth="1.6"
            strokeOpacity="0.88"
          />
          {/* Vertical structural connector pillars */}
          <line x1="182" y1="60" x2="182" y2="106" stroke={primary} strokeWidth="0.9" strokeDasharray="2 3" strokeOpacity="0.45" />
          <line x1="132" y1="43" x2="132" y2="88" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.38" />
          <line x1="232" y1="43" x2="232" y2="88" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.38" />
          {/* Precision wireframe core on top plane */}
          <polygon
            points="182,30 206,39 182,48 158,39"
            stroke={primary}
            strokeWidth="1"
            strokeOpacity="0.7"
          />
          <circle cx="182" cy="39" r="2.8" fill={accent} />
          {/* Precision corner registration brackets */}
          <path d="M114 26 V18 H122" stroke={secondary} strokeWidth="1.1" strokeOpacity="0.45" />
          <path d="M248 96 V104 H240" stroke={secondary} strokeWidth="1.1" strokeOpacity="0.45" />
        </svg>
      );

    case "expansion":
      return (
        <svg
          viewBox="0 0 260 120"
          fill="none"
          className={frameClass}
          preserveAspectRatio="xMaxYMid slice"
        >
          {/* Horizon latitude & meridian map arcs */}
          <path d="M100 94 Q180 64 256 84" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.38" />
          <path d="M110 56 Q184 30 256 46" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.3" />
          <path d="M168 10 V112" stroke={secondary} strokeWidth="0.8" strokeDasharray="2 4" strokeOpacity="0.28" />
          {/* Intercontinental commercial route arcs */}
          <path
            d="M126 84 C146 36, 186 24, 212 42"
            stroke={accent}
            strokeWidth="1.75"
            strokeOpacity="0.85"
          />
          <path
            d="M126 84 C168 88, 206 76, 236 32"
            stroke={primary}
            strokeWidth="1.35"
            strokeOpacity="0.68"
          />
          <path
            d="M174 62 C196 42, 220 48, 238 78"
            stroke={secondary}
            strokeWidth="1.2"
            strokeDasharray="3 3"
            strokeOpacity="0.65"
          />
          {/* Origin & frontier market hub coordinates */}
          <circle cx="126" cy="84" r="3.5" fill={primary} fillOpacity="0.9" />
          <circle cx="126" cy="84" r="9" stroke={primary} strokeWidth="1" strokeOpacity="0.4" />

          <circle cx="174" cy="62" r="3" fill={secondary} fillOpacity="0.85" />
          <circle cx="174" cy="62" r="8" stroke={secondary} strokeWidth="0.9" strokeOpacity="0.35" />

          <circle cx="212" cy="42" r="3.5" fill={accent} />
          <circle cx="212" cy="42" r="10" stroke={accent} strokeWidth="1.1" strokeOpacity="0.55" />

          <circle cx="236" cy="32" r="2.8" fill={accent} fillOpacity="0.9" />
          <circle cx="236" cy="32" r="14" stroke={emerald} strokeWidth="1" strokeOpacity="0.45" />

          <circle cx="238" cy="78" r="2.6" fill={primary} fillOpacity="0.75" />
        </svg>
      );

    case "direction":
    default:
      return (
        <svg
          viewBox="0 0 260 120"
          fill="none"
          className={frameClass}
          preserveAspectRatio="xMaxYMid slice"
        >
          {/* Calibrated architectural compass dial */}
          <circle cx="208" cy="60" r="44" stroke={emerald} strokeWidth="1.25" strokeOpacity="0.6" />
          <circle
            cx="208"
            cy="60"
            r="35"
            stroke={secondary}
            strokeWidth="1.5"
            strokeDasharray="1.5 6"
            strokeOpacity="0.65"
          />
          <circle cx="208" cy="60" r="20" stroke={primary} strokeWidth="1" strokeOpacity="0.5" />
          {/* Cardinal crosshair sightlines */}
          <line x1="154" y1="60" x2="256" y2="60" stroke={primary} strokeWidth="1" strokeOpacity="0.48" />
          <line x1="208" y1="8" x2="208" y2="112" stroke={primary} strokeWidth="1" strokeOpacity="0.42" />
          {/* Precision compass needle angled cleanly along strategic bearing */}
          <polygon
            points="234,34 214,66 208,60 202,54"
            fill={accent}
            fillOpacity="0.82"
          />
          <polygon
            points="182,86 202,54 208,60 214,66"
            stroke={primary}
            strokeWidth="1.1"
            strokeOpacity="0.7"
          />
          <circle cx="208" cy="60" r="3.2" fill={primary} />
          {/* Convergent parallel alignment vectors locking onto bearing */}
          <path d="M112 46 H162 L172 56" stroke={secondary} strokeWidth="1.2" strokeOpacity="0.55" />
          <path d="M104 60 H164" stroke={accent} strokeWidth="1.5" strokeOpacity="0.75" />
          <path d="M118 74 H162 L172 64" stroke={secondary} strokeWidth="1.2" strokeOpacity="0.55" />
        </svg>
      );
  }
};

const SERVICE_ICONS: Record<string, CardIconComponent> = {
  "Website Development": Code2,
  "Website Design and UX/UI": LayoutTemplate,
  "Branding and Brand Identity": SwatchBook,
  "Search Engine Optimisation (SEO)": Search,
  "Website Maintenance": ShieldCheck,
  "Digital Marketing": Megaphone,
  "Performance Marketing": Gauge,
  "Search Engine Marketing": MousePointerClick,
  "Social Media Marketing": Share2,
  "Content Marketing": FileText,
  "Lead Generation": UserPlus,
  "CRM Implementation": Database,
  "Workflow Automation": Workflow,
  "Business Process Automation": Cog,
  "System Integration": Link2,
  "Digital Infrastructure": Server,
  "AI-enabled Solutions": BrainCircuit,
  "Product Development": Package,
  "Web Application Development": AppWindow,
  "Mobile Application Development": Smartphone,
  "Product Enhancement": SlidersHorizontal,
  "Ongoing Engineering Support": Terminal,
  "Distribution Partnerships": Route,
  "Channel Development": GitBranch,
  "Technology Partnerships": Blocks,
  "Commercial Collaboration": Handshake,
  "Market Access Support": MapPin,
  "Business Requirement Assessment": ClipboardCheck,
  "Growth Consulting": LineChart,
  "Business and Digital Strategy": Compass,
  "Opportunity Assessment": Crosshair,
  "Execution Planning": CalendarCheck,
  "Capability Planning": Puzzle,
};

function solveSoothingGlideEase(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // C2 quintic smootherstep: zero initial velocity/acceleration, effortless glide, zero-jerk settle
  return x * x * x * (x * (x * 6 - 15) + 10);
}

const OfferingsCarouselSection: React.FC<OfferingsCarouselSectionProps> = ({
  sectionId,
  variant = "light",
  activeStrength,
  onSelectStrength,
  onOpenBrief,
}) => {
  const isDarkVariant = variant === "dark-reveal";
  const [isDarkSurfaceRevealed, setIsDarkSurfaceRevealed] = useState(false);
  const total = CORE_STRENGTHS.length;
  const activeIndex = Math.max(
    0,
    CORE_STRENGTHS.findIndex((pillar) => pillar.id === activeStrength)
  );

  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const activeIndexRef = useRef(activeIndex);
  const isProgrammaticScrollRef = useRef(false);
  const scrollDrivenRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const edgeScrollRafRef = useRef<number | null>(null);
  const edgeTargetVelRef = useRef(0);
  const edgeVelRef = useRef(0);
  const isInEdgeTerminalRef = useRef(false);
  const hoverClearTimerRef = useRef<number | null>(null);
  const programmaticReleaseTimerRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);
  const [hoveredCardVIdx, setHoveredCardVIdx] = useState<number | null>(null);
  const [scrollBounds, setScrollBounds] = useState({
    canPrev: false,
    canNext: true,
  });

  useEffect(() => {
    if (!isDarkVariant) return;
    let checkRafId: number | null = null;

    const checkScrollReveal = () => {
      checkRafId = null;
      const currentEl = sectionRef.current;
      if (!currentEl) return;
      const rect = currentEl.getBoundingClientRect();
      const viewportH =
        window.innerHeight || document.documentElement.clientHeight;
      if (rect.height <= 0 || viewportH <= 0) return;

      const visiblePx = Math.max(
        0,
        Math.min(rect.bottom, viewportH) - Math.max(rect.top, 0)
      );
      const fullViewHeight = Math.min(rect.height, viewportH);
      const visibleRatio = fullViewHeight > 0 ? visiblePx / fullViewHeight : 0;

      setIsDarkSurfaceRevealed((prev) => {
        if (rect.bottom <= 0) return false;
        if (prev) {
          if (rect.top <= 0) return true;
          return visibleRatio >= 0.85;
        }
        return visibleRatio >= 0.95;
      });
    };

    const scheduleCheck = () => {
      if (checkRafId !== null) return;
      checkRafId = window.requestAnimationFrame(checkScrollReveal);
    };

    checkScrollReveal();
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });
    return () => {
      if (checkRafId !== null) {
        window.cancelAnimationFrame(checkRafId);
      }
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
    };
  }, [isDarkVariant]);

  // Scroll-linked soft vertical arrival as viewer enters #offerings
  const { scrollYProgress: sectionScrollProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.92", "start 0.28"],
  });
  const keynoteIntroProgress = useSpring(sectionScrollProgress, {
    stiffness: 78,
    damping: 28,
    mass: 0.5,
    restDelta: 0.001,
  });

  const headingOpacity = useTransform(keynoteIntroProgress, [0, 0.55], [0, 1]);
  const headingY = useTransform(keynoteIntroProgress, [0, 0.55], [10, 0]);
  const deckOpacity = useTransform(keynoteIntroProgress, [0.15, 0.85], [0, 1]);
  const deckY = useTransform(keynoteIntroProgress, [0.15, 0.85], [10, 0]);

  const isDesktopTrack = React.useCallback(
    () => typeof window !== "undefined" && window.innerWidth >= 1024,
    []
  );

  const getTrackPaddingLeft = React.useCallback(() => {
    const track = trackRef.current;
    if (!track || typeof window === "undefined") return 0;
    return parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
  }, []);

  const getAlignedLeft = React.useCallback(
    (idx: number) => {
      const track = trackRef.current;
      const card = cardRefs.current[idx];
      if (!track || !card) return 0;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (isDesktopTrack()) {
        const padLeft = getTrackPaddingLeft();
        return Math.max(0, Math.min(maxScroll, card.offsetLeft - padLeft));
      }
      const raw = card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;
      return Math.max(0, Math.min(maxScroll, raw));
    },
    [getTrackPaddingLeft, isDesktopTrack]
  );

  const updateScrollBounds = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const canPrev = track.scrollLeft > 2;
    const canNext = maxScroll > 2 && track.scrollLeft < maxScroll - 2;
    setScrollBounds((prev) =>
      prev.canPrev === canPrev && prev.canNext === canNext
        ? prev
        : { canPrev, canNext }
    );
  }, []);

  const cancelGlide = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (programmaticReleaseTimerRef.current !== null) {
      window.clearTimeout(programmaticReleaseTimerRef.current);
      programmaticReleaseTimerRef.current = null;
    }
    isProgrammaticScrollRef.current = false;
  }, []);

  const scrollToIndex = React.useCallback(
    (targetIdx: number) => {
      const clampedIdx = Math.max(0, Math.min(total - 1, targetIdx));
      const track = trackRef.current;
      if (!track || !cardRefs.current[clampedIdx]) return;

      const targetLeft = getAlignedLeft(clampedIdx);
      const startLeft = track.scrollLeft;
      const distance = targetLeft - startLeft;

      activeIndexRef.current = clampedIdx;

      if (Math.abs(distance) < 1) {
        track.scrollLeft = targetLeft;
        updateScrollBounds();
        return;
      }

      const prefersReducedMotion =
        shouldReduceMotion ||
        (typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      if (prefersReducedMotion) {
        track.scrollLeft = targetLeft;
        updateScrollBounds();
        return;
      }

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (programmaticReleaseTimerRef.current !== null) {
        window.clearTimeout(programmaticReleaseTimerRef.current);
        programmaticReleaseTimerRef.current = null;
      }

      isProgrammaticScrollRef.current = true;

      // Natural, unhurried glide proportional to travel distance
      const duration = Math.min(950, Math.max(580, Math.round(520 + Math.abs(distance) * 0.35)));
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = solveSoothingGlideEase(progress);
        track.scrollLeft = startLeft + distance * eased;
        updateScrollBounds();

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          track.scrollLeft = targetLeft;
          updateScrollBounds();
          programmaticReleaseTimerRef.current = window.setTimeout(() => {
            programmaticReleaseTimerRef.current = null;
            isProgrammaticScrollRef.current = false;
          }, 80);
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [getAlignedLeft, shouldReduceMotion, total, updateScrollBounds]
  );

  useLayoutEffect(() => {
    const track = trackRef.current;
    const card = cardRefs.current[activeIndex];
    if (!track || !card) return;
    track.scrollLeft = getAlignedLeft(activeIndex);
    activeIndexRef.current = activeIndex;
    updateScrollBounds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (isProgrammaticScrollRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      track.scrollLeft = getAlignedLeft(activeIndexRef.current);
      updateScrollBounds();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [getAlignedLeft, updateScrollBounds]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (scrollDrivenRef.current) {
      scrollDrivenRef.current = false;
      return;
    }

    scrollToIndex(activeIndex);
  }, [activeIndex, scrollToIndex]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (edgeScrollRafRef.current !== null) {
        window.cancelAnimationFrame(edgeScrollRafRef.current);
      }
      if (hoverClearTimerRef.current !== null) {
        window.clearTimeout(hoverClearTimerRef.current);
      }
      if (programmaticReleaseTimerRef.current !== null) {
        window.clearTimeout(programmaticReleaseTimerRef.current);
      }
    };
  }, []);

  const stopEdgeScroll = React.useCallback(() => {
    edgeTargetVelRef.current = 0;
    edgeVelRef.current = 0;
    isInEdgeTerminalRef.current = false;
    if (edgeScrollRafRef.current !== null) {
      window.cancelAnimationFrame(edgeScrollRafRef.current);
      edgeScrollRafRef.current = null;
    }
  }, []);

  const startEdgeScrollLoop = React.useCallback(() => {
    if (edgeScrollRafRef.current !== null) return;
    let lastTime = performance.now();

    const step = (now: number) => {
      const track = trackRef.current;
      if (!track) {
        edgeScrollRafRef.current = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targetVel = edgeTargetVelRef.current;
      edgeVelRef.current +=
        (targetVel - edgeVelRef.current) * (1 - Math.exp(-dt * 6.5));

      if (Math.abs(targetVel) < 0.5 && Math.abs(edgeVelRef.current) < 1.2) {
        edgeVelRef.current = 0;
        edgeScrollRafRef.current = null;
        return;
      }

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const nextLeft = Math.max(
        0,
        Math.min(maxScroll, track.scrollLeft + edgeVelRef.current * dt)
      );
      track.scrollLeft = nextLeft;
      updateScrollBounds();

      if (
        (nextLeft <= 0 && edgeTargetVelRef.current <= 0) ||
        (nextLeft >= maxScroll && edgeTargetVelRef.current >= 0)
      ) {
        edgeVelRef.current = 0;
        edgeScrollRafRef.current = null;
        return;
      }

      edgeScrollRafRef.current = window.requestAnimationFrame(step);
    };

    edgeScrollRafRef.current = window.requestAnimationFrame(step);
  }, [updateScrollBounds]);

  const handleCardPointerEnter = (vIdx: number, pointerType: string) => {
    if (pointerType === "touch" || isInEdgeTerminalRef.current) return;
    if (hoverClearTimerRef.current !== null) {
      window.clearTimeout(hoverClearTimerRef.current);
      hoverClearTimerRef.current = null;
    }
    setHoveredCardVIdx(vIdx);
  };

  const handleCardPointerLeave = (vIdx: number, pointerType: string) => {
    if (pointerType === "touch") return;
    if (hoverClearTimerRef.current !== null) {
      window.clearTimeout(hoverClearTimerRef.current);
    }
    hoverClearTimerRef.current = window.setTimeout(() => {
      hoverClearTimerRef.current = null;
      setHoveredCardVIdx((current) => (current === vIdx ? null : current));
    }, 90);
  };

  const clearCardHover = React.useCallback(() => {
    if (hoverClearTimerRef.current !== null) {
      window.clearTimeout(hoverClearTimerRef.current);
      hoverClearTimerRef.current = null;
    }
    setHoveredCardVIdx(null);
  }, []);

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const prefersReducedMotion =
      shouldReduceMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (prefersReducedMotion) return;

    const track = trackRef.current;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;

    const x = e.clientX - rect.left;
    const edgeZone = Math.min(148, Math.max(84, rect.width * 0.11));
    const MAX_EDGE_SPEED = 240;

    let targetVel = 0;
    if (x < edgeZone) {
      const ratio = Math.max(0, Math.min(1, (edgeZone - x) / edgeZone));
      const smoothRatio = ratio * ratio * (3 - 2 * ratio);
      targetVel = -MAX_EDGE_SPEED * smoothRatio;
    } else if (rect.width - x < edgeZone) {
      const ratio = Math.max(
        0,
        Math.min(1, (edgeZone - (rect.width - x)) / edgeZone)
      );
      const smoothRatio = ratio * ratio * (3 - 2 * ratio);
      targetVel = MAX_EDGE_SPEED * smoothRatio;
    }

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (
      (targetVel < 0 && track.scrollLeft <= 1) ||
      (targetVel > 0 && track.scrollLeft >= maxScroll - 1)
    ) {
      targetVel = 0;
    }

    edgeTargetVelRef.current = targetVel;
    const inEdge = Math.abs(targetVel) > 6;
    isInEdgeTerminalRef.current = inEdge;

    if (inEdge) {
      cancelGlide();
      clearCardHover();
      startEdgeScrollLoop();
    }
  };

  const handleStep = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const currentLeft = track.scrollLeft;

    let nextIdx = activeIndex;
    if (direction === 1) {
      if (currentLeft >= maxScroll - 2) return;
      let found = -1;
      for (let i = 0; i < total; i++) {
        if (getAlignedLeft(i) > currentLeft + 4) {
          found = i;
          break;
        }
      }
      nextIdx = found !== -1 ? found : total - 1;
    } else {
      if (currentLeft <= 2) return;
      let found = -1;
      for (let i = total - 1; i >= 0; i--) {
        if (getAlignedLeft(i) < currentLeft - 4) {
          found = i;
          break;
        }
      }
      nextIdx = found !== -1 ? found : 0;
    }

    scrollDrivenRef.current = false;
    if (nextIdx === activeIndex) {
      scrollToIndex(nextIdx);
      return;
    }
    onSelectStrength(CORE_STRENGTHS[nextIdx].id);
  };

  const handleTrackScroll = () => {
    updateScrollBounds();
    if (isProgrammaticScrollRef.current) return;
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const desktop = isDesktopTrack();
    const padLeft = desktop ? getTrackPaddingLeft() : 0;
    const focalEdge = desktop
      ? track.scrollLeft
      : track.scrollLeft + track.clientWidth / 2;

    let closestIdx = activeIndexRef.current;
    let closestDistance = Infinity;
    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardAnchor = desktop
        ? card.offsetLeft - padLeft
        : card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardAnchor - focalEdge);
      if (dist < closestDistance) {
        closestDistance = dist;
        closestIdx = idx;
      }
    });

    if (
      desktop &&
      maxScroll > 0 &&
      track.scrollLeft >= maxScroll - 2 &&
      activeIndexRef.current >= closestIdx
    ) {
      return;
    }

    activeIndexRef.current = closestIdx;

    const matchedPillar = CORE_STRENGTHS[closestIdx];
    if (matchedPillar && matchedPillar.id !== activeStrength) {
      scrollDrivenRef.current = true;
      onSelectStrength(matchedPillar.id);
    }
  };

  const handleCardSelect = (idx: number, pillarId: string) => {
    const track = trackRef.current;
    const card = cardRefs.current[idx];

    if (track && card && isDesktopTrack()) {
      const padLeft = getTrackPaddingLeft();
      const visibleLeft = track.scrollLeft + padLeft - 4;
      const visibleRight = track.scrollLeft + track.clientWidth + 4;
      const isComfortablyVisible =
        card.offsetLeft >= visibleLeft &&
        card.offsetLeft + card.offsetWidth <= visibleRight;

      // On desktop, don't yank an already-visible card sideways under the cursor
      if (isComfortablyVisible) {
        scrollDrivenRef.current = true;
        onSelectStrength(pillarId);
        return;
      }
    }

    scrollDrivenRef.current = false;
    onSelectStrength(pillarId);
  };

  const showDarkBg = isDarkVariant && isDarkSurfaceRevealed;

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      data-dusk-section={isDarkVariant ? "" : undefined}
      data-dusk-active={
        isDarkVariant ? (showDarkBg ? "true" : "false") : undefined
      }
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
      className="relative z-30 flex flex-col justify-center overflow-x-clip bg-white pt-14 pb-16 text-[#181A1B] sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24"
    >
      {/* Unified Flat Dusk Background */}
      {isDarkVariant && (
        <div
          aria-hidden="true"
          data-dusk-bg
          style={{ backgroundColor: "#181A1B" }}
          className={cn(
            "pointer-events-none absolute inset-0 z-0 transition-opacity duration-[620ms] ease-in will-change-[opacity]",
            showDarkBg ? "opacity-100" : "opacity-0"
          )}
        />
      )}

      {/* Beat 1: Architectural Header — Title, UX Subtitle & Joined Controls */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { opacity: headingOpacity, y: headingY }
        }
        className="relative z-10 mx-auto w-full max-w-[1920px] px-4 will-change-transform sm:px-8 lg:px-12"
      >
        <h2
          style={
            isDarkVariant
              ? { color: "var(--dusk-heading-color, #181A1B)" }
              : undefined
          }
          className="max-w-2xl font-display text-[24px] font-normal leading-[1.26] tracking-[-0.015em] text-[#181A1B] transition-colors duration-[620ms] ease-in sm:text-[30px] lg:text-[36px] lg:leading-[1.2]"
        >
          Our core strengths
        </h2>

        <div className="mt-3 flex flex-col gap-5 sm:mt-4 sm:flex-row sm:items-end sm:justify-between">
          <p
            style={
              isDarkVariant
                ? { color: "var(--dusk-subtitle-color, #555555)" }
                : undefined
            }
            className="max-w-lg font-sans text-sm font-light leading-[1.6] text-[#555555] transition-colors duration-[620ms] ease-in sm:text-base"
          >
            Six connected capability areas designed to turn business priorities
            into scoped, accountable execution.
          </p>

          <div
            role="group"
            aria-label="Navigate core strengths"
            className="inline-flex w-fit shrink-0 items-center gap-1 sm:self-end"
          >
            <button
              type="button"
              disabled={!scrollBounds.canPrev}
              onClick={() => handleStep(-1)}
              aria-label="Previous service cluster"
              style={
                isDarkVariant
                  ? {
                      color: "var(--dusk-heading-color, #181A1B)",
                    }
                  : undefined
              }
              className={cn(
                "group inline-flex h-10 w-10 items-center justify-center bg-transparent transition-[opacity,color] duration-[620ms] ease-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]",
                !scrollBounds.canPrev
                  ? "opacity-35 cursor-not-allowed"
                  : "cursor-pointer",
                !isDarkVariant && "text-[#181A1B]"
              )}
            >
              <ArrowLeft
                className={cn(
                  "h-4 w-4 transition-colors duration-200",
                  scrollBounds.canPrev &&
                    (isDarkVariant
                      ? "group-hover:text-[var(--dusk-ctrl-hover-fg)]"
                      : "group-hover:text-[#135126]")
                )}
                strokeWidth={1.65}
              />
            </button>
            <button
              type="button"
              disabled={!scrollBounds.canNext}
              onClick={() => handleStep(1)}
              aria-label="Next service cluster"
              style={
                isDarkVariant
                  ? {
                      color: "var(--dusk-heading-color, #181A1B)",
                    }
                  : undefined
              }
              className={cn(
                "group inline-flex h-10 w-10 items-center justify-center bg-transparent transition-[opacity,color] duration-[620ms] ease-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]",
                !scrollBounds.canNext
                  ? "opacity-35 cursor-not-allowed"
                  : "cursor-pointer",
                !isDarkVariant && "text-[#181A1B]"
              )}
            >
              <ArrowRight
                className={cn(
                  "h-4 w-4 transition-colors duration-200",
                  scrollBounds.canNext &&
                    (isDarkVariant
                      ? "group-hover:text-[var(--dusk-ctrl-hover-fg)]"
                      : "group-hover:text-[#135126]")
                )}
                strokeWidth={1.65}
              />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Beat 2: Left-Aligned Horizontal Card Showcase with Right-Edge Peek */}
      <div className="relative z-10 mx-auto mt-7 w-full max-w-[1920px] sm:mt-9 lg:mt-10">
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : { opacity: deckOpacity, y: deckY }
          }
          className="will-change-transform"
        >
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            onTouchStart={() => {
              cancelGlide();
              stopEdgeScroll();
              clearCardHover();
            }}
            onWheel={() => {
              cancelGlide();
              stopEdgeScroll();
            }}
            onPointerMove={handleTrackPointerMove}
            onPointerLeave={(e) => {
              if (e.pointerType !== "touch") {
                edgeTargetVelRef.current = 0;
                isInEdgeTerminalRef.current = false;
                clearCardHover();
              }
            }}
            className="relative -my-5 flex gap-4 overflow-x-auto px-4 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-8 lg:gap-6 lg:px-12"
          >
            {CORE_STRENGTHS.map((pillar, idx) => {
              const isSelected = idx === activeIndex;
              const PillarIcon = STRENGTH_ICONS[pillar.id] ?? Compass;

              return (
                <article
                  key={pillar.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onPointerEnter={(e) =>
                    handleCardPointerEnter(idx, e.pointerType)
                  }
                  onPointerLeave={(e) =>
                    handleCardPointerLeave(idx, e.pointerType)
                  }
                  style={
                    isDarkVariant
                      ? {
                          borderColor:
                            "var(--dusk-card-border, rgba(24,26,27,0.22))",
                        }
                      : undefined
                  }
                  className={cn(
                    "group relative flex w-[88%] shrink-0 flex-col overflow-hidden rounded-[4px] border sm:w-[440px] lg:min-h-[468px] lg:w-[404px] xl:min-h-[480px] xl:w-[420px] 2xl:min-h-[492px] 2xl:w-[444px]",
                    isDarkVariant
                      ? "z-10 transition-[border-color] duration-[620ms] ease-in"
                      : "z-10 border-[#181A1B]/[0.11] bg-white transition-colors duration-200 hover:border-[#181A1B]/[0.24]"
                  )}
                >
                  {/* Dark Theme Card Base (dark-reveal section only) */}
                  {isDarkVariant && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0 bg-[#141617]"
                    />
                  )}

                  {/* Light Theme Card Surface */}
                  {isDarkVariant && (
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-0 z-[1] bg-white transition-opacity duration-[620ms] ease-in will-change-[opacity]",
                        showDarkBg ? "opacity-100" : "opacity-0"
                      )}
                    />
                  )}

                  {/* Level 1 Header Lockup: Top Cover (Heading + Description) & Overlapping PFP (Card Icon) */}
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleCardSelect(idx, pillar.id)}
                    className="relative z-10 w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#427451]"
                  >
                    {/* Top Cover Area */}
                    <div
                      style={
                        isDarkVariant
                          ? {
                              borderColor:
                                "var(--dusk-card-divider, rgba(255,255,255,0.1))",
                            }
                          : undefined
                      }
                      className={cn(
                        "relative overflow-hidden px-6 pt-5 pb-4 sm:px-7 sm:pt-6 sm:pb-5 lg:px-8",
                        isDarkVariant
                          ? "border-b border-white/[0.1] transition-colors duration-[620ms] ease-in"
                          : "bg-[#F4F7F5]"
                      )}
                    >
                      {isDarkVariant ? (
                        <>
                          {/* Flat Dark Cover */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#101413]"
                          >
                            <CoverDesignMotif pillarId={pillar.id} tone="dark" />
                          </div>

                          {/* Flat Light-Section Cover */}
                          <div
                            aria-hidden="true"
                            className={cn(
                              "pointer-events-none absolute inset-0 z-[1] overflow-hidden bg-[#135126] transition-opacity duration-[620ms] ease-in will-change-[opacity]",
                              showDarkBg ? "opacity-100" : "opacity-0"
                            )}
                          >
                            <CoverDesignMotif pillarId={pillar.id} tone="light" />
                          </div>
                        </>
                      ) : (
                        /* Flat Minimal Light-Mode Cover */
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#F4F7F5]"
                        >
                          <CoverDesignMotif
                            pillarId={pillar.id}
                            tone="light-minimal"
                          />
                        </div>
                      )}

                      {/* Heading & Description inside Cover Area */}
                      <div className="relative z-10 flex min-h-[60px] flex-col justify-center pl-[72px] sm:min-h-[68px] sm:pl-[84px]">
                        <h3
                          style={
                            isDarkVariant
                              ? { color: "var(--dusk-card-title, #FFFFFF)" }
                              : undefined
                          }
                          className={cn(
                            "font-display text-[20px] font-semibold leading-[1.18] tracking-[-0.02em] sm:text-[22px]",
                            isDarkVariant
                              ? "text-white transition-colors duration-[620ms] ease-in"
                              : "text-[#181A1B]"
                          )}
                        >
                          {pillar.name}
                        </h3>
                        <p
                          style={
                            isDarkVariant
                              ? {
                                  color:
                                    "var(--dusk-card-tagline, rgba(208,205,211,0.9))",
                                }
                              : undefined
                          }
                          className={cn(
                            "mt-1 font-sans text-[12.5px] font-normal leading-[1.42] sm:text-[13.5px]",
                            isDarkVariant
                              ? "text-[#D0CDD3]/90 transition-colors duration-[620ms] ease-in"
                              : "text-[#555555]"
                          )}
                        >
                          {pillar.tagline}
                        </p>
                      </div>
                    </div>

                    {/* Overlapping Square PFP Tile with Card Icon */}
                    <div className="relative z-20 px-6 sm:px-7 lg:px-8">
                      <div
                        style={
                          isDarkVariant
                            ? {
                                backgroundColor:
                                  "var(--dusk-card-pfp-bg, #135126)",
                                borderColor:
                                  "var(--dusk-card-pfp-border, #141617)",
                              }
                            : undefined
                        }
                        className={cn(
                          "-mt-[38px] mb-3 inline-flex h-14 w-14 items-center justify-center rounded-[4px] border-[3px] sm:-mt-[44px] sm:mb-3.5 sm:h-16 sm:w-16",
                          isDarkVariant
                            ? "border-[#141617] bg-[#135126] transition-[background-color,border-color] duration-[620ms] ease-in"
                            : "border-white bg-[#181A1B]"
                        )}
                      >
                        <PillarIcon
                          style={
                            isDarkVariant
                              ? {
                                  color:
                                    "var(--dusk-card-pfp-icon, #FFFFFF)",
                                }
                              : undefined
                          }
                          className={cn(
                            "h-6 w-6 text-white sm:h-7 sm:w-7",
                            isDarkVariant &&
                              "transition-colors duration-[620ms] ease-in"
                          )}
                          strokeWidth={1.7}
                        />
                      </div>
                    </div>
                  </button>

                  {/* Level 2 Intentional Service Rows: Relevant Icons + Scoped Action Rows */}
                  <ul className="relative z-10 flex flex-1 flex-col">
                    {pillar.deliverables.map((service) => {
                      const ServiceIcon = SERVICE_ICONS[service] ?? Compass;
                      return (
                        <li
                          key={service}
                          style={
                            isDarkVariant
                              ? {
                                  borderColor:
                                    "var(--dusk-card-divider, rgba(255,255,255,0.085))",
                                }
                              : undefined
                          }
                          className={
                            isDarkVariant
                              ? "border-t border-white/[0.085] transition-colors duration-[620ms] ease-in"
                              : undefined
                          }
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onOpenBrief(
                                "brief",
                                pillar.name,
                                `We are looking for ${service} under ${pillar.name}.`
                              )
                            }
                            className={cn(
                              "group/row flex w-full items-center gap-3.5 px-6 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#427451] sm:px-7 lg:px-8",
                              isDarkVariant
                                ? "min-h-[42px] py-2.5 hover:bg-[var(--dusk-card-row-hover)]"
                                : "min-h-[40px] py-2 hover:bg-[#F4F7F5]"
                            )}
                          >
                            <ServiceIcon
                              style={
                                isDarkVariant
                                  ? {
                                      color:
                                        "var(--dusk-card-marker, #A1B9A8)",
                                    }
                                  : undefined
                              }
                              className={cn(
                                "h-4 w-4 shrink-0",
                                isDarkVariant
                                  ? "text-[#A1B9A8] transition-colors duration-[620ms] ease-in group-hover/row:!text-[var(--dusk-card-marker-hover)]"
                                  : "text-[#427451] transition-colors duration-200 group-hover/row:text-[#135126]"
                              )}
                              strokeWidth={1.65}
                            />
                            <span
                              style={
                                isDarkVariant
                                  ? {
                                      color:
                                        "var(--dusk-card-item, rgba(245,247,245,0.95))",
                                    }
                                  : undefined
                              }
                              className={cn(
                                "min-w-0 flex-1 font-sans text-[13.5px] font-medium leading-[1.35] sm:text-[14px]",
                                isDarkVariant
                                  ? "text-[#F5F7F5]/95 transition-colors duration-[620ms] ease-in"
                                  : "text-[#181A1B]/90"
                              )}
                            >
                              {service}
                            </span>
                            <ArrowUpRight
                              style={
                                isDarkVariant
                                  ? { color: "var(--dusk-card-arrow, #FFBB40)" }
                                  : undefined
                              }
                              className={cn(
                                "h-3.5 w-3.5 shrink-0 opacity-0 -translate-x-0.5 transition-[opacity,transform,color] duration-200 group-hover/row:opacity-100 group-hover/row:translate-x-0",
                                isDarkVariant ? "text-[#FFBB40]" : "text-[#135126]"
                              )}
                              strokeWidth={1.75}
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Level 3 Action Footer */}
                  <button
                    type="button"
                    onClick={() => onOpenBrief("brief", pillar.name)}
                    style={
                      isDarkVariant
                        ? {
                            borderColor:
                              "var(--dusk-card-footer-border, rgba(255,255,255,0.1))",
                            backgroundColor:
                              "var(--dusk-card-footer-bg, rgba(255,255,255,0.035))",
                            color: "var(--dusk-card-action, #FFFFFF)",
                          }
                        : undefined
                    }
                    className={cn(
                      "relative z-10 mt-auto flex min-h-[52px] w-full items-center justify-between gap-3 px-6 py-3.5 text-left font-sans text-[13.5px] font-semibold tracking-[-0.01em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#427451] sm:px-7 lg:px-8",
                      isDarkVariant
                        ? "border-t border-white/[0.1] bg-white/[0.035] text-white transition-[background-color,border-color,color] duration-[620ms] ease-in hover:!bg-[var(--dusk-card-footer-hover-bg)]"
                        : "bg-transparent text-[#135126] transition-colors duration-200 hover:bg-[#F4F7F5]"
                    )}
                  >
                    <span
                      className={cn(
                        "whitespace-nowrap transition-colors duration-200",
                        isDarkVariant
                          ? "group-hover:text-[var(--dusk-card-footer-hover-fg)]"
                          : "group-hover:text-[#181A1B]"
                      )}
                    >
                      Discuss {pillar.name}
                    </span>
                    <ArrowUpRight
                      style={
                        isDarkVariant
                          ? { color: "var(--dusk-card-arrow, #FFBB40)" }
                          : undefined
                      }
                      className={cn(
                        "h-4 w-4 shrink-0 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                        isDarkVariant
                          ? "text-[#FFBB40] group-hover:!text-[var(--dusk-card-arrow-hover)]"
                          : "text-[#135126] group-hover:text-[#181A1B]"
                      )}
                      strokeWidth={1.75}
                    />
                  </button>
                </article>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Beat 3: Single-Column Requirement Seed & Possibilities Composer */}
      <div
        id={sectionId === "offerings" ? "possibilities" : undefined}
        className="relative z-10 mx-auto mt-8 w-full max-w-[1920px] scroll-mt-24 px-4 sm:mt-10 sm:px-8 lg:mt-12 lg:px-12"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-5 h-8 w-px bg-[#D0CDD3] sm:mb-6 sm:h-10"
        />
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 text-center sm:gap-6">
          <div>
            <p
              style={
                isDarkVariant
                  ? { color: "var(--dusk-heading-color, #181A1B)" }
                  : undefined
              }
              className="font-display text-lg font-medium leading-[1.35] text-[#181A1B] transition-colors duration-[620ms] ease-in sm:text-xl"
            >
              Not sure where your priority fits?
            </p>
            <p
              style={
                isDarkVariant
                  ? { color: "var(--dusk-subtitle-color, #555555)" }
                  : undefined
              }
              className="mx-auto mt-1.5 max-w-md font-sans text-sm font-light leading-[1.6] text-[#555555] transition-colors duration-[620ms] ease-in"
            >
              Tell us what you need to build, fix, or scale.
            </p>
          </div>

          <PossibilitiesComposer
            onSubmitInquiry={(inquiry, strength, files) =>
              onOpenBrief("brief", strength, inquiry, files)
            }
          />
        </div>
      </div>
    </section>
  );
};

interface StoryMotionValues {
  upperScreenX: MotionValue<number>;
  upperScreenY: MotionValue<number>;
  lowerScreenX: MotionValue<number>;
  lowerScreenY: MotionValue<number>;
  upperCardX: MotionValue<number>;
  upperCardY: MotionValue<number>;
  lowerCardX: MotionValue<number>;
  lowerCardY: MotionValue<number>;
  upperRotate: MotionValue<number>;
  lowerRotate: MotionValue<number>;
  handsScale: MotionValue<number>;
  aboutLightOpacity: MotionValue<number>;
  adamLightOpacity: MotionValue<number>;
  darkOpacity: MotionValue<number>;
  bridgeClipPath: MotionValue<string>;
}

interface GalaxyStar {
  cx: number;
  cy: number;
  r: number;
  fill: string;
  opacity: number;
  group: "a" | "b";
}

// Deterministic astronomical starfield concentrated along the diagonal Milky Way nebula band
const GALAXY_STARS: GalaxyStar[] = Array.from({ length: 92 }, (_, idx) => {
  const s1 = Math.sin(idx * 12.9898 + 1.23) * 43758.5453;
  const u = s1 - Math.floor(s1);
  const s2 = Math.sin(idx * 78.233 + 4.56) * 28461.1329;
  const v = s2 - Math.floor(s2);
  const s3 = Math.sin(idx * 39.425 + 9.81) * 19532.741;
  const w = s3 - Math.floor(s3);

  const onMilkyWayBand = idx < 56;
  const cx = Math.round(u * 1200);
  // Diagonal Milky Way sweep from lower-left toward the fingertip core (x~864, y~205) and upper-right
  const bandCenterY = 420 - u * 330;
  const cy = onMilkyWayBand
    ? Math.max(12, Math.min(488, Math.round(bandCenterY + (v - 0.5) * 230)))
    : Math.round(v * 500);

  const r = Number((0.38 + w * 0.78).toFixed(2));
  const palette = ["#F4F8FF", "#DEEFE4", "#E6EEFA", "#FFE3AA"];
  const fill = palette[idx % palette.length];
  const opacity = Number((0.12 + ((idx * 17) % 10) * 0.042).toFixed(2));

  return { cx, cy, r, fill, opacity, group: idx % 2 === 0 ? "a" : "b" };
});

const ExecutionHandsDarkBackdrop: React.FC<{
  textures: HandTexturePair | null;
  motionValues: StoryMotionValues;
  reducedMotionStatic: boolean;
}> = ({ textures, motionValues, reducedMotionStatic }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Deep Immersive Cosmos Obsidian Gradient */}
      <div
        style={{
          background:
            "radial-gradient(ellipse 96% 90% at 72% 40%, rgba(19, 27, 46, 0.44) 0%, rgba(11, 15, 24, 0.62) 48%, rgba(6, 8, 12, 0.96) 100%)",
        }}
        className="absolute inset-0"
      />

      {/* 2. Subdued Milky Way Oblique Nebula Belt */}
      <div
        style={{
          background:
            "linear-gradient(146deg, rgba(9, 11, 16, 0) 16%, rgba(28, 44, 74, 0.14) 36%, rgba(78, 112, 102, 0.08) 51%, rgba(42, 38, 72, 0.11) 66%, rgba(9, 11, 16, 0) 86%)",
        }}
        className="absolute inset-0"
      />

      {/* 3. Subtle Cosmic Nebula Clouds & Spiral Arm Depth */}
      <div
        style={{
          background:
            "radial-gradient(ellipse 46% 62% at 74% 37%, rgba(64, 94, 142, 0.095) 0%, rgba(108, 138, 124, 0.05) 36%, rgba(32, 36, 68, 0.045) 62%, rgba(9, 11, 16, 0) 84%)",
        }}
        className="hidden sm:block absolute inset-0"
      />
      <div
        style={{
          background:
            "radial-gradient(ellipse 70% 54% at 52% 32%, rgba(64, 94, 142, 0.1) 0%, rgba(108, 138, 124, 0.055) 38%, rgba(32, 36, 68, 0.045) 64%, rgba(9, 11, 16, 0) 86%)",
        }}
        className="sm:hidden absolute inset-0"
      />

      {/* Quiet Outer Nebula Dust Pockets */}
      <div
        style={{
          background:
            "radial-gradient(ellipse 38% 55% at 32% 16%, rgba(38, 54, 88, 0.075) 0%, rgba(98, 126, 114, 0.025) 44%, transparent 76%), radial-gradient(ellipse 42% 54% at 92% 76%, rgba(48, 42, 82, 0.085) 0%, rgba(24, 40, 68, 0.035) 46%, transparent 78%)",
        }}
        className="absolute inset-0"
      />

      {/* Subtle Overhead Cosmic Starlight Veil */}
      <div
        style={{
          background:
            "conic-gradient(from 154deg at 60% -18%, transparent 0deg, rgba(112, 142, 188, 0.03) 12deg, rgba(186, 214, 198, 0.045) 21deg, rgba(82, 98, 142, 0.02) 31deg, transparent 45deg)",
        }}
        className="absolute inset-0"
      />

      {/* 4. Whisper-Quiet Stellar Core Glow between Reaching Fingertips */}
      <div
        style={{
          background:
            "radial-gradient(ellipse 22% 30% at 74% 37%, rgba(255, 206, 132, 0.105) 0%, rgba(255, 187, 64, 0.05) 28%, rgba(126, 158, 178, 0.04) 54%, transparent 78%)",
        }}
        className="hidden sm:block absolute inset-0"
      />
      <div
        style={{
          background:
            "radial-gradient(ellipse 42% 28% at 52% 32%, rgba(255, 206, 132, 0.105) 0%, rgba(255, 187, 64, 0.05) 28%, rgba(126, 158, 178, 0.04) 54%, transparent 78%)",
        }}
        className="sm:hidden absolute inset-0"
      />

      {/* 5. Subdued Deep-Space Starfield */}
      <svg
        viewBox="0 0 1200 500"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 z-[1] h-full w-full"
      >
        <motion.g
          animate={reducedMotionStatic ? undefined : { opacity: [0.62, 0.92, 0.62] }}
          transition={
            reducedMotionStatic
              ? undefined
              : { duration: 7.5, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {GALAXY_STARS.filter((s) => s.group === "a").map((star, idx) => (
            <circle
              key={`sa-${idx}`}
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill={star.fill}
              opacity={star.opacity}
            />
          ))}
        </motion.g>
        <motion.g
          animate={reducedMotionStatic ? undefined : { opacity: [0.88, 0.56, 0.88] }}
          transition={
            reducedMotionStatic
              ? undefined
              : { duration: 9.5, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {GALAXY_STARS.filter((s) => s.group === "b").map((star, idx) => (
            <circle
              key={`sb-${idx}`}
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill={star.fill}
              opacity={star.opacity}
            />
          ))}
        </motion.g>

        {/* Delicate astronomical diffraction glints */}
        <path
          d="M888 176 L889 184 L897 185 L889 186 L888 194 L887 186 L879 185 L887 184 Z"
          fill="#FFF4D8"
          opacity={0.26}
        />
        <path
          d="M622 119 L622.7 124.3 L628 125 L622.7 125.7 L622 131 L621.3 125.7 L616 125 L621.3 124.3 Z"
          fill="#EBF3FF"
          opacity={0.22}
        />
        <path
          d="M1032 95 L1032.6 99.4 L1037 100 L1032.6 100.6 L1032 105 L1031.4 100.6 L1027 100 L1031.4 99.4 Z"
          fill="#DEEFE4"
          opacity={0.2}
        />
      </svg>

      {/* 6. Dark Sculptural Creation of Adam Hands integrated with Section 3 borders */}
      {textures && !reducedMotionStatic && (
        <div className="absolute inset-0 z-[2]">
          <motion.img
            src={textures.adamUpperDark}
            alt=""
            style={{
              width: HAND_SQUARE_BASE_PX,
              height: HAND_SQUARE_BASE_PX,
              marginLeft: -HAND_SQUARE_BASE_PX / 2,
              marginTop: -HAND_SQUARE_BASE_PX / 2,
              x: motionValues.upperCardX,
              y: motionValues.upperCardY,
              rotate: motionValues.upperRotate,
              scale: motionValues.handsScale,
              opacity: motionValues.darkOpacity,
            }}
            className="pointer-events-none absolute left-0 top-0 max-w-none will-change-transform"
          />
          <motion.img
            src={textures.adamLowerDark}
            alt=""
            style={{
              width: HAND_SQUARE_BASE_PX,
              height: HAND_SQUARE_BASE_PX,
              marginLeft: -HAND_SQUARE_BASE_PX / 2,
              marginTop: -HAND_SQUARE_BASE_PX / 2,
              x: motionValues.lowerCardX,
              y: motionValues.lowerCardY,
              rotate: motionValues.lowerRotate,
              scale: motionValues.handsScale,
              opacity: motionValues.darkOpacity,
            }}
            className="pointer-events-none absolute left-0 top-0 max-w-none will-change-transform"
          />
        </div>
      )}

      {textures && reducedMotionStatic && (
        <div className="absolute inset-0 z-[2]">
          <img
            src={textures.adamUpperDark}
            alt=""
            style={{
              width: 440,
              height: 440,
              transform: "translate3d(-87%, -72%, 0) rotate(19deg)",
            }}
            className="hidden sm:block pointer-events-none absolute left-[74%] top-[37%] max-w-none"
          />
          <img
            src={textures.adamLowerDark}
            alt=""
            style={{
              width: 440,
              height: 440,
              transform: "translate3d(-17%, -21%, 0) rotate(6deg)",
            }}
            className="hidden sm:block pointer-events-none absolute left-[74%] top-[37%] max-w-none"
          />
          <img
            src={textures.adamUpperDark}
            alt=""
            style={{
              width: 244,
              height: 244,
              transform: "translate3d(-92%, -63%, 0) rotate(4deg)",
            }}
            className="sm:hidden pointer-events-none absolute left-[52%] top-[32%] max-w-none"
          />
          <img
            src={textures.adamLowerDark}
            alt=""
            style={{
              width: 244,
              height: 244,
              transform: "translate3d(-15%, -23%, 0) rotate(4deg)",
            }}
            className="sm:hidden pointer-events-none absolute left-[52%] top-[32%] max-w-none"
          />
        </div>
      )}

      {/* 7. Architectural Tonal Scrim anchoring typography cleanly behind foreground plane */}
      <div
        style={{
          background:
            "linear-gradient(96deg, rgba(9, 11, 16, 0.9) 0%, rgba(9, 11, 16, 0.62) 38%, rgba(9, 11, 16, 0.14) 62%, rgba(9, 11, 16, 0) 82%)",
        }}
        className="hidden sm:block relative z-[3] h-full w-full"
      />
      <div
        style={{
          background:
            "linear-gradient(180deg, rgba(9, 11, 16, 0.16) 0%, rgba(9, 11, 16, 0.1) 44%, rgba(9, 11, 16, 0.78) 66%, rgba(9, 11, 16, 0.96) 100%)",
        }}
        className="sm:hidden relative z-[3] h-full w-full"
      />

      {/* Perimeter Vignette & Top Specular Hairline */}
      <div
        style={{
          background:
            "radial-gradient(ellipse 88% 84% at 54% 48%, transparent 48%, rgba(4, 5, 8, 0.72) 100%)",
        }}
        className="pointer-events-none absolute inset-0 z-[4]"
      />
      <div className="absolute inset-x-0 top-0 z-[5] h-px bg-gradient-to-r from-transparent via-[#DEEFE4]/25 to-transparent" />
    </div>
  );
};

export const HomePage: React.FC<HomePageProps> = ({
  activeStrength,
  onSelectStrength,
  onOpenBrief,
}) => {
  const isVerticalViewport = useIsVerticalViewport();
  const shouldReduceMotion = Boolean(useReducedMotion());
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const section2Ref = useRef<HTMLElement | null>(null);
  const section3Ref = useRef<HTMLElement | null>(null);
  const section3CardRef = useRef<HTMLDivElement | null>(null);

  const [handTextures, setHandTextures] = useState<HandTexturePair | null>(null);

  useEffect(() => {
    let active = true;
    extractHandTexturePair(aboutEtherealHands, adamSculpturalHands)
      .then((pair) => {
        if (active) setHandTextures(pair);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // MotionValues orchestrating seamless unidirectional Section 2 -> Section 3 hands choreography & morph
  const upperScreenX = useMotionValue(-9999);
  const upperScreenY = useMotionValue(-9999);
  const lowerScreenX = useMotionValue(-9999);
  const lowerScreenY = useMotionValue(-9999);
  const upperCardX = useMotionValue(-9999);
  const upperCardY = useMotionValue(-9999);
  const lowerCardX = useMotionValue(-9999);
  const lowerCardY = useMotionValue(-9999);
  const upperRotate = useMotionValue(0);
  const lowerRotate = useMotionValue(0);
  const handsScale = useMotionValue(1);
  const aboutLightOpacity = useMotionValue(0);
  const adamLightOpacity = useMotionValue(0);
  const darkOpacity = useMotionValue(0);
  const bridgeClipPath = useMotionValue("inset(0px 0px 0px 0px)");

  useEffect(() => {
    if (shouldReduceMotion) {
      aboutLightOpacity.set(0);
      adamLightOpacity.set(0);
      darkOpacity.set(1);
      return;
    }

    let rafId: number | null = null;

    const updateHandStory = () => {
      rafId = null;
      const s2El = section2Ref.current;
      const cardEl = section3CardRef.current;
      if (!s2El || !cardEl) return;

      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      const vw = window.innerWidth || document.documentElement.clientWidth || 1440;
      const s2Rect = s2El.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();

      const s2CenterY = s2Rect.top + s2Rect.height * 0.5;
      const cardCenterY = cardRect.top + cardRect.height * 0.5;
      const viewportCenterY = vh * 0.5;

      const isMobile = vw < 640;

      // Section 2: Restored original framing scale & coordinates
      const startSize = Math.max(260, Math.min(600, s2Rect.width * (isMobile ? 0.62 : 0.43)));
      const startScale = startSize / HAND_SQUARE_BASE_PX;

      const upperStartX = s2Rect.left + s2Rect.width * (isMobile ? 0.16 : 0.21);
      const upperStartY_atCenter = viewportCenterY - s2Rect.height * (isMobile ? 0.28 : 0.25);

      const lowerStartX = s2Rect.left + s2Rect.width * (isMobile ? 0.84 : 0.82);
      const lowerStartY_atCenter = viewportCenterY + s2Rect.height * (isMobile ? 0.28 : 0.25);

      // Section 3: Creation of Adam smaller edge-anchored architectural scale & convergence point
      const endSize = isMobile
        ? Math.min(cardRect.width * 0.68, 268)
        : Math.min(cardRect.width * 0.48, Math.max(360, cardRect.height * 1.12));
      const endScale = endSize / HAND_SQUARE_BASE_PX;

      const targetCenterX = cardRect.left + cardRect.width * (isMobile ? 0.52 : 0.74);
      const meetOffsetYFromCardCenter = isMobile
        ? -cardRect.height * 0.18
        : -cardRect.height * 0.13;

      const upperTargetRot = isMobile ? 4 : 19;
      const lowerTargetRot = isMobile ? 4 : 6;

      const upperEndX = targetCenterX - (isMobile ? 0.416 : 0.371) * endSize;
      const lowerEndX = targetCenterX + (isMobile ? 0.345 : 0.331) * endSize;

      const upperOffsetFromCardCenter =
        meetOffsetYFromCardCenter - (isMobile ? 0.126 : 0.22) * endSize;
      const lowerOffsetFromCardCenter =
        meetOffsetYFromCardCenter + (isMobile ? 0.272 : 0.287) * endSize;

      const upperEndY_atCenter = viewportCenterY + upperOffsetFromCardCenter;
      const lowerEndY_atCenter = viewportCenterY + lowerOffsetFromCardCenter;

      // Scroll progress: 0 when Section 2 centered, 1 when Section 3 dark card centered
      const span = Math.max(1, cardCenterY - s2CenterY);
      const rawT = (viewportCenterY - s2CenterY) / span;
      const dyPastCenter = viewportCenterY - cardCenterY;

      let uX: number;
      let uY: number;
      let lX: number;
      let lY: number;
      let uRot: number;
      let lRot: number;
      let scale: number;
      let aboutOp: number;
      let adamOp: number;

      if (rawT <= 0) {
        // Section 2 entering from bottom: restored original hands ride smoothly until Section 2 centers
        const arrivalOffset = s2CenterY - viewportCenterY;
        const reachHint = Math.max(0, 1 - arrivalOffset / Math.max(1, vh));
        uX = upperStartX;
        uY = upperStartY_atCenter + arrivalOffset;
        lX = lowerStartX;
        lY = lowerStartY_atCenter + arrivalOffset;
        uRot = -2.2 * (1 - reachHint);
        lRot = 2.2 * (1 - reachHint);
        scale = startScale * (0.97 + 0.03 * reachHint);
        const s2Visible = s2Rect.bottom > 0 && s2Rect.top < vh;
        aboutOp = s2Visible ? 0.88 : 0;
        adamOp = 0;
      } else if (rawT < 1) {
        // Up-scroll magnetic plateau: snap & hold final Creation of Adam pose across rawT [0.80, 1.0]
        const arriveT = Math.min(1, rawT / 0.8);
        const e = solveSoothingGlideEase(arriveT);
        uX = upperStartX + (upperEndX - upperStartX) * e;
        uY = upperStartY_atCenter + (upperEndY_atCenter - upperStartY_atCenter) * e;
        lX = lowerStartX + (lowerEndX - lowerStartX) * e;
        lY = lowerStartY_atCenter + (lowerEndY_atCenter - lowerStartY_atCenter) * e;
        uRot = upperTargetRot * e;
        lRot = lowerTargetRot * e;
        scale = startScale + (endScale - startScale) * e;

        const morphT = smoothstep(0.12, 0.54, rawT);
        const bridgeFadeOut = 1 - smoothstep(0.68, 0.84, rawT);
        aboutOp = 0.88 * (1 - morphT) * bridgeFadeOut;
        adamOp = 0.88 * morphT * bridgeFadeOut;
      } else {
        // Down-scroll magnetic hold: counterweight drag keeps hands anchored in Section 3 until scrolling far past
        const magnetRange = isMobile ? 220 : 240;
        const magnetPull = (isMobile ? 58 : 46) * smoothstep(0, magnetRange, dyPastCenter);
        uX = upperEndX;
        uY = cardCenterY + upperOffsetFromCardCenter + magnetPull;
        lX = lowerEndX;
        lY = cardCenterY + lowerOffsetFromCardCenter + magnetPull;
        uRot = upperTargetRot;
        lRot = lowerTargetRot;
        scale = endScale;
        aboutOp = 0;
        adamOp = 0;
      }

      upperScreenX.set(uX);
      upperScreenY.set(uY);
      lowerScreenX.set(lX);
      lowerScreenY.set(lY);

      upperCardX.set(uX - cardRect.left);
      upperCardY.set(uY - cardRect.top);
      lowerCardX.set(lX - cardRect.left);
      lowerCardY.set(lY - cardRect.top);

      upperRotate.set(uRot);
      lowerRotate.set(lRot);
      handsScale.set(scale);
      aboutLightOpacity.set(aboutOp);
      adamLightOpacity.set(adamOp);
      darkOpacity.set(cardRect.bottom > 0 && cardRect.top < vh ? 0.98 : 0);

      // Clip the white-canvas bridge cleanly between Section 2's top and Section 3 Dark Card's top edge
      const clipTop = Math.max(0, Math.round(s2Rect.top));
      const clipBottom = Math.max(0, Math.round(vh - Math.min(vh, cardRect.top)));
      bridgeClipPath.set(`inset(${clipTop}px 0px ${clipBottom}px 0px)`);
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateHandStory);
    };

    updateHandStory();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [
    shouldReduceMotion,
    upperScreenX,
    upperScreenY,
    lowerScreenX,
    lowerScreenY,
    upperCardX,
    upperCardY,
    lowerCardX,
    lowerCardY,
    upperRotate,
    lowerRotate,
    handsScale,
    aboutLightOpacity,
    adamLightOpacity,
    darkOpacity,
    bridgeClipPath,
  ]);

  const storyMotionValues: StoryMotionValues = {
    upperScreenX,
    upperScreenY,
    lowerScreenX,
    lowerScreenY,
    upperCardX,
    upperCardY,
    lowerCardX,
    lowerCardY,
    upperRotate,
    lowerRotate,
    handsScale,
    aboutLightOpacity,
    adamLightOpacity,
    darkOpacity,
    bridgeClipPath,
  };

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const smoothHeroProgress = useSpring(heroScrollProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const heroMediaY = useTransform(smoothHeroProgress, [0, 1], ["-2%", "7%"]);
  const heroCopyY = useTransform(smoothHeroProgress, [0, 1], [0, -22]);
  const heroCopyOpacity = useTransform(smoothHeroProgress, [0, 0.85], [1, 0.22]);

  const [{ activeSlide, prevSlide }, setSlideState] = useState<{
    activeSlide: number;
    prevSlide: number | null;
  }>({ activeSlide: 0, prevSlide: null });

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
    <div className="flex w-full flex-col bg-white">
      {/* 1. HERO SECTION — Full-Bleed 100dvh Edge-to-Edge Canvas */}
      <section
        ref={heroSectionRef}
        id="home"
        data-hero-section
        className="hero-viewport relative z-30 flex w-full flex-col justify-end overflow-hidden bg-[#181A1B]"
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
                  data-hero-slide
                  data-slide-active={isActive ? "true" : "false"}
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

            {/* Localized scrim strictly behind bottom typography */}
            <div className="hero-portra-scrim pointer-events-none absolute inset-0 z-[3]" />
          </motion.div>

          {/* Bottom-Left Editorial Content */}
          <motion.div
            style={{ y: heroCopyY, opacity: heroCopyOpacity }}
            className="relative z-10 mx-auto w-full max-w-[1920px] px-4 pt-16 pb-4 will-change-transform sm:px-8 sm:pt-24 sm:pb-8 lg:px-12 lg:pb-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl text-left"
            >
              <h1 className="mb-3 font-display text-[34px] font-medium leading-[1.2] tracking-[-0.01em] text-white sm:mb-4 sm:text-[38px] lg:text-[40px] lg:leading-[1.2]">
                Global ambition, Indian capabilities
              </h1>

              <p className="mt-3 max-w-xl font-sans text-sm font-light leading-[1.6] text-white/90 sm:mt-4 sm:text-base">
                Connect with India&apos;s talent, business ecosystem and
                opportunities to turn business priorities into accountable
                execution.
              </p>

              {/* Primary Action Button */}
              <div className="mt-4 flex flex-row items-center justify-start sm:mt-6">
                <button
                  type="button"
                  onClick={() => onOpenBrief("brief")}
                  className="inline-flex h-10 items-center justify-center rounded-[2px] bg-white px-4 text-sm font-medium tracking-[0.01em] text-[#181A1B] whitespace-nowrap transition-colors duration-150 hover:bg-[#DEEFE4] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBB40] sm:h-11 sm:px-6"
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
                  <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] bg-white text-[8.5px] font-bold text-[#181A1B] sm:h-5 sm:w-5 sm:text-[11px]">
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

      {/* Seamless Scroll Bridge Overlay: carries original Section 2 hands into Section 3 & morphs into Creation of Adam */}
      {handTextures && !shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ clipPath: bridgeClipPath }}
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
        >
          {/* Section 2 Original Open-Palm Gesture */}
          <motion.img
            src={handTextures.aboutUpperLight}
            alt=""
            style={{
              width: HAND_SQUARE_BASE_PX,
              height: HAND_SQUARE_BASE_PX,
              marginLeft: -HAND_SQUARE_BASE_PX / 2,
              marginTop: -HAND_SQUARE_BASE_PX / 2,
              x: upperScreenX,
              y: upperScreenY,
              rotate: upperRotate,
              scale: handsScale,
              opacity: aboutLightOpacity,
            }}
            className="pointer-events-none absolute left-0 top-0 max-w-none will-change-transform"
          />
          <motion.img
            src={handTextures.aboutLowerLight}
            alt=""
            style={{
              width: HAND_SQUARE_BASE_PX,
              height: HAND_SQUARE_BASE_PX,
              marginLeft: -HAND_SQUARE_BASE_PX / 2,
              marginTop: -HAND_SQUARE_BASE_PX / 2,
              x: lowerScreenX,
              y: lowerScreenY,
              rotate: lowerRotate,
              scale: handsScale,
              opacity: aboutLightOpacity,
            }}
            className="pointer-events-none absolute left-0 top-0 max-w-none will-change-transform"
          />

          {/* Morph Target: Creation of Adam Reaching Gesture */}
          <motion.img
            src={handTextures.adamUpperLight}
            alt=""
            style={{
              width: HAND_SQUARE_BASE_PX,
              height: HAND_SQUARE_BASE_PX,
              marginLeft: -HAND_SQUARE_BASE_PX / 2,
              marginTop: -HAND_SQUARE_BASE_PX / 2,
              x: upperScreenX,
              y: upperScreenY,
              rotate: upperRotate,
              scale: handsScale,
              opacity: adamLightOpacity,
            }}
            className="pointer-events-none absolute left-0 top-0 max-w-none will-change-transform"
          />
          <motion.img
            src={handTextures.adamLowerLight}
            alt=""
            style={{
              width: HAND_SQUARE_BASE_PX,
              height: HAND_SQUARE_BASE_PX,
              marginLeft: -HAND_SQUARE_BASE_PX / 2,
              marginTop: -HAND_SQUARE_BASE_PX / 2,
              x: lowerScreenX,
              y: lowerScreenY,
              rotate: lowerRotate,
              scale: handsScale,
              opacity: adamLightOpacity,
            }}
            className="pointer-events-none absolute left-0 top-0 max-w-none will-change-transform"
          />
        </motion.div>
      )}

      {/* 2. INTRODUCTION SECTION — Mobile-First Editorial Scroll Reveal */}
      <IntroSection
        sectionRef={section2Ref}
        textures={handTextures}
        reducedMotionStatic={shouldReduceMotion}
      />

      {/* 3. VALUE PROPOSITION — Minimal Authoritative Dark-Mode Band with Converging Hands */}
      <section
        ref={section3Ref}
        id="how-we-work"
        className="relative z-20 bg-transparent py-6 sm:py-8 lg:py-10"
      >
        <div className="mx-auto w-full max-w-[1920px] px-4 sm:px-8 lg:px-12">
          <motion.div
            ref={section3CardRef}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex min-h-[600px] w-full flex-col justify-between overflow-hidden rounded-[4px] border border-white/10 bg-[#090B10] p-7 text-white sm:min-h-[378px] sm:p-9 lg:min-h-[414px] lg:px-14 lg:py-10"
          >
            <ExecutionHandsDarkBackdrop
              textures={handTextures}
              motionValues={storyMotionValues}
              reducedMotionStatic={shouldReduceMotion}
            />

            {/* Top Row: Enlarged Brand Logo Only */}
            <div className="relative z-10">
              <UnivensMark
                surface="dark"
                fillColor="#FFFFFF"
                className="h-8 w-10 sm:h-9 sm:w-12"
              />
            </div>

            {/* Bottom-Left Editorial Statement */}
            <div className="relative z-10 mt-auto w-full max-w-[460px] pt-44 sm:max-w-[500px] sm:pt-14 lg:max-w-[540px] lg:pt-16">
              <h2 className="w-full font-display text-[22px] font-normal leading-[1.34] tracking-[-0.02em] text-[#FFFFFF] sm:text-[27px] sm:leading-[1.32] lg:text-[32px] lg:leading-[1.3]">
                CXOs approach us with specific business requirements across
                different domains.
              </h2>

              <p className="mt-3.5 w-full font-sans text-[14px] font-light leading-[1.62] text-[#D0CDD3] sm:mt-4 sm:text-[15px]">
                We understand their needs, define clear deliverables, bring
                together the right expertise when needed, and take ownership of
                getting things done.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. OUR CORE STRENGTHS — Flat Minimal Light-Mode Showcase */}
      <OfferingsCarouselSection
        sectionId="offerings"
        variant="light"
        activeStrength={activeStrength}
        onSelectStrength={onSelectStrength}
        onOpenBrief={onOpenBrief}
      />

      {/* 5. CASE STUDIES — Client Execution Showcases */}
      <CaseStudiesSection />

      {/* 6. FREQUENTLY ASKED QUESTIONS — Exact 8 Questions & Answers Verbatim */}
      <section className="bg-white pt-6 pb-16 sm:pt-8 sm:pb-20 lg:pt-10 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[1920px] px-4 sm:px-8 lg:px-12"
        >
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-[24px] font-normal leading-[1.33] tracking-[-0.01em] text-[#181A1B] sm:text-[28px] lg:text-[30px]">
                Frequently asked questions
              </h2>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <Accordion type="single" collapsible className="w-full">
                {FAQS.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id}>
                    <AccordionTrigger className="py-3.5 text-[15px] font-medium sm:text-base">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-sm sm:text-[15px] font-normal leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 7. FINAL CALL TO ACTION — Register to Stay Updated (Reference Banner + Inline 1-Step Form) */}
      <RegisterCtaSection />
    </div>
  );
};
