import React from "react";
import { motion, useReducedMotion } from "motion/react";
import heroConsultantMinimalArch from "../assets/images/hero_univens_cxo_consultant_mesh_base_1798001858160.jpg";
import heroObsidianLeader from "../assets/images/hero_univens_obsidian_leader_editorial_1798045384480.jpg";
import heroTwilightStride from "../assets/images/hero_univens_twilight_stride_india_1798096695852.jpg";
import heroArchitecturalCollage from "../assets/images/hero_univens_india_capability_collage_1798101490711.jpg";
import heroMonographCross from "../assets/images/hero_univens_geometric_leader_1798121380966.jpg";
import heroMacroVision from "../assets/images/hero_univens_macro_vision_1798121969470.jpg";
import heroCxoMural from "../assets/images/hero_univens_campus_cxo_clean_1798186632286.jpg";
import heroSandstoneSky from "../assets/images/hero_univens_sky_terrace_cxos_1798213824216.jpg";
import heroGoldenGateway from "../assets/images/hero_univens_minimal_fort_ink_1798288406744.jpg";
import heroBiennaleMeshWave from "../assets/images/hero_univens_biennale_mesh_wave_1798289333313.jpg";
import heroSkyflowLeader from "../assets/images/hero_univens_skyflow_leader_1798290711437.jpg";
import heroCxoArchitect from "../assets/images/hero_cxo_architect_clean.jpg";
import heroCxoDesigner from "../assets/images/hero_cxo_designer_clean.jpg";
import heroCxoConsultant from "../assets/images/hero_cxo_consultant_clean.jpg";
import heroCxoAgritech from "../assets/images/hero_cxo_agritech_clean.jpg";
import heroCxoEngineer from "../assets/images/hero_cxo_engineer_clean.jpg";
import heroStripDirection from "../assets/images/hero_pro_light_direction_1797573926549.jpg";
import heroStripPresence from "../assets/images/hero_pro_light_presence_1797573927436.jpg";
import heroStripSystems from "../assets/images/hero_pro_light_systems_1797573928526.jpg";
import heroStripProducts from "../assets/images/hero_pro_light_products_1797573929720.jpg";
import heroStripAcquisition from "../assets/images/hero_pro_light_acquisition_1797573929825.jpg";
import heroStripExpansion from "../assets/images/hero_pro_light_expansion_1797573928586.jpg";
import { UnivensMark } from "./UnivensLogo";
import { cn } from "../lib/utils";

export interface HeroCapabilityStrip {
  id: string;
  label: string;
  descriptor: string;
  image: string;
  alt: string;
  imageClassName: string;
}

export const HERO_CAPABILITY_STRIPS: HeroCapabilityStrip[] = [
  {
    id: "direction",
    label: "Direction",
    descriptor: "CXO Strategy",
    image: heroStripDirection,
    alt: "Fair-skinned Indian female corporate strategy consultant in cream-ivory blazer in front of a bright minimal glass boardroom and strategy charts",
    imageClassName: "object-cover object-[50%_18%]",
  },
  {
    id: "presence",
    label: "Presence",
    descriptor: "Design & Brand",
    image: heroStripPresence,
    alt: "Fair-skinned Indian male creative brand director in oatmeal-beige overshirt with a stylus tablet inside a bright minimal design and typography studio",
    imageClassName: "object-cover object-[50%_18%]",
  },
  {
    id: "systems",
    label: "Systems",
    descriptor: "Automation & AI",
    image: heroStripSystems,
    alt: "Fair-skinned Indian female robotics and AI systems engineer in chalk-white jacket inside a bright white automated robotics cleanroom lab",
    imageClassName: "object-cover object-[50%_18%]",
  },
  {
    id: "products",
    label: "Products",
    descriptor: "Engineering",
    image: heroStripProducts,
    alt: "Fair-skinned Indian male principal product engineer in sand-beige sweater in a bright minimal software and hardware engineering lab",
    imageClassName: "object-cover object-[50%_18%]",
  },
  {
    id: "acquisition",
    label: "Acquisition",
    descriptor: "Growth & Demand",
    image: heroStripAcquisition,
    alt: "Fair-skinned Indian female retail growth founder in off-white blazer holding neutral packaging and textile samples in a bright minimal showroom",
    imageClassName: "object-cover object-[50%_18%]",
  },
  {
    id: "expansion",
    label: "Expansion",
    descriptor: "Global Markets",
    image: heroStripExpansion,
    alt: "Fair-skinned Indian male global trade expansion director in pale dove-grey blazer inside a bright glass command gallery overlooking port cranes",
    imageClassName: "object-cover object-[50%_18%]",
  },
];

