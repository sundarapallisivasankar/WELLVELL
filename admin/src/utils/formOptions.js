// Mirrors backend/config/constants.js exactly. These are Mongoose
// enum values - if a dropdown here sends something not in this list,
// the API will reject it with a validation error. Keep both files
// in sync if you add/remove options.

export const PROJECT_TYPES = [
  'Website',
  'Web Application',
  'E-Commerce Store',
  'Dashboard / Admin Panel',
  'Systems Integration',
  'Business Automation',
  'College Project',
  'Other',
];

export const BUDGET_RANGES = [
  'Under ₹10,000',
  '₹10,000 - ₹25,000',
  '₹25,000 - ₹50,000',
  '₹50,000 - ₹1,00,000',
  'Above ₹1,00,000',
  'Not sure yet',
];

export const TIMELINES = ['Less than 2 weeks', '2-4 weeks', '1-2 months', '2+ months', 'Flexible'];

// Used by the admin portal's Services/Projects forms.
export const SERVICE_CATEGORIES = [
  'Web Development',
  'Design',
  'Systems & Integration',
  'Cloud & DevOps',
  'Consulting',
];

export const PROJECT_CATEGORIES = ['Web', 'Systems', 'Automation', 'Data', 'AI'];

export const QUOTE_STATUS = ['new', 'contacted', 'in-discussion', 'converted', 'closed'];
export const CONTACT_STATUS = ['new', 'read', 'responded', 'archived'];
