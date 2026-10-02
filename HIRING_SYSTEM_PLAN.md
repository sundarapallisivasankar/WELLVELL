# Wellvell Hiring System — Final Plan

## Lifecycle

HR creates and configures a job → publishes it → candidate reads the SEO-friendly career page → submits the native Wellvell application → server validates, rate-limits, verifies CAPTCHA and rejects duplicates → HR manually reviews → shortlists → schedules interviews and sends emails → selects/rejects → useful hired-candidate details become an employee record → rejected/not-selected personal data is deleted after 48 hours.

## Phase 1 — Careers and Jobs

- Public careers listing, job-detail and native application pages.
- Job states: draft, published, paused, closed and archived.
- HR can pause and reopen applications at any time.
- Job content includes department, location, workplace type, employment type, experience label, summary, description, responsibilities, skills, qualifications, compensation, benefits, deadline and hiring process.
- No number-of-openings field.
- Metadata, canonical URLs, JobPosting structured data and sitemap entries support SEO.

## Phase 2 — Configurable Native Form

- Full name and email are permanent required identity fields.
- HR can enable/disable, require/optional and reorder built-in phone, location, college/company, qualification, graduation year, experience, current role, skills, LinkedIn, portfolio, availability and compensation fields.
- Custom fields: short text, long text, yes/no, single choice, multiple choice, date, number and URL.
- No resume or file uploads in this release.
- One required consent checkbox: “By submitting this application, I confirm that the information provided is accurate and accept Wellvell’s Privacy Policy and Terms & Conditions.” Privacy and Terms are linked.
- Consent timestamp and policy version are recorded.

## Phase 3 — Validation and Protection

- Server-side validation and sanitization are authoritative.
- Strict answer-length, type, date, number and URL checks.
- First-party, server-signed arithmetic CAPTCHA, IP/job submission limits and a hidden honeypot field.
- One application per normalized email per job, enforced by a compound database index.
- Shared college networks are protected from overly aggressive limits.
- No email-verification or application-confirmation email.

## Phase 4 — Manual HR Review

- Paginated, searchable, filterable application table and detailed review panel.
- Stages: New, Under Review, Shortlisted, Interview, Selected and Hired.
- Outcomes: Rejected, Not Selected, On Hold, Withdrawn and Spam.
- HR notes, manual evaluation rating/recommendation and complete activity timeline.
- Existing admin users act as HR; super-admin retains full access.

## Phase 5 — Interviews and Emails

- Interview round, schedule, timezone, mode, location/meeting link, instructions, notes and outcome.
- Recruitment emails are previewed and sent from the application view through Brevo.
- Sending is intentional (no automatic submission email), recorded in the timeline, and failures remain visible.

## Phase 6 — Retention

- Rejected and Not Selected applications receive a 48-hour `deleteAt` deadline.
- Reversing the decision before the deadline cancels deletion.
- MongoDB TTL cleanup removes personal application data automatically; cleanup timing is eventually consistent.
- Closed jobs do not delete applications still under review.
- The privacy and terms pages explain recruitment-only use and retention.

## Phase 7 — Employees

- “Mark as Hired” creates a separate employee record from useful candidate details.
- Employee ID, role, department, joining date, employment type, location, manager, contact details, onboarding checklist and status are retained.
- Application-only answers are not copied unnecessarily.
- Employee records are internal and separate from the public Team section.

## Performance Model

- Indexed jobs and compound-indexed applications make duplicate checks and filtered reads fast.
- Admin lists use server pagination, projections and lean read-only queries.
- Ten thousand text-only applications are reasonable for MongoDB; pages never load all records at once.
- Form configuration is snapshotted with each application so later job-form edits do not corrupt historical answers.
- Future file uploads will use private object storage, not MongoDB.
