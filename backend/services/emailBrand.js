// Wraps admin-editable template copy in a professional, brand-matched
// HTML shell (logo header, accent bar, CTA button, footer) so every
// lifecycle email looks consistent without the admin needing to touch
// markup. Colors are pulled straight from client/src/index.css's
// circuit/signal/trace palette. Email clients strip <style> tags
// unpredictably, so everything here is inline.

const BRAND = {
  circuit600: '#075c40',
  signal500: '#12968f',
  signal600: '#0c7a74',
  trace400: '#2dd4c0',
  ink900: '#16191b',
  ink700: '#33383c',
  paper50: '#f6f7f2',
  paper100: '#eef0e9',
  slate500: '#64748b',
  white: '#ffffff',
};

const FONT_STACK = "'Space Grotesk', 'Segoe UI', Helvetica, Arial, sans-serif";

// Replaces {{token}} placeholders with values from `data`; leaves any
// unmatched token in place rather than throwing, so a template can be
// sent even if the admin action didn't supply every optional field.
const renderTokens = (str, data = {}) =>
  String(str || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key) => {
    const value = data[key];
    return value === undefined || value === null || value === '' ? match : String(value);
  });

const paragraphsHtml = (text) =>
  String(text || '')
    .split(/\n{2,}/)
    .map((para) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:${BRAND.ink700};">${para.replace(/\n/g, '<br/>')}</p>`)
    .join('');

// data: values to substitute into {{tokens}} in subject/heading/body/ctaLabel/ctaUrl
const renderBrandedEmail = (template, data = {}) => {
  const subject = renderTokens(template.subject, data);
  const heading = renderTokens(template.heading, data);
  const bodyHtml = paragraphsHtml(renderTokens(template.body, data));
  const ctaLabel = renderTokens(template.ctaLabel, data);
  const ctaUrl = renderTokens(template.ctaUrl, data);
  const logoUrl = process.env.EMAIL_LOGO_URL;

  const ctaHtml =
    ctaLabel && ctaUrl
      ? `<tr><td style="padding:8px 0 4px;">
           <a href="${ctaUrl}" style="display:inline-block;background:${BRAND.signal600};color:${BRAND.white};font-weight:600;font-size:14px;text-decoration:none;padding:12px 28px;border-radius:999px;">${ctaLabel}</a>
         </td></tr>`
      : '';

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:${BRAND.paper100};font-family:${FONT_STACK};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.paper100};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${BRAND.white};border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(22,25,27,0.08);">
            <tr><td style="height:4px;background:linear-gradient(90deg, ${BRAND.circuit600}, ${BRAND.signal500}, ${BRAND.trace400});"></td></tr>
            <tr>
              <td style="padding:28px 36px 8px;">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    ${logoUrl ? `<td style="padding-right:12px;"><img src="${logoUrl}" alt="Wellvell" width="58" style="display:block;width:58px;height:auto;max-height:32px;object-fit:contain;"/></td>` : ''}
                    <td style="font-family:${FONT_STACK};font-size:20px;font-weight:700;color:${BRAND.ink900};letter-spacing:-0.02em;">Wellvell</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 36px 8px;">
                <h1 style="margin:0 0 16px;font-family:${FONT_STACK};font-size:22px;font-weight:700;color:${BRAND.ink900};letter-spacing:-0.01em;">${heading}</h1>
                ${bodyHtml}
                <table role="presentation" cellpadding="0" cellspacing="0">${ctaHtml}</table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 36px 32px 36px;border-top:1px solid ${BRAND.paper100};margin-top:24px;">
                <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:${BRAND.slate500};">
                  Wellvell &mdash; Software &amp; Hardware Solutions<br/>
                  MSME UDYAM Registration: UDYAM-AP-17-0087861<br/>
                  This is a transactional email regarding your request with Wellvell.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html };
};

module.exports = { renderBrandedEmail, renderTokens };
