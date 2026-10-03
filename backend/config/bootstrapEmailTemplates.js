const EmailTemplate = require('../models/EmailTemplate');

// Runs once on server start. Inserts the 3 default lifecycle templates
// only if they don't already exist yet, so admin edits made through
// the portal are never overwritten by a restart (unlike seed/seed.js,
// which is a destructive reseed the admin runs deliberately).
const DEFAULT_TEMPLATES = [
  {
    isCore: true, key: 'employee_onboarding', name: 'Employee Portal Onboarding',
    description: 'Sent when an admin creates an employee portal account.',
    subject: 'Welcome to your Wellvell employee portal, {{employeeName}}', heading: 'Your employee portal is ready',
    body: 'Employee ID: {{employeeId}}\nLogin email: {{loginEmail}}\nTemporary password: {{temporaryPassword}}\n\nSign in and change your temporary password immediately.',
    ctaLabel: 'Open Employee Portal', ctaUrl: '{{portalUrl}}', placeholders: ['employeeName', 'employeeId', 'loginEmail', 'temporaryPassword', 'portalUrl'],
  },
  {
    isCore: true,
    key: 'welcome',
    name: 'Welcome Email',
    description: 'Sent automatically the moment someone submits a "Request a Quote" form.',
    subject: 'Welcome to Wellvell, {{clientName}}! We\'ve got your request',
    heading: 'Thanks for reaching out, {{clientName}}!',
    body: 'We\'ve received your request for a {{projectType}} project. Our team is reviewing the details now and will get back to you within 1-2 business days with a tailored quote.\n\nIn the meantime, feel free to explore some of our recent work below.',
    ctaLabel: 'View Our Projects',
    ctaUrl: `${process.env.CLIENT_URL || 'https://wellvell.com'}/projects`,
    placeholders: ['clientName', 'projectType'],
  },
  {
    isCore: true,
    key: 'payment_details',
    name: 'Payment Details Email',
    description: 'Sent manually from the Quotes/Contact inbox once a project is complete and ready for payment.',
    subject: 'Your {{projectName}} project is complete — payment details inside',
    heading: 'Great news, {{clientName}} — your project is ready!',
    body: 'Your {{projectName}} project has been completed and is ready for final review.\n\nAmount Due: {{amount}}\nDue Date: {{dueDate}}\n\nPlease use the button below to complete your payment, or reply to this email if you have any questions.',
    ctaLabel: 'Pay Now',
    ctaUrl: '{{paymentLink}}',
    placeholders: ['clientName', 'projectName', 'amount', 'dueDate', 'paymentLink'],
  },
  {
    isCore: true,
    key: 'thank_you',
    name: 'Thank You Email',
    description: 'Sent manually from the Quotes/Contact inbox after payment is received and the project is fully delivered.',
    subject: 'Thank you for choosing Wellvell, {{clientName}}!',
    heading: 'Thank you, {{clientName}}!',
    body: 'We\'re thrilled to have completed {{projectName}} with you. Thank you for trusting Wellvell with your project.\n\nIf you ever need support, updates, or want to build something new, we\'re just an email away.',
    ctaLabel: 'Get In Touch',
    ctaUrl: `${process.env.CLIENT_URL || 'https://wellvell.com'}/contact`,
    placeholders: ['clientName', 'projectName'],
  },
];

const bootstrapEmailTemplates = async () => {
  for (const template of DEFAULT_TEMPLATES) {
    const exists = await EmailTemplate.findOne({ key: template.key });
    if (!exists) {
      await EmailTemplate.create(template);
      console.log(`[bootstrapEmailTemplates] Created default "${template.key}" email template.`);
    }
  }
};

module.exports = bootstrapEmailTemplates;
