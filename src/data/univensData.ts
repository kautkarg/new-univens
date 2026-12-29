import pfpAbhishekThakur from "../assets/images/pfp_abhishek_thakur_1797163702105.jpg";
import pfpDhirajBobade from "../assets/images/pfp_dhiraj_bobade_1797163701258.jpg";
import pfpHarshMundhada from "../assets/images/pfp_harsh_mundhada_1797163702196.jpg";
import pfpShahanaShaikh from "../assets/images/pfp_shahana_shaikh_1797163700753.jpg";
import pfpSharadHalmare from "../assets/images/pfp_sharad_halmare_1797163701358.jpg";
import pfpSoujanya from "../assets/images/pfp_soujanya_1797163702137.jpg";

export type HomeSection =
  | "home"
  | "about"
  | "offerings"
  | "possibilities"
  | "case-studies"
  | "contact";

export interface HeroCoverSlide {
  id: string;
  caption: string;
  src: string;
  videoSrc?: string;
  alt: string;
  positionClass: string;
}

export const DESKTOP_HERO_SLIDES: HeroCoverSlide[] = [
  {
    id: "product-design-studio",
    caption: "Product Design, Engineering & Creative Studios",
    src: "/assets/aistudio/image_5f29cd81.png",
    alt: "Product designer working with a stylus tablet and laptop in a collaborative studio alongside an architectural drafter",
    positionClass: "object-[50%_22%]",
  },
  {
    id: "hyderabad-innovation-hub",
    caption: "India's Collaborative Coworking & Innovation Hubs",
    src: "/assets/hero/horizontal/08-hyderabad-workspace.jpg",
    alt: "Indian builders and product teams collaborating with laptops across tables in a Hyderabad coworking space",
    positionClass: "object-[50%_30%]",
  },
  {
    id: "ecommerce-supply-chain",
    caption: "Global Supply Chains, Fulfillment & Logistics Scale",
    src: "/assets/hero/horizontal/09-shipping-logistics.jpg",
    alt: "Sealed shipping packages moving down a sunlit automated warehouse conveyor roller line",
    positionClass: "object-center",
  },
];

