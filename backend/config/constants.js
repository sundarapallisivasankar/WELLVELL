// Central place for enums/constants so new services/categories can be
// added in one spot instead of hunting through the codebase.

module.exports = {
  SERVICE_CATEGORIES: [
    'Web Development',
    'Design',
    'Systems & Integration',
    'Cloud & DevOps',
    'Consulting',
  ],
  PROJECT_CATEGORIES: ['Web', 'Systems', 'Automation', 'Data', 'AI'],
  QUOTE_STATUS: ['new', 'contacted', 'in-discussion', 'converted', 'closed'],
  CONTACT_STATUS: ['new', 'read', 'responded', 'archived'],
  PROJECT_TYPES: [
    'Website',
    'Web Application',
    'E-Commerce Store',
    'Dashboard / Admin Panel',
    'Systems Integration',
    'Business Automation',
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
  USER_ROLES: ['client', 'employee', 'admin', 'super-admin'],
  SECURITY_EVENT_TYPES: [
    'rate-limit-exceeded',
    'bruteforce-login',
    'sql-injection-attempt',
    'nosql-injection-attempt',
    'xss-attempt',
    'blocked-ip-request',
  ],
  SECURITY_SEVERITY: ['low', 'medium', 'high'],
  // Fixed set of lifecycle emails an admin can customize but not
  // rename/add-to from the UI - keeps the send-flow (welcome on
  // request -> payment details on completion -> thank you) predictable.
  EMAIL_TEMPLATE_KEYS: ['welcome', 'payment_details', 'thank_you'],
  // Accepts an optional leading + and 7-15 digits, once spaces/dashes/
  // parens are stripped - loose enough for international numbers
  // without pretending to fully validate every country's format.
  PHONE_REGEX: /^\+?\d{7,15}$/,
};
