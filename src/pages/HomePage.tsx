import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Compass,
} from "lucide-react";
import {
  AnimatePresence,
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
  FAQS,
} from "../data/univensData";
import { cn } from "../lib/utils";
import { SERVICE_ICONS } from "../lib/strengthIcons";
import { CaseStudiesSection } from "../components/CaseStudiesSection";
import { IndianArchArtwork } from "../components/IndianArchArtwork";
import { PossibilitiesComposer } from "../components/PossibilitiesComposer";
import {
  HeroArtifact,
  ReferenceGlobeBackdrop,
} from "../components/ReferenceGlobeBackdrop";
import { RegisterCtaSection } from "../components/RegisterCtaSection";
import { TestimonialsSection } from "../components/TestimonialsSection";
import { UnivensMark } from "../components/UnivensLogo";
import aboutEtherealHands from "../assets/images/about_hands_univens_light_1796671201906.jpg";
import adamSculpturalHands from "../assets/images/creation_adam_hands_univens_1797017561127.jpg";
import possibilitiesWindowBg from "../assets/images/possibilities_botanical_window_bg_1798294721089.jpg";
import advisorShahana from "../assets/images/pfp_shahana_shaikh_1797163700753.jpg";
import advisorAbhishek from "../assets/images/pfp_abhishek_thakur_1797163702105.jpg";
import advisorDhiraj from "../assets/images/pfp_dhiraj_bobade_1797163701258.jpg";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../components/ui/sheet";

