// SaaS-industry-standard invoice template used across the product.
// - Logo top-left, "TAX INVOICE" + meta top-right
// - From / Bill To / Ship To three-column block
// - Line items table with intra-state (CGST+SGST) or inter-state (IGST) columns
// - Right-aligned totals with bold Grand Total
// - Payment details + notes + footer
//
// The same template renders both platform invoices (Sohyasa / ikverse.ai)
// and tenant company invoices — only the logo, seller block and accent
// colour change based on `seller_snapshot`.
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { InvoiceRecord, InvoiceAddress } from '@/types/invoice';
import ikverseLogoUrl from '@/assets/ikverse-logo-new.jpg';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

const addrLines = (a: InvoiceAddress): string[] => {
  const parts = [
    a.line1,
    a.line2,
    [a.city, a.state, a.pincode].filter(Boolean).join(', '),
    a.country || 'India',
  ].filter(Boolean) as string[];
  return parts;
};

async function loadLogoDataUrl(url: string): Promise<{ dataUrl: string; format: 'PNG' | 'JPEG' | 'SVG' } | null> {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const type = blob.type || '';
    let format: 'PNG' | 'JPEG' | 'SVG' = 'PNG';
    if (type.includes('svg')) format = 'SVG';
    else if (type.includes('jpeg') || type.includes('jpg')) format = 'JPEG';
    else if (type.includes('png')) format = 'PNG';

    // jsPDF cannot embed SVG natively — rasterize it to PNG via canvas
    if (format === 'SVG') {
      const svgText = await blob.text();
      const rasterized = await rasterizeSvgToPng(svgText, 520, 168);
      if (rasterized) return { dataUrl: rasterized, format: 'PNG' };
      return null;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onloadend = () => resolve(r.result as string);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
    return { dataUrl, format };
  } catch {
    return null;
  }
}

async function rasterizeSvgToPng(svgText: string, w: number, h: number): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const blob = new Blob([svgText], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) { URL.revokeObjectURL(url); resolve(null); return; }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    } catch { resolve(null); }
  });
}

// Brand accent: ikverse blue for platform invoices, neutral slate for tenants
function accentColor(inv: InvoiceRecord): [number, number, number] {
  if (!inv.seller_company_id) return [35, 100, 234]; // ikverse blue
  return [30, 41, 59]; // slate-800 for tenants
}

function statusBadge(inv: InvoiceRecord): { label: string; bg: [number, number, number]; fg: [number, number, number] } {
  switch (inv.status) {
    case 'paid': return { label: 'PAID', bg: [16, 185, 129], fg: [255, 255, 255] };
    case 'cancelled': return { label: 'CANCELLED', bg: [239, 68, 68], fg: [255, 255, 255] };
    case 'refunded': return { label: 'REFUNDED', bg: [148, 163, 184], fg: [255, 255, 255] };
    default: return { label: 'ISSUED', bg: [241, 245, 249], fg: [30, 41, 59] };
  }
}

