const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generate PDF report for transactions
 */
exports.generatePDFReport = (data, settings, dateRange) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      // Collect PDF data
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20)
         .text(settings.businessName || 'Business Center', { align: 'center' })
         .fontSize(10)
         .text(settings.businessAddress || '', { align: 'center' })
         .text(`${settings.businessPhone || ''} | ${settings.businessEmail || ''}`, { align: 'center' })
         .moveDown();

      // Title
      doc.fontSize(16)
         .text('Transaction Report', { align: 'center', underline: true })
         .fontSize(10)
         .text(`Period: ${dateRange.start} to ${dateRange.end}`, { align: 'center' })
         .moveDown();

      // Summary section
      doc.fontSize(14)
         .text('Summary', { underline: true })
         .moveDown(0.5);

      doc.fontSize(10);
      const summary = [
        { label: 'Total Transactions:', value: data.totalTransactions },
        { label: 'Total Revenue:', value: `${settings.currency}${data.totalRevenue.toLocaleString()}` },
        { label: 'Total Services Rendered:', value: data.totalServices },
        { label: 'Average Transaction:', value: `${settings.currency}${data.averageTransaction.toLocaleString()}` }
      ];

      summary.forEach(item => {
        doc.text(`${item.label} ${item.value}`, { continued: false });
      });

      doc.moveDown();

      // Top Services section
      if (data.topServices && data.topServices.length > 0) {
        doc.fontSize(14)
           .text('Top Services', { underline: true })
           .moveDown(0.5);

        doc.fontSize(10);
        data.topServices.forEach((service, index) => {
          doc.text(`${index + 1}. ${service.name} - ${service.count} times (${settings.currency}${service.revenue.toLocaleString()})`);
        });

        doc.moveDown();
      }

      // Transactions table
      if (data.transactions && data.transactions.length > 0) {
        doc.fontSize(14)
           .text('Transactions', { underline: true })
           .moveDown(0.5);

        // Table headers
        doc.fontSize(9);
        const tableTop = doc.y;
        const col1 = 50;
        const col2 = 150;
        const col3 = 280;
        const col4 = 380;
        const col5 = 480;

        doc.text('Date', col1, tableTop, { width: 100 })
           .text('Transaction #', col2, tableTop, { width: 130 })
           .text('Services', col3, tableTop, { width: 100 })
           .text('Method', col4, tableTop, { width: 100 })
           .text('Amount', col5, tableTop, { width: 100 });

        doc.moveDown(0.5);
        doc.moveTo(col1, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.3);

        // Table rows
        data.transactions.slice(0, 50).forEach(txn => { // Limit to 50 transactions
          const y = doc.y;
          const date = new Date(txn.date).toLocaleDateString();
          
          doc.text(date, col1, y, { width: 100 })
             .text(txn.transactionNumber, col2, y, { width: 130 })
             .text(txn.items.length.toString(), col3, y, { width: 100 })
             .text(txn.paymentMethod, col4, y, { width: 100 })
             .text(`${settings.currency}${txn.total.toLocaleString()}`, col5, y, { width: 100 });

          doc.moveDown(0.8);
        });

        if (data.transactions.length > 50) {
          doc.moveDown()
             .fontSize(8)
             .text(`... and ${data.transactions.length - 50} more transactions`, { align: 'center', italics: true });
        }
      }

      // Footer
      doc.moveDown(2);
      doc.fontSize(8)
         .text(`Generated on ${new Date().toLocaleString()}`, { align: 'center' })
         .text(settings.receiptFooter || '', { align: 'center' });

      // Finalize PDF
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Generate PDF receipt for a single transaction
 */
exports.generateReceipt = (transaction, settings) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A5', margin: 50 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(18)
         .text(settings.businessName || 'Business Center', { align: 'center' })
         .fontSize(10)
         .text(settings.businessAddress || '', { align: 'center' })
         .text(`${settings.businessPhone || ''} | ${settings.businessEmail || ''}`, { align: 'center' })
         .moveDown();

      // Receipt title
      doc.fontSize(16)
         .text('RECEIPT', { align: 'center', underline: true })
         .moveDown();

      // Transaction details
      doc.fontSize(10);
      doc.text(`Transaction #: ${transaction.transactionNumber}`)
         .text(`Date: ${new Date(transaction.date).toLocaleString()}`)
         .text(`Staff: ${transaction.createdBy?.name || 'N/A'}`)
         .text(`Payment: ${transaction.paymentMethod.toUpperCase()}`)
         .moveDown();

      if (transaction.customerName) {
        doc.text(`Customer: ${transaction.customerName}`)
           .moveDown();
      }

      // Items table
      doc.fontSize(12).text('Services', { underline: true }).moveDown(0.5);
      doc.fontSize(10);

      transaction.items.forEach(item => {
        doc.text(`${item.serviceName}`, { continued: true })
           .text(`${item.quantity} × ${settings.currency}${item.pricePerUnit}`, { align: 'right' });
        doc.text(``, { continued: true })
           .text(`${settings.currency}${item.amount.toLocaleString()}`, { align: 'right' });
        doc.moveDown(0.3);
      });

      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(350, doc.y).stroke();
      doc.moveDown(0.5);

      // Totals
      doc.text(`Subtotal:`, { continued: true })
         .text(`${settings.currency}${transaction.subtotal.toLocaleString()}`, { align: 'right' });

      if (transaction.discount > 0) {
        doc.text(`Discount:`, { continued: true })
           .text(`-${settings.currency}${transaction.discount.toLocaleString()}`, { align: 'right' });
      }

      doc.fontSize(12)
         .text(`Total:`, { continued: true })
         .text(`${settings.currency}${transaction.total.toLocaleString()}`, { align: 'right' });

      // Footer
      doc.moveDown(2);
      doc.fontSize(10)
         .text(settings.receiptFooter || 'Thank you for your patronage!', { align: 'center' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};