interface HomePageProps {
  activeStrength: string;
  onSelectStrength: (id: string) => void;
  onNavigateToOffering?: (offeringId: string) => void;
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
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
      className="relative flex min-h-[100dvh] flex-col justify-center overflow-hidden bg-transparent px-4 pt-[calc(var(--navbar-height,56px)+1.5rem)] pb-6 sm:px-8 sm:pt-[calc(var(--navbar-height,72px)+2rem)] sm:pb-8 lg:px-12"
    >
      {/* Static fallback hands when user prefers reduced motion */}
      {reducedMotionStatic && textures && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[var(--navbar-height,56px)] z-0 overflow-hidden select-none"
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
        <div className="mx-auto max-w-[336px] text-center sm:max-w-[540px] lg:max-w-[646px]">
          <h2 className="font-display text-center [text-wrap:balance] text-[20px] font-normal leading-[1.32] tracking-[-0.015em] sm:text-[26px] sm:leading-[1.28] lg:text-[31px] lg:leading-[1.26]">
            {INTRO_HEADLINE_WORDS.slice(0, 22).map((word, idx) => (
              <React.Fragment key={`${word}-${idx}`}>
                {idx > 0 ? " " : null}
                <IntroRevealWord
                  word={word}
                  index={idx}
                  progress={smoothProgress}
                />
              </React.Fragment>
            ))}{" "}
            <span className="inline sm:inline-block sm:whitespace-nowrap">
              {INTRO_HEADLINE_WORDS.slice(22).map((word, offset) => {
                const idx = 22 + offset;
                return (
                  <React.Fragment key={`${word}-${idx}`}>
                    {offset > 0 ? " " : null}
                    <IntroRevealWord
                      word={word}
                      index={idx}
                      progress={smoothProgress}
                    />
                  </React.Fragment>
                );
              })}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-[330px] [text-wrap:balance] font-sans text-[14px] font-normal leading-[1.6] text-[#555555] sm:mt-7 sm:max-w-[530px] sm:text-[15.5px] lg:mt-8 lg:max-w-[596px] lg:text-[16.5px]">
            Univens works alongside business leaders to manage these
            requirements, bring in the right capabilities and help turn{" "}
            <span className="sm:whitespace-nowrap">opportunities into action.</span>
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


function solveSoothingGlideEase(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // C2 quintic smootherstep: zero initial velocity/acceleration, effortless glide, zero-jerk settle
  return x * x * x * (x * (x * 6 - 15) + 10);
}

interface PillarEditorialMeta {
  image: string;
  alt: string;
  positionClass: string;
  summary: string;
  fallbackGradient: string;
}

const PILLAR_EDITORIAL_META: Record<string, PillarEditorialMeta> = {
  presence: {
    image: "/assets/aistudio/image_5f29cd81.png",
    alt: "Product designer working with a stylus tablet and laptop in a design studio",
    positionClass: "object-[50%_22%]",
    summary:
      "Univens builds digital presence that earns immediate buyer confidence—combining website architecture, UX/UI systems, brand identity, and search foundations under one accountable roof.",
    fallbackGradient:
      "linear-gradient(124deg, #4E5B3D 0%, #2E4B3E 44%, #7DA8A0 100%)",
  },
  acquisition: {
    image: "/assets/hero/horizontal/03-startup-collaboration.jpg",
    alt: "Growth strategists aligning on audience acquisition and demand programs around a glass wall",
    positionClass: "object-center",
    summary:
      "We structure demand engines around qualified pipeline rather than vanity reach—aligning performance marketing, search, content, and conversion systems to reach real decision-makers.",
    fallbackGradient:
      "linear-gradient(124deg, #135126 0%, #245B43 46%, #74A396 100%)",
  },
  systems: {
    image: "/assets/hero/horizontal/05-electronics-mfg.jpg",
    alt: "Precision automated systems and robotics infrastructure operating in an industrial environment",
    positionClass: "object-center",
    summary:
      "We replace fragmented spreadsheets and manual handoffs with integrated CRM workflows, business process automation, and AI-enabled infrastructure built for daily operational reliability.",
    fallbackGradient:
      "linear-gradient(124deg, #27342E 0%, #35584B 48%, #779F93 100%)",
  },
  products: {
    image: "/assets/hero/horizontal/02-tech-engineering.jpg",
    alt: "Software engineer building and shipping web and mobile digital product systems",
    positionClass: "object-[50%_30%]",
    summary:
      "From initial architecture through production release and ongoing maintenance, our engineering teams scope, build, and ship web and mobile products with clear technical ownership.",
    fallbackGradient:
      "linear-gradient(124deg, #1D4539 0%, #376154 46%, #88AFA5 100%)",
  },
  expansion: {
    image: "/assets/hero/horizontal/09-shipping-logistics.jpg",
    alt: "Global distribution corridors and commercial logistics operations at scale",
    positionClass: "object-center",
    summary:
      "We help businesses enter new markets and build commercial leverage across India and beyond—establishing distribution channels, vetted technology partnerships, and local execution support.",
    fallbackGradient:
      "linear-gradient(124deg, #3D5236 0%, #284E3E 45%, #7EA698 100%)",
  },
  direction: {
    image: "/assets/hero/horizontal/01-mumbai-infra.jpg",
    alt: "Aerial architectural view of Mumbai coastal highway infrastructure and business district",
    positionClass: "object-center",
    summary:
      "Before capital is committed, we align leadership priorities with executable roadmaps—translating commercial objectives into clear requirements, capability plans, and accountable delivery.",
    fallbackGradient:
      "linear-gradient(124deg, #313E36 0%, #224A3B 46%, #80A79E 100%)",
  },
};

const SERVICE_DESCRIPTIONS: Record<string, string> = {
  // Presence
  "Website Development":
    "Fast, responsive business websites engineered for reliability, clean architecture, and conversion.",
  "Website Design and UX/UI":
    "Clear visual systems and user journeys designed to build immediate buyer confidence.",
  "Branding and Brand Identity":
    "Distinctive positioning, visual identity, and brand guidelines tailored for commercial credibility.",
  "Search Engine Optimisation (SEO)":
    "Technical audits, on-page structure, and content foundations built for compounding organic traffic.",
  "Website Maintenance":
    "Ongoing updates, security monitoring, performance tuning, and dependable technical support.",
  // Acquisition
  "Digital Marketing":
    "Multi-channel campaigns aligned around measurable pipeline and clear audience targeting.",
  "Performance Marketing":
    "Paid media across search, social, and B2B networks managed against cost-per-acquisition.",
  "Search Engine Marketing":
    "High-intent search campaigns capturing active buyers with structured bidding and landing pages.",
  "Social Media Marketing":
    "Consistent brand presence and audience growth across LinkedIn, Instagram, and key channels.",
  "Content Marketing":
    "Editorial articles, guides, and sales assets written to educate buyers and drive inquiries.",
  "Lead Generation":
    "Outbound and inbound demand programs focused on delivering qualified decision-maker conversations.",
  // Systems
  "CRM Implementation":
    "Tailored sales and customer pipelines configured for clear visibility and team adoption.",
  "Workflow Automation":
    "Automated handoffs, notifications, and approvals that remove repetitive manual coordination.",
  "Business Process Automation":
    "End-to-end operational workflows rebuilt for speed, accuracy, and predictable execution.",
  "System Integration":
    "Reliable API and data connections linking your CRM, ERP, billing, and internal tools.",
  "Digital Infrastructure":
    "Scalable cloud environments, deployments, and security setups ready for daily business growth.",
  "AI-enabled Solutions":
    "Practical AI assistants, triage workflows, and internal tools grounded in your operations.",
  // Products
  "Product Development":
    "End-to-end scoping, architecture, and build execution from initial concept to launch.",
  "Web Application Development":
    "Modern browser-based platforms and customer portals built for scale and maintainability.",
  "Mobile Application Development":
    "Reliable iOS and Android apps crafted for smooth everyday usage and performance.",
  "Product Enhancement":
    "Targeted feature additions, UX refinements, and performance upgrades for live products.",
  "Ongoing Engineering Support":
    "Dedicated engineering capacity for bug fixes, releases, and long-term codebase health.",
  // Expansion
  "Distribution Partnerships":
    "Vetted regional distributors and channel partners aligned to scale your product reach.",
  "Channel Development":
    "Structured partner programs, onboarding playbooks, and incentive models for indirect sales.",
  "Technology Partnerships":
    "Strategic alliances with complementary software and service providers to widen capability.",
  "Commercial Collaboration":
    "Joint go-to-market initiatives and co-selling agreements with established local operators.",
  "Market Access Support":
    "Ground-level readiness, partner introductions, and execution support for entering new markets.",
  // Direction
  "Business Requirement Assessment":
    "Structured discovery translating business goals into clear technical and operational specs.",
  "Growth Consulting":
    "Practical guidance to remove bottlenecks, prioritize initiatives, and accelerate revenue.",
  "Business and Digital Strategy":
    "Focused roadmaps linking commercial objectives with digital investments and execution plans.",
  "Opportunity Assessment":
    "Evidence-based evaluation of new markets, offerings, and partnership possibilities.",
  "Execution Planning":
    "Milestone-driven delivery plans assigning scope, owners, timelines, and success criteria.",
  "Capability Planning":
    "Team structure, vendor selection, and resource planning matched to your delivery roadmap.",
};

interface IndividualServiceItem {
  id: string;
  name: string;
  pillarId: string;
  pillarName: string;
  description: string;
}

const ALL_SERVICES: IndividualServiceItem[] = CORE_STRENGTHS.flatMap((pillar) =>
  pillar.deliverables.map((serviceName) => ({
    id: `${pillar.id}__${serviceName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}`,
    name: serviceName,
    pillarId: pillar.id,
    pillarName: pillar.name,
    description: SERVICE_DESCRIPTIONS[serviceName] ?? pillar.tagline,
  }))
);

const OfferingsCarouselSection: React.FC<OfferingsCarouselSectionProps> = ({
  sectionId,
  activeStrength,
  onSelectStrength,
  onOpenBrief,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    ALL_SERVICES[0].id
  );
  const [showAll, setShowAll] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const selectedServiceIndex = Math.max(
    0,
    ALL_SERVICES.findIndex((item) => item.id === selectedServiceId)
  );
  const activeService = ALL_SERVICES[selectedServiceIndex];
  const siblingServices = ALL_SERVICES.filter(
    (item) =>
      item.pillarId === activeService.pillarId && item.id !== activeService.id
  );

  const activeMeta = PILLAR_EDITORIAL_META[activeService.pillarId] ?? {
    image: "/assets/hero/horizontal/02-tech-engineering.jpg",
    alt: `${activeService.pillarName} capabilities`,
    positionClass: "object-center",
    summary: activeService.description,
    fallbackGradient:
      "linear-gradient(124deg, #4E5B3D 0%, #2E4B3E 44%, #7DA8A0 100%)",
  };

  const { scrollYProgress: sectionScrollProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.92", "start 0.28"],
  });
  const introProgress = useSpring(sectionScrollProgress, {
    stiffness: 78,
    damping: 28,
    mass: 0.5,
    restDelta: 0.001,
  });

  const contentOpacity = useTransform(introProgress, [0, 0.55], [0, 1]);
  const contentY = useTransform(introProgress, [0, 0.55], [14, 0]);

  const updateRailScrollState = () => {
    const rail = railRef.current;
    if (!rail) return;
    const viewportWidth = rail.clientWidth;
    if (viewportWidth <= 0) return;
    const pages = Math.max(1, Math.ceil((rail.scrollWidth - 8) / viewportWidth));
    const maxScroll = Math.max(0, rail.scrollWidth - viewportWidth);
    const currentPage =
      pages <= 1 || maxScroll <= 0
        ? 0
        : Math.min(
            pages - 1,
            Math.round((rail.scrollLeft / maxScroll) * (pages - 1))
          );
    setPageCount(pages);
    setActivePage(currentPage);
  };

  useEffect(() => {
    if (showAll) return;
    const rail = railRef.current;
    if (rail) {
      rail.scrollTo({ left: 0, behavior: "auto" });
    }
    const raf = window.requestAnimationFrame(updateRailScrollState);
    const handleResize = () => updateRailScrollState();
    window.addEventListener("resize", handleResize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
    };
  }, [showAll]);

  useEffect(() => {
    if (showAll) return;
    const rail = railRef.current;
    if (!rail) return;
    const firstMatch = rail.querySelector<HTMLElement>(
      `[data-pillar-group="${activeStrength}"]`
    );
    if (!firstMatch) return;
    rail.scrollTo({
      left: Math.max(0, firstMatch.offsetLeft),
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [activeStrength, showAll, shouldReduceMotion]);

  const scrollRailToPage = (pageIndex: number) => {
    const rail = railRef.current;
    if (!rail || pageCount <= 1) return;
    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const targetLeft = (pageIndex / (pageCount - 1)) * maxScroll;
    rail.scrollTo({
      left: targetLeft,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
    setActivePage(pageIndex);
  };

  const handleOpenService = (service: IndividualServiceItem) => {
    setSelectedServiceId(service.id);
    onSelectStrength(service.pillarId);
    setDetailOpen(true);
  };

  const handleStepDetail = (direction: -1 | 1) => {
    const nextIdx =
      (selectedServiceIndex + direction + ALL_SERVICES.length) %
      ALL_SERVICES.length;
    const nextService = ALL_SERVICES[nextIdx];
    setSelectedServiceId(nextService.id);
    onSelectStrength(nextService.pillarId);
  };

  const renderServiceArtwork = (service: IndividualServiceItem) => {
    const ServiceIcon = SERVICE_ICONS[service.name] ?? Compass;

    return (
      <div
        aria-hidden="true"
        className="relative h-[136px] w-full shrink-0 overflow-hidden bg-[#1E3D31] sm:h-[148px]"
      >
        <div className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]">
          <IndianArchArtwork />
          <div className="relative z-10 flex h-full w-full items-center justify-center">
            <ServiceIcon
              className="h-6 w-6 text-[#DEEFE4]/92"
              strokeWidth={1.25}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderServiceCard = (
    service: IndividualServiceItem,
    isCarouselCard: boolean
  ) => (
    <button
      key={service.id}
      type="button"
      data-service-card={service.id}
      data-pillar-group={service.pillarId}
      onClick={() => handleOpenService(service)}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[2px] border border-[#181A1B]/14 bg-white text-left transition-colors duration-200 hover:border-[#181A1B]/42 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]",
        isCarouselCard
          ? "w-[80vw] max-w-[336px] shrink-0 snap-start sm:w-[308px] lg:w-[328px] xl:w-[344px]"
          : "w-full"
      )}
    >
      {/* Top Colored Architectural Graphic Band */}
      {renderServiceArtwork(service)}

      {/* Lower Crisp White Editorial Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h4 className="font-display text-[18px] font-medium leading-[1.22] tracking-[-0.02em] text-[#181A1B] sm:text-[19px] lg:text-[20px]">
            {service.name}
          </h4>
          <p className="mt-2.5 font-sans text-[13.5px] font-normal leading-[1.55] text-[#5F615E]">
            {service.description}
          </p>
        </div>

        <span className="mt-6 inline-flex items-center gap-1.5 font-sans text-[13px] font-medium tracking-[-0.01em] text-[#181A1B] whitespace-nowrap transition-colors duration-150 group-hover:text-[#135126]">
          <span>More on that</span>
          <ArrowRight
            className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
            strokeWidth={1.75}
          />
        </span>
      </div>
    </button>
  );

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      aria-label="Our services and core strengths"
      className="relative z-30 flex min-h-[100dvh] flex-col justify-center overflow-x-clip border-y border-[#181A1B]/8 bg-white pt-[calc(var(--navbar-height,56px)+2rem)] pb-14 text-[#181A1B] sm:pt-[calc(var(--navbar-height,72px)+2.5rem)] sm:pb-16 lg:pt-[calc(var(--navbar-height,72px)+3rem)] lg:pb-20"
    >
      <motion.div
        style={
          shouldReduceMotion ? undefined : { opacity: contentOpacity, y: contentY }
        }
        className="w-full min-w-0 will-change-transform"
      >
        {/* Editorial Header Band */}
        <div className="mx-auto w-full min-w-0 max-w-[1920px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[600px]">
              <h3 className="font-sans text-[24px] font-normal leading-[1.18] tracking-[-0.02em] text-[#181A1B] sm:text-[28px] lg:text-[32px]">
                Capabilities built for you.
              </h3>
              <p className="mt-4 max-w-[460px] [text-wrap:balance] font-sans text-[15px] font-normal leading-[1.58] text-[#666865] sm:text-[16px]">
                Univens connects your priorities with India&apos;s talent and
                execution ecosystem through{" "}
                <span className="border-b border-[#666865]/55 pb-[1px] text-[#454744]">
                  specialized services
                </span>
                .
              </p>
            </div>

            <div className="flex items-center justify-start md:justify-end">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="group inline-flex items-center gap-2 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-[#181A1B] whitespace-nowrap transition-colors duration-150 hover:text-[#135126] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] rounded-[2px]"
              >
                <span className="border-b border-[#181A1B] pb-[2px] transition-colors duration-150 group-hover:border-[#135126]">
                  {showAll ? "Carousel view" : "All services"}
                </span>
                <ArrowRight
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-150",
                    showAll
                      ? "rotate-180 group-hover:-translate-x-0.5"
                      : "group-hover:translate-x-0.5"
                  )}
                  strokeWidth={1.75}
                />
              </button>
            </div>
          </div>

        </div>

        {/* Gutter-Respecting Horizontal Service Card Rail OR Full Grid */}
        <AnimatePresence mode="wait" initial={false}>
          {showAll ? (
            <motion.div
              key="services-grid"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-7 w-full min-w-0 max-w-[1920px] px-4 sm:mt-8 sm:px-8 lg:mt-9 lg:px-12"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
                {ALL_SERVICES.map((service) =>
                  renderServiceCard(service, false)
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="services-rail"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-7 w-full min-w-0 max-w-[1920px] px-4 sm:mt-8 sm:px-8 lg:mt-9 lg:px-12"
            >
              <div
                ref={railRef}
                onScroll={updateRailScrollState}
                className="flex w-full gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 lg:gap-6"
              >
                {ALL_SERVICES.map((service) =>
                  renderServiceCard(service, true)
                )}
              </div>

              {pageCount > 1 && (
                <div
                  role="group"
                  aria-label="Services pagination"
                  className="mt-5 flex items-center gap-2 sm:mt-6"
                >
                  {Array.from({ length: pageCount }).map((_, idx) => {
                    const isActive = idx === activePage;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => scrollRailToPage(idx)}
                        aria-label={`Go to services page ${idx + 1} of ${pageCount}`}
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "h-1.5 rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] focus-visible:ring-offset-2",
                          isActive
                            ? "w-6 bg-[#181A1B]"
                            : "w-1.5 bg-[#181A1B]/20 hover:bg-[#181A1B]/45"
                        )}
                      />
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Interactive Individual Service Detail Slide-Over Drawer */}
      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent
          side="right"
          className="flex flex-col justify-between bg-white p-0 text-[#181A1B] sm:max-w-[540px]"
        >
          <div className="flex-1 overflow-y-auto px-6 pt-6 pb-8 sm:px-8 sm:pt-8">
            <SheetHeader className="pr-10">
              <div className="flex items-center gap-2 font-sans text-[12px] font-medium text-[#5F615E]">
                <span>{activeService.pillarName}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {String(selectedServiceIndex + 1).padStart(2, "0")} /{" "}
                  {String(ALL_SERVICES.length).padStart(2, "0")}
                </span>
              </div>
              <SheetTitle className="pt-1 font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#181A1B] sm:text-[30px]">
                {activeService.name}
              </SheetTitle>
              <SheetDescription className="pt-2 font-sans text-[15px] font-normal leading-[1.6] text-[#555555]">
                {activeService.description}
              </SheetDescription>
            </SheetHeader>

            {/* Feature Visual */}
            <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-[#F4F3EE]">
              {!failedImages[activeService.pillarId] ? (
                <img
                  src={activeMeta.image}
                  alt={activeMeta.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeService.pillarId]: true,
                    }))
                  }
                  className={cn(
                    "h-full w-full object-cover",
                    activeMeta.positionClass
                  )}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="h-full w-full"
                  style={{ backgroundImage: activeMeta.fallbackGradient }}
                />
              )}
            </div>

            {/* Related Services Under Same Pillar */}
            <div className="mt-7">
              <p className="font-sans text-[12.5px] font-medium text-[#5F615E]">
                More in {activeService.pillarName}
              </p>
              <ul className="mt-3 divide-y divide-[#181A1B]/10 border-y border-[#181A1B]/10">
                {siblingServices.map((item) => {
                  const ServiceIcon = SERVICE_ICONS[item.name] ?? Compass;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleOpenService(item)}
                        className="group flex min-h-[46px] w-full items-center justify-between gap-3 py-2 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#135126]"
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <ServiceIcon
                            className="h-4 w-4 shrink-0 text-[#135126]"
                            strokeWidth={1.65}
                          />
                          <span className="font-sans text-[14px] font-normal text-[#181A1B] transition-colors duration-150 group-hover:text-[#135126]">
                            {item.name}
                          </span>
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-[#181A1B]/40 transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-[#135126]"
                          strokeWidth={1.75}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Drawer Footer Navigation + CTA */}
          <div className="flex items-center justify-between gap-3 border-t border-[#181A1B]/10 bg-white px-6 py-4 sm:px-8">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStepDetail(-1)}
                aria-label="Previous service"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#181A1B]/14 text-[#181A1B] transition-colors hover:bg-[#F4F3EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => handleStepDetail(1)}
                aria-label="Next service"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#181A1B]/14 text-[#181A1B] transition-colors hover:bg-[#F4F3EE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setDetailOpen(false);
                onOpenBrief(
                  "brief",
                  activeService.pillarName,
                  `We are looking for ${activeService.name} under ${activeService.pillarName}.`
                );
              }}
              className="group inline-flex h-10 min-w-0 items-center justify-center gap-2 rounded-[2px] bg-[#181A1B] px-5 font-sans text-[13.5px] font-medium tracking-[-0.01em] text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#135126] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
            >
              <span className="truncate">Discuss {activeService.name}</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.85}
              />
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
};

interface PossibilitiesSectionProps {
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
  onDarkSurfaceChange?: (isDark: boolean) => void;
}

const PossibilitiesSection: React.FC<PossibilitiesSectionProps> = ({
  onOpenBrief,
  onDarkSurfaceChange,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());

  // Keep the following Case Studies section cleanly on its light canvas
  useEffect(() => {
    onDarkSurfaceChange?.(false);
  }, [onDarkSurfaceChange]);

  const scrollToOfferings = () => {
    const el = document.getElementById("offerings");
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <section
      id="possibilities"
      data-navbar-dark=""
      className="relative z-30 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#16281C] px-4 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      {/* Full-Bleed Sunlit Botanical Garden Window Backdrop */}
      <img
        src={possibilitiesWindowBg}
        alt="Serene modern architectural studio lounge window overlooking sunlit green garden foliage beside a sculpted matte ivory ceramic planter"
        referrerPolicy="no-referrer"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
      />

      {/* Measured Deep Botanical Scrim Guaranteeing Crisp White Heading, Card & Action Readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D1A12]/50 via-[#0D1A12]/30 to-[#0D1A12]/52"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-[680px] flex-col items-center text-center"
      >
        <h2 className="font-sans text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-white drop-shadow-[0_2px_16px_rgba(9,20,12,0.34)] sm:text-[36px] lg:text-[42px]">
          Not sure where your priority fits?
        </h2>

        <div className="mt-6 w-full sm:mt-8">
          <PossibilitiesComposer
            onSubmitInquiry={(inquiry, strength, files) =>
              onOpenBrief("brief", strength, inquiry, files)
            }
          />
        </div>

        {/* Stacked Translucent Botanical-Glass Quick Actions Directly Below Composer */}
        <div className="mt-7 flex w-full flex-col items-center gap-2.5 sm:mt-8 sm:gap-3">
          <button
            type="button"
            onClick={() => onOpenBrief("brief", "Direction")}
            className="group inline-flex h-12 items-center justify-center gap-3 rounded-[4px] border border-white/20 bg-[#233A29]/72 px-4 pr-6 font-sans text-[13.5px] font-medium text-white backdrop-blur-md transition-colors duration-200 hover:border-white/35 hover:bg-[#135126]/88 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-[52px] sm:gap-3.5 sm:px-5 sm:pr-7 sm:text-[14px]"
          >
            <span className="flex shrink-0 items-center" aria-hidden="true">
              <img
                src={advisorShahana}
                alt=""
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-[2px] object-cover object-top ring-[1.5px] ring-white/85"
              />
              <img
                src={advisorAbhishek}
                alt=""
                referrerPolicy="no-referrer"
                className="-ml-1.5 h-7 w-7 rounded-[2px] object-cover object-top ring-[1.5px] ring-white/85"
              />
              <img
                src={advisorDhiraj}
                alt=""
                referrerPolicy="no-referrer"
                className="-ml-1.5 h-7 w-7 rounded-[2px] object-cover object-top ring-[1.5px] ring-white/85"
              />
            </span>
            <span className="whitespace-nowrap">Connect with an advisor</span>
          </button>

          <button
            type="button"
            onClick={scrollToOfferings}
            className="inline-flex h-11 items-center justify-center gap-2.5 rounded-[4px] border border-white/18 bg-[#2B3E31]/62 px-5 font-sans text-[13.5px] font-medium text-white backdrop-blur-md transition-colors duration-200 hover:border-white/32 hover:bg-[#135126]/82 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-12 sm:px-6 sm:text-[14px]"
          >
            <Compass className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="whitespace-nowrap">Explore our 6 capabilities</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenBrief("opportunities")}
            className="inline-flex h-11 items-center justify-center gap-2.5 rounded-[4px] border border-white/16 bg-[#2F3F34]/54 px-5 font-sans text-[13.5px] font-medium text-white backdrop-blur-md transition-colors duration-200 hover:border-white/30 hover:bg-[#135126]/78 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-12 sm:px-6 sm:text-[14px]"
          >
            <Briefcase className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="whitespace-nowrap">Explore open opportunities</span>
          </button>
        </div>
      </motion.div>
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

interface HeroClientLogosStripProps {
  variant?: "strip" | "inline";
  tone?: "light" | "dark";
  align?: "left" | "center";
}

const HeroClientLogosStrip: React.FC<HeroClientLogosStripProps> = ({
  variant = "strip",
  tone = "light",
  align = "center",
}) => {
  const isInline = variant === "inline";
  const isDark = tone === "dark";
  const logoMuted = isDark ? "text-white/55" : "text-[#181A1B]/70";
  const logoStrong = isDark ? "text-white/65" : "text-[#181A1B]/75";

  const logos = (
    <>
      {/* Logo 1 */}
      <div
        className={
          isInline
            ? cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap select-none", logoMuted)
            : "inline-flex shrink-0 items-center gap-1 text-[#181A1B]/75 whitespace-nowrap select-none sm:gap-2"
        }
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={
            isInline
              ? "h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
              : "h-3 w-3 shrink-0 sm:h-5 sm:w-5"
          }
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
        <span
          className={
            isInline
              ? "font-display text-[11px] font-semibold tracking-tight sm:text-[12.5px]"
              : "font-display text-[10.5px] font-semibold tracking-tight sm:text-sm"
          }
        >
          meridian
        </span>
      </div>

      {/* Logo 2 */}
      <div
        className={
          isInline
            ? cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap select-none", logoStrong)
            : "inline-flex shrink-0 items-center gap-1 text-[#181A1B]/80 whitespace-nowrap select-none sm:gap-2"
        }
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={
            isInline
              ? "h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
              : "h-3 w-3 shrink-0 sm:h-4 sm:w-4"
          }
        >
          <path
            d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
        </svg>
        <span
          className={
            isInline
              ? "font-display text-[11.5px] font-medium tracking-tight sm:text-[13px]"
              : "font-display text-[11px] font-medium tracking-tight sm:text-base"
          }
        >
          luminous
        </span>
      </div>

      {/* Logo 3 */}
      <div
        className={
          isInline
            ? cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap select-none", logoStrong)
            : "inline-flex shrink-0 items-center gap-1 text-[#181A1B]/80 whitespace-nowrap select-none sm:gap-2"
        }
      >
        <svg
          viewBox="0 0 28 20"
          fill="none"
          aria-hidden="true"
          className={
            isInline
              ? "h-3 w-4 shrink-0 sm:h-3.5 sm:w-5"
              : "h-2.5 w-3.5 shrink-0 sm:h-4 sm:w-6"
          }
        >
          <circle
            cx="9"
            cy="10"
            r="6"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeOpacity="0.5"
          />
          <circle
            cx="17"
            cy="10"
            r="6"
            stroke="currentColor"
            strokeWidth="1.65"
          />
        </svg>
        <span
          className={
            isInline
              ? "font-display text-[11.5px] font-semibold tracking-tight sm:text-[13px]"
              : "font-display text-[11px] font-semibold tracking-tight sm:text-base"
          }
        >
          Verve
        </span>
      </div>

      {/* Logo 4 */}
      <div
        className={
          isInline
            ? cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap select-none", logoStrong)
            : "inline-flex shrink-0 items-center gap-1 text-[#181A1B]/80 whitespace-nowrap select-none sm:gap-2"
        }
      >
        <span
          className={
            isInline
              ? cn(
                  "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border bg-transparent text-[9px] font-bold",
                  isDark ? "border-white/55 text-white/75" : "border-[#181A1B]/75 text-[#181A1B]"
                )
              : "inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-[#181A1B]/80 bg-transparent text-[8.5px] font-bold text-[#181A1B] sm:h-5 sm:w-5 sm:text-[11px]"
          }
        >
          K
        </span>
        <span
          className={
            isInline
              ? "font-display text-[10.5px] font-semibold tracking-[0.08em] uppercase sm:text-[11.5px] sm:tracking-[0.11em]"
              : "font-display text-[10px] font-semibold tracking-[0.06em] uppercase sm:text-sm sm:tracking-[0.14em]"
          }
        >
          Kinetix
        </span>
      </div>

      {/* Logo 5 */}
      <div
        className={
          isInline
            ? cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap select-none", logoMuted)
            : "inline-flex shrink-0 items-center gap-1 text-[#181A1B]/75 whitespace-nowrap select-none sm:gap-2"
        }
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={
            isInline
              ? "h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
              : "h-3 w-3 shrink-0 sm:h-4 sm:w-4"
          }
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
            stroke="currentColor"
            strokeWidth="2"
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
        <span
          className={
            isInline
              ? "font-display text-[10.5px] font-bold tracking-[0.08em] uppercase sm:text-[11.5px] sm:tracking-[0.12em]"
              : "font-display text-[10px] font-bold tracking-[0.06em] uppercase sm:text-sm sm:tracking-[0.16em]"
          }
        >
          Aranya
        </span>
      </div>
    </>
  );

  if (isInline) {
    return (
      <div className="mt-6 w-full max-w-[465px] sm:mt-7 lg:mt-8 xl:max-w-[515px] 2xl:max-w-[565px]">
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-4 gap-y-2.5 sm:gap-x-5 lg:gap-x-6",
            align === "left" ? "justify-start" : "justify-center"
          )}
        >
          {logos}
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full border-t border-[#D0CDD3]/55 bg-white">
      <div className="mx-auto w-full min-w-0 max-w-[1920px] px-4 py-2.5 sm:px-8 sm:py-3 lg:px-12">
        <div className="flex w-full min-w-0 flex-nowrap items-center justify-between gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:justify-center sm:gap-10 lg:gap-14">
          {logos}
        </div>
      </div>
    </div>
  );
};

interface DoubleExposureConsultantHeroProps {
  isPrimary?: boolean;
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}

const DoubleExposureConsultantHero: React.FC<
  DoubleExposureConsultantHeroProps
> = ({ isPrimary = true, onOpenBrief }) => {
  const HeadingTag = isPrimary ? "h1" : "h2";
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const copyY = useTransform(smoothProgress, [0, 1], [0, -16]);
  const copyOpacity = useTransform(smoothProgress, [0, 0.85], [1, 0.28]);

  return (
    <section
      ref={sectionRef}
      id={isPrimary ? "home" : "home-duplicate"}
      data-hero-section=""
      data-hero-surface="dark"
      data-navbar-dark=""
      className="hero-viewport relative z-30 flex w-full flex-col overflow-hidden bg-[#0B3C66]"
    >
      {/* Full-Bleed Sunlit Cerulean Sky, Smiling Indian Leader & Weightless Koi Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <ReferenceGlobeBackdrop variant="skyflow" />
      </div>

      {/* Left-Anchored Crisp Editorial Copy Over Deep Open Sky */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1920px] flex-1 flex-col justify-end px-4 pt-[var(--navbar-height,56px)] pb-8 sm:px-8 sm:pb-10 md:justify-center lg:px-14 lg:py-0 lg:pt-[var(--navbar-height,72px)]">
        <div className="grid w-full min-w-0 grid-cols-1 items-center md:grid-cols-12">
          <motion.div
            style={{ y: copyY, opacity: copyOpacity }}
            className="flex min-w-0 flex-col items-start text-left will-change-transform md:col-span-6 md:pr-6 lg:col-span-7 lg:pr-8"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="flex w-full max-w-[540px] flex-col items-start lg:max-w-[660px]"
            >
              {/* Luminous White Brand Headline (Same Font Family as Description: DM Sans) */}
              <HeadingTag className="font-sans text-[30px] font-medium leading-[1.08] tracking-[-0.025em] text-white min-[390px]:text-[34px] sm:text-[42px] md:text-[44px] lg:text-[52px] xl:text-[58px] 2xl:text-[66px]">
                <span className="block whitespace-nowrap">Global ambition,</span>
                <span className="block whitespace-nowrap">Indian capabilities</span>
              </HeadingTag>

              {/* Calm Supporting Copy — Strictly 2 Lines on Desktop */}
              <p className="mt-4 max-w-[340px] [text-wrap:balance] font-sans text-[13.5px] font-normal leading-[1.6] text-white/88 sm:mt-5 sm:max-w-[420px] sm:text-[14.5px] lg:max-w-none lg:[text-wrap:wrap] lg:text-[14.5px] xl:text-[15.5px]">
                <span className="lg:block lg:whitespace-nowrap">
                  Connect with India&apos;s talent, business ecosystem and opportunities
                </span>{" "}
                <span className="lg:block lg:whitespace-nowrap">
                  to turn business priorities into accountable execution.
                </span>
              </p>

              {/* Single Translucent Frosted Action Button — White Hover */}
              <div className="mt-6 flex items-center sm:mt-7">
                <button
                  type="button"
                  onClick={() => onOpenBrief("brief")}
                  className="group inline-flex h-10 items-center justify-center gap-2 rounded-[2px] border border-white/45 bg-white/16 px-6 font-sans text-[13px] font-medium tracking-[-0.005em] text-white backdrop-blur-md whitespace-nowrap transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#181A1B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B3C66] sm:h-11 sm:px-7 sm:text-[13.5px]"
                >
                  <span>Explore Possibilities</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>

              {/* Left-Aligned Client Logos Below CTA */}
              <HeroClientLogosStrip variant="inline" tone="dark" align="left" />
            </motion.div>
          </motion.div>

          {/* Unobstructed Right Columns Framing Sunlit Leader & Floating Koi */}
          <div className="hidden md:col-span-6 md:block lg:col-span-5" />
        </div>
      </div>
    </section>
  );
};

const CxoMuralHero: React.FC<{
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}> = ({ onOpenBrief }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const backdropY = useTransform(smoothProgress, [0, 1], [0, 26]);
  const contentY = useTransform(smoothProgress, [0, 1], [0, -16]);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-hero-section=""
      data-hero-surface="light"
      className="hero-viewport relative z-30 flex w-full flex-col overflow-hidden bg-[#F6F5F0]"
    >
      {/* Full-Bleed Indian Architectural Pen-and-Ink Gateway Backdrop */}
      <motion.div
        style={{ y: backdropY }}
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
      >
        <ReferenceGlobeBackdrop variant="gateway" />
      </motion.div>

      {/* Serene Minimal Single-Color Deep Forest Green Ink Copy & CTA Centered in Open Sky */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1920px] flex-1 flex-col items-center justify-start px-4 pt-[calc(var(--navbar-height,56px)+28px)] pb-10 sm:px-8 sm:pt-[calc(var(--navbar-height,64px)+32px)] lg:px-14 lg:pt-[calc(var(--navbar-height,72px)+24px)]"
      >
        <div className="flex max-w-[680px] flex-col items-center text-center">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[28px] font-normal leading-[1.06] tracking-[-0.025em] text-[#135126] min-[390px]:text-[32px] sm:text-[42px] md:text-[46px] lg:text-[48px] xl:text-[56px]"
          >
            <span className="block whitespace-nowrap">Global ambition,</span>
            <span className="block whitespace-nowrap">Indian capabilities</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3.5 max-w-full font-sans text-[13px] font-normal leading-[1.6] text-[#4B5650] min-[390px]:text-[13.5px] sm:mt-4 sm:max-w-[580px] sm:text-[14px] lg:text-[14.5px]"
          >
            Connect with India&apos;s talent, business{" "}
            <br className="sm:hidden" />
            ecosystem and opportunities{" "}
            <br className="hidden sm:block" />
            to turn business{" "}
            <br className="sm:hidden" />
            priorities into accountable execution.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 sm:mt-6"
          >
            <button
              type="button"
              onClick={() => onOpenBrief("brief")}
              className="group inline-flex h-10 items-center justify-center gap-2.5 rounded-[2px] border border-[#135126] bg-transparent px-6 font-sans text-[13px] font-normal tracking-[-0.005em] text-[#135126] whitespace-nowrap transition-colors duration-200 hover:bg-[#135126] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F0] sm:h-11 sm:px-7 sm:text-[13.5px]"
            >
              <span>Explore Possibilities</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 flex w-full max-w-[520px] justify-center sm:mt-7"
          >
            <HeroClientLogosStrip variant="inline" tone="light" />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

const MacroVisionHero: React.FC<{
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}> = ({ onOpenBrief }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const backdropY = useTransform(smoothProgress, [0, 1], [0, 26]);
  const contentY = useTransform(smoothProgress, [0, 1], [0, -18]);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-hero-section=""
      data-hero-surface="dark"
      className="hero-viewport relative z-30 flex w-full flex-col overflow-hidden bg-[#0D0F0E]"
    >
      {/* Full-Bleed Macro Indian Visionary Backdrop */}
      <motion.div
        style={{ y: backdropY }}
        className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
      >
        <ReferenceGlobeBackdrop variant="macro" />
      </motion.div>

      {/* Foreground Content Anchored Below the Iris So the Eye Stays Unobstructed */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1920px] flex-1 flex-col justify-end px-4 pt-[calc(var(--navbar-height,56px)+24px)] pb-6 sm:px-8 sm:pb-8 lg:px-12 lg:pt-[calc(var(--navbar-height,72px)+32px)] lg:pb-8"
      >
        <div className="mx-auto flex w-full max-w-[980px] flex-col items-center text-center mb-6 sm:mb-8 lg:mb-10">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-display text-[30px] font-normal leading-[1.08] tracking-[-0.025em] text-white sm:gap-x-4 sm:text-[42px] md:text-[48px] lg:text-[54px] xl:text-[60px]"
          >
            <span>Global ambition,</span>
            <span className="inline-flex items-center rounded-[4px] bg-[#135126] px-3 py-1 font-medium text-white sm:px-4 sm:py-1.5">
              Indian capabilities
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.54, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 max-w-[540px] font-sans text-[14px] font-normal leading-[1.58] text-white/85 sm:mt-5 sm:text-[15.5px]"
          >
            Connect with India&apos;s talent, business ecosystem and
            opportunities to turn business priorities into accountable
            execution.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 sm:mt-7"
          >
            <button
              type="button"
              onClick={() => onOpenBrief("brief")}
              className="group inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-white px-6 font-sans text-[13px] font-medium tracking-[-0.01em] text-[#181A1B] whitespace-nowrap transition-colors duration-150 hover:bg-[#FFBB40] hover:text-[#181A1B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBB40] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0F0E] sm:h-11 sm:px-7 sm:text-[13.5px]"
            >
              <span>Explore Possibilities</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </motion.div>
        </div>

        {/* Quiet Unboxed Two-Part Index Anchored Along the Bottom Rule (Desktop Only) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="hidden w-full items-start justify-between border-t border-white/20 pt-3.5 lg:flex"
        >
          <div>
            <p className="font-display text-[13px] font-medium tracking-[-0.01em] text-white">
              Heritage &amp; Scale
            </p>
            <p className="mt-0.5 font-sans text-[12px] leading-[1.45] text-white/70">
              Institutional depth across India
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-[13px] font-medium tracking-[-0.01em] text-white">
              Modern Execution
            </p>
            <p className="mt-0.5 font-sans text-[12px] leading-[1.45] text-white/70">
              Consulting, systems &amp; engineering
            </p>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

const ArchitecturalMonographHero: React.FC<{
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}> = ({ onOpenBrief }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const copyY = useTransform(smoothProgress, [0, 1], [0, -14]);
  const plateY = useTransform(smoothProgress, [0, 1], [0, 20]);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-hero-section=""
      data-hero-surface="light"
      className="hero-viewport relative z-30 flex w-full flex-col overflow-hidden bg-[#F7F7F4]"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-[1920px] flex-1 flex-col px-4 pt-[calc(var(--navbar-height,56px)+16px)] pb-5 sm:px-8 sm:pt-[calc(var(--navbar-height,56px)+22px)] sm:pb-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-6 lg:px-12 lg:pt-[calc(var(--navbar-height,72px)+16px)] lg:pb-6 xl:gap-10">
        {/* Left Editorial Monograph Column */}
        <motion.div
          style={{ y: copyY }}
          className="relative z-10 flex flex-col justify-between will-change-transform lg:col-span-5 lg:h-full lg:py-4 xl:py-6"
        >
          <div className="flex flex-col items-start lg:my-auto">
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[580px] font-display text-[32px] font-normal leading-[1.04] tracking-[-0.028em] text-[#181A1B] [text-wrap:balance] sm:text-[42px] md:text-[46px] lg:text-[50px] xl:text-[58px]"
            >
              <span className="block">Global ambition,</span>
              <span className="block text-[#135126]">Indian capabilities</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 max-w-[420px] font-sans text-[14px] font-normal leading-[1.6] text-[#555555] sm:mt-5 sm:text-[15px]"
            >
              Connect with India&apos;s talent, business ecosystem and
              opportunities to turn business priorities into accountable
              execution.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 sm:mt-7"
            >
              <button
                type="button"
                onClick={() => onOpenBrief("brief")}
                className="group inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-[#181A1B] px-6 font-sans text-[13px] font-medium tracking-[-0.01em] text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#135126] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F7F4] sm:h-11 sm:px-7 sm:text-[13.5px]"
              >
                <span>Explore Possibilities</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </motion.div>
          </div>

          {/* Quiet Unboxed Monograph Index (Desktop Only) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="hidden border-t border-[#181A1B]/15 pt-4 lg:grid lg:grid-cols-2 lg:gap-8"
          >
            <div>
              <p className="font-display text-[13px] font-medium tracking-[-0.01em] text-[#181A1B]">
                Heritage &amp; Scale
              </p>
              <p className="mt-0.5 font-sans text-[12px] leading-[1.45] text-[#555555]">
                Institutional depth across India
              </p>
            </div>
            <div>
              <p className="font-display text-[13px] font-medium tracking-[-0.01em] text-[#181A1B]">
                Modern Execution
              </p>
              <p className="mt-0.5 font-sans text-[12px] leading-[1.45] text-[#555555]">
                Consulting, systems &amp; engineering
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Geometric Watercolor Indian Leader Editorial Artifact */}
        <motion.div
          style={{ y: plateY }}
          className="relative mt-4 flex min-h-[280px] w-full flex-1 items-center justify-center will-change-transform sm:mt-6 lg:col-span-7 lg:mt-0 lg:h-full lg:min-h-0"
        >
          <ReferenceGlobeBackdrop variant="monograph" />
        </motion.div>
      </div>
    </section>
  );
};

const ArchitecturalCollageHero: React.FC<{
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}> = ({ onOpenBrief }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const copyY = useTransform(smoothProgress, [0, 1], [0, -12]);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-hero-section=""
      data-hero-surface="light"
      className="hero-viewport relative z-30 flex w-full flex-col justify-between overflow-hidden bg-white"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-[1920px] flex-1 flex-col justify-between px-4 pt-[calc(var(--navbar-height,56px)+14px)] pb-4 sm:px-8 sm:pt-[calc(var(--navbar-height,56px)+20px)] sm:pb-6 lg:px-12 lg:pt-[calc(var(--navbar-height,72px)+20px)] lg:pb-6">
        {/* Clean Single-Row Editorial Masthead Above the Collage */}
        <motion.div
          style={{ y: copyY }}
          className="relative z-10 flex w-full flex-col gap-3.5 will-change-transform md:flex-row md:items-end md:justify-between md:gap-8"
        >
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[640px] font-display text-[28px] font-normal leading-[1.06] tracking-[-0.025em] text-[#181A1B] [text-wrap:balance] sm:text-[38px] md:text-[42px] lg:text-[48px] xl:text-[54px]"
          >
            Global ambition, Indian capabilities
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start gap-3 md:max-w-[410px] md:items-end md:text-right lg:max-w-[450px]"
          >
            <p className="font-sans text-[13px] font-normal leading-[1.52] text-[#555555] sm:text-[13.5px] lg:text-[14px]">
              Connect with India&apos;s talent, business ecosystem and
              opportunities to turn business priorities into accountable
              execution.
            </p>
            <button
              type="button"
              onClick={() => onOpenBrief("brief")}
              className="group inline-flex h-9 items-center justify-center gap-2 rounded-[2px] bg-[#181A1B] px-5 font-sans text-[12.5px] font-medium tracking-[-0.01em] text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#135126] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] focus-visible:ring-offset-2 sm:h-10 sm:px-6 sm:text-[13px]"
            >
              <span>Explore Possibilities</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </motion.div>
        </motion.div>

        {/* Broken-Frame Indian Business Capability Collage Centerpiece */}
        <div className="relative mt-3 flex min-h-0 w-full flex-1 items-center justify-center sm:mt-4 lg:mt-3">
          <div className="relative flex h-full w-full max-w-[1460px] items-center justify-center">
            <ReferenceGlobeBackdrop variant="collage" />

            {/* Quiet Unboxed Editorial Margin Annotations (Desktop Only) */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block"
            >
              {/* Top-Left Margin Note */}
              <div className="absolute left-[1.5%] top-[4%] max-w-[170px] border-t border-[#181A1B]/25 pt-1.5 text-left xl:max-w-[190px]">
                <p className="font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#181A1B]">
                  India Ecosystem
                </p>
                <p className="mt-0.5 font-sans text-[11.5px] leading-[1.35] text-[#555555]">
                  Talent, operators &amp; cross-border partners
                </p>
              </div>

              {/* Top-Right Margin Note */}
              <div className="absolute right-[1.5%] top-[4%] max-w-[170px] border-t border-[#181A1B]/25 pt-1.5 text-left xl:max-w-[190px]">
                <p className="font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#181A1B]">
                  Direction
                </p>
                <p className="mt-0.5 font-sans text-[11.5px] leading-[1.35] text-[#555555]">
                  Board-ready clarity before commitment
                </p>
              </div>

              {/* Lower-Center Margin Note */}
              <div className="absolute bottom-[3.5%] left-[39%] max-w-[185px] border-t border-[#181A1B]/25 pt-1.5 text-left xl:max-w-[205px]">
                <p className="font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#181A1B]">
                  Systems &amp; Products
                </p>
                <p className="mt-0.5 font-sans text-[11.5px] leading-[1.35] text-[#555555]">
                  Engineering built for resilient scale
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const TwilightStrideHero: React.FC<{
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}> = ({ onOpenBrief }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const copyY = useTransform(smoothProgress, [0, 1], [0, -18]);
  const copyOpacity = useTransform(smoothProgress, [0, 0.85], [1, 0.28]);

  return (
    <section
      ref={sectionRef}
      id="home"
      data-hero-section=""
      data-hero-surface="dark"
      data-navbar-dark=""
      className="hero-viewport relative z-30 flex w-full flex-col justify-between overflow-hidden bg-[#0D1011]"
    >
      {/* Full-Bleed Twilight Metropolitan Stride Stage */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col justify-end overflow-hidden md:justify-center">
        <div className="pointer-events-none absolute inset-0 z-0">
          <ReferenceGlobeBackdrop variant="twilight" />
        </div>

        {/* Centered Middle-Horizon Editorial Headline Stage */}
        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1920px] flex-col items-center px-4 pb-10 pt-[var(--navbar-height,56px)] sm:px-8 sm:pb-12 md:pb-0 md:pt-[14vh] lg:pt-[16vh]">
          <motion.div
            style={{ y: copyY, opacity: copyOpacity }}
            className="pointer-events-auto flex w-full max-w-[920px] flex-col items-center text-center will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              {/* Centered Display Headline Echoing Origin → Destination Rhythm */}
              <h1 className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-display text-[28px] font-medium leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)] sm:gap-x-3.5 sm:text-[40px] md:text-[46px] lg:text-[56px] xl:text-[64px]">
                <span className="whitespace-nowrap">Global ambition</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-[#FFBB40] sm:h-7 sm:w-7 md:h-8 md:w-8 lg:h-10 lg:w-10"
                  strokeWidth={2}
                />
                <span className="whitespace-nowrap">Indian capabilities</span>
              </h1>

              {/* Clean Unboxed Pipe-Separated Descriptor Line */}
              <p className="mt-2.5 font-sans text-[13px] font-normal tracking-[0.02em] text-white/90 drop-shadow-[0_1px_12px_rgba(0,0,0,0.5)] sm:mt-3 sm:text-[15px] md:text-[16px] lg:text-[17px]">
                Talent <span className="mx-1.5 text-white/55">|</span> Ecosystem{" "}
                <span className="mx-1.5 text-white/55">|</span> Accountable Execution
              </p>

              {/* Single Focused Primary Action */}
              <div className="mt-5 flex items-center justify-center sm:mt-6 lg:mt-7">
                <button
                  type="button"
                  onClick={() => onOpenBrief("brief")}
                  className="group inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-white px-5 font-sans text-[13px] font-medium tracking-[-0.01em] text-[#141617] whitespace-nowrap transition-colors duration-150 hover:bg-[#FFBB40] hover:text-[#141617] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBB40] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1011] sm:h-11 sm:px-6 sm:text-[13.5px]"
                >
                  <span>Explore Possibilities</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

interface HeroShowcaseSectionProps {
  isPrimary?: boolean;
  onOpenBrief: (
    defaultMode?: "brief" | "opportunities",
    strength?: string,
    objective?: string,
    files?: File[]
  ) => void;
}

const HeroShowcaseSection: React.FC<HeroShowcaseSectionProps> = ({
  isPrimary = false,
  onOpenBrief,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
    restDelta: 0.001,
  });
  const bodyY = useTransform(smoothProgress, [0, 1], [0, -10]);

  const headlineClasses =
    "font-display text-[26px] font-medium leading-[1.03] tracking-[-0.035em] text-[#181A1B] sm:text-[36px] md:text-[40px] lg:text-[42px] xl:text-[50px] 2xl:text-[54px]";

  const headlineContent = (
    <span className="block [text-wrap:balance]">
      Global ambition,{" "}
      <span className="text-[#135126]">Indian</span> capabilities
    </span>
  );

  return (
    <section
      ref={sectionRef}
      id={isPrimary ? "home" : "home-duplicate"}
      data-hero-section={isPrimary ? "" : undefined}
      data-hero-surface={isPrimary ? "light" : undefined}
      aria-label={isPrimary ? undefined : "Univens Capabilities Overview"}
      className="hero-viewport relative z-30 flex w-full flex-col justify-between overflow-hidden bg-white"
    >
      {/* Unified Single Design Body: Typography, CTA, Grid & All Five Separate Artifacts Locked Into One Cohesive Poster Composition */}
      <div className="relative flex min-h-0 w-full flex-1 overflow-hidden bg-white pt-[var(--navbar-height,56px)] md:pt-[var(--navbar-height,72px)]">
        <motion.div
          style={{ y: bodyY }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex min-h-0 w-full flex-1 items-center justify-center will-change-transform"
        >
          {/* Existing Architectural Grid Moving Together Inside the Single Unified Plane */}
          <div
            aria-hidden="true"
            className="architectural-grid-surface pointer-events-none absolute inset-[-20px] z-0 opacity-45"
            style={{
              maskImage:
                "radial-gradient(ellipse 76% 74% at 50% 50%, #000 18%, rgba(0,0,0,0.4) 56%, transparent 92%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 76% 74% at 50% 50%, #000 18%, rgba(0,0,0,0.4) 56%, transparent 92%)",
            }}
          />

          {/* One Tight Interlocking Grid (Mobile/Tablet: Top Pair / Centered Copy / Bottom Trio — Desktop: Wings Embracing Centered Copy & Lower Trio) */}
          <div className="relative z-[5] mx-auto grid h-full max-h-[820px] min-h-0 w-full max-w-[1440px] grid-cols-[minmax(0,1.18fr)_minmax(0,0.72fr)_minmax(0,0.92fr)] grid-rows-[minmax(0,0.92fr)_auto_minmax(0,1fr)] gap-x-2.5 gap-y-2 px-4 py-3 sm:gap-x-6 sm:gap-y-3 sm:px-8 sm:py-4 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1.22fr)_minmax(0,0.74fr)_minmax(0,0.92fr)_minmax(0,1.18fr)] lg:grid-rows-[minmax(0,1.06fr)_minmax(0,1fr)] lg:gap-x-4 lg:gap-y-2 lg:px-6 lg:py-4 xl:gap-x-6 xl:gap-y-3 xl:px-10 xl:py-6 2xl:max-w-[1520px]">
            {/* Upper Pair Wrapper (< lg: symmetrical 2-col row above headline; lg+: dissolves into col-1 & col-5 flanking the whole body) */}
            <div className="col-span-3 row-start-1 grid min-h-0 grid-cols-2 gap-x-5 sm:gap-x-12 lg:contents">
              <div className="pointer-events-none flex min-h-0 items-end justify-center mix-blend-multiply lg:col-start-1 lg:row-start-1 lg:row-end-3 lg:items-center lg:justify-end lg:pb-6">
                <HeroArtifact
                  artifact="architect"
                  className="h-full max-h-[340px] w-auto object-bottom lg:max-h-[360px] lg:object-center xl:max-h-[395px]"
                />
              </div>

              <div className="pointer-events-none flex min-h-0 items-end justify-center mix-blend-multiply lg:col-start-5 lg:row-start-1 lg:row-end-3 lg:items-center lg:justify-start lg:pb-4">
                <HeroArtifact
                  artifact="engineer"
                  className="h-full max-h-[335px] w-auto object-bottom lg:max-h-[345px] lg:object-center xl:max-h-[385px]"
                />
              </div>
            </div>

            {/* Middle-Center Core: Headline, Description & Primary Button Integrated Directly Inside the Constellation */}
            <div className="relative z-10 col-span-3 row-start-2 flex w-full flex-col items-center justify-center px-2 py-1 text-center lg:col-start-2 lg:col-end-5 lg:row-start-1 lg:items-center lg:justify-end lg:px-2 lg:pb-3 xl:pb-4">
              {isPrimary ? (
                <h1 className={headlineClasses}>{headlineContent}</h1>
              ) : (
                <h2 className={headlineClasses}>{headlineContent}</h2>
              )}

              <p className="mt-2.5 max-w-[320px] [text-wrap:balance] font-sans text-[12.5px] font-normal leading-[1.54] text-[#555555] sm:mt-3 sm:max-w-[430px] sm:text-[13.5px] lg:text-[14px]">
                Connect with India&apos;s talent, business ecosystem and
                opportunities to turn business priorities into accountable
                execution.
              </p>

              <div className="mt-3.5 flex items-center justify-center sm:mt-4 lg:mt-5">
                <button
                  type="button"
                  onClick={() => onOpenBrief("brief")}
                  className="group inline-flex h-9 items-center justify-center gap-2 rounded-[2px] bg-[#181A1B] px-5 font-sans text-[12.5px] font-medium tracking-[-0.01em] text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#135126] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] sm:h-10 sm:px-6 sm:text-[13px]"
                >
                  <span>Explore Possibilities</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>

            {/* Lower Trio Cradle Directly Beneath the Action Button */}
            <div className="pointer-events-none col-start-1 row-start-3 flex min-h-0 items-start justify-center pt-2 mix-blend-multiply sm:pt-3 lg:col-start-2 lg:row-start-2 lg:justify-end lg:pt-4 xl:pt-6">
              <HeroArtifact
                artifact="designer"
                className="h-full max-h-[345px] w-auto object-top xl:max-h-[375px]"
              />
            </div>

            <div className="pointer-events-none col-start-2 row-start-3 flex min-h-0 items-start justify-center mix-blend-multiply lg:col-start-3 lg:row-start-2">
              <HeroArtifact
                artifact="consultant"
                className="h-full max-h-[365px] w-auto object-top xl:max-h-[400px]"
              />
            </div>

            <div className="pointer-events-none col-start-3 row-start-3 flex min-h-0 items-start justify-center pt-1 mix-blend-multiply sm:pt-1.5 lg:col-start-4 lg:row-start-2 lg:justify-start lg:pt-2 xl:pt-3">
              <HeroArtifact
                artifact="agritech"
                className="h-full max-h-[355px] w-auto object-top xl:max-h-[390px]"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Centered Client Logos Strip Anchored Across Hero Plane */}
      <HeroClientLogosStrip />
    </section>
  );
};

export const HomePage: React.FC<HomePageProps> = ({
  activeStrength,
  onSelectStrength,
  onNavigateToOffering,
  onOpenBrief,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const section2Ref = useRef<HTMLElement | null>(null);
  const section3Ref = useRef<HTMLElement | null>(null);
  const section3CardRef = useRef<HTMLDivElement | null>(null);

  const [handTextures, setHandTextures] = useState<HandTexturePair | null>(null);
  const [isPossibilitiesDark, setIsPossibilitiesDark] = useState(false);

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

      const s2Rect = s2El.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();

      // Main visible canvas begins strictly below the fixed navbar
      const canvasHeight = Math.max(1, vh - navH);
      const canvasCenterY = navH + canvasHeight * 0.5;
      const s2CanvasHeight = Math.max(1, s2Rect.height - navH);
      const s2CanvasCenterY = s2Rect.top + navH + s2CanvasHeight * 0.5;
      const cardCenterY = cardRect.top + cardRect.height * 0.5;

      const isMobile = vw < 640;

      // Section 2: Open-palm hands centered within the remaining canvas below navbar
      const startSize = Math.max(
        250,
        Math.min(
          580,
          s2Rect.width * (isMobile ? 0.62 : 0.43),
          s2CanvasHeight * (isMobile ? 0.54 : 0.68)
        )
      );
      const startScale = startSize / HAND_SQUARE_BASE_PX;

      const upperStartX = s2Rect.left + s2Rect.width * (isMobile ? 0.16 : 0.21);
      const upperStartY_atCenter =
        canvasCenterY - s2CanvasHeight * (isMobile ? 0.26 : 0.24);

      const lowerStartX = s2Rect.left + s2Rect.width * (isMobile ? 0.84 : 0.82);
      const lowerStartY_atCenter =
        canvasCenterY + s2CanvasHeight * (isMobile ? 0.26 : 0.24);

      // Section 3: Creation of Adam hands aligned to dark card centered within remaining canvas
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

      const upperEndY_atCenter = canvasCenterY + upperOffsetFromCardCenter;
      const lowerEndY_atCenter = canvasCenterY + lowerOffsetFromCardCenter;

      // Scroll progress: 0 when Section 2 canvas centered, 1 when Section 3 card centered in remaining canvas
      const span = Math.max(1, cardCenterY - s2CanvasCenterY);
      const rawT = (canvasCenterY - s2CanvasCenterY) / span;
      const dyPastCenter = canvasCenterY - cardCenterY;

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
        // Section 2 entering from bottom: hands ride smoothly with Section 2's canvas until docked below navbar
        const arrivalOffset = s2CanvasCenterY - canvasCenterY;
        const reachHint = Math.max(0, 1 - arrivalOffset / canvasHeight);
        uX = upperStartX;
        uY = upperStartY_atCenter + arrivalOffset;
        lX = lowerStartX;
        lY = lowerStartY_atCenter + arrivalOffset;
        uRot = -2.2 * (1 - reachHint);
        lRot = 2.2 * (1 - reachHint);
        scale = startScale * (0.97 + 0.03 * reachHint);
        const s2Visible = s2Rect.bottom > navH && s2Rect.top < vh;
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
      darkOpacity.set(cardRect.bottom > navH && cardRect.top < vh ? 0.98 : 0);

      // Clip the white-canvas bridge strictly below the fixed navbar and above Section 3 Dark Card's top edge
      const clipTop = Math.max(navH, Math.round(s2Rect.top));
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

  return (
    <div className="flex w-full flex-col overflow-x-clip bg-white">
      {/* PRIMARY HERO SECTION — Sunlit Cerulean Sky Leader & Weightless Koi */}
      <DoubleExposureConsultantHero isPrimary onOpenBrief={onOpenBrief} />

      {/* SECONDARY WORKSPACE HERO — Hidden while primary hero is active */}
      {false && <HeroShowcaseSection isPrimary onOpenBrief={onOpenBrief} />}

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
        className="relative z-20 flex min-h-[100dvh] flex-col justify-center overflow-x-clip bg-transparent pt-[calc(var(--navbar-height,56px)+1rem)] pb-4 sm:pt-[calc(var(--navbar-height,72px)+1.5rem)] sm:pb-6 lg:pt-[calc(var(--navbar-height,72px)+2rem)] lg:pb-8"
      >
        <div className="mx-auto w-full max-w-[1920px] px-4 sm:px-8 lg:px-12">
          <motion.div
            ref={section3CardRef}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex min-h-[min(640px,calc(100dvh-var(--navbar-height,56px)-2rem))] w-full flex-col justify-between overflow-hidden rounded-[4px] border border-white/10 bg-[#090B10] p-7 text-white sm:min-h-[min(360px,calc(100dvh-var(--navbar-height,72px)-3rem))] sm:p-8 lg:min-h-[min(390px,calc(100dvh-var(--navbar-height,72px)-4rem))] lg:px-14 lg:py-9"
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
            <div className="relative z-10 mt-auto w-full max-w-[340px] pt-36 sm:max-w-[516px] sm:pt-10 lg:max-w-[580px] lg:pt-12">
              <h2 className="w-full [text-wrap:balance] font-display text-[21px] font-normal leading-[1.35] tracking-[-0.02em] text-[#FFFFFF] sm:text-[26px] sm:leading-[1.32] lg:text-[29px] lg:leading-[1.3]">
                CXOs approach us with specific business requirements{" "}
                <span className="sm:whitespace-nowrap">
                  across different domains.
                </span>
              </h2>

              <p className="mt-3.5 w-full [text-wrap:balance] font-sans text-[13.5px] font-light leading-[1.62] text-[#D0CDD3] sm:mt-4 sm:text-[15px] lg:text-[16.5px]">
                We understand their needs, define clear deliverables, bring
                together the right expertise when needed, and take ownership of{" "}
                <span className="sm:whitespace-nowrap">getting things done.</span>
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

      {/* 4B. POSSIBILITIES — Dedicated Full-Viewport Requirement Seed & Composer */}
      <PossibilitiesSection
        onOpenBrief={onOpenBrief}
        onDarkSurfaceChange={setIsPossibilitiesDark}
      />

      {/* 5. CASE STUDIES — Client Execution Showcases */}
      <CaseStudiesSection isDarkSurface={isPossibilitiesDark} />

      {/* 5B. TESTIMONIALS — Client Leadership Outcomes */}
      <TestimonialsSection />

      {/* 6. FREQUENTLY ASKED QUESTIONS — Exact 8 Questions & Answers Verbatim */}
      <section className="flex min-h-[100dvh] flex-col justify-center overflow-x-clip bg-white pt-[calc(var(--navbar-height,56px)+1.25rem)] pb-6 sm:pt-[calc(var(--navbar-height,72px)+2rem)] sm:pb-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[1920px] px-4 sm:px-8 lg:px-12"
        >
          <div className="grid gap-4 sm:gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="min-w-0 lg:col-span-4">
              <h2 className="font-display text-[22px] font-normal leading-[1.3] tracking-[-0.01em] text-[#181A1B] sm:text-[28px] lg:text-[30px]">
                Frequently asked questions
              </h2>
            </div>
            <div className="min-w-0 lg:col-span-7 lg:col-start-6">
              <Accordion type="single" collapsible className="w-full">
                {FAQS.map((faq) => (
                  <AccordionItem key={faq.id} value={faq.id}>
                    <AccordionTrigger className="py-2.5 text-[14.5px] font-medium sm:py-3.5 sm:text-base">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-3.5 text-sm sm:pb-4 sm:text-[15px] font-normal leading-relaxed">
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
