const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const path = require('path');
const fs = require('fs');

/**
 * Generate CSV export for transactions
 */
exports.generateCSV = async (transactions, settings) => {
  try {
    // Create exports directory if it doesn't exist
    const exportsDir = path.join(__dirname, '..', 'exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }

    const filename = `transactions_${Date.now()}.csv`;
    const filepath = path.join(exportsDir, filename);

    const csvWriter = createCsvWriter({
      path: filepath,
      header: [
        { id: 'transactionNumber', title: 'Transaction Number' },
        { id: 'date', title: 'Date' },
        { id: 'customerName', title: 'Customer Name' },
        { id: 'services', title: 'Services' },
        { id: 'quantities', title: 'Quantities' },
        { id: 'subtotal', title: 'Subtotal' },
        { id: 'discount', title: 'Discount' },
        { id: 'total', title: 'Total' },
        { id: 'paymentMethod', title: 'Payment Method' },
        { id: 'staff', title: 'Staff' }
      ]
    });

    // Format data for CSV
    const records = transactions.map(txn => ({
      transactionNumber: txn.transactionNumber,
      date: new Date(txn.date).toLocaleString(),
      customerName: txn.customerName || 'N/A',
      services: txn.items.map(item => item.serviceName).join('; '),
      quantities: txn.items.map(item => item.quantity).join('; '),
      subtotal: `${settings.currency}${txn.subtotal}`,
      discount: `${settings.currency}${txn.discount}`,
      total: `${settings.currency}${txn.total}`,
      paymentMethod: txn.paymentMethod,
      staff: txn.createdBy?.name || 'N/A'
    }));

    await csvWriter.writeRecords(records);

    return {
      filepath,
      filename
    };
  } catch (error) {
    throw new Error('CSV generation failed: ' + error.message);
  }
};

/**
 * Clean up old export files
 */
exports.cleanupExports = () => {
  const exportsDir = path.join(__dirname, '..', 'exports');
  
  if (fs.existsSync(exportsDir)) {
    const files = fs.readdirSync(exportsDir);
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours

    files.forEach(file => {
      const filepath = path.join(exportsDir, file);
      const stats = fs.statSync(filepath);
      const age = now - stats.mtimeMs;

      if (age > maxAge) {
        fs.unlinkSync(filepath);
        console.log(`Cleaned up old export: ${file}`);
      }
    });
  }
};
