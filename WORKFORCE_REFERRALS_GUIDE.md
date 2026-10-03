# WELLVELL Workforce, Referrals and Commissions

This guide explains the hiring-to-employee workflow, referral attribution, commission calculation, company ledger and employee portal introduced in this update.

## What was added

- HR can choose which application answers are copied when hiring a candidate. The original application stays read-only and linked to the employee.
- Employees remain available under Hiring and can be searched or filtered by status.
- Admin and super-admin use the existing read/write permission model; no new admin role was introduced.
- Every quote creates a referral record. Empty or invalid referral input is recorded as an independent lead.
- Quote forms accept `20260002`, full employee IDs such as `WV-2026-0002`, or personal referral codes from employee links.
- Employee referral links use `/quote?ref=CODE` and are available in the employee portal.
- Commissions use net profit: `project revenue - project costs - developer cost`.
- Commission tiers are 5% initially, 7% after five completed and paid referrals, and 10% after ten. Ten percent is the maximum.
- Commission eligibility requires both project completion and confirmed client payment.
- Retained company profit is credited to the company ledger after commission creation.
- Only super-admin can add expenses, maintenance charges or ledger adjustments.
- Employee portal includes referrals, commission totals, CSV statement export, announcements, UPI/payment number, profile updates and notification preferences.
- Exiting an employee blocks portal access and revokes existing sessions without deleting their history.

## Admin usage

1. Open **Hiring → Applications**, choose a candidate and open **Hire**.
2. Select the application fields to copy, enter employment details and create the employee.
3. Open **Hiring → Employees** to edit the employee, create portal access or block access.
4. Give the temporary password to the employee only through the automated onboarding email or a secure channel.
5. Open **Employees & Referrals** for referral, commission, company-ledger and announcement management.
6. Update each referral through its lifecycle. Record revenue, project costs and developer cost.
7. Mark the project completed, then mark the client paid. Create the commission only after both are recorded.
8. Update commission status to approved, scheduled and paid. Keep the payment reference in the record.
9. Super-admin can add company spending from the **Company** tab.
10. Use the **Employees** tab inside **Employees & Referrals** for a quick employee overview and a shortcut to full employee records.

### Candidate to employee

1. Review the candidate in **Hiring → Applications**.
2. Open **Hire** and select only the application answers HR needs in the employee record.
3. Enter job title, department, joining date and manager.
4. Create the employee. The application is retained with status `hired`; it is not deleted or merged destructively.
5. Open **Hiring → Employees** to manage onboarding, projects, reviews and documents.

### Employee portal access

1. Open an employee from **Hiring → Employees**.
2. Select **Create portal access**. The system generates a temporary password, assigns a personal referral code and sends the global **Employee Portal Onboarding** template.
3. The employee signs in at `/portal/EMPLOYEE_ID` and must replace the temporary password.
4. Use **Block access** when access must be suspended. Changing the employee status to `exited` also blocks access and revokes existing sessions.
5. Records, referrals, reviews and commissions remain available after exit.
6. If an employee forgets their password, use **Revoke sessions & reset password**. All existing sessions are invalidated, a new temporary password is generated, and the employee must change it after signing in.

### Referral processing

1. A client submits the quote form with an optional referral value.
2. Accepted employee-ID formats are `20260002` and `WV-2026-0002`. A personal link fills a code such as `WV-A7K2P` automatically.
3. A valid active ambassador is linked to the referral. Missing, invalid or inactive matches are saved as **Independent**.
4. Open **Employees & Referrals → Referrals** and progress the record through submitted, validated, contacted, qualified, quote sent, converted, project started, project completed and client paid.
5. Enter the entire client payment as revenue, direct making costs, and developer cost.
6. Saving a `client-paid` referral automatically records completion, creates or updates the ambassador commission, and credits retained profit to the company ledger. No separate commission trigger is required.
7. Re-saving is idempotent: it updates the same commission and profit credit instead of duplicating money.

### Manual WhatsApp, phone and offline leads

1. Open **Quotes → Add lead**.
2. Enter the client name, WhatsApp/mobile number, project type and contact source. Email is optional.
3. Optionally add the employee referral ID/code. Leave it blank to create an Independent lead.
4. The system warns when the email or mobile number already exists. Confirm only when it is genuinely a different project.
5. Manual leads use the same quote, referral, project-status and financial-settlement workflow as website submissions.
6. The Quotes list and details show the source and whether the entry came from the website or an admin.

### Automatic developer/company allocation