interface ReferenceGlobeBackdropProps {
  variant?: "hero" | "cover" | "consultant" | "twilight" | "collage" | "monograph" | "macro" | "mural" | "sandstone" | "gateway" | "biennale" | "skyflow";
  transparentField?: boolean;
  className?: string;
}

export type HeroArtifactId =
  | "architect"
  | "designer"
  | "consultant"
  | "agritech"
  | "engineer";

interface HeroArtifactSpec {
  src: string;
  alt: string;
  aspect: number;
}

export const HERO_ARTIFACTS: Record<HeroArtifactId, HeroArtifactSpec> = {
  architect: {
    src: heroCxoArchitect,
    alt: "Warm, smiling young Indian architect leaning over rolled blueprints and a miniature wooden architectural model on a tilting drafting table",
    aspect: 604 / 783,
  },
  designer: {
    src: heroCxoDesigner,
    alt: "Warm, smiling young Indian female designer seated at a light oak desk with a digital pen tablet, material swatches, ceramic mug, and small potted plant",
    aspect: 702 / 690,
  },
  consultant: {
    src: heroCxoConsultant,
    alt: "Warm, smiling Indian Business Consultant in a tailored charcoal bandhgala suit standing beside a light oak pedestal holding a charcoal desk globe and notebook",
    aspect: 502 / 894,
  },
  agritech: {
    src: heroCxoAgritech,
    alt: "Young Indian agri-tech specialist holding a tablet while inspecting smart hydroponic seedlings on a white-framed light oak lab bench",
    aspect: 548 / 804,
  },
  engineer: {
    src: heroCxoEngineer,
    alt: "Young Indian IT software engineer coding on a laptop in front of dual wireframe monitors beside a glowing amber desk lamp and leafy indoor plant",
    aspect: 666 / 654,
  },
};

export const HeroArtifact: React.FC<{
  artifact: HeroArtifactId;
  className?: string;
}> = ({ artifact, className }) => {
  const spec = HERO_ARTIFACTS[artifact];

  return (
    <img
      src={spec.src}
      alt={spec.alt}
      referrerPolicy="no-referrer"
      draggable={false}
      className={cn(
        "pointer-events-none max-h-full max-w-full select-none object-contain object-bottom",
        className
      )}
    />
  );
};

interface MeshPoint {
  x: number;
  y: number;
  r: number;
  fill: string;
  opacity: number;
}

