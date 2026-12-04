import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import {
  BudgetAlert,
  EXPENSE_CATEGORIES,
  extractYearMonth,
  formatINR,
  getTodayDate,
  Transaction,
  TransactionType,
} from '../types/expense';
import { checkBudgetAlerts } from '../utils/budgetEngine';

interface AddTransactionModalProps {
  isOpen: boolean;
  initialType?: TransactionType;
  transactions: Transaction[];
  monthlyBudgets: Record<string, number>;
  categoryBudgets: Record<string, number>;
  onClose: () => void;
  onAddIncome: (payload: {
    amount: number;
    description: string;
    date?: string;
  }) => { ok: true; alerts: BudgetAlert[] } | { ok: false; error: string };
  onAddExpense: (payload: {
    amount: number;
    category: string;
    description: string;
    date: string;
  }) => { ok: true; alerts: BudgetAlert[] } | { ok: false; error: string };
}

export function AddTransactionModal({
  isOpen,
  initialType = 'EXPENSE',
  transactions,
  monthlyBudgets,
  categoryBudgets,
  onClose,
  onAddIncome,
  onAddExpense,
}: AddTransactionModalProps) {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setType(initialType);
      setAmountStr('');
      setCategory(EXPENSE_CATEGORIES[0]);
      setDescription('');
      setDate(getTodayDate());
      setError(null);
    }
  }, [isOpen, initialType]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const previewAlerts = useMemo(() => {
    if (type !== 'EXPENSE') return [];
    const numeric = Number(amountStr);
    if (!Number.isFinite(numeric) || numeric <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return [];
    }
    const simulated: Transaction[] = [
      ...transactions,
      {
        id: -1,
        type: 'EXPENSE',
        category,
        description: description || 'Preview',
        amount: numeric,
        date,
      },
    ];
    return checkBudgetAlerts(
      simulated,
      monthlyBudgets,
      categoryBudgets,
      date,
      category
    );
  }, [
    type,
    amountStr,
    category,
    description,
    date,
    transactions,
    monthlyBudgets,
    categoryBudgets,
  ]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amount = Number(amountStr);

    if (type === 'INCOME') {
      const res = onAddIncome({ amount, description, date });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onClose();
    } else {
      const res = onAddExpense({ amount, category, description, date });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onClose();
    }
  };

  const monthKey = /^\d{4}-\d{2}-\d{2}$/.test(date) ? extractYearMonth(date) : '';
  const hasAnyBudgetForPreview =
    monthKey &&
    (Object.prototype.hasOwnProperty.call(monthlyBudgets, monthKey) ||
      Object.prototype.hasOwnProperty.call(
        categoryBudgets,
        `${monthKey}_${category.toLowerCase()}`
      ));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-tx-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="add-tx-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            Record Transaction
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setType('EXPENSE');
                setError(null);
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                type === 'EXPENSE'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Add Expense
            </button>
            <button
              type="button"
              onClick={() => {
                setType('INCOME');
                setError(null);
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                type === 'INCOME'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Add Income
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-amount"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Amount (INR)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-sm text-slate-500">
                  ₹
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  autoFocus
                  placeholder="0.00"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-8 font-mono text-sm text-slate-900 tabular-nums transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          {type === 'EXPENSE' && (
            <div>
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Category
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {EXPENSE_CATEGORIES.map((cat) => {
                  const selected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="tx-description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <input
              id="tx-description"
              type="text"
              required
              maxLength={80}
              placeholder={
                type === 'INCOME'
                  ? 'e.g., Monthly Salary, Freelance Invoice'
                  : 'e.g., Weekly Groceries, Metro Recharge'
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          {type === 'EXPENSE' && previewAlerts.length > 0 && (
            <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5">
              {previewAlerts.map((alert) => {
                const isExceeded = alert.severity === 'exceeded';
                return (
                  <div
                    key={alert.id}
                    className={`flex items-start gap-2.5 text-xs ${
                      isExceeded ? 'text-red-700' : 'text-amber-800'
                    }`}
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="flex-1">
                      <span className="font-semibold">
                        {isExceeded ? 'Warning: ' : 'Alert: '}
                        {alert.message}
                      </span>{' '}
                      <span className="font-mono tabular-nums">
                        ({formatINR(alert.spent)} / {formatINR(alert.limit)} ·{' '}
                        {alert.percentage.toFixed(0)}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {type === 'EXPENSE' &&
            previewAlerts.length === 0 &&
            Number(amountStr) > 0 &&
            hasAnyBudgetForPreview && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Within configured monthly and category budgets.</span>
              </div>
            )}

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {type === 'INCOME' ? 'Save Income' : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