1. Enter total client revenue and direct project costs.
2. The remaining distributable amount is calculated automatically.
3. Developer cost defaults to 50% and company gross profit receives the other 50%.
4. Edit developer cost when a different split is agreed; company gross profit updates immediately.
5. Use **Reset 50/50** to restore the automatic split.
6. For referred work, ambassador commission is calculated from company gross profit. For Independent work, the full company gross profit is retained.

### Commission calculation example

For a ₹20,000 project with ₹14,000 direct costs and ₹3,000 developer cost:

```text
Net company profit = ₹20,000 - ₹14,000 - ₹3,000 = ₹3,000
5% ambassador commission = ₹150
Company retained profit = ₹2,850
```

The commission is 5% before five completed-and-paid referrals, 7% after five, and 10% after ten. Ten percent is the permanent maximum tier. The current referral becomes commission-eligible only after both project completion and client payment are recorded.

### Commission payment

1. Click **Commission** on an eligible referral.
2. The system calculates the rate from the ambassador's completed-and-paid referral history.
3. Move the commission through eligible, approved, scheduled and paid.
4. Record payment method and transaction reference where applicable.
5. The employee can see the status and export a CSV statement from their portal.
6. Financial values cannot be rewritten after a commission is paid. Record a company adjustment instead so financial history stays auditable.

### Company ledger

- Retained project profit is recorded as a credit.
- Expenses, maintenance and adjustments are debits.
- Only super-admin can create company spending entries.
- Regular and read-only admins can view only what their existing permission allows.
- Dashboard balance is total credits minus total debits.
- Super-admin can edit or delete spending, maintenance and adjustment entries. Project-profit credits are protected from manual editing or deletion.

### Announcements

1. Open **Employees & Referrals → Announcements**.
2. Enter the title, message and audience.
3. Publish to all employees or Campus Ambassadors.
4. Employees see active announcements in their portal.
5. Announcements may contain an HTTP/HTTPS action link and link label.
6. Admins with write access can edit or delete published announcements.

## Employee usage

1. Open `https://wellvell.tech/portal/EMPLOYEE_ID` and sign in using the admin-created account.
2. Change the temporary password when prompted.
3. Copy the personal referral link and share it with potential clients.
4. Review referral progress and commission status from the dashboard.
5. Update name, mobile number, UPI ID or PhonePe/Google Pay number.
6. Choose email notification preferences and save the profile.
7. Export the commission statement as CSV when required.

Employees may edit only their personal contact/profile and payout preferences. Employment status, employee ID, job information, performance scores, internal HR notes and financial calculations remain admin-controlled.

## Referral and finance rules

- A referral is attributed only when an active employee matches the submitted employee ID or referral code.
- Referral records are the reporting source of truth; dashboard totals are calculated from them.
- Making costs include components, cloud services or other direct project expenses.
- Developer cost is tracked separately from making costs.
- Commission is calculated only from the remaining net company profit.
- Paid commissions should not be rewritten. Use a later adjustment record when correction is required.
- Company balance equals ledger credits minus ledger debits.

## Access and SEO

- Employee portal pages are protected by employee authentication and marked `noindex, nofollow`.
- Admin pages remain restricted to admin/super-admin accounts and existing read-only/write permissions.
- Super-admin-only ledger spending is enforced by the backend, not only hidden in the UI.
- Deactivated employees cannot log in, and their previously issued tokens are invalidated.
- Portal URLs are intentionally excluded from search engines because they contain private authenticated content.

## Performance and API optimization

- Public and employee-portal pages are loaded as separate route chunks.
- Every admin page is route-level lazy loaded, so opening Quotes does not download Hiring, Analytics, Employees or Security pages first.
- The admin shell stays visible while a lightweight accessible skeleton loads the selected page.
- Workforce dashboard requests run in parallel and reuse the existing GET cache.
- Derived referral and commission totals use memoization instead of recalculating on unrelated renders.
- Stable callbacks and refs prevent repeated portal fetching and avoid updates after unmount.
- Backend list endpoints use pagination and indexed employee, status and date fields.

## Operational checklist

- Configure `CLIENT_URL` as `https://wellvell.tech` and verify the email provider settings.
- Review the **Employee Portal Onboarding** global email template before inviting employees.
- Backfill referral codes by opening/creating portal access for existing employees.
- Test one independent quote, employee-ID referral and personal-link referral before production rollout.
- Test the 5%, 7% and 10% commission boundaries with non-production records.
- Restrict access to UPI and financial records to trusted admins.
- Confirm employee portal and API URLs are allowed by production CORS settings.
- Run the client and admin production builds before deployment.
- Do not expose temporary passwords in screenshots, tickets or shared chat channels.