function buildTechFlowMesh() {
  const cols = 66;
  const rows = 13;
  const grid: MeshPoint[][] = [];
  const uPaths: string[] = [];
  const vPaths: string[] = [];
  const amberNodes: { x: number; y: number; r: number; opacity: number }[] = [];

  for (let ri = 0; ri < rows; ri++) {
    const v = ri / (rows - 1);
    const vCentered = v - 0.5;
    const row: MeshPoint[] = [];

    for (let ci = 0; ci < cols; ci++) {
      const u = ci / (cols - 1);
      const xBase = 115 + u * 970;

      // Flowing arch climbing from left leg, sweeping across table & center crest, cascading right
      const edgeDrop = Math.pow(Math.abs(u - 0.5) * 2, 2.5) * 185;
      const midCrest = -44 * Math.exp(-Math.pow((u - 0.5) / 0.2, 2));
      const leftDip = 18 * Math.exp(-Math.pow((u - 0.31) / 0.1, 2));
      const rightDip = 14 * Math.exp(-Math.pow((u - 0.69) / 0.1, 2));
      const ySpine = 548 + edgeDrop + midCrest + leftDip + rightDip;

      // Subtle 3D woven ribbon twist creating organic technological mesh depth
      const env = Math.pow(Math.sin(u * Math.PI), 0.48);
      const bandHeight = 46 + env * 74;
      const waveA = Math.sin(u * Math.PI * 3.2 + v * 2.1) * 18 * env;
      const waveB = Math.cos(u * Math.PI * 2.0 - v * 2.9) * 11 * env;
      const perspectiveShift = Math.sin(u * Math.PI * 2.4 + v * Math.PI) * 9;

      const x = Number((xBase + perspectiveShift).toFixed(1));
      const y = Number((ySpine + vCentered * bandHeight + waveA + waveB).toFixed(1));

      // Keep color palette strictly locked to Univens README tokens
      const inCenterLight = u > 0.35 && u < 0.65;
      const inOuterWhite = u < 0.19 || u > 0.81;
      const isUpperRidge = ri <= 2;

      let fill = "#FFFFFF";
      if (inOuterWhite) {
        fill = (ri + ci) % 3 === 0 ? "#1E3D31" : "#427451";
      } else if (inCenterLight) {
        if (isUpperRidge && ci % 2 === 0) {
          fill = "#FFFFFF";
        } else if ((ri + ci) % 4 === 0) {
          fill = "#135126";
        } else if ((ri + ci) % 2 === 0) {
          fill = "#1E3D31";
        } else {
          fill = "#427451";
        }
      } else {
        fill = (ri + ci) % 3 === 0 ? "#DEEFE4" : "#FFFFFF";
      }

      const depthFactor = 0.52 + 0.48 * Math.sin(v * Math.PI);
      const r = Number((0.95 + depthFactor * 1.15 * (0.65 + 0.35 * env)).toFixed(2));
      const opacity = Number(
        (
          Math.max(0.14, env) *
          (inCenterLight ? 0.68 : inOuterWhite ? 0.52 : 0.86) *
          (0.62 + 0.38 * depthFactor)
        ).toFixed(2)
      );

      row.push({ x, y, r, fill, opacity });

      // Subtle deliberate Warm Amber punctuation nodes strictly along the crest dialogue zone
      if (
        (ri === 1 || ri === 2) &&
        u > 0.34 &&
        u < 0.66 &&
        ci % 6 === 2 &&
        ri === (ci % 2 === 0 ? 1 : 2)
      ) {
        amberNodes.push({ x, y, r: 2.1, opacity: 0.92 });
      }
    }
    grid.push(row);
  }

  // Horizontal net filaments (every row)
  for (let ri = 0; ri < rows; ri++) {
    const pts = grid[ri];
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let ci = 1; ci < cols; ci++) {
      d += ` L ${pts[ci].x} ${pts[ci].y}`;
    }
    uPaths.push(d);
  }

  // Vertical cross-net lattice strands (every 3rd column for airy architectural clarity)
  for (let ci = 1; ci < cols - 1; ci += 3) {
    let d = `M ${grid[0][ci].x} ${grid[0][ci].y}`;
    for (let ri = 1; ri < rows; ri++) {
      d += ` L ${grid[ri][ci].x} ${grid[ri][ci].y}`;
    }
    vPaths.push(d);
  }

  // Subtle sparse curtain dots descending below table apron inside the central ring
  const curtainDots: MeshPoint[] = [];
  for (let i = 0; i < 88; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 43758.5453;
    const randX = s1 - Math.floor(s1);
    const randY = s2 - Math.floor(s2);
    const x = Number((335 + randX * 530).toFixed(1));
    const y = Number((586 + randY * 188).toFixed(1));
    const dx = x - 600;
    const dy = y - 405;
    if (dx * dx + dy * dy > 312 * 312) continue;
    const fade = Math.max(0.12, 1 - (y - 586) / 205);
    curtainDots.push({
      x,
      y,
      r: Number((0.9 + (i % 3) * 0.35).toFixed(2)),
      fill: i % 4 === 0 ? "#135126" : i % 2 === 0 ? "#A1B9A8" : "#1E3D31",
      opacity: Number((0.42 * fade).toFixed(2)),
    });
  }

  return { grid, uPaths, vPaths, amberNodes, curtainDots };
}

const TECH_FLOW_MESH = buildTechFlowMesh();

