import { format, formatDistance, formatRelative } from 'date-fns';

/**
 * Format date to readable string
 */
export const formatDate = (date, formatStr = 'PPP') => {
  if (!date) return '';
  return format(new Date(date), formatStr);
};

/**
 * Format date to time
 */
export const formatTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'p');
};

/**
 * Format date and time
 */
export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'PPP p');
};

/**
 * Format relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return '';
  return formatDistance(new Date(date), new Date(), { addSuffix: true });
};

/**
 * Get date range for filtering
 */
export const getDateRange = (range) => {
  const now = new Date();
  const startOfDay = new Date(now.setHours(0, 0, 0, 0));
  const endOfDay = new Date(now.setHours(23, 59, 59, 999));

  switch (range) {
    case 'today':
      return { startDate: startOfDay, endDate: endOfDay };
    
    case 'yesterday':
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      return {
        startDate: new Date(yesterday.setHours(0, 0, 0, 0)),
        endDate: new Date(yesterday.setHours(23, 59, 59, 999))
      };
    
    case 'week':
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - 7);
      return { startDate: weekStart, endDate: endOfDay };
    
    case 'month':
      const monthStart = new Date(now);
      monthStart.setMonth(monthStart.getMonth() - 1);
      return { startDate: monthStart, endDate: endOfDay };
    
    default:
      return { startDate: startOfDay, endDate: endOfDay };
  }
};
