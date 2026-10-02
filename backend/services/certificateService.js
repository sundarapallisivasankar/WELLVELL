const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const UDYAM_NUMBER = 'UDYAM-AP-17-0087861';
const WEBSITE = 'wellvell.tech';
const logoPath = path.join(__dirname, '..', 'assets', 'wellvell-logo.png');
const formatDate = (value) => value ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value)) : '';
const token = (text, data) => String(text || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => data[key] ?? '');

const oneYearFrom = (value) => { const date = new Date(value || Date.now()); date.setFullYear(date.getFullYear() + 1); return date; };
const certificateUrl = (certificate) => `https://wellvell.tech/certificates/verify/${encodeURIComponent(certificate.verificationCode || certificate.certificateNumber)}`;
async function remoteImage(url) {
  if (!url || !/^https:\/\//i.test(url)) return null;
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host !== 'res.cloudinary.com') return null;
    const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 5000, maxContentLength: 5 * 1024 * 1024 });
    return Buffer.from(response.data);
  } catch { return null; }
}

function drawCurves(doc, width, height, accent, secondary, style) {
  if (style === 'minimal-arcs') {
    doc.save().opacity(.1).lineWidth(16).strokeColor(accent).circle(-18, 4, 125).stroke().lineWidth(3).circle(-18, 4, 155).stroke();
    doc.lineWidth(12).strokeColor(secondary).circle(width + 18, height + 8, 122).stroke().lineWidth(2).circle(width + 18, height + 8, 150).stroke().restore();
    return;
  }
  doc.save().fillColor(secondary).opacity(.95).moveTo(0, 0).lineTo(205, 0).bezierCurveTo(162, 28, 150, 87, 91, 119).bezierCurveTo(54, 139, 24, 165, 0, 197).closePath().fill().restore();
  doc.save().fillColor(accent).opacity(.92).moveTo(width, height).lineTo(width - 230, height).bezierCurveTo(width - 171, height - 25, width - 150, height - 83, width - 94, height - 116).bezierCurveTo(width - 52, height - 140, width - 25, height - 171, width, height - 202).closePath().fill().restore();
  doc.save().lineWidth(1.1).strokeColor(accent).opacity(.28).moveTo(0, 213).bezierCurveTo(80, 115, 133, 118, 222, 0).stroke().moveTo(width, height - 216).bezierCurveTo(width - 78, height - 124, width - 142, height - 121, width - 244, height).stroke().restore();
}

