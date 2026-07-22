// Demo-mode content. The site calls the real API first (see
// hooks/useFetchData.js) and only falls back to this file if the
// backend isn't reachable yet - so cloning the repo and running
// `npm run dev` on the client alone still shows a fully-populated,
// premium site instead of empty sections.

export const fallbackServices = [
  { _id: 's1', title: 'Full Stack Web Development', slug: 'full-stack-web-development', shortDescription: 'End-to-end web apps built on the MERN stack, from schema to deployment.', icon: 'FiCode', category: 'Web Development', features: ['REST APIs', 'Auth & authorization', 'Cloud deployment', 'Ongoing maintenance'], isFeatured: true },
  { _id: 's2', title: 'Business & Landing Pages', slug: 'business-landing-pages', shortDescription: 'Conversion-focused marketing sites that load fast and look premium.', icon: 'FiLayout', category: 'Web Development', features: ['SEO optimized', 'Mobile-first', 'CMS-ready'], isFeatured: true },
  { _id: 's3', title: 'E-Commerce Websites', slug: 'ecommerce-websites', shortDescription: 'Storefronts with cart, checkout, and inventory management built in.', icon: 'FiShoppingCart', category: 'Web Development', features: ['Payment integration', 'Inventory management', 'Order tracking'] },
  { _id: 's4', title: 'Dashboard Applications', slug: 'dashboard-applications', shortDescription: 'Internal tools and admin panels for managing data at scale.', icon: 'FiPieChart', category: 'Web Development', features: ['Role-based access', 'Data visualization', 'Real-time updates'] },
  { _id: 's5', title: 'UI/UX Design', slug: 'ui-ux-design', shortDescription: 'Interfaces designed around how people actually use them.', icon: 'FiPenTool', category: 'Design', features: ['Wireframing', 'Design systems', 'Usability testing'] },
  { _id: 's6', title: 'PCB Design', slug: 'pcb-design', shortDescription: 'Schematic capture and layout for reliable, manufacturable boards.', icon: 'FiCpu', category: 'Hardware & Embedded', features: ['Schematic capture', 'Multi-layer layout', 'BOM sourcing'], isFeatured: true },
  { _id: 's7', title: 'Embedded Systems', slug: 'embedded-systems', shortDescription: 'Firmware and hardware integration for devices that need to just work.', icon: 'FiHardDrive', category: 'Hardware & Embedded', features: ['Firmware development', 'Sensor integration', 'Real-time systems'] },
  { _id: 's8', title: 'IoT Solutions', slug: 'iot-solutions', shortDescription: 'Connected devices with cloud dashboards and remote control.', icon: 'FiWifi', category: 'Hardware & Embedded', features: ['Device-to-cloud', 'MQTT / REST', 'OTA updates'] },
  { _id: 's9', title: 'Arduino & ESP32 Projects', slug: 'arduino-esp32-projects', shortDescription: 'Rapid prototyping on the boards you already know.', icon: 'FiZap', category: 'Hardware & Embedded', features: ['Custom sensor rigs', 'Wireless control', 'Documentation'] },
  { _id: 's10', title: 'Raspberry Pi Projects', slug: 'raspberry-pi-projects', shortDescription: 'Single-board computer builds for automation and edge computing.', icon: 'FiTerminal', category: 'Hardware & Embedded', features: ['Edge computing', 'Home automation', 'Vision projects'] },
  { _id: 's11', title: 'Automation Projects', slug: 'automation-projects', shortDescription: 'Scripts and systems that remove repetitive work.', icon: 'FiRefreshCw', category: 'Consulting', features: ['Process automation', 'Task scheduling', 'Data pipelines'] },
  { _id: 's12', title: 'API Development', slug: 'api-development', shortDescription: 'Clean, documented APIs your team or clients can build on.', icon: 'FiShare2', category: 'Web Development', features: ['REST & Webhooks', 'Documentation', 'Rate limiting & auth'] },
  { _id: 's13', title: 'Database Design', slug: 'database-design', shortDescription: 'Schemas that scale with your product, not against it.', icon: 'FiDatabase', category: 'Web Development', features: ['Schema design', 'Query optimization', 'Migrations'] },
  { _id: 's14', title: 'Technical Consulting', slug: 'technical-consulting', shortDescription: 'A second set of senior eyes on your architecture before you build.', icon: 'FiCompass', category: 'Consulting', features: ['Architecture review', 'Stack selection', 'Code audits'] },
  { _id: 's15', title: 'College Projects', slug: 'college-projects', shortDescription: 'Working prototypes and full major projects with proper documentation.', icon: 'FiBookOpen', category: 'Consulting', features: ['Working prototype', 'Documentation', 'Viva preparation'] },
  { _id: 's16', title: 'Research Prototypes', slug: 'research-prototypes', shortDescription: 'Turning a research idea into a testable, demoable build.', icon: 'FiActivity', category: 'Consulting', features: ['Proof of concept', 'Data tooling', 'Iteration support'] },
  { _id: 's17', title: 'AI & Machine Learning', slug: 'ai-ml-solutions', shortDescription: 'AI-ready builds and ML-powered features for products that need them.', icon: 'FiCpu', category: 'Cloud & DevOps', features: ['Model integration', 'AI-assisted features'], isComingSoon: true },
  { _id: 's18', title: 'Cloud Deployment & DevOps', slug: 'cloud-devops', shortDescription: 'CI/CD, containerization, and infrastructure that scales.', icon: 'FiCloud', category: 'Cloud & DevOps', features: ['CI/CD pipelines', 'Containerization'], isComingSoon: true },
];

