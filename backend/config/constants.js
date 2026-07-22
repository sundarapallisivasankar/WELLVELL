// Central place for enums/constants so new services/categories can be
// added in one spot instead of hunting through the codebase.

module.exports = {
  SERVICE_CATEGORIES: [
    'Web Development',
    'Design',
    'Hardware & Embedded',
    'Cloud & DevOps',
    'Consulting',
  ],
  PROJECT_CATEGORIES: ['Web', 'IoT', 'PCB', 'Embedded', 'Automation', 'AI'],
  QUOTE_STATUS: ['new', 'contacted', 'in-discussion', 'converted', 'closed'],
  CONTACT_STATUS: ['new', 'read', 'responded', 'archived'],
  PROJECT_TYPES: [
    'Website',
    'Web Application',
    'E-Commerce Store',
    'Dashboard / Admin Panel',
    'PCB / Hardware Design',
    'IoT / Embedded System',
    'Automation System',
    'College Project',
    'Other',
  ],
  BUDGET_RANGES: [
    'Under ₹10,000',
    '₹10,000 - ₹25,000',
    '₹25,000 - ₹50,000',
    '₹50,000 - ₹1,00,000',
    'Above ₹1,00,000',
    'Not sure yet',
  ],
  TIMELINES: [
    'Less than 2 weeks',
    '2-4 weeks',
    '1-2 months',
    '2+ months',
    'Flexible',
  ],
  USER_ROLES: ['client', 'admin'],
};