const TechFlowMeshOverlay: React.FC = () => (
  <svg
    viewBox="0 0 1200 900"
    preserveAspectRatio="xMidYMid meet"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full select-none"
  >
    <defs>
      <linearGradient id="univens-mesh-strand" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#1E3D31" stopOpacity="0.06" />
        <stop offset="18%" stopColor="#427451" stopOpacity="0.24" />
        <stop offset="32%" stopColor="#DEEFE4" stopOpacity="0.46" />
        <stop offset="50%" stopColor="#135126" stopOpacity="0.34" />
        <stop offset="68%" stopColor="#DEEFE4" stopOpacity="0.46" />
        <stop offset="82%" stopColor="#427451" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#1E3D31" stopOpacity="0.06" />
      </linearGradient>
    </defs>

    {/* Delicate woven horizontal lattice strands */}
    <g fill="none" stroke="url(#univens-mesh-strand)" strokeWidth="0.65">
      {TECH_FLOW_MESH.uPaths.map((d, idx) => (
        <path key={`u-${idx}`} d={d} />
      ))}
    </g>

    {/* Airy vertical cross-net strands */}
    <g fill="none" stroke="url(#univens-mesh-strand)" strokeWidth="0.5" opacity="0.72">
      {TECH_FLOW_MESH.vPaths.map((d, idx) => (
        <path key={`v-${idx}`} d={d} />
      ))}
    </g>

    {/* Sparse falling particle veil beneath the table apron inside the ring */}
    <g>
      {TECH_FLOW_MESH.curtainDots.map((pt, idx) => (
        <circle
          key={`c-${idx}`}
          cx={pt.x}
          cy={pt.y}
          r={pt.r}
          fill={pt.fill}
          opacity={pt.opacity}
        />
      ))}
    </g>

    {/* Precision parametric mesh node dots */}
    <g>
      {TECH_FLOW_MESH.grid.map((row, ri) =>
        row.map((pt, ci) => (
          <circle
            key={`p-${ri}-${ci}`}
            cx={pt.x}
            cy={pt.y}
            r={pt.r}
            fill={pt.fill}
            opacity={pt.opacity}
          />
        ))
      )}
    </g>

    {/* Restrained Warm Amber dialogue crest pulse points */}
    <g>
      {TECH_FLOW_MESH.amberNodes.map((pt, idx) => (
        <circle
          key={`a-${idx}`}
          cx={pt.x}
          cy={pt.y}
          r={pt.r}
          fill="#FFBB40"
          opacity={pt.opacity}
        />
      ))}
    </g>
  </svg>
);

