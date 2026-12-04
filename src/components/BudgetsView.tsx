import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  CategoryReportItem,
  EXPENSE_CATEGORIES,
  formatINR,
  formatYearMonthLabel,
  MonthlyReportSummary,
} from '../types/expense';

interface BudgetsViewProps {
  selectedMonth: string;
  report: MonthlyReportSummary;
  categoryReport: CategoryReportItem[];
  onSetMonthlyBudget: (
    month: string,
    budget: number
  ) => { ok: true } | { ok: false; error: string };
  onRemoveMonthlyBudget: (month: string) => void;
  onSetCategoryBudget: (
    month: string,
    category: string,
    budget: number
  ) => { ok: true } | { ok: false; error: string };
  onRemoveCategoryBudget: (month: string, category: string) => void;
}

export function BudgetsView({
  selectedMonth,
  report,
  categoryReport,
  onSetMonthlyBudget,
  onRemoveMonthlyBudget,
  onSetCategoryBudget,
  onRemoveCategoryBudget,
}: BudgetsViewProps) {
  const [monthlyInput, setMonthlyInput] = useState(
    report.monthlyBudget !== null ? String(report.monthlyBudget) : ''
  );
  const [monthlyMsg, setMonthlyMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [selectedCat, setSelectedCat] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [categoryInput, setCategoryInput] = useState('');
  const [categoryMsg, setCategoryMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setMonthlyInput(
      report.monthlyBudget !== null ? String(report.monthlyBudget) : ''
    );
    setMonthlyMsg(null);
  }, [selectedMonth, report.monthlyBudget]);

  useEffect(() => {
    const item = categoryReport.find((c) => c.category === selectedCat);
    setCategoryInput(
      item && item.budgetLimit !== null ? String(item.budgetLimit) : ''
    );
    setCategoryMsg(null);
  }, [selectedMonth, selectedCat, categoryReport]);

  const handleMonthlySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(monthlyInput);
    const res = onSetMonthlyBudget(selectedMonth, val);
    if (!res.ok) {
      setMonthlyMsg({ type: 'error', text: res.error });
    } else {
      setMonthlyMsg({
        type: 'success',
        text: `Monthly budget updated to ${formatINR(val)}.`,
      });
    }
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(categoryInput);
    const res = onSetCategoryBudget(selectedMonth, selectedCat, val);
    if (!res.ok) {
      setCategoryMsg({ type: 'error', text: res.error });
    } else {
      setCategoryMsg({
        type: 'success',
        text: `${selectedCat} budget updated to ${formatINR(val)}.`,
      });
    }
  };

  const monthlyStatus =
    report.monthlyBudget === null
      ? 'unbudgeted'
      : report.totalExpense >= report.monthlyBudget
      ? 'exceeded'
      : report.totalExpense >= report.monthlyBudget * 0.8
      ? 'warning'
      : 'nominal';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
          Budget Configuration
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Set spending caps for{' '}
          <span className="font-medium text-slate-700">
            {formatYearMonthLabel(selectedMonth)}
          </span>
          . Alerts trigger automatically at 80% usage and 100% exceedance.
        </p>
      </div>

      {/* Top Two-Column Forms */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Budget Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Monthly Budget Cap
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Applies across all expense categories for {selectedMonth}.
              </p>
            </div>
            {report.monthlyBudget !== null && (
              <button
                type="button"
                onClick={() => onRemoveMonthlyBudget(selectedMonth)}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Cap
              </button>
            )}
          </div>

          <form onSubmit={handleMonthlySubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="monthly-budget-input"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Monthly Limit (INR)
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-sm text-slate-500">
                    ₹
                  </span>
                  <input
                    id="monthly-budget-input"
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="e.g., 45000"
                    value={monthlyInput}
                    onChange={(e) => setMonthlyInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-8 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  Save Budget
                </button>
              </div>
            </div>

            {monthlyMsg && (
              <p
                className={`text-xs font-medium ${
                  monthlyMsg.type === 'error'
                    ? 'text-red-600'
                    : 'text-emerald-700'
                }`}
              >
                {monthlyMsg.text}
              </p>
            )}
          </form>

          {/* Live Status Summary */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Current Monthly Spend</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatINR(report.totalExpense)}
                {report.monthlyBudget !== null &&
                  ` / ${formatINR(report.monthlyBudget)}`}
              </span>
            </div>

            {report.monthlyBudget !== null && (
              <div className="mt-3 space-y-2">
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full transition-all duration-300 ${
                      monthlyStatus === 'exceeded'
                        ? 'bg-red-600'
                        : monthlyStatus === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-emerald-600'
                    }`}
                    style={{
                      width: `${Math.min(report.budgetUtilization ?? 0, 100)}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {monthlyStatus === 'exceeded' && (
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Warning: Monthly budget exceeded
                      </span>
                    )}
                    {monthlyStatus === 'warning' && (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Alert: 80% threshold reached
                      </span>
                    )}
                    {monthlyStatus === 'nominal' && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Nominal
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {report.remainingBudget !== null &&
                    report.remainingBudget >= 0
                      ? `${formatINR(report.remainingBudget)} left`
                      : `${formatINR(Math.abs(report.remainingBudget ?? 0))} over`}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Category Budget Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Category Budget Cap
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Assign targeted spending limits for individual expense categories.
          </p>

          <form onSubmit={handleCategorySubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="budget-category-select"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Category
                </label>
                <select
                  id="budget-category-select"
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="category-budget-input"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Category Limit (INR)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-sm text-slate-500">
                    ₹
                  </span>
                  <input
                    id="category-budget-input"
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="e.g., 8000"
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-8 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="text-xs">
                {categoryMsg && (
                  <span
                    className={`font-medium ${
                      categoryMsg.type === 'error'
                        ? 'text-red-600'
                        : 'text-emerald-700'
                    }`}
                  >
                    {categoryMsg.text}
                  </span>
                )}
              </div>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Save Category Budget
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Configured Category Caps Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Category Limits Overview ({selectedMonth})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                <th className="py-3 pr-3 pl-6">Category</th>
                <th className="px-3 py-3 text-right">Spent</th>
                <th className="px-3 py-3 text-right">Budget Limit</th>
                <th className="px-3 py-3 text-right">Remaining</th>
                <th className="px-3 py-3">Status</th>
                <th className="py-3 pr-6 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categoryReport.map((row) => (
                <tr
                  key={row.category}
                  className="h-11 transition-colors hover:bg-slate-50/70"
                >
                  <td className="py-2.5 pr-3 pl-6 font-medium text-slate-900">
                    {row.category}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-900 tabular-nums">
                    {formatINR(row.spent)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-700 tabular-nums">
                    {row.budgetLimit !== null ? formatINR(row.budgetLimit) : '—'}
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right font-mono tabular-nums ${
                      row.remaining !== null && row.remaining < 0
                        ? 'font-semibold text-red-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {row.remaining !== null ? formatINR(row.remaining) : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-xs font-medium whitespace-nowrap">
                    {row.status === 'exceeded' && (
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Exceeded ({row.utilization?.toFixed(0)}%)
                      </span>
                    )}
                    {row.status === 'warning' && (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        80% Alert ({row.utilization?.toFixed(0)}%)
                      </span>
                    )}
                    {row.status === 'nominal' && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Nominal ({row.utilization?.toFixed(0)}%)
                      </span>
                    )}
                    {row.status === 'unbudgeted' && (
                      <span className="text-slate-400">No cap set</span>
                    )}
                  </td>
                  <td className="py-2.5 pr-6 pl-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCat(row.category)}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        {row.budgetLimit !== null ? 'Edit' : 'Set cap'}
                      </button>
                      {row.budgetLimit !== null && (
                        <button
                          type="button"
                          aria-label={`Remove ${row.category} budget`}
                          onClick={() =>
                            onRemoveCategoryBudget(selectedMonth, row.category)
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
