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
    id: "green-corridor-highway",
    caption: "Infrastructure Corridors, Energy & Sustainable Growth",
    src: "/assets/hero/horizontal/00-green-trees-road-poster.jpg",
    videoSrc: "/assets/hero/horizontal/00-green-trees-road.mp4",
    alt: "Aerial drone footage of vehicles moving along a highway corridor bordered by dense green trees toward a bridge and power infrastructure",
    positionClass: "object-center",
  },
  {
    id: "product-design-studio",
    caption: "Product Design, Engineering & Creative Studios",
    src: "/assets/aistudio/image_5f29cd81.png",
    alt: "Product designer working with a stylus tablet and laptop in a collaborative studio alongside an architectural drafter",
    positionClass: "object-[50%_22%]",
  },
  {
    id: "laboratory-systems",
    caption: "Technical Diagnostics & Automated Laboratory Operations",
    src: "/assets/hero/horizontal/07-lab-engineering.jpg",
    alt: "Indian technician operating an automated diagnostic laboratory analyzer workstation",
    positionClass: "object-[50%_26%]",
  },
  {
    id: "renewable-energy",
    caption: "Utility-Scale Renewable & Clean Energy",
    src: "/assets/hero/horizontal/06-renewable-energy.jpg",
    alt: "Expansive solar photovoltaic arrays and wind turbines at sunrise reflecting clean energy infrastructure scale",
    positionClass: "object-center",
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


