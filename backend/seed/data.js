// Sample data used to populate a fresh database so the site isn't
// empty on first run. Replace freely — nothing in the frontend is
// hardcoded against these exact values, it all comes through the API.

const services = [
  {
    title: 'Full Stack Web Development',
    slug: 'full-stack-web-development',
    shortDescription: 'End-to-end web apps built on the MERN stack, from schema to deployment.',
    longDescription:
      'We design, build, and ship complete web applications — REST APIs, databases, and polished frontends — using React, Node.js, Express, and MongoDB.',
    icon: 'FiCode',
    category: 'Web Development',
    features: ['REST & GraphQL APIs', 'Authentication & authorization', 'Cloud deployment', 'Ongoing maintenance'],
    isFeatured: true,
    order: 1,
  },
  {
    title: 'Business & Landing Pages',
    slug: 'business-landing-pages',
    shortDescription: 'Conversion-focused marketing sites that load fast and look premium.',
    icon: 'FiLayout',
    category: 'Web Development',
    features: ['SEO optimized', 'Mobile-first', 'CMS-ready', 'Analytics integration'],
    isFeatured: true,
    order: 2,
  },
  {
    title: 'E-Commerce Websites',
    slug: 'ecommerce-websites',
    shortDescription: 'Storefronts with cart, checkout, and inventory management built in.',
    icon: 'FiShoppingCart',
    category: 'Web Development',
    features: ['Payment gateway integration', 'Inventory management', 'Order tracking', 'Admin dashboard'],
    order: 3,
  },
  {
    title: 'Dashboard Applications',
    slug: 'dashboard-applications',
    shortDescription: 'Internal tools and admin panels for managing data at scale.',
    icon: 'FiPieChart',
    category: 'Web Development',
    features: ['Role-based access', 'Data visualization', 'Real-time updates', 'Exportable reports'],
    order: 4,
  },
  {
    title: 'UI/UX Design',
    slug: 'ui-ux-design',
    shortDescription: 'Interfaces designed around how people actually use them.',
    icon: 'FiPenTool',
    category: 'Design',
    features: ['Wireframing & prototyping', 'Design systems', 'Usability testing', 'Figma handoff'],
    order: 5,
  },
  {
    title: 'Systems Integration',
    slug: 'systems-integration',
    shortDescription: 'Connect your tools and platforms so information moves automatically.',
    icon: 'FiLink',
    category: 'Systems & Integration',
    features: ['API integrations', 'Third-party platform sync', 'Legacy system bridging', 'Webhook automation'],
    isFeatured: true,
    order: 6,
  },
  {
    title: 'CRM & Business Platforms',
    slug: 'crm-business-platforms',
    shortDescription: 'Implement and customize the platforms that run your operations.',
    icon: 'FiLayers',
    category: 'Systems & Integration',
    features: ['CRM setup & customization', 'Internal tools', 'Role-based access', 'Data migration'],
    order: 7,
  },
  {
    title: 'Data Pipelines & Analytics',
    slug: 'data-pipelines-analytics',
    shortDescription: 'Move, clean, and visualize the data your business runs on.',
    icon: 'FiBarChart2',
    category: 'Systems & Integration',
    features: ['ETL pipelines', 'Reporting dashboards', 'Data warehousing', 'Scheduled syncs'],
    order: 8,
  },
  {
    title: 'Automation Projects',
    slug: 'automation-projects',
    shortDescription: 'Scripts and systems that remove repetitive work.',
    icon: 'FiRefreshCw',
    category: 'Consulting',
    features: ['Process automation', 'Task scheduling', 'Data pipelines', 'Integration scripts'],
    order: 9,
  },
  {
    title: 'API Development',
    slug: 'api-development',
    shortDescription: 'Clean, documented APIs your team or clients can build on.',
    icon: 'FiShare2',
    category: 'Web Development',
    features: ['REST & Webhooks', 'API documentation', 'Rate limiting & auth', 'Versioning strategy'],
    order: 10,
  },
  {
    title: 'Database Design',
    slug: 'database-design',
    shortDescription: 'Schemas that scale with your product, not against it.',
    icon: 'FiDatabase',
    category: 'Web Development',
    features: ['Schema design', 'Query optimization', 'Migrations', 'Backup strategy'],
    order: 11,
  },
  {
    title: 'Technical Consulting',
    slug: 'technical-consulting',
    shortDescription: 'A second set of senior eyes on your architecture before you build.',
    icon: 'FiCompass',
    category: 'Consulting',
    features: ['Architecture review', 'Tech stack selection', 'Code audits', 'Roadmap planning'],
    order: 12,
  },
  {
    title: 'College Projects (Mini & Major)',
    slug: 'college-projects',
    shortDescription: 'Working prototypes and full major projects with proper documentation.',
    icon: 'FiBookOpen',
    category: 'Consulting',
    features: ['Working prototype', 'Report & documentation', 'Viva preparation', 'Source code walkthrough'],
    order: 13,
  },
  {
    title: 'Research Prototype Development',
    slug: 'research-prototypes',
    shortDescription: 'Turning a research idea into a testable, demoable build.',
    icon: 'FiActivity',
    category: 'Consulting',
    features: ['Proof of concept', 'Data collection tooling', 'Paper-ready results', 'Iteration support'],
    order: 14,
  },
  {
    title: 'AI & Machine Learning (Coming Soon)',
    slug: 'ai-ml-solutions',
    shortDescription: 'AI-ready builds and ML-powered features for products that need them.',
    icon: 'FiCpu',
    category: 'Cloud & DevOps',
    features: ['Model integration', 'AI-assisted features', 'Data pipelines'],
    isComingSoon: true,
    order: 15,
  },
  {
    title: 'Cloud Deployment & DevOps (Coming Soon)',
    slug: 'cloud-devops',
    shortDescription: 'CI/CD, containerization, and infrastructure that scales.',
    icon: 'FiCloud',
    category: 'Cloud & DevOps',
    features: ['CI/CD pipelines', 'Containerization', 'Infrastructure as code'],
    isComingSoon: true,
    order: 16,
  },
];

