/**
 * Format number as currency
 */
export const formatCurrency = (amount, currency = '₦') => {
  if (amount === null || amount === undefined) return `${currency}0`;
  return `${currency}${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`;
};

/**
 * Format number with commas
 */
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return Number(num).toLocaleString('en-US');
};

/**
 * Calculate percentage
 */
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return ((value / total) * 100).toFixed(1);
};

/**
 * Calculate discount amount
 */
export const calculateDiscount = (subtotal, discount, discountType) => {
  if (!discount || discount === 0) return 0;
  
  if (discountType === 'percentage') {
    return (subtotal * discount) / 100;
  }
  
  return discount;
};

/**
 * Generate random color for charts
 */
export const generateColor = (index) => {
  const colors = [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // yellow
    '#ef4444', // red
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#f97316', // orange
  ];
  return colors[index % colors.length];
};