export const fallbackProjects = [
  { _id: 'p1', title: 'Artisan Marketplace', slug: 'artisan-marketplace', description: 'A full e-commerce platform for independent craft sellers with cart, checkout, and seller dashboards.', coverImage: '/images/projects/artisan-marketplace.svg', techStack: ['React', 'Node.js', 'MongoDB', 'Express'], category: 'Web', isFeatured: true, githubUrl: '#', liveUrl: '#' },
  { _id: 'p2', title: 'ClinicFlow Dashboard', slug: 'clinicflow-dashboard', description: 'Appointment and patient-record management dashboard for a small clinic chain.', coverImage: '/images/projects/clinicflow.svg', techStack: ['React', 'Node.js', 'Chart.js'], category: 'Web', isFeatured: true, githubUrl: '#' },
  { _id: 'p3', title: 'Smart Irrigation Controller', slug: 'smart-irrigation-controller', description: 'ESP32-based soil moisture sensing system with a cloud dashboard for remote scheduling.', coverImage: '/images/projects/smart-irrigation.svg', techStack: ['ESP32', 'MQTT', 'React'], category: 'IoT', isFeatured: true },
  { _id: 'p4', title: 'Motor Driver PCB', slug: 'motor-driver-pcb', description: 'Custom two-layer PCB for a brushless motor driver used in a robotics project.', coverImage: '/images/projects/motor-driver-pcb.svg', techStack: ['KiCad', 'Altium'], category: 'PCB' },
  { _id: 'p5', title: 'Warehouse Automation Bot', slug: 'warehouse-automation-bot', description: 'Line-following automation prototype for moving inventory between shelves.', coverImage: '/images/projects/warehouse-bot.svg', techStack: ['Raspberry Pi', 'Python', 'OpenCV'], category: 'Automation' },
  { _id: 'p6', title: 'Campus Energy Monitor', slug: 'campus-energy-monitor', description: 'Embedded energy-usage tracker with a live web dashboard for a college research project.', coverImage: '/images/projects/energy-monitor.svg', techStack: ['Arduino', 'React', 'Node.js'], category: 'Embedded' },
];

export const fallbackTestimonials = [
  { _id: 't1', clientName: 'Rohan Kapoor', role: 'Founder', company: 'Artisan Marketplace', review: 'They shipped our full e-commerce platform faster than agencies twice their size quoted us, and the code quality made onboarding our next hire painless.', rating: 5 },
  { _id: 't2', clientName: 'Dr. Meera Nair', role: 'Clinic Director', company: 'ClinicFlow', review: 'Our appointment dashboard finally matches how our staff actually works. Support after launch has been just as responsive as before.', rating: 5 },
  { _id: 't3', clientName: 'Sanjay Iyer', role: 'Robotics Club Lead', company: 'College Robotics Team', review: 'The PCB they designed for us worked on the first fabrication run. That almost never happens.', rating: 5 },
  { _id: 't4', clientName: 'Ananya Desai', role: 'Product Manager', company: 'GreenGrow Farms', review: 'Clear communication throughout, and the irrigation dashboard has held up through a full growing season without issues.', rating: 4 },
];

