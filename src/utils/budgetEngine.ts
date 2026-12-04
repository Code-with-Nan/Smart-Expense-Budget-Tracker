import {
  BudgetAlert,
  CategoryReportItem,
  EXPENSE_CATEGORIES,
  extractYearMonth,
  getCurrentYearMonth,
  MonthlyReportSummary,
  Transaction,
} from '../types/expense';

export function categoryBudgetKey(month: string, category: string): string {
  return `${month}_${category.trim().toLowerCase()}`;
}

export function getMonthlyExpense(
  transactions: Transaction[],
  month: string
): number {
  return transactions.reduce((sum, t) => {
    if (t.type === 'EXPENSE' && extractYearMonth(t.date) === month) {
      return sum + t.amount;
    }
    return sum;
  }, 0);
}

export function getMonthlyIncome(
  transactions: Transaction[],
  month: string
): number {
  return transactions.reduce((sum, t) => {
    if (t.type === 'INCOME' && extractYearMonth(t.date) === month) {
      return sum + t.amount;
    }
    return sum;
  }, 0);
}

export function getCategoryExpense(
  transactions: Transaction[],
  month: string,
  category: string
): number {
  const target = category.trim().toLowerCase();
  return transactions.reduce((sum, t) => {
    if (
      t.type === 'EXPENSE' &&
      extractYearMonth(t.date) === month &&
      t.category.trim().toLowerCase() === target
    ) {
      return sum + t.amount;
    }
    return sum;
  }, 0);
}

export function checkBudgetAlerts(
  transactions: Transaction[],
  monthlyBudgets: Record<string, number>,
  categoryBudgets: Record<string, number>,
  date: string,
  category: string
): BudgetAlert[] {
  const month = extractYearMonth(date);
  const alerts: BudgetAlert[] = [];

  if (Object.prototype.hasOwnProperty.call(monthlyBudgets, month)) {
    const budget = monthlyBudgets[month];
    const spent = getMonthlyExpense(transactions, month);
    if (budget > 0) {
      const percentage = (spent / budget) * 100;
      if (spent >= budget) {
        alerts.push({
          id: `monthly_${month}`,
          scope: 'monthly',
          month,
          severity: 'exceeded',
          spent,
          limit: budget,
          percentage,
          message: 'Monthly budget exceeded.',
        });
      } else if (spent >= budget * 0.8) {
        alerts.push({
          id: `monthly_${month}`,
          scope: 'monthly',
          month,
          severity: 'warning',
          spent,
          limit: budget,
          percentage,
          message: '80% of monthly budget used.',
        });
      }
    }
  }

  const key = categoryBudgetKey(month, category);
  if (Object.prototype.hasOwnProperty.call(categoryBudgets, key)) {
    const limit = categoryBudgets[key];
    const spent = getCategoryExpense(transactions, month, category);
    if (limit > 0) {
      const percentage = (spent / limit) * 100;
      if (spent >= limit) {
        alerts.push({
          id: key,
          scope: 'category',
          category,
          month,
          severity: 'exceeded',
          spent,
          limit,
          percentage,
          message: `${category} budget exceeded.`,
        });
      } else if (spent >= limit * 0.8) {
        alerts.push({
          id: key,
          scope: 'category',
          category,
          month,
          severity: 'warning',
          spent,
          limit,
          percentage,
          message: `80% of ${category} budget used.`,
        });
      }
    }
  }

  return alerts;
}

export function getMonthAlerts(
  transactions: Transaction[],
  monthlyBudgets: Record<string, number>,
  categoryBudgets: Record<string, number>,
  month: string
): BudgetAlert[] {
  const alerts: BudgetAlert[] = [];

  const monthlyLimit = monthlyBudgets[month];
  if (monthlyLimit && monthlyLimit > 0) {
    const spent = getMonthlyExpense(transactions, month);
    const percentage = (spent / monthlyLimit) * 100;
    if (spent >= monthlyLimit) {
      alerts.push({
        id: `monthly_${month}`,
        scope: 'monthly',
        month,
        severity: 'exceeded',
        spent,
        limit: monthlyLimit,
        percentage,
        message: 'Monthly budget exceeded.',
      });
    } else if (spent >= monthlyLimit * 0.8) {
      alerts.push({
        id: `monthly_${month}`,
        scope: 'monthly',
        month,
        severity: 'warning',
        spent,
        limit: monthlyLimit,
        percentage,
        message: '80% of monthly budget used.',
      });
    }
  }

  for (const cat of EXPENSE_CATEGORIES) {
    const key = categoryBudgetKey(month, cat);
    const limit = categoryBudgets[key];
    if (limit && limit > 0) {
      const spent = getCategoryExpense(transactions, month, cat);
      const percentage = (spent / limit) * 100;
      if (spent >= limit) {
        alerts.push({
          id: key,
          scope: 'category',
          category: cat,
          month,
          severity: 'exceeded',
          spent,
          limit,
          percentage,
          message: `${cat} budget exceeded.`,
        });
      } else if (spent >= limit * 0.8) {
        alerts.push({
          id: key,
          scope: 'category',
          category: cat,
          month,
          severity: 'warning',
          spent,
          limit,
          percentage,
          message: `80% of ${cat} budget used.`,
        });
      }
    }
  }

  return alerts;
}

