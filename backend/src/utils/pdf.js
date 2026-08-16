const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const DOC_TITLES = {
  COMMERCIAL_INVOICE: 'COMMERCIAL INVOICE',
  PACKING_LIST: 'OCEAN & AIR FREIGHT PACKING LIST',
  BILL_OF_LADING: 'MULTIMODAL BILL OF LADING / SEA WAYBILL',
  CERTIFICATE_OF_ORIGIN: 'CERTIFICATE OF SRI LANKAN ORIGIN (GSP / NON-PREFERENTIAL)',
  CUSTOMS_DECLARATION: 'SRI LANKA CUSTOMS DECLARATION (CUSDEC - FORM A)',
};

/**
 * Generate an authentic Sri Lankan international trade document PDF for a transaction.
 * Returns { fileName, filePath } where filePath is absolute.
 */
function generateTradeDocument(transaction, docType) {
  return new Promise((resolve, reject) => {
    const title = DOC_TITLES[docType] || 'TRADE DOCUMENT';
    const fileName = `${docType}_${transaction.reference}_${Date.now()}.pdf`;
    const filePath = path.join(UPLOAD_DIR, fileName);

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const party = transaction.supplier || transaction.customer || {};
    const isExport = transaction.type === 'EXPORT';
    const partyLabel = isExport ? 'Consignee / Importer' : 'Shipper / Supplier';
    const value = Number(transaction.value || 0);
    // Standard exchange rate for reference (1 USD ~ 305 LKR)
    const lkrValue = value;
    const usdEquiv = (value / 305).toFixed(2);

    // --- Header Banner ---
    doc.rect(40, 40, 515, 60).fill('#0f172a');
    doc.fillColor('#ffffff');
    doc.font('Helvetica-Bold').fontSize(16).text('SRI LANKA SME TRADE & LOGISTICS SUITE', 55, 52);
    doc.font('Helvetica').fontSize(8.5).fillColor('#94a3b8').text(
      'Sri Lanka Export Development Board (EDB) Registered Exporter / ASYCUDA World Integrated',
      55,
      72
    );
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#38bdf8').text(
      'TIN: 101894234-7000  |  VAT Reg: 101894234-7000-00  |  EDB Reg: EDB/EXP/2026/0442',
      55,
      85
    );

    // Document Title
    doc.moveDown(3);
    doc.rect(40, 110, 515, 26).fill('#f1f5f9');
    doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(title, 40, 117, { align: 'center', width: 515 });

    // --- Metadata Grid Box ---
    let y = 145;
    doc.rect(40, y, 515, 130).stroke('#cbd5e1');

    // Left Column
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#334155');
    const label = (lbl, val, x, currY) => {
      doc.font('Helvetica-Bold').fillColor('#475569').text(lbl, x, currY);
      doc.font('Helvetica').fillColor('#0f172a').text(String(val || '-'), x + 95, currY, { width: 150 });
    };

    label('Doc Reference:', fileName.replace('.pdf', ''), 50, y + 10);
    label('Transaction ID:', transaction.reference, 50, y + 25);
    label('Operation Type:', `${transaction.type} (${isExport ? 'Outbound Lanka Trade' : 'Inbound to Lanka'})`, 50, y + 40);
    label('Filing Date:', new Date(transaction.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), 50, y + 55);
    label('Shipment Status:', transaction.status, 50, y + 70);
    label('Incoterm / Rule:', transaction.incoterm || 'FOB Colombo (LKCMB)', 50, y + 85);
    label('Port of Loading:', isExport ? 'Colombo Port (LKCMB)' : (transaction.countryOrigin || 'Overseas Port'), 50, y + 100);

    // Right Column
    label(partyLabel + ':', party.name || 'Trade Partner Ltd', 310, y + 10);
    label('Country:', transaction.countryDest || transaction.countryOrigin || party.country || 'International', 310, y + 25);
    label('HS Tariff Code:', transaction.hsCode || '0902.40.00 (Ceylon Tea)', 310, y + 40);
    label('Carrier / Vessel:', transaction.carrier || 'Maersk / Colombo Feeder', 310, y + 55);
    label('Tracking / B/L No:', transaction.trackingNo || 'CMB-EXP-2026-99', 310, y + 70);
    label('Port of Discharge:', isExport ? (transaction.countryDest || 'Destination Port') : 'Colombo Port (LKCMB)', 310, y + 85);
    label('Customs Division:', 'Sri Lanka Customs - Long Room (CMB-HQ)', 310, y + 100);

    // --- Document Specific Body Section ---
    y = 290;

    if (docType === 'CUSTOMS_DECLARATION') {
      // CUSDEC specific ASYCUDA layout
      doc.rect(40, y, 515, 20).fill('#e2e8f0');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text('ASYCUDA WORLD CUSDEC ASSESSMENT & STATUTORY LEVIES (SRI LANKA)', 50, y + 6);
      y += 26;

      const dutyRate = Number(transaction.dutyRate || 0);
      const cidAmount = (value * dutyRate) / 100;
      const palAmount = value * 0.10; // Ports & Airports Development Levy (10%)
      const cessAmount = value * 0.025; // CESS levy (2.5%)
      const ssclAmount = value * 0.025; // Social Security Contribution Levy (2.5%)
      const vatAmount = (value + cidAmount + palAmount + cessAmount) * 0.18; // VAT 18%
      const totalStatutory = cidAmount + palAmount + cessAmount + ssclAmount + (isExport ? 0 : vatAmount);

      doc.rect(40, y, 515, 140).stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#334155');

      const cusdecRow = (item, rate, base, tax, rowY) => {
        doc.font('Helvetica').text(item, 50, rowY);
        doc.text(rate, 210, rowY);
        doc.text(`Rs. ${base.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 290, rowY);
        doc.font('Helvetica-Bold').text(`Rs. ${tax.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 440, rowY, { align: 'right', width: 100 });
      };

      doc.font('Helvetica-Bold').text('Statutory Assessment Tax', 50, y + 8);
      doc.text('Applicable Rate', 210, y + 8);
      doc.text('Taxable Base (LKR)', 290, y + 8);
      doc.text('Assessed Amount', 440, y + 8, { align: 'right', width: 100 });
      doc.moveTo(40, y + 22).lineTo(555, y + 22).stroke('#cbd5e1');

      let rowY = y + 28;
      cusdecRow('Customs Import / Export Duty (CID)', `${dutyRate}%`, value, cidAmount, rowY); rowY += 18;
      cusdecRow('Ports & Airports Dev Levy (PAL)', '10.0%', value, palAmount, rowY); rowY += 18;
      cusdecRow('Sri Lanka Export / Import CESS', '2.5%', value, cessAmount, rowY); rowY += 18;
      cusdecRow('Social Security Contribution Levy (SSCL)', '2.5%', value, ssclAmount, rowY); rowY += 18;
      cusdecRow('Value Added Tax (VAT - Inland Revenue)', isExport ? '0% (Export Zero-rated)' : '18.0%', value, isExport ? 0 : vatAmount, rowY); rowY += 18;

      doc.moveTo(40, rowY).lineTo(555, rowY).stroke('#cbd5e1');
      rowY += 6;
      doc.font('Helvetica-Bold').fontSize(9).text('TOTAL ASSESSED REVENUE LEVIES:', 50, rowY);
      doc.text(`Rs. ${totalStatutory.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 440, rowY, { align: 'right', width: 100 });
      y = rowY + 30;

    } else if (docType === 'CERTIFICATE_OF_ORIGIN') {
      // Department of Commerce / Ceylon Chamber COO layout
      doc.rect(40, y, 515, 20).fill('#e2e8f0');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text('DECLARATION OF CEYLON PREFERENTIAL / NON-PREFERENTIAL ORIGIN', 50, y + 6);
      y += 26;

      doc.rect(40, y, 515, 140).stroke('#cbd5e1');
      doc.font('Helvetica').fontSize(9).fillColor('#1e293b');
      doc.text('The undersigned Exporter / Authorized Declarant hereby certifies that the goods described in this transaction:', 50, y + 10, { width: 495 });
      doc.font('Helvetica-Bold').text('• Produced / Harvested 100% Wholly in the Democratic Socialist Republic of Sri Lanka.', 60, y + 30);
      doc.text(`• Complies with the Origin Criteria: "P" (Wholly Produced) under Tariff Code ${transaction.hsCode || '0902.40'}.`, 60, y + 48);
      doc.text('• Processed in compliance with Sri Lanka Export Development Board (EDB) standards.', 60, y + 66);
      doc.text(`• Consignment packed for export under Master Reference: ${transaction.reference}.`, 60, y + 84);
      doc.font('Helvetica').fontSize(8.5).fillColor('#64748b').text('Issued under the authority of the Sri Lanka Department of Commerce and Ceylon Chamber of Commerce.', 50, y + 115, { width: 495 });
      y += 155;

    } else if (docType === 'PACKING_LIST') {
      // Packing List layout
      doc.rect(40, y, 515, 20).fill('#e2e8f0');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text('PACKAGING & CONSIGNMENT WEIGHT SPECIFICATIONS', 50, y + 6);
      y += 26;

      doc.rect(40, y, 515, 120).stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#334155');
      doc.text('Package Marks & Nos', 50, y + 8);
      doc.text('Packaging Type', 180, y + 8);
      doc.text('Qty / Units', 290, y + 8);
      doc.text('Net Wt (Kg)', 370, y + 8);
      doc.text('Gross Wt (Kg)', 460, y + 8);
      doc.moveTo(40, y + 22).lineTo(555, y + 22).stroke('#cbd5e1');

      doc.font('Helvetica').fontSize(8.5).fillColor('#0f172a');
      doc.text(`CEYLON / ${transaction.reference}\n(PRODUCE OF SRI LANKA)`, 50, y + 30);
      doc.text('Foil-Lined Multi-Ply Sacks / Master Cartons on ISPM-15 Heat Treated Pallets', 180, y + 30, { width: 100 });
      doc.text('1 x 20ft FCL Container', 290, y + 30);
      doc.text('12,500.00 kg', 370, y + 30);
      doc.text('13,200.00 kg', 460, y + 30);
      y += 135;

    } else {
      // Commercial Invoice & Bill of Lading standard financial valuation table
      doc.rect(40, y, 515, 20).fill('#e2e8f0');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text('FINANCIAL VALUATION & COMMERCIAL SETTLEMENT', 50, y + 6);
      y += 26;

      doc.rect(40, y, 515, 120).stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#334155');
      doc.text('Item Description & Origin', 50, y + 10);
      doc.text('HS Code', 260, y + 10);
      doc.text('Declared Currency', 350, y + 10);
      doc.text('Total Amount', 450, y + 10, { align: 'right', width: 90 });
      doc.moveTo(40, y + 24).lineTo(555, y + 24).stroke('#cbd5e1');

      doc.font('Helvetica').fontSize(9).fillColor('#0f172a');
      doc.text(`Premium Sri Lankan Commodity Trade Consignment\nRef: ${transaction.reference} (${transaction.incoterm || 'FOB Colombo'})`, 50, y + 32, { width: 200 });
      doc.text(transaction.hsCode || '0902.40.00', 260, y + 32);
      doc.text('LKR / USD ($)', 350, y + 32);
      doc.font('Helvetica-Bold').text(`Rs. ${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}\n($${usdEquiv})`, 450, y + 32, { align: 'right', width: 90 });

      doc.moveTo(40, y + 80).lineTo(555, y + 80).stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a');
      doc.text('SETTLEMENT TERMS: Commercial Bank of Ceylon PLC / Hatton National Bank Trade Services', 50, y + 92);
      y += 135;
    }

    // --- Notes Section ---
    if (transaction.notes) {
      doc.rect(40, y, 515, 45).fill('#f8fafc').stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#475569').text('OPERATIONAL NOTES & SPECIAL INSTRUCTIONS:', 50, y + 6);
      doc.font('Helvetica').fontSize(8.5).fillColor('#1e293b').text(transaction.notes, 50, y + 20, { width: 495 });
      y += 55;
    }

    // --- Signatures & Official Stamp ---
    y = Math.max(y + 10, 640);
    doc.rect(40, y, 515, 80).stroke('#e2e8f0');

    // Official Seal box
    doc.rect(60, y + 10, 110, 60).dash(2, { space: 2 }).stroke('#94a3b8');
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#94a3b8').text('SRI LANKA CUSTOMS\n& CHAMBER STAMP', 60, y + 28, { align: 'center', width: 110 });
    doc.undash();

    // Signatures
    doc.font('Helvetica').fontSize(8.5).fillColor('#475569');
    doc.text('Prepared by: Operations Desk (BMS)', 200, y + 20);
    doc.text('Certified by: Department of Commerce / SLC', 200, y + 45);

    doc.text('_______________________________', 380, y + 40);
    doc.font('Helvetica-Bold').fillColor('#0f172a').text('Authorized Signatory & Seal', 380, y + 55, { align: 'center', width: 150 });

    // --- Footer ---
    doc.fontSize(7.5).fillColor('#64748b').text(
      `Generated by BM for SME (Sri Lanka Trade Operations System) on ${new Date().toLocaleString()} | Official Trade Record`,
      40,
      760,
      { align: 'center', width: 515 }
    );

    doc.end();
    stream.on('finish', () => resolve({ fileName, filePath }));
    stream.on('error', reject);
  });
}

module.exports = { generateTradeDocument, UPLOAD_DIR };