export const fallbackTeam = [
  { _id: 'm1', name: 'Arjun Mehta', role: 'Full Stack Developer & Team Lead', bio: 'Leads architecture decisions and full-stack builds across every web project.', skills: ['React', 'Node.js', 'MongoDB', 'System Design'], socials: { github: '#', linkedin: '#', email: 'arjun@nexbuild.dev' } },
  { _id: 'm2', name: 'Priya Raman', role: 'UI/UX Designer & Frontend Developer', bio: 'Turns rough ideas into interfaces people enjoy using.', skills: ['Figma', 'React', 'Tailwind CSS', 'Motion Design'], socials: { github: '#', linkedin: '#', email: 'priya@nexbuild.dev' } },
  { _id: 'm3', name: 'Karthik Suresh', role: 'Embedded Systems & PCB Engineer', bio: 'Handles everything from schematic capture to firmware bring-up.', skills: ['PCB Design', 'Embedded C', 'ESP32', 'KiCad'], socials: { github: '#', linkedin: '#', email: 'karthik@nexbuild.dev' } },
  { _id: 'm4', name: 'Divya Sundar', role: 'Backend Developer & QA', bio: 'Keeps APIs fast, tested, and honest about their edge cases.', skills: ['Node.js', 'Express', 'Testing', 'API Design'], socials: { github: '#', linkedin: '#', email: 'divya@nexbuild.dev' } },
];

export const fallbackFAQs = [
  { _id: 'f1', question: 'What technologies do you build with?', answer: 'Our core stack is React, Node.js, Express, and MongoDB for web projects, and Arduino, ESP32, and Raspberry Pi for hardware and IoT work. We pick the right tool for each project rather than forcing everything into one stack.' },
  { _id: 'f2', question: 'How long does a typical project take?', answer: 'A landing page usually takes 1-2 weeks. Full web applications typically run 4-8 weeks depending on scope. Hardware projects vary more, since PCB fabrication and shipping add lead time.' },
  { _id: 'f3', question: 'Do you offer support after launch?', answer: 'Yes. Every project includes a support window after delivery, and we offer ongoing maintenance plans for clients who want continued updates.' },
  { _id: 'f4', question: 'Can you work with our existing codebase?', answer: 'Yes, we regularly pick up existing projects - we start with a short code audit so we understand the current architecture before making changes.' },
  { _id: 'f5', question: 'What is your pricing model?', answer: 'Most projects are fixed-price based on scope, agreed after the discovery call. For ongoing work or unclear scope, we can also work hourly.' },
  { _id: 'f6', question: 'Do you sign NDAs?', answer: "Yes, we're happy to sign an NDA before discussing project details if your idea is confidential." },
];

export const fallbackPricing = [
  { _id: 'pr1', name: 'Basic', tagline: 'For simple landing pages and portfolios', priceINR: 5999, features: ['Up to 5 sections', 'Mobile responsive', 'Basic SEO setup', '1 round of revisions', '7-day delivery'], ctaLabel: 'Get Started' },
  { _id: 'pr2', name: 'Professional', tagline: 'For full business & multi-page websites', priceINR: 14999, features: ['Up to 10 pages', 'Custom UI/UX design', 'Contact & quote forms', 'On-page SEO', '3 rounds of revisions'], isMostPopular: true, ctaLabel: 'Get Started' },
  { _id: 'pr3', name: 'Premium', tagline: 'For web apps, dashboards & e-commerce', priceINR: 34999, features: ['Full-stack MERN application', 'Authentication & roles', 'Admin dashboard', 'API development', '30 days support'], ctaLabel: 'Get Started' },
  { _id: 'pr4', name: 'Enterprise', tagline: 'For larger or hardware-inclusive projects', isCustomPricing: true, billingNote: 'custom quote', features: ['Combined software + hardware builds', 'Dedicated project manager', 'Custom integrations', 'SLA-backed support'], ctaLabel: 'Contact Us' },
];

export const stats = [
  { label: 'Projects Completed', value: 28, suffix: '+' },
  { label: 'Satisfied Clients', value: 20, suffix: '+' },
  { label: 'Technologies Used', value: 15, suffix: '+' },
  { label: 'Support Availability', value: 24, suffix: '/7' },
];
