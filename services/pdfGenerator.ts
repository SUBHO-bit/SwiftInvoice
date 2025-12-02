import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice } from '../types';

export const generatePDF = (invoice: Invoice) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Colors
  const primaryColor = '#1A73E8';
  const secondaryColor = '#0D1B2A';

  // Header
  doc.setFontSize(24);
  doc.setTextColor(primaryColor);
  doc.text('INVOICE', pageWidth - 20, 20, { align: 'right' });

  doc.setFontSize(10);
  doc.setTextColor(secondaryColor);
  doc.text(`#${invoice.number}`, pageWidth - 20, 28, { align: 'right' });
  doc.text(`Date: ${invoice.date}`, pageWidth - 20, 34, { align: 'right' });

  // Business Details
  doc.setFontSize(12);
  doc.setTextColor(secondaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.business.name || 'Your Business', 20, 20);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor('#555555');
  let yPos = 26;
  if (invoice.business.address) {
    doc.text(invoice.business.address, 20, yPos);
    yPos += 6;
  }
  if (invoice.business.email) {
    doc.text(invoice.business.email, 20, yPos);
    yPos += 6;
  }
  if (invoice.business.phone) {
    doc.text(invoice.business.phone, 20, yPos);
  }

  // Bill To
  yPos = 55;
  doc.setFontSize(11);
  doc.setTextColor('#999999');
  doc.text('Bill To:', 20, yPos);
  
  doc.setFontSize(12);
  doc.setTextColor(secondaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text(invoice.client.name || 'Client Name', 20, yPos + 6);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor('#555555');
  if (invoice.client.address) {
    doc.text(invoice.client.address, 20, yPos + 12);
  }
  if (invoice.client.email) {
    doc.text(invoice.client.email, 20, yPos + 18);
  }

  // Items Table
  const tableColumn = ["Item", "Quantity", "Price", "Total"];
  const tableRows: any[] = [];

  invoice.items.forEach(item => {
    const itemData = [
      item.name,
      item.quantity.toString(),
      `${invoice.currency}${item.price.toFixed(2)}`,
      `${invoice.currency}${(item.quantity * item.price).toFixed(2)}`,
    ];
    tableRows.push(itemData);
  });

  autoTable(doc, {
    startY: 85,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: primaryColor, textColor: '#FFFFFF' },
    styles: { fontSize: 10, cellPadding: 4 },
  });

  // Totals
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  
  doc.text(`Subtotal:`, pageWidth - 60, finalY);
  doc.text(`${invoice.currency}${invoice.subtotal.toFixed(2)}`, pageWidth - 20, finalY, { align: 'right' });
  
  doc.text(`Tax (${invoice.taxRate}%):`, pageWidth - 60, finalY + 7);
  doc.text(`${invoice.currency}${invoice.taxAmount.toFixed(2)}`, pageWidth - 20, finalY + 7, { align: 'right' });
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(primaryColor);
  doc.text(`Grand Total:`, pageWidth - 60, finalY + 16);
  doc.text(`${invoice.currency}${invoice.total.toFixed(2)}`, pageWidth - 20, finalY + 16, { align: 'right' });

  // Footer
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor('#AAAAAA');
  doc.text('Thank you for your business!', pageWidth / 2, 280, { align: 'center' });

  // Save
  doc.save(`Invoice-${invoice.number}.pdf`);
};