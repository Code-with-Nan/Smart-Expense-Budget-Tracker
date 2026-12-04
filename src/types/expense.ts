export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Education',
  'Transport',
  'Medical',
  'Entertainment',
  'Bills',
  'Others',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: number;
  type: TransactionType;
  category: string;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export type AlertSeverity = 'warning' | 'exceeded';

export interface BudgetAlert {
  id: string;
  scope: 'monthly' | 'category';
  category?: string;
  month: string; // YYYY-MM
  severity: AlertSeverity;
  spent: number;
  limit: number;
  percentage: number;
  message: string;
}

export interface MonthlyReportSummary {
  month: string;
  totalIncome: number;
  totalExpense: number;
  savings: number;
  monthlyBudget: number | null;
  remainingBudget: number | null;
  budgetUtilization: number | null;
}

export interface CategoryReportItem {
  category: ExpenseCategory;
  spent: number;
  budgetLimit: number | null;
  remaining: number | null;
  shareOfExpense: number;
  utilization: number | null;
  status: 'nominal' | 'warning' | 'exceeded' | 'unbudgeted';
}

export type NavSection = 'overview' | 'transactions' | 'budgets' | 'categories';

export function getTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentYearMonth(): string {
  return getTodayDate().slice(0, 7);
}

export function extractYearMonth(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function formatINR(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return amount < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatYearMonthLabel(ym: string): string {
  const [yearStr, monthStr] = ym.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return ym;
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function isValidISODate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}
