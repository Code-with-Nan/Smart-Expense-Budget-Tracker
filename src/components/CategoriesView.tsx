import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import {
  CategoryReportItem,
  formatINR,
  formatYearMonthLabel,
  Transaction,
} from '../types/expense';

interface CategoriesViewProps {
  selectedMonth: string;
  totalMonthExpense: number;
  categoryReport: CategoryReportItem[];
  monthTransactions: Transaction[];
  onInspectCategory: (category: string) => void;
}

export function CategoriesView({
  selectedMonth,
  totalMonthExpense,
  categoryReport,
  monthTransactions,
  onInspectCategory,
}: CategoriesViewProps) {
  const sorted = [...categoryReport].sort((a, b) => b.spent - a.spent);

  const countForCategory = (cat: string) =>
    monthTransactions.filter(
      (t) =>
        t.type === 'EXPENSE' &&
        t.category.toLowerCase() === cat.toLowerCase()
    ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Category-wise Report
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Expense distribution across all 8 categories for{' '}
            <span className="font-medium text-slate-700">
              {formatYearMonthLabel(selectedMonth)}
            </span>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-xs font-medium text-slate-500">
            Total Monthly Expenses
          </div>
          <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
            {formatINR(totalMonthExpense)}
          </div>
        </div>
      </div>

      {/* Category Distribution Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Spending Breakdown
          </h2>
          <span className="text-xs text-slate-500">
            Click any row to filter transactions
          </span>
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {sorted.map((item) => {
            const txCount = countForCategory(item.category);
            const barWidth =
              totalMonthExpense > 0
                ? (item.spent / totalMonthExpense) * 100
                : 0;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onInspectCategory(item.category)}
                className="group flex w-full flex-col gap-2.5 py-4 text-left transition-colors first:pt-2 last:pb-2 hover:bg-slate-50/70 sm:px-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-sm font-semibold text-slate-900">
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-slate-500">
                      {txCount} {txCount === 1 ? 'entry' : 'entries'}
                    </span>
                    {item.status === 'exceeded' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Budget exceeded
                      </span>
                    )}
                    {item.status === 'warning' && (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        80% alert
                      </span>
                    )}
                    {item.status === 'nominal' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Within cap
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right font-mono text-sm tabular-nums">
                      <span className="font-semibold text-slate-900">
                        {formatINR(item.spent)}
                      </span>
                      {item.budgetLimit !== null && (
                        <span className="text-xs text-slate-400">
                          {' '}
                          / {formatINR(item.budgetLimit)}
                        </span>
                      )}
                    </div>
                    <span className="w-12 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {item.shareOfExpense.toFixed(1)}%
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-600" />
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full transition-all duration-300 ${
                      item.status === 'exceeded'
                        ? 'bg-red-600'
                        : item.status === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-slate-900'
                    }`}
                    style={{
                      width: `${Math.max(barWidth, item.spent > 0 ? 1.5 : 0)}%`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