const teamMembers = [
  {
    name: 'Arjun Mehta',
    role: 'Full Stack Developer & Team Lead',
    bio: 'Leads architecture decisions and full-stack builds across every web project.',
    skills: ['React', 'Node.js', 'MongoDB', 'System Design'],
    socials: { github: 'https://github.com', linkedin: 'https://linkedin.com', email: 'arjun@wellvell.com' },
    order: 1,
  },
  {
    name: 'Priya Raman',
    role: 'UI/UX Designer & Frontend Developer',
    bio: 'Turns rough ideas into interfaces people enjoy using.',
    skills: ['Figma', 'React', 'Tailwind CSS', 'Motion Design'],
    socials: { github: 'https://github.com', linkedin: 'https://linkedin.com', email: 'priya@wellvell.com' },
    order: 2,
  },
  {
    name: 'Karthik Suresh',
    role: 'Systems & Integrations Engineer',
    bio: 'Connects the platforms and services that keep client operations running end to end.',
    skills: ['APIs', 'Cloud Infrastructure', 'DevOps', 'Systems Design'],
    socials: { github: 'https://github.com', linkedin: 'https://linkedin.com', email: 'karthik@wellvell.com' },
    order: 3,
  },
  {
    name: 'Divya Sundar',
    role: 'Backend Developer & QA',
    bio: 'Keeps APIs fast, tested, and honest about their edge cases.',
    skills: ['Node.js', 'Express', 'Testing', 'API Design'],
    socials: { github: 'https://github.com', linkedin: 'https://linkedin.com', email: 'divya@wellvell.com' },
    order: 4,
  },
];

