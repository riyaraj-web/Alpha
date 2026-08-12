/**
 * Utility functions
 */

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function calculateCoins(amount: number): number {
  return Math.floor(amount / 100);
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export const CATEGORIES = [
  'groceries',
  'dining',
  'transport',
  'shopping',
  'utilities',
  'entertainment',
  'healthcare',
  'education',
  'travel',
  'other',
] as const;

export const STATUSES = ['completed', 'pending', 'failed'] as const;

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    groceries: '#22c55e',
    dining: '#f59e0b',
    transport: '#3b82f6',
    shopping: '#ec4899',
    utilities: '#8b5cf6',
    entertainment: '#f97316',
    healthcare: '#14b8a6',
    education: '#6366f1',
    travel: '#06b6d4',
    other: '#6b7280',
  };
  return colors[category] || colors.other;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    completed: 'var(--color-success-600)',
    pending: 'var(--color-warning-600)',
    failed: 'var(--color-error-600)',
  };
  return colors[status] || 'var(--color-neutral-600)';
}