export interface StrengthPillar {
  id: string;
  name: string;
  tagline: string;
  deliverables: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CORE_STRENGTHS: StrengthPillar[] = [
  {
    id: "presence",
    name: "Presence",
    tagline: "Establish a stronger digital presence.",
    deliverables: [
      "Website Development",
      "Website Design and UX/UI",
      "Branding and Brand Identity",
      "Search Engine Optimisation (SEO)",
      "Website Maintenance",
    ],
  },
  {
    id: "acquisition",
    name: "Acquisition",
    tagline: "Reach the right audience and generate business demand.",
    deliverables: [
      "Digital Marketing",
      "Performance Marketing",
      "Search Engine Marketing",
      "Social Media Marketing",
      "Content Marketing",
      "Lead Generation",
    ],
  },
  {
    id: "systems",
    name: "Systems",
    tagline: "Improve how your business operates through technology.",
    deliverables: [
      "CRM Implementation",
      "Workflow Automation",
      "Business Process Automation",
      "System Integration",
      "Digital Infrastructure",
      "AI-enabled Solutions",
    ],
  },
  {
    id: "products",
    name: "Products",
    tagline: "Build and develop digital products.",
    deliverables: [
      "Product Development",
      "Web Application Development",
      "Mobile Application Development",
      "Product Enhancement",
      "Ongoing Engineering Support",
    ],
  },
  {
    id: "expansion",
    name: "Expansion",
    tagline: "Build access to new markets and commercial opportunities.",
    deliverables: [
      "Distribution Partnerships",
      "Channel Development",
      "Technology Partnerships",
      "Commercial Collaboration",
      "Market Access Support",
    ],
  },
  {
    id: "direction",
    name: "Direction",
    tagline: "Bring business priorities and execution into alignment.",
    deliverables: [
      "Business Requirement Assessment",
      "Growth Consulting",
      "Business and Digital Strategy",
      "Opportunity Assessment",
      "Execution Planning",
      "Capability Planning",
    ],
  },
];

export const WHAT_WE_ARE_NOT: string[] = [
  "A freelance marketplace.",
  "A conventional digital agency.",
  "A brand with a disconnected collection of services.",
];

export const FAQS: FaqItem[] = [
  {
    id: "what-is-univens",
    question: "What is Univens?",
    answer:
      "Univens is a business capability and execution partner. We work with founders, CXOs and business leaders to understand their requirements, bring together the right expertise and take ownership of getting the work done.",
  },
  {
    id: "what-can-univens-help-with",
    question: "What can Univens help my business with?",
    answer:
      "We support business requirements across technology, digital operations and growth. This includes website and product development, digital marketing, automation, business technology and specialist engineering. The capabilities involved depend on what your business needs.",
  },
  {
    id: "how-is-univens-different",
    question: "How is Univens different from a traditional service provider?",
    answer:
      "We don't begin with a fixed list of services. We begin by understanding your business requirement, defining the work and identifying the capabilities needed to deliver it. We then coordinate the relevant expertise and take responsibility for execution.",
  },
  {
    id: "work-with-india",
    question: "Can Univens help businesses looking to work with India?",
    answer:
      "Yes. We help businesses explore relevant technology and execution capabilities within India's growing business ecosystem. Depending on the requirement, this can involve specialist expertise, engineering support and suitable business or delivery partnerships.",
  },
  {
    id: "indian-businesses-too",
    question: "Do you work with Indian businesses as well?",
    answer:
      "Absolutely. We work with businesses in India that want to build, improve or expand their operations, as well as businesses exploring opportunities beyond their existing markets. The focus is always on the requirement, not the location.",
  },
  {
    id: "know-exact-service",
    question: "Do I need to know exactly which service I need?",
    answer:
      "No. You can approach us with a defined project, a specific requirement or a business problem you are trying to solve. We will work with you to understand the need, establish the scope and identify the right way to proceed.",
  },
  {
    id: "who-handles-execution",
    question: "Who will handle the execution?",
    answer:
      "Univens takes responsibility for coordinating the engagement and its agreed deliverables. We bring in relevant specialists and delivery partners when required, while maintaining a clear point of contact and accountability.",
  },
  {
    id: "how-to-get-started",
    question: "How do we get started?",
    answer:
      "Tell us what you are working on, what you need to achieve or where you need support. We will understand the requirement and discuss a practical approach, including the scope, capabilities and next steps.",
  },
];

export interface PossibilityInquiry {
  id: string;
  strength: string;
  contextLabel: string;
  inquiry: string;
}

export const POSSIBILITY_INQUIRIES: PossibilityInquiry[] = [
  {
    id: "systems-integration",
    strength: "Systems",
    contextLabel: "Workflow Automation · System Integration",
    inquiry:
      "Our sales, operations, and finance data sit in disconnected tools—we need an automated workflow and reporting system without building a full internal IT team.",
  },
  {
    id: "product-engineering",
    strength: "Products",
    contextLabel: "Product Development · Web & Mobile Apps",
    inquiry:
      "We have a validated B2B portal concept and need an accountable engineering team in India to architect, build, and ship the production application.",
  },
  {
    id: "india-expansion",
    strength: "Expansion",
    contextLabel: "Market Access · Technology & Distribution Partnerships",
    inquiry:
      "We are exploring India for market entry and need vetted technology partners, distribution channels, and local execution support.",
  },
  {
    id: "direction-roadmap",
    strength: "Direction",
    contextLabel: "Execution Planning · Opportunity Assessment",
    inquiry:
      "We have clear commercial goals for the next two quarters, and want help scoping the technical roadmap and assembling the right specialists.",
  },
  {
    id: "acquisition-demand",
    strength: "Acquisition",
    contextLabel: "Lead Generation · Performance & Content",
    inquiry:
      "Our product has strong client retention—now we need a structured acquisition engine to reach decision-makers and build consistent pipeline.",
  },
  {
    id: "digital-presence",
    strength: "Presence",
    contextLabel: "Digital Presence · UX/UI & Platform Rebuild",
    inquiry:
      "Our company has outgrown its existing website and needs a cohesive brand, UX/UI, and SEO foundation built for enterprise buyers.",
  },
];

export interface CaseStudyItem {
  id: string;
  client: string;
  subtitle?: string;
  engagement: string;
  status: string;
  heroImage: string;
  heroAlt: string;
  heroPositionClass?: string;
  logoVariant: "zesh" | "spruce";
  calloutVariant: "warm-amber" | "botanical-mist";
  challenge: string;
  role: string;
  workDeliveredLeft: string[];
  workDeliveredRight: string[];
  summaryQuote: string;
  strength: string;
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "spruce-lifeskills",
    client: "Spruce Lifeskills",
    engagement: "MoM Engagement + Revenue Sharing",
    status: "Ongoing | 3 years",
    heroImage: "/assets/hero/horizontal/08-hyderabad-workspace.jpg",
    heroAlt:
      "Educators and operations team collaborating around laptops inside a contemporary Indian learning studio",
    heroPositionClass: "object-[50%_28%]",
    logoVariant: "spruce",
    calloutVariant: "botanical-mist",
    challenge:
      "Spruce Lifeskills was operating through decentralized and largely manual processes across learning delivery, student management, administration, and institutional relationships.",
    role: "Univens works with Spruce as a long-term technology and strategic execution partner, helping centralise its operations and strengthen the infrastructure supporting its growth.",
    workDeliveredLeft: [
      "Learning Management System",
      "CRM integration",
      "Centralised ops",
    ],
    workDeliveredRight: [
      "IT infrastructure",
      "HR & recruitment",
      "Partnership management",
    ],
    summaryQuote:
      "From technology infrastructure to recruitment and partnerships, the engagement extends beyond a single service because the business objective requires more than a single service.",
    strength: "Systems",
  },
  {
    id: "zesh-agency",
    client: "Zesh Agency",
    subtitle: "Agency · Pune, IN · www.zeshagency.com",
    engagement: "MoM Engagement",
    status: "Ongoing | 3 years",
    heroImage: "/assets/hero/horizontal/03-startup-collaboration.jpg",
    heroAlt:
      "Creative and technical team collaborating in a modern studio around a glass strategy wall",
    heroPositionClass: "object-center",
    logoVariant: "zesh",
    calloutVariant: "warm-amber",
    challenge:
      "Zesh Agency works across creative, advertising, and digital marketing. Its client engagements often require dependable technical execution alongside strategy and creative work.",
    role: "Univens works as Zesh Agency's IT and technical execution partner, supporting the delivery of technology requirements for its clients.",
    workDeliveredLeft: [
      "Landing pages",
      "E-commerce platforms",
      "Ongoing web development",
    ],
    workDeliveredRight: [
      "SEO-focused website development",
      "Technical consulting",
      "Partnership management",
    ],
    summaryQuote:
      "Zesh focuses on its client relationships, strategy, and creative capabilities. Univens provides the technical execution required to deliver them.",
    strength: "Products",
  },
];

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  location: string;
  capability: string;
  engagementMeta: string;
  outcomeLabel: string;
  outcomeValue: string;
  initials: string;
  avatarSrc: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "spruce-testimonial",
    quote:
      "Univens replaced our fragmented spreadsheets with a centralized learning and operations platform—and three years on, they still manage every upgrade reliably.",
    author: "Sharad Halmare",
    role: "Director",
    organization: "Spruce Lifeskills & Spruce Academia",
    location: "India",
    capability: "Systems",
    engagementMeta: "Ongoing 3-Year Partnership",
    outcomeLabel: "Operational Impact",
    outcomeValue: "Centralized LMS, CRM & institutional workflows",
    initials: "SH",
    avatarSrc: pfpSharadHalmare,
  },
  {
    id: "zesh-testimonial",
    quote:
      "Partnering with Univens gave Zesh Agency and Zesh Carbon a dependable engineering team that delivers production-ready builds across concurrent client launches without delays.",
    author: "Shahana Shaikh",
    role: "Founder",
    organization: "Zesh Agency & Zesh Carbon",
    location: "Pune, India",
    capability: "Products",
    engagementMeta: "Ongoing 3-Year Retainer",
    outcomeLabel: "Delivery Impact",
    outcomeValue: "Reliable technical execution across multi-brand launches",
    initials: "SS",
    avatarSrc: pfpShahanaShaikh,
  },
  {
    id: "infound-testimonial",
    quote:
      "Univens structured our core product requirements first, brought in the right specialists, and shipped a fast, scalable digital foundation built around how we operate.",
    author: "Abhishek Thakur",
    role: "Founder",
    organization: "Infound",
    location: "India",
    capability: "Presence",
    engagementMeta: "Digital Platform Execution",
    outcomeLabel: "Platform Impact",
    outcomeValue: "Structured architecture & launch-ready web foundation",
    initials: "AT",
    avatarSrc: pfpAbhishekThakur,
  },
  {
    id: "okpharma-testimonial",
    quote:
      "They mapped our pharmaceutical distribution bottlenecks and put practical workflow automation in place that our operations team relies on every single day.",
    author: "Harsh Mundhada",
    role: "Director",
    organization: "OkPharma",
    location: "India",
    capability: "Systems",
    engagementMeta: "Workflow & Process Automation",
    outcomeLabel: "Efficiency Impact",
    outcomeValue: "Streamlined order tracking & operational reporting",
    initials: "HM",
    avatarSrc: pfpHarshMundhada,
  },
  {
    id: "bookstaken-testimonial",
    quote:
      "Univens took clear technical ownership of our storefront performance and fulfillment workflows, giving Bookstaken a reliable commerce platform built for daily reader traffic.",
    author: "Dhiraj Bobade",
    role: "Co-founder",
    organization: "Bookstaken",
    location: "India",
    capability: "Products",
    engagementMeta: "Commerce & Web Engineering",
    outcomeLabel: "Product Impact",
    outcomeValue: "Faster storefront experience & fulfillment reliability",
    initials: "DB",
    avatarSrc: pfpDhirajBobade,
  },
  {
    id: "cycle-sync-testimonial",
    quote:
      "Univens helped sharpen our product priorities, guided the technical roadmap, and brought together the exact capabilities we needed to bring Cycle Sync to market.",
    author: "Soujanya",
    role: "Founder",
    organization: "Cycle Sync",
    location: "India",
    capability: "Direction",
    engagementMeta: "Product Strategy & Launch",
    outcomeLabel: "Launch Impact",
    outcomeValue: "Aligned roadmap from concept to market release",
    initials: "S",
    avatarSrc: pfpSoujanya,
  },
];

