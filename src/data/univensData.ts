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