export async function generateInvoicePdf(inv: InvoiceRecord): Promise<Blob> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 40;

  const seller = inv.seller_snapshot;
  const accent = accentColor(inv);

  // Thin accent bar at the very top
  doc.setFillColor(...accent);
  doc.rect(0, 0, pageW, 4, 'F');

  let y = margin + 6;

  // ---------- Header: logo (left) + invoice meta (right) ----------
  const logoSrc = seller.logo_url || ikverseLogoUrl;
  const logoData = await loadLogoDataUrl(logoSrc);
  if (logoData) {
    try {
      // New ikVerse logo is roughly square — render at 168x168 (3x previous size)
      const isPlatformLogo = !seller.logo_url;
      if (isPlatformLogo) {
        doc.addImage(logoData.dataUrl, logoData.format, margin, y - 60, 168, 168, undefined, 'FAST');
      } else {
        doc.addImage(logoData.dataUrl, logoData.format, margin, y, 140, 44, undefined, 'FAST');
      }
    } catch {
      // ignore
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...accent);
    doc.text(seller.brand_name || seller.legal_name, margin, y + 26);
  }

  // Right-aligned title + meta — give the meta block its own column
  // so the "Invoice No." label never collides with the long invoice number.
  const metaRightX = pageW - margin;
  const metaLabelX = pageW - margin - 160; // wider gutter prevents overlap

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('TAX INVOICE', metaRightX, y + 14, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Invoice No.', metaLabelX, y + 34);
  doc.text('Issue Date', metaLabelX, y + 48);
  if (inv.due_date) doc.text('Due Date', metaLabelX, y + 62);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(inv.invoice_number, metaRightX, y + 34, { align: 'right' });
  doc.text(inv.invoice_date, metaRightX, y + 48, { align: 'right' });
  if (inv.due_date) doc.text(inv.due_date, metaRightX, y + 62, { align: 'right' });

  // Status pill
  const badge = statusBadge(inv);
  const pillW = doc.getTextWidth(badge.label) + 14;
  const pillX = pageW - margin - pillW;
  const pillY = y + (inv.due_date ? 72 : 60);
  doc.setFillColor(...badge.bg);
  doc.roundedRect(pillX, pillY, pillW, 16, 8, 8, 'F');
  doc.setTextColor(...badge.fg);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(badge.label, pillX + pillW / 2, pillY + 11, { align: 'center' });

  y += 110;

  // Subtle separator
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageW - margin, y);
  y += 18;

  // ---------- From / Bill To / Ship To three columns ----------
  const colGap = 18;
  const colW = (pageW - margin * 2 - colGap * 2) / 3;
  const colTop = y;

  const drawColHeader = (label: string, x: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(label, x, y);
  };

  drawColHeader('FROM', margin);
  drawColHeader('BILL TO', margin + colW + colGap);
  drawColHeader('SHIP TO', margin + (colW + colGap) * 2);
  y += 12;

  // From
  let yFrom = y;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  const sellerNameLines = doc.splitTextToSize(seller.legal_name, colW);
  doc.text(sellerNameLines, margin, yFrom);
  yFrom += sellerNameLines.length * 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const sellerAddr = doc.splitTextToSize(seller.address || '', colW);
  doc.text(sellerAddr, margin, yFrom);
  yFrom += sellerAddr.length * 11;
  doc.text(`GSTIN: ${seller.gst_number}`, margin, yFrom); yFrom += 11;
  if (seller.pan_number) { doc.text(`PAN: ${seller.pan_number}`, margin, yFrom); yFrom += 11; }
  doc.text(seller.billing_email, margin, yFrom); yFrom += 11;

  // Bill To
  let yBill = y;
  const billX = margin + colW + colGap;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  const custNameLines = doc.splitTextToSize(inv.customer_name, colW);
  doc.text(custNameLines, billX, yBill);
  yBill += custNameLines.length * 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const billLines = addrLines(inv.billing_address);
  for (const ln of billLines) {
    const wrapped = doc.splitTextToSize(ln, colW);
    doc.text(wrapped, billX, yBill);
    yBill += wrapped.length * 11;
  }
  if (inv.customer_gstin) { doc.text(`GSTIN: ${inv.customer_gstin}`, billX, yBill); yBill += 11; }
  if (inv.customer_email) { doc.text(inv.customer_email, billX, yBill); yBill += 11; }

  // Ship To
  let yShip = y;
  const shipX = margin + (colW + colGap) * 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(custNameLines, shipX, yShip);
  yShip += custNameLines.length * 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const shipLines = addrLines(inv.shipping_address);
  for (const ln of shipLines) {
    const wrapped = doc.splitTextToSize(ln, colW);
    doc.text(wrapped, shipX, yShip);
    yShip += wrapped.length * 11;
  }

  y = Math.max(yFrom, yBill, yShip) + 16;

  // ---------- Line items table ----------
  const isIntra = inv.cgst_amount > 0 || inv.sgst_amount > 0;
  const headers = isIntra
    ? [['#', 'Description', 'HSN/SAC', 'Qty', 'Rate', 'Taxable', 'CGST', 'SGST', 'Total']]
    : [['#', 'Description', 'HSN/SAC', 'Qty', 'Rate', 'Taxable', 'IGST', 'Total']];

  const rows = inv.line_items.map((it, i) =>
    isIntra
      ? [
          String(i + 1), it.description, it.hsn_sac, String(it.qty),
          fmt(it.unit_price), fmt(it.taxable_amount),
          fmt(it.cgst), fmt(it.sgst), fmt(it.line_total),
        ]
      : [
          String(i + 1), it.description, it.hsn_sac, String(it.qty),
          fmt(it.unit_price), fmt(it.taxable_amount), fmt(it.igst), fmt(it.line_total),
        ]
  );

  autoTable(doc, {
    startY: y,
    head: headers,
    body: rows,
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 6, lineColor: [226, 232, 240], textColor: [30, 41, 59] },
    headStyles: { fillColor: accent, textColor: 255, fontSize: 8.5, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 22, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 50, halign: 'center' },
      3: { cellWidth: 30, halign: 'center' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
    },
    margin: { left: margin, right: margin, bottom: 60 },
  });

  // @ts-expect-error jspdf-autotable adds lastAutoTable
  y = (doc.lastAutoTable?.finalY || y) + 16;

  // Footer reserved area at the bottom of every page
  const footerReserve = 60; // footer text + divider + a little breathing room

  // Estimate height required for the payment+totals block so we can page-break
  // BEFORE drawing it (otherwise bank details / totals overflow the footer).
  const bank = (inv as unknown as { bank_account_details?: { bank: string; account_name: string; account_number: string; account_type: string; ifsc: string; branch: string } | null }).bank_account_details;
  const hasQr = !!(inv.payment_qr_data_url && inv.status !== 'paid');
  const hasBank = !!(bank && inv.status !== 'paid');

  const paymentHeight =
    14 /* PAYMENT label + first line */ +
    (inv.status === 'paid' ? 40 : 14) +
    (hasQr ? 110 : 0) +
    (hasBank ? 12 + 5 * 11 + 8 : 0);

  // Totals: subtotal + (discount?) + taxable + (cgst+sgst | igst) + (round?) + grand
  const totalsRows =
    1 + (inv.discount_amount > 0 ? 1 : 0) + 1 +
    (isIntra ? 2 : 1) + (inv.round_off !== 0 ? 1 : 0) + 1;
  const totalsHeight = totalsRows * 14 + 30; // divider + spacing

  const requiredHeight = Math.max(paymentHeight, totalsHeight);
  if (y + requiredHeight > pageH - footerReserve) {
    doc.addPage();
    y = margin + 6;
  }

  // ---------- Bottom row: payment info (left) + totals (right) ----------
  const totalsX = pageW - margin - 220;

  // Payment info block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('PAYMENT', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  if (inv.status === 'paid') {
    doc.text(`Paid via ${inv.payment_method || 'online'}`, margin, y + 14);
    if (inv.payment_reference) doc.text(`Ref: ${inv.payment_reference}`, margin, y + 26);
    if (inv.paid_at) doc.text(`Paid on ${new Date(inv.paid_at).toLocaleDateString('en-IN')}`, margin, y + 38);
  } else if (inv.due_date) {
    doc.text(`Payment due by ${inv.due_date}`, margin, y + 14);
  } else {
    doc.text('Payment due on receipt.', margin, y + 14);
  }

  // Embed payment QR (if accounts attached one) just below the payment text
  if (inv.payment_qr_data_url && inv.status !== 'paid') {
    try {
      const qrFormat = inv.payment_qr_data_url.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
      doc.addImage(inv.payment_qr_data_url, qrFormat, margin, y + 30, 90, 90);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Scan to pay', margin, y + 130);
    } catch {
      // ignore broken QR
    }
  }

  // Bank account details (when accounts user selected "Bank Account Details")
  if (bank && inv.status !== 'paid') {
    const bankY = y + (inv.payment_qr_data_url ? 145 : 30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('BANK ACCOUNT', margin, bankY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    const lines = [
      `Bank: ${bank.bank}`,
      `A/c Name: ${bank.account_name}`,
      `A/c No: ${bank.account_number}  (${bank.account_type})`,
      `IFSC: ${bank.ifsc}`,
      `Branch: ${bank.branch}`,
    ];
    lines.forEach((l, i) => doc.text(l, margin, bankY + 12 + i * 11));
  }

  // Totals block
  doc.setFontSize(9);
  let totalsY = y;
  const totalRow = (label: string, val: string, opts?: { bold?: boolean; accent?: boolean }) => {
    doc.setFont('helvetica', opts?.bold ? 'bold' : 'normal');
    doc.setTextColor(opts?.accent ? accent[0] : 30, opts?.accent ? accent[1] : 41, opts?.accent ? accent[2] : 59);
    doc.text(label, totalsX, totalsY);
    doc.text(`INR ${val}`, pageW - margin, totalsY, { align: 'right' });
    totalsY += 14;
  };

  totalRow('Subtotal', fmt(inv.subtotal));
  if (inv.discount_amount > 0) totalRow('Discount', `- ${fmt(inv.discount_amount)}`);
  totalRow('Taxable Value', fmt(inv.taxable_amount));
  if (isIntra) {
    totalRow('CGST', fmt(inv.cgst_amount));
    totalRow('SGST', fmt(inv.sgst_amount));
  } else {
    totalRow('IGST', fmt(inv.igst_amount));
  }
  if (inv.round_off !== 0) totalRow('Round Off', fmt(inv.round_off));

  // Divider — sits in clean whitespace below the last row
  totalsY += 4;
  doc.setDrawColor(...accent);
  doc.setLineWidth(0.8);
  doc.line(totalsX, totalsY, pageW - margin, totalsY);
  totalsY += 16;

  doc.setFontSize(11);
  totalRow('Grand Total', fmt(inv.total_amount), { bold: true, accent: true });

  const bankExtra = bank && inv.status !== 'paid' ? 80 : 0;
  const paymentBlockBottom = y + (inv.payment_qr_data_url && inv.status !== 'paid' ? 140 : 60) + bankExtra;
  y = Math.max(totalsY, paymentBlockBottom) + 10;

  // ---------- Notes ----------
  if (inv.notes) {
    const noteLines = doc.splitTextToSize(inv.notes, pageW - margin * 2);
    const notesHeight = 12 + noteLines.length * 11 + 6;
    if (y + notesHeight > pageH - footerReserve) {
      doc.addPage();
      y = margin + 6;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('NOTES', margin, y); y += 12;
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(71, 85, 105);
    doc.text(noteLines, margin, y);
    y += noteLines.length * 11 + 6;
  }

  // ---------- Footer (rendered on every page) ----------
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footerY = pageH - 40;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, footerY - 14, pageW - margin, footerY - 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${seller.legal_name}  •  GSTIN ${seller.gst_number}  •  ${seller.billing_email}`,
      pageW / 2, footerY - 4, { align: 'center' }
    );
    doc.text(
      `This is a computer-generated invoice and does not require a signature.  •  Page ${p} of ${totalPages}`,
      pageW / 2, footerY + 6, { align: 'center' }
    );
  }

  return doc.output('blob');
}

export async function downloadInvoicePdf(inv: InvoiceRecord) {
  const blob = await generateInvoicePdf(inv);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${inv.invoice_number.replace(/\//g, '-')}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