export const ReferenceGlobeBackdrop: React.FC<ReferenceGlobeBackdropProps> = ({
  variant = "hero",
  transparentField = false,
  className,
}) => {
  const prefersReducedMotion = useReducedMotion() ?? false;

  if (variant === "cover") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden select-none",
          !transparentField && "bg-[#F7F7F4]",
          className
        )}
      >
        {/* Warm Ivory Editorial Masthead Echoing Monochrome Indian Business Consultant Hero */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: "linear-gradient(112deg, #FFFFFF 42%, #F7F7F4 100%)",
          }}
        />

        <div className="pointer-events-none absolute inset-y-0 right-0 flex w-[64%] items-end justify-end overflow-hidden">
          <img
            src={heroConsultantMinimalArch}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-auto select-none object-contain object-right opacity-90"
          />
        </div>

        {/* Smooth White Left Feather Guaranteeing High-Contrast Charcoal Logo Readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-white/95 via-46% to-transparent" />

        <UnivensMark
          surface="light"
          fillColor="#FFBB40"
          className="pointer-events-none absolute -bottom-2 right-3 h-10 w-12 opacity-20 mix-blend-multiply"
        />
      </div>
    );
  }

  if (variant === "gateway") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#F6F5F0]",
          className
        )}
      >
        {/* Minimal Unfilled Deep Forest Green Indian Palace-Fort Line Art Anchored Cleanly Below Sky Copy */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.92, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 bottom-0 flex h-full w-full items-end justify-center overflow-hidden"
        >
          <img
            src={heroGoldenGateway}
            alt="Minimal unfilled architectural pen-and-ink line illustration in Deep Forest Green on warm ivory paper, combining a symmetrical stepped Indian palace courtyard facade with cantilevered jharokha balconies, curved bangla-roof central pavilion, arched colonnades, grand recessed central gateway portal, curved terraced fort bastions with rounded crenellations, and flanking octagonal chhatri towers rising above an open perspective stone plaza"
            referrerPolicy="no-referrer"
            draggable={false}
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
            }}
            className="h-auto w-[178%] max-w-none shrink-0 select-none object-contain object-bottom brightness-[1.06] contrast-[1.08] mix-blend-multiply sm:w-[114%] lg:h-[62%] lg:w-auto xl:h-[60%] 2xl:h-[68%]"
          />
        </motion.div>

        {/* Whisper-Light Top Edge Paper Scrim Guaranteeing Effortless Fixed Dark Navbar Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#F6F5F0]/75 via-[#F6F5F0]/25 to-transparent"
        />
      </div>
    );
  }

  if (variant === "biennale") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#0C0603]",
          className
        )}
      >
        <motion.img
          initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          src={heroBiennaleMeshWave}
          alt="Deep obsidian-espresso atmospheric exhibition backdrop swept below by luminous sculptural waves of burnished bronze silk and woven champagne-gold wire mesh, revealing a warmly lit secular Indian sandstone heritage palace-pavilion framed by trees on the right horizon"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full select-none object-cover object-[70%_bottom] sm:object-[62%_bottom] lg:object-bottom"
        />

        {/* Subtle Upper Scrim Guaranteeing Crisp White Fixed Navbar Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0C0603]/72 via-[#0C0603]/28 to-transparent"
        />

        {/* Measured Soft Center-Upper Vignette Supporting Effortless >=7:1 Headline Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 46% at 50% 34%, rgba(12,6,3,0.46) 0%, transparent 100%)",
          }}
        />
      </div>
    );
  }

  if (variant === "skyflow") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#0B3C66]",
          className
        )}
      >
        <motion.img
          initial={prefersReducedMotion ? false : { opacity: 0.92, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          src={heroSkyflowLeader}
          alt="Sunlit low-angle daylight portrait of a serene, smiling Indian woman business leader in a crisp ivory linen shirt against an expansive cerulean-blue sky, bathed in golden afternoon light while three translucent white-and-amber koi fish glide weightlessly beside her above golden wildgrass tips at the lower right"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full select-none object-cover object-[74%_20%] sm:object-[72%_24%] lg:object-[72%_32%]"
        />

        {/* Whisper-Soft Upper Scrim Guaranteeing Crisp White Fixed Navbar Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#082847]/46 via-[#082847]/16 to-transparent"
        />

        {/* Subtle Desktop Left Sky Feather Guaranteeing Effortless >=7:1 White Copy Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#072B4C]/44 via-[#072B4C]/16 via-44% to-transparent md:block"
        />

        {/* Mobile Bottom Scrim Anchoring Left-Aligned White Copy Cleanly Beneath Her Face */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072A49]/90 via-[#072A49]/58 via-42% to-transparent md:hidden"
        />
      </div>
    );
  }

  if (variant === "sandstone") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#253331]",
          className
        )}
      >
        <motion.img
          initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          src={heroSandstoneSky}
          alt="Poetic low-angle editorial photograph looking upward toward a cantilevered modern corporate office rooftop sky-terrace with dark bronze fascia, frameless glass balustrade, and warm recessed cove lighting framed by a blurred glass skyscraper column against a serene slate-sage and warm-amber twilight sky: two poised Indian CXOs—a woman in a tailored cream blazer with a warm-amber silk drape billowing gracefully in the evening breeze and a man in a matte charcoal suit with a slate-green tie—stand looking calmly toward the horizon as distant birds drift across the open sky"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full select-none object-cover object-[72%_52%] sm:object-[66%_50%] lg:object-[54%_48%]"
        />

        {/* Whisper-Soft Top Sky Scrim for Clean White Fixed Navbar Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#1A2422]/52 via-[#1A2422]/18 to-transparent"
        />

        {/* Calm Lower-Left Dusk Feather Keeping Single-Color White Copy Effortlessly Legible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#192321]/58 via-[#192321]/22 via-42% to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#161E1D]/62 via-[#161E1D]/20 to-transparent"
        />
      </div>
    );
  }

  if (variant === "mural") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#0B0E0D]",
          className
        )}
      >
        <motion.img
          initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          src={heroCxoMural}
          alt="Golden late-afternoon architectural lifestyle photograph inside a scenic green modern corporate campus courtyard with bronze-and-glass office pavilions, manicured ornamental grasses, mature shade trees, and a calm limestone reflecting pool: a poised, prominent Indian CXO in a tailored charcoal suit and slate-green tie rides a minimalist matte-obsidian luxury electric commuter bicycle with a rear leather briefcase close to camera along the warm stone promenade in front of a matte alabaster feature wall displaying clean hand-inked charcoal line-art with warm bronze-amber and deep slate-green spot fills depicting D2C commerce, café hospitality, CXO boardroom strategy, studio collaboration, and boutique retail with zero text, charts, or arrows"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full select-none object-cover object-[52%_36%] sm:object-[50%_38%] lg:object-[50%_40%]"
        />

        {/* Soft Top Canopy Scrim for Clean White Fixed Navbar Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0E1210]/58 via-[#0E1210]/22 to-transparent"
        />

        {/* Calm Lower-Edge Wash Preserving Golden Campus Light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#0B0F0D]/72 via-[#0B0F0D]/28 via-42% to-transparent"
        />

        {/* Serene Left Shadow Feather Behind Single-Color White Copy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[48%] bg-gradient-to-r from-[#0B0F0D]/52 via-[#0B0F0D]/18 to-transparent"
        />
      </div>
    );
  }

  if (variant === "macro") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#0D0F0E]",
          className
        )}
      >
        <motion.img
          initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          src={heroMacroVision}
          alt="Extreme macro editorial close-up photograph of a poised Indian business leader's eye illuminated by warm golden-hour side lighting, with natural skin texture, shallow depth of field across the bridge of the nose, and a subtle architectural skyline reflection inside the iris"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full select-none object-cover object-[46%_36%] sm:object-[48%_36%]"
        />

        {/* Top Dusk Scrim for Crisp White Fixed Navbar Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0E100F]/72 via-[#0E100F]/30 to-transparent"
        />

        {/* Lower-Mid Warm Obsidian Scrim for Crisp Centered Headline Readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#0D0F0E]/92 via-[#0D0F0E]/48 to-transparent"
        />
      </div>
    );
  }

  if (variant === "monograph") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F7F7F4] select-none",
          className
        )}
      >
        <motion.img
          initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          src={heroMonographCross}
          alt="Minimalist editorial watercolor and geometric cut-paper illustration on warm ivory paper depicting a poised Indian woman business leader striding forward in profile with a charcoal strategy folio, wearing a tailored ivory blazer-drape and faceted saree-inspired panels in warm amber, muted sage, and deep slate green against a textured forest-green watercolor square with fine architectural drafting lines, a subtle dark silhouette shadow, and an elongated geometric ground shadow"
          referrerPolicy="no-referrer"
          draggable={false}
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 3%, black 97%, transparent 100%)",
            WebkitMaskComposite: "source-in",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 3%, black 97%, transparent 100%)",
            maskComposite: "intersect",
          }}
          className="h-full w-full max-h-full max-w-full select-none object-contain object-center"
        />
      </div>
    );
  }

  if (variant === "collage") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden bg-white select-none",
          className
        )}
      >
        <motion.img
          initial={prefersReducedMotion ? false : { opacity: 0.92, scale: 1.015 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          src={heroArchitecturalCollage}
          alt="Minimalist editorial presentation collage on pure white paper showcasing India's business consulting and execution capability: a modern glass executive command floor overlooking an Indian business district skyline and distant cargo port cranes framed under subtle warm-amber global corridor arcs, broken outside the frame by a standing Indian senior woman business consultant in a deep slate-green blazer holding a strategy folio beside a matte-charcoal briefcase, an enterprise server rack and precision robotic engineering arm extending right, and a projecting dark-walnut executive conference table with an open laptop, blank spiral notebook, and brushed-brass pen"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full max-h-full max-w-full select-none object-contain object-center"
        />
      </div>
    );
  }

  if (variant === "twilight") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#0D1011]",
          className
        )}
      >
        {/* Full-Bleed Twilight Indian Metropolitan Executive Motion-Blur Panorama */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.92, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <img
            src={heroTwilightStride}
            alt="Cinematic blue-hour street photograph of a poised Indian woman executive in a tailored camel trench coat striding across a crosswalk in a modern Indian business district, flanked by motion-blurred headlights, slate-green glass skyscrapers, and an illuminated sandstone heritage colonnade pavilion"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full select-none object-cover object-[49%_22%] md:object-[50%_28%]"
          />
        </motion.div>

        {/* Top Dusk Scrim Guaranteeing Crisp White Navbar Contrast Over Sky */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0C0F10]/76 via-[#0C0F10]/38 to-transparent"
        />

        {/* Subtle Center-Horizon Band Ensuring High-Contrast Centered Headline Over Camel Coat */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(to bottom, transparent 22%, rgba(11,14,15,0.28) 44%, rgba(11,14,15,0.52) 56%, rgba(11,14,15,0.34) 72%, rgba(11,14,15,0.58) 100%)",
          }}
        />

        {/* Mobile Bottom Scrim Anchoring Centered Headline & CTA Cleanly Below Her Face */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0F10]/92 via-[#0C0F10]/62 via-44% to-transparent md:hidden"
        />
      </div>
    );
  }

  if (variant === "consultant") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative h-full w-full overflow-hidden select-none bg-[#080A0A]",
          className
        )}
      >
        {/* Full-Bleed Cinematic Obsidian Editorial Portrait & Slate-Green Satin Ribbons */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.9, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <img
            src={heroObsidianLeader}
            alt="High-contrast monochrome studio portrait of a poised Indian woman managing director against a deep obsidian canvas swept by delicate translucent slate-green and silver satin light ribbons"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full select-none object-cover object-[74%_20%] md:object-[76%_18%]"
          />
        </motion.div>

        {/* Subtle Top Header Scrim Guaranteeing Crisp White Navbar Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#080A0A]/80 via-[#080A0A]/35 to-transparent"
        />

        {/* Desktop Left Reading Scrim Guaranteeing >= 4.5:1 Contrast Over Satin Ribbons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#080A0A]/88 via-[#080A0A]/52 via-48% to-transparent md:block"
        />

        {/* Mobile Bottom Scrim Anchoring White Copy & CTA Cleanly Below the Portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A0A] via-[#080A0A]/84 via-44% to-transparent md:hidden"
        />

        {/* Whisper-Subtle Bottom Hairline Framing Transition Into Light Canvas Below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/10"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative grid h-full w-full grid-rows-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-y-1 px-4 pb-2 select-none sm:gap-y-2 sm:px-8 sm:pb-3",
        !transparentField && "bg-transparent",
        className
      )}
    >
      {/* Far Plane: Asymmetric Wing Balance With Soft Aerial Depth */}
      <div className="grid min-h-0 w-full grid-cols-2 gap-x-6 sm:gap-x-14">
        <div className="flex min-h-0 items-end justify-center pb-3 sm:pb-5">
          <HeroArtifact
            artifact="architect"
            className="h-full opacity-[0.84] saturate-[0.9]"
          />
        </div>
        <div className="flex min-h-0 items-end justify-center pb-1 sm:pb-2">
          <HeroArtifact
            artifact="engineer"
            className="h-full opacity-[0.84] saturate-[0.9]"
          />
        </div>
      </div>

      {/* Mid-to-Foreground Plane: Diagonal Stagger Anchored by Crisp Desks */}
      <div className="grid min-h-0 w-full grid-cols-[minmax(0,1.18fr)_minmax(0,0.72fr)_minmax(0,0.92fr)] gap-x-2.5 sm:gap-x-6">
        <div className="flex min-h-0 items-end justify-center">
          <HeroArtifact artifact="designer" className="h-full" />
        </div>
        <div className="flex min-h-0 items-end justify-center pb-4 sm:pb-7">
          <HeroArtifact
            artifact="consultant"
            className="h-full opacity-[0.95]"
          />
        </div>
        <div className="flex min-h-0 items-end justify-center pb-1.5 sm:pb-2.5">
          <HeroArtifact artifact="agritech" className="h-full" />
        </div>
      </div>
    </div>
  );
};