export function buildMonthlyReport(
  transactions: Transaction[],
  monthlyBudgets: Record<string, number>,
  month: string
): MonthlyReportSummary {
  const totalIncome = getMonthlyIncome(transactions, month);
  const totalExpense = getMonthlyExpense(transactions, month);
  const savings = totalIncome - totalExpense;
  const hasBudget = Object.prototype.hasOwnProperty.call(monthlyBudgets, month);
  const monthlyBudget = hasBudget ? monthlyBudgets[month] : null;
  const remainingBudget =
    monthlyBudget !== null ? monthlyBudget - totalExpense : null;
  const budgetUtilization =
    monthlyBudget !== null && monthlyBudget > 0
      ? (totalExpense / monthlyBudget) * 100
      : null;

  return {
    month,
    totalIncome,
    totalExpense,
    savings,
    monthlyBudget,
    remainingBudget,
    budgetUtilization,
  };
}

export function buildCategoryReport(
  transactions: Transaction[],
  categoryBudgets: Record<string, number>,
  month: string
): CategoryReportItem[] {
  const totalExpense = getMonthlyExpense(transactions, month);

  return EXPENSE_CATEGORIES.map((category) => {
    const spent = getCategoryExpense(transactions, month, category);
    const key = categoryBudgetKey(month, category);
    const hasBudget = Object.prototype.hasOwnProperty.call(categoryBudgets, key);
    const budgetLimit = hasBudget ? categoryBudgets[key] : null;
    const remaining = budgetLimit !== null ? budgetLimit - spent : null;
    const utilization =
      budgetLimit !== null && budgetLimit > 0 ? (spent / budgetLimit) * 100 : null;
    const shareOfExpense = totalExpense > 0 ? (spent / totalExpense) * 100 : 0;

    let status: CategoryReportItem['status'] = 'unbudgeted';
    if (budgetLimit !== null && budgetLimit > 0) {
      if (spent >= budgetLimit) status = 'exceeded';
      else if (spent >= budgetLimit * 0.8) status = 'warning';
      else status = 'nominal';
    }

    return {
      category,
      spent,
      budgetLimit,
      remaining,
      shareOfExpense,
      utilization,
      status,
    };
  });
}

export function createInitialSampleState(): {
  transactions: Transaction[];
  monthlyBudgets: Record<string, number>;
  categoryBudgets: Record<string, number>;
  nextId: number;
} {
  const ym = getCurrentYearMonth();
  const sampleTransactions: Transaction[] = [
    {
      id: 1,
      type: 'INCOME',
      category: 'Income',
      description: 'Monthly Salary Credit',
      amount: 85000,
      date: `${ym}-01`,
    },
    {
      id: 2,
      type: 'EXPENSE',
      category: 'Bills',
      description: 'Apartment Rent & Maintenance',
      amount: 18500,
      date: `${ym}-02`,
    },
    {
      id: 3,
      type: 'EXPENSE',
      category: 'Food',
      description: 'Weekly Fresh Groceries',
      amount: 4250,
      date: `${ym}-03`,
    },
    {
      id: 4,
      type: 'EXPENSE',
      category: 'Transport',
      description: 'Metro Pass & Cab Commute',
      amount: 2100,
      date: `${ym}-03`,
    },
    {
      id: 5,
      type: 'INCOME',
      category: 'Income',
      description: 'UI Consulting Retainer',
      amount: 15000,
      date: `${ym}-04`,
    },
    {
      id: 6,
      type: 'EXPENSE',
      category: 'Education',
      description: 'Technical Books & Courseware',
      amount: 3400,
      date: `${ym}-04`,
    },
    {
      id: 7,
      type: 'EXPENSE',
      category: 'Food',
      description: 'Team Lunch & Coffee',
      amount: 2650,
      date: `${ym}-04`,
    },
    {
      id: 8,
      type: 'EXPENSE',
      category: 'Medical',
      description: 'Pharmacy & Annual Checkup',
      amount: 1950,
      date: `${ym}-04`,
    },
  ];

  return {
    transactions: sampleTransactions,
    monthlyBudgets: {
      [ym]: 45000,
    },
    categoryBudgets: {
      [categoryBudgetKey(ym, 'Food')]: 8000,
      [categoryBudgetKey(ym, 'Bills')]: 20000,
      [categoryBudgetKey(ym, 'Transport')]: 4000,
      [categoryBudgetKey(ym, 'Shopping')]: 6000,
    },
    nextId: 9,
  };
}

export function exportTransactionsToCSV(transactions: Transaction[]): string {
  const header = ['ID', 'Type', 'Category', 'Description', 'Amount (INR)', 'Date'];
  const rows = transactions.map((t) => [
    String(t.id),
    t.type,
    `"${t.category.replace(/"/g, '""')}"`,
    `"${t.description.replace(/"/g, '""')}"`,
    t.amount.toFixed(2),
    t.date,
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