const projects = [
  {
    title: 'Artisan Marketplace',
    slug: 'artisan-marketplace',
    description: 'A full e-commerce platform for independent craft sellers with cart, checkout, and seller dashboards.',
    coverImage: '/images/projects/artisan-marketplace.svg',
    techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
    category: 'Web',
    githubUrl: 'https://github.com',
    liveUrl: 'https://example.com',
    isFeatured: true,
    order: 1,
    completedAt: new Date('2025-11-10'),
  },
  {
    title: 'ClinicFlow Dashboard',
    slug: 'clinicflow-dashboard',
    description: 'Appointment and patient-record management dashboard for a small clinic chain.',
    coverImage: '/images/projects/clinicflow.svg',
    techStack: ['React', 'Node.js', 'MongoDB', 'Chart.js'],
    category: 'Web',
    githubUrl: 'https://github.com',
    isFeatured: true,
    order: 2,
    completedAt: new Date('2025-09-02'),
  },
  {
    title: 'Retail Inventory Sync Platform',
    slug: 'retail-inventory-sync',
    description: 'Real-time inventory sync between a retail POS system and an online store, eliminating manual stock updates.',
    coverImage: '/images/projects/smart-irrigation.svg',
    techStack: ['Node.js', 'React', 'Webhooks'],
    category: 'Systems',
    isFeatured: true,
    order: 3,
    completedAt: new Date('2025-08-15'),
  },
  {
    title: 'CRM & Billing Integration',
    slug: 'crm-billing-integration',
    description: "Connected a client's CRM, billing, and support desk into a single automated workflow.",
    coverImage: '/images/projects/motor-driver-pcb.svg',
    techStack: ['REST APIs', 'Node.js', 'Zapier'],
    category: 'Systems',
    order: 4,
    completedAt: new Date('2025-06-20'),
  },
  {
    title: 'Warehouse Operations Automation',
    slug: 'warehouse-operations-automation',
    description: 'Automated stock-movement tracking and reporting for a warehouse team, replacing manual spreadsheets.',
    coverImage: '/images/projects/warehouse-bot.svg',
    techStack: ['Python', 'React', 'Node.js'],
    category: 'Automation',
    order: 5,
    completedAt: new Date('2025-05-05'),
  },
  {
    title: 'Operations Analytics Dashboard',
    slug: 'operations-analytics-dashboard',
    description: 'A live analytics dashboard tracking usage and performance metrics for a college department.',
    coverImage: '/images/projects/energy-monitor.svg',
    techStack: ['React', 'Node.js', 'Chart.js'],
    category: 'Data',
    order: 6,
    completedAt: new Date('2025-03-18'),
  },
];

const testimonials = [
  {
    clientName: 'Rohan Kapoor',
    role: 'Founder',
    company: 'Artisan Marketplace',
    review: 'They shipped our full e-commerce platform faster than agencies twice their size quoted us, and the code quality made onboarding our next hire painless.',
    rating: 5,
    isFeatured: true,
  },
  {
    clientName: 'Dr. Meera Nair',
    role: 'Clinic Director',
    company: 'ClinicFlow',
    review: 'Our appointment dashboard finally matches how our staff actually works. Support after launch has been just as responsive as before.',
    rating: 5,
    isFeatured: true,
  },
  {
    clientName: 'Meera Shah',
    role: 'Operations Lead',
    company: 'BrightPath Retail',
    review: 'They connected our CRM, inventory, and billing systems in three weeks — no more manual data entry between tools.',
    rating: 5,
  },
  {
    clientName: 'Ananya Desai',
    role: 'Product Manager',
    company: 'GreenGrow Farms',
    review: 'Clear communication throughout, and the dashboard they built has held up through months of daily use without issues.',
    rating: 4,
  },
];