async function generateCertificatePdf(certificate) {
  const content = certificate.contentSnapshot || {};
  const accent = content.accentColor || '#12968f'; const secondary = content.secondaryColor || '#075c40';
  const background = content.backgroundColor || '#fbfcf8'; const titleColor = content.titleColor || '#15251f';
  const verifyUrl = certificateUrl(certificate); const validUntil = certificate.validUntil || oneYearFrom(certificate.issueDate);
  const [qrBuffer, signatureBuffer] = await Promise.all([
    QRCode.toBuffer(verifyUrl, { errorCorrectionLevel: 'M', width: 180, margin: 1, color: { dark: secondary, light: '#00000000' } }),
    remoteImage(content.signatureUrl),
  ]);
  const data = { name: certificate.recipientName, institution: certificate.institution || '', program: certificate.programTitle, startDate: formatDate(certificate.startDate), endDate: formatDate(certificate.endDate), issueDate: formatDate(certificate.issueDate), validUntil: formatDate(validUntil) };
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0, info: { Title: `${certificate.programTitle} Certificate`, Author: 'Wellvell', Subject: certificate.certificateNumber } });
    const chunks = []; doc.on('data', (chunk) => chunks.push(chunk)); doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject);
    const width = doc.page.width; const height = doc.page.height;
    doc.rect(0, 0, width, height).fill(background); drawCurves(doc, width, height, accent, secondary, content.curveStyle);
    doc.lineWidth(1).strokeColor(accent).opacity(.58).roundedRect(30, 28, width - 60, height - 56, 22).stroke().opacity(1);
    if (fs.existsSync(logoPath)) doc.image(logoPath, width / 2 - 34, 35, { fit: [68, 34], align: 'center' });
    doc.fillColor(accent).font('Helvetica').fontSize(8).text(content.brandLine || 'SEAMLESS SYSTEMS · INFINITE GROWTH', 0, 77, { width, align: 'center', characterSpacing: 1.8 });
    doc.fillColor(titleColor).font('Times-Bold').fontSize(31).text(content.heading || 'Certificate of Appreciation', 90, 112, { width: width - 180, align: 'center' });
    doc.fillColor('#6a7772').font('Helvetica').fontSize(11).text(token(content.introText, data), 100, 166, { width: width - 200, align: 'center' });
    doc.fillColor(secondary).font('Times-Bold').fontSize(28).text(certificate.recipientName, 100, 199, { width: width - 200, align: 'center' });
    doc.strokeColor(accent).lineWidth(.9).moveTo(width / 2 - 142, 237).lineTo(width / 2 + 142, 237).stroke();
    doc.fillColor('#33413c').font('Helvetica').fontSize(12).text(token(content.achievementText, data), 120, 258, { width: width - 240, align: 'center', lineGap: 4, height: 68 });
    if (certificate.startDate || certificate.endDate) doc.fillColor('#72817b').fontSize(9).text(`${formatDate(certificate.startDate)}${certificate.startDate && certificate.endDate ? '  —  ' : ''}${formatDate(certificate.endDate)}`, 0, 340, { width, align: 'center' });
    const baseY = 410;
    if (signatureBuffer) { try { doc.image(signatureBuffer, 102, baseY - 48, { fit: [150, 46], align: 'center', valign: 'bottom' }); } catch { /* keep the signatory line */ } }
    doc.strokeColor('#9aaba4').lineWidth(.6).moveTo(94, baseY).lineTo(264, baseY).stroke();
    doc.fillColor(titleColor).font('Helvetica-Bold').fontSize(10).text(content.signatoryName, 74, baseY + 8, { width: 210, align: 'center' });
    doc.fillColor('#718079').font('Helvetica').fontSize(8).text(content.signatoryTitle, 74, baseY + 24, { width: 210, align: 'center' });
    doc.fillColor(titleColor).font('Helvetica-Bold').fontSize(9).text('ISSUED', width / 2 - 90, baseY - 2, { width: 180, align: 'center', characterSpacing: 1.2 });
    doc.fillColor('#56655f').font('Helvetica').fontSize(9).text(formatDate(certificate.issueDate), width / 2 - 90, baseY + 14, { width: 180, align: 'center' });
    doc.fillColor(accent).font('Helvetica-Bold').fontSize(8).text(`VALID UNTIL ${formatDate(validUntil).toUpperCase()}`, width / 2 - 110, baseY + 33, { width: 220, align: 'center', characterSpacing: .5 });
    doc.roundedRect(width - 215, baseY - 65, 154, 102, 12).fillAndStroke('#ffffff', '#dbe7e2');
    doc.image(qrBuffer, width - 204, baseY - 56, { fit: [78, 78] });
    doc.fillColor(titleColor).font('Helvetica-Bold').fontSize(8).text('VERIFY', width - 120, baseY - 39, { width: 52, characterSpacing: 1 });
    doc.fillColor('#66756f').font('Helvetica').fontSize(7).text('Scan QR or visit', width - 120, baseY - 23, { width: 52, lineGap: 2 });
    doc.fillColor(accent).font('Helvetica-Bold').fontSize(7).text(WEBSITE, width - 120, baseY + 3, { width: 54, link: verifyUrl, underline: true });
    doc.fillColor('#708079').font('Helvetica').fontSize(7).text(`${content.footerText || 'Issued by Wellvell'}  ·  Certificate ${certificate.certificateNumber}  ·  MSME UDYAM ${UDYAM_NUMBER}  ·  ${WEBSITE}`, 55, height - 41, { width: width - 110, align: 'center', link: verifyUrl });
    if (certificate.revokedAt) {
      doc.save().rotate(-18, { origin: [width / 2, height / 2] }).fillColor('#a52b2b').opacity(.78).font('Helvetica-Bold').fontSize(42).text('INVALIDATED', 0, height / 2 - 22, { width, align: 'center', characterSpacing: 5 }).restore();
    }
    doc.end();
  });
}

module.exports = { generateCertificatePdf, UDYAM_NUMBER, certificateUrl };
