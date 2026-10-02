const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const UDYAM_NUMBER = 'UDYAM-AP-17-0087861';
const logoPath = path.join(__dirname, '..', 'assets', 'wellvell-logo.png');
const formatDate = (value) => value ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value)) : '';
const token = (text, data) => String(text || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => data[key] ?? '');

function generateCertificatePdf(certificate) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0, info: { Title: `${certificate.programTitle} Certificate`, Author: 'Wellvell', Subject: certificate.certificateNumber } });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    const width = doc.page.width; const height = doc.page.height;
    const accent = certificate.contentSnapshot.accentColor || '#12968f';
    const data = { name: certificate.recipientName, institution: certificate.institution || '', program: certificate.programTitle, startDate: formatDate(certificate.startDate), endDate: formatDate(certificate.endDate), issueDate: formatDate(certificate.issueDate) };

    doc.rect(0, 0, width, height).fill('#f6f7f2');
    doc.save().polygon([0, 0], [235, 0], [0, 235]).fill('#075c40').restore();
    doc.save().polygon([width, height], [width - 235, height], [width, height - 235]).fill('#0c7a74').restore();
    doc.lineWidth(2).strokeColor(accent).roundedRect(28, 28, width - 56, height - 56, 12).stroke();
    doc.lineWidth(.6).strokeColor('#9bcfc3').roundedRect(38, 38, width - 76, height - 76, 9).stroke();
    if (fs.existsSync(logoPath)) doc.image(logoPath, width / 2 - 37, 46, { fit: [74, 42], align: 'center' });
    doc.fillColor('#16191b').font('Helvetica-Bold').fontSize(15).text('WELLVELL', 0, 91, { width, align: 'center', characterSpacing: 2 });
    doc.fillColor(accent).font('Helvetica').fontSize(10).text('SEAMLESS SYSTEMS · INFINITE GROWTH', 0, 114, { width, align: 'center', characterSpacing: 1.5 });
    doc.fillColor('#16191b').font('Helvetica-Bold').fontSize(34).text(certificate.contentSnapshot.heading, 70, 152, { width: width - 140, align: 'center' });
    doc.fillColor('#64748b').font('Helvetica').fontSize(13).text(token(certificate.contentSnapshot.introText, data), 100, 207, { width: width - 200, align: 'center' });
    doc.fillColor('#075c40').font('Helvetica-Bold').fontSize(30).text(certificate.recipientName, 90, 242, { width: width - 180, align: 'center' });
    doc.strokeColor(accent).lineWidth(1).moveTo(width / 2 - 180, 281).lineTo(width / 2 + 180, 281).stroke();
    doc.fillColor('#33383c').font('Helvetica').fontSize(13).text(token(certificate.contentSnapshot.achievementText, data), 115, 301, { width: width - 230, align: 'center', lineGap: 4, height: 82 });
    if (certificate.startDate || certificate.endDate) doc.fillColor('#64748b').fontSize(10).text(`${formatDate(certificate.startDate)}${certificate.startDate && certificate.endDate ? '  —  ' : ''}${formatDate(certificate.endDate)}`, 0, 391, { width, align: 'center' });
    doc.fillColor('#16191b').font('Helvetica-Bold').fontSize(12).text(certificate.contentSnapshot.signatoryName, 95, 445, { width: 210, align: 'center' });
    doc.strokeColor('#94a3b8').lineWidth(.6).moveTo(115, 440).lineTo(285, 440).stroke();
    doc.fillColor('#64748b').font('Helvetica').fontSize(9).text(certificate.contentSnapshot.signatoryTitle, 95, 462, { width: 210, align: 'center' });
    doc.fillColor('#16191b').font('Helvetica-Bold').fontSize(12).text(formatDate(certificate.issueDate), width - 305, 445, { width: 210, align: 'center' });
    doc.strokeColor('#94a3b8').moveTo(width - 285, 440).lineTo(width - 115, 440).stroke();
    doc.fillColor('#64748b').font('Helvetica').fontSize(9).text('Date of issue', width - 305, 462, { width: 210, align: 'center' });
    doc.fillColor('#64748b').fontSize(8).text(`Certificate No. ${certificate.certificateNumber}  ·  MSME UDYAM Registration: ${UDYAM_NUMBER}  ·  wellvell.com`, 55, height - 52, { width: width - 110, align: 'center' });
    doc.end();
  });
}

module.exports = { generateCertificatePdf, UDYAM_NUMBER };