const faqs = [
  {
    question: 'What web development services do you offer?',
    answer:
      'We design and build full-stack web applications, business websites, e-commerce platforms, and admin dashboards using React, Node.js, Express, and MongoDB, along with REST API development and third-party integrations.',
    category: 'Web Development',
    order: 1,
  },
  {
    question: 'Do you build mobile and cross-platform apps?',
    answer:
      'Yes. We develop mobile applications that connect to the same backend APIs as our web platforms, so your app, website, and admin tools stay in sync on one data source.',
    category: 'App Development',
    order: 2,
  },
  {
    question: 'What does your PCB design process involve?',
    answer:
      'Our PCB design workflow covers schematic capture, component selection, layout and routing, and design-for-manufacturing checks before a board goes to fabrication and assembly.',
    category: 'PCB Design',
    order: 3,
  },
  {
    question: 'Can you design custom antennas for a specific frequency or form factor?',
    answer:
      'Yes. We design and simulate antennas — including PCB trace antennas and external designs — matched to the frequency band, radiation pattern, and physical constraints of the device they go into.',
    category: 'Antenna Design',
    order: 4,
  },
  {
    question: 'What kind of IoT solutions do you build?',
    answer:
      'We build IoT systems end to end: sensor and microcontroller firmware, wireless connectivity (Wi-Fi, Bluetooth, LoRa), and the cloud dashboards or apps used to monitor and control connected devices.',
    category: 'IoT',
    order: 5,
  },
  {
    question: 'Do you handle both the hardware and software sides of an IoT project?',
    answer:
      'Yes. A single IoT project with us can include PCB design, antenna design, embedded firmware, and the web or mobile dashboard that talks to the devices, so the whole system is built by one team.',
    category: 'IoT',
    order: 6,
  },
  {
    question: 'Can you work with our existing codebase, hardware design, or ongoing project?',
    answer:
      'Yes. For software, we start with a short code audit before making changes. For hardware, we review existing schematics, layouts, or prototypes to understand what has already been done before proposing next steps.',
    category: 'Process',
    order: 7,
  },
  {
    question: 'What tools do you use for PCB and antenna design?',
    answer:
      'We use industry-standard EDA tools for schematic capture and PCB layout, along with RF simulation tools to model antenna performance before a design is prototyped.',
    category: 'PCB Design',
    order: 8,
  },
  {
    question: 'Do you provide documentation for hardware projects?',
    answer:
      'Yes. Hardware engagements include schematics, layout files, and bill-of-materials documentation so the design can be manufactured, maintained, or handed off to another team.',
    category: 'PCB Design',
    order: 9,
  },
  {
    question: 'Do you sign NDAs?',
    answer: "Yes, we're happy to sign an NDA before discussing project details if your idea is confidential.",
    category: 'General',
    order: 10,
  },
];

const pricingPlans = [
  {
    name: 'Basic',
    tagline: 'For simple landing pages and portfolios',
    priceINR: 5999,
    features: ['Up to 5 sections', 'Mobile responsive', 'Basic SEO setup', '1 round of revisions', '7-day delivery'],
    ctaLabel: 'Get Started',
    order: 1,
  },
  {
    name: 'Professional',
    tagline: 'For full business & multi-page websites',
    priceINR: 14999,
    features: [
      'Up to 10 pages',
      'Custom UI/UX design',
      'Contact & quote forms with database storage',
      'On-page SEO',
      '3 rounds of revisions',
      '2-3 week delivery',
    ],
    isMostPopular: true,
    ctaLabel: 'Get Started',
    order: 2,
  },
  {
    name: 'Premium',
    tagline: 'For web apps, dashboards & e-commerce',
    priceINR: 34999,
    features: [
      'Full-stack MERN application',
      'Authentication & role-based access',
      'Admin dashboard',
      'API development',
      '4+ weeks delivery',
      '30 days of post-launch support',
    ],
    ctaLabel: 'Get Started',
    order: 3,
  },
  {
    name: 'Enterprise',
    tagline: 'For larger, multi-system projects',
    isCustomPricing: true,
    billingNote: 'custom quote',
    features: [
      'Multi-platform integration builds',
      'Dedicated project manager',
      'Custom integrations',
      'SLA-backed support',
      'Flexible timeline',
    ],
    ctaLabel: 'Contact Us',
    order: 4,
  },
];

// Mirrors the list that used to be hardcoded in
// client/src/components/sections/TechStack.jsx before it was wired up
// to GET /api/technologies.
const technologies = [
  'React', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Python', 'TypeScript',
  'Git', 'GitHub', 'Docker', 'AWS', 'Redis', 'GraphQL', 'Stripe',
  'HTML5', 'CSS3', 'Tailwind CSS', 'REST APIs', 'Figma', 'Kubernetes',
].map((name, i) => ({ name, order: i }));

module.exports = { services, teamMembers, projects, testimonials, faqs, pricingPlans, technologies };
