const Transaction = require('../models/Transaction');
const Settings = require('../models/Settings');
const { generatePDFReport, generateReceipt } = require('../utils/pdfGenerator');
const { generateCSV } = require('../utils/csvGenerator');
const fs = require('fs');

/**
 * @desc    Get dashboard summary
 * @route   GET /api/reports/summary
 * @access  Private
 */
exports.getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Default to today
    let start = new Date();
    start.setHours(0, 0, 0, 0);
    let end = new Date();
    end.setHours(23, 59, 59, 999);

    if (startDate) start = new Date(startDate);
    if (endDate) end = new Date(endDate);

    // Get transactions
    const transactions = await Transaction.find({
      date: { $gte: start, $lte: end },
      status: 'completed'
    }).populate('items.service', 'name category');

    // Calculate metrics
    const totalTransactions = transactions.length;
    const totalRevenue = transactions.reduce((sum, txn) => sum + txn.total, 0);
    const totalServices = transactions.reduce((sum, txn) => sum + txn.items.length, 0);
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Payment methods breakdown
    const paymentMethods = {};
    transactions.forEach(txn => {
      paymentMethods[txn.paymentMethod] = (paymentMethods[txn.paymentMethod] || 0) + txn.total;
    });

    // Service usage statistics
    const serviceStats = {};
    transactions.forEach(txn => {
      txn.items.forEach(item => {
        if (!serviceStats[item.serviceName]) {
          serviceStats[item.serviceName] = {
            name: item.serviceName,
            count: 0,
            revenue: 0
          };
        }
        serviceStats[item.serviceName].count += item.quantity;
        serviceStats[item.serviceName].revenue += item.amount;
      });
    });

    const topServices = Object.values(serviceStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Today's stats
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayTransactions = await Transaction.find({
      date: { $gte: todayStart, $lte: todayEnd },
      status: 'completed'
    });

    const todayRevenue = todayTransactions.reduce((sum, txn) => sum + txn.total, 0);

    // Monthly stats
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyTransactions = await Transaction.find({
      date: { $gte: monthStart },
      status: 'completed'
    });

    const monthlyRevenue = monthlyTransactions.reduce((sum, txn) => sum + txn.total, 0);

    res.status(200).json({
      success: true,
      summary: {
        period: {
          start: start.toISOString(),
          end: end.toISOString()
        },
        totalTransactions,
        totalRevenue,
        totalServices,
        averageTransaction,
        todayRevenue,
        monthlyRevenue,
        paymentMethods,
        topServices
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get daily report
 * @route   GET /api/reports/daily
 * @access  Private
 */
exports.getDailyReport = async (req, res, next) => {
  try {
    const { date } = req.query;
    
    let targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const transactions = await Transaction.find({
      date: { $gte: startOfDay, $lte: endOfDay }
    })
      .populate('createdBy', 'name')
      .populate('items.service', 'name category')
      .sort({ date: -1 });

    const totalRevenue = transactions.reduce((sum, txn) => sum + txn.total, 0);
    const totalDiscount = transactions.reduce((sum, txn) => sum + txn.discount, 0);

    res.status(200).json({
      success: true,
      date: targetDate.toISOString(),
      count: transactions.length,
      totalRevenue,
      totalDiscount,
      transactions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export transactions to PDF
 * @route   GET /api/reports/export/pdf
 * @access  Private
 */
exports.exportPDF = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    let start = new Date();
    start.setHours(0, 0, 0, 0);
    let end = new Date();
    end.setHours(23, 59, 59, 999);

    if (startDate) start = new Date(startDate);
    if (endDate) end = new Date(endDate);

    const transactions = await Transaction.find({
      date: { $gte: start, $lte: end },
      status: 'completed'
    })
      .populate('createdBy', 'name')
      .populate('items.service', 'name')
      .sort({ date: -1 });

    // Calculate summary
    const totalTransactions = transactions.length;
    const totalRevenue = transactions.reduce((sum, txn) => sum + txn.total, 0);
    const totalServices = transactions.reduce((sum, txn) => sum + txn.items.length, 0);
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Service stats
    const serviceStats = {};
    transactions.forEach(txn => {
      txn.items.forEach(item => {
        if (!serviceStats[item.serviceName]) {
          serviceStats[item.serviceName] = { name: item.serviceName, count: 0, revenue: 0 };
        }
        serviceStats[item.serviceName].count += item.quantity;
        serviceStats[item.serviceName].revenue += item.amount;
      });
    });

    const topServices = Object.values(serviceStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const settings = await Settings.getSettings();

    const data = {
      totalTransactions,
      totalRevenue,
      totalServices,
      averageTransaction,
      topServices,
      transactions
    };

    const dateRange = {
      start: start.toLocaleDateString(),
      end: end.toLocaleDateString()
    };

    const pdfBuffer = await generatePDFReport(data, settings, dateRange);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report_${Date.now()}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export transactions to CSV
 * @route   GET /api/reports/export/csv
 * @access  Private
 */
exports.exportCSV = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    let start = new Date();
    start.setHours(0, 0, 0, 0);
    let end = new Date();
    end.setHours(23, 59, 59, 999);

    if (startDate) start = new Date(startDate);
    if (endDate) end = new Date(endDate);

    const transactions = await Transaction.find({
      date: { $gte: start, $lte: end }
    })
      .populate('createdBy', 'name')
      .sort({ date: -1 });

    const settings = await Settings.getSettings();

    const { filepath, filename } = await generateCSV(transactions, settings);

    res.download(filepath, filename, (err) => {
      if (err) {
        next(err);
      }
      // Clean up file after download
      fs.unlinkSync(filepath);
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate receipt for transaction
 * @route   GET /api/reports/receipt/:id
 * @access  Private
 */
exports.generateTransactionReceipt = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('createdBy', 'name');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const settings = await Settings.getSettings();

    const pdfBuffer = await generateReceipt(transaction, settings);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt_${transaction.transactionNumber}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get revenue trends (daily for last 30 days)
 * @route   GET /api/reports/trends
 * @access  Private
 */
exports.getRevenueTrends = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const transactions = await Transaction.find({
      date: { $gte: startDate, $lte: endDate },
      status: 'completed'
    });

    // Group by date
    const dailyData = {};
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateKey = d.toISOString().split('T')[0];
      dailyData[dateKey] = {
        date: dateKey,
        revenue: 0,
        transactions: 0,
        services: 0
      };
    }

    transactions.forEach(txn => {
      const dateKey = txn.date.toISOString().split('T')[0];
      if (dailyData[dateKey]) {
        dailyData[dateKey].revenue += txn.total;
        dailyData[dateKey].transactions += 1;
        dailyData[dateKey].services += txn.items.length;
      }
    });

    const trends = Object.values(dailyData).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    res.status(200).json({
      success: true,
      trends
    });
  } catch (error) {
    next(error);
  }
};