import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import {
  BudgetAlert,
  CategoryReportItem,
  formatINR,
  formatYearMonthLabel,
  MonthlyReportSummary,
  NavSection,
  Transaction,
  TransactionType,
} from '../types/expense';

interface OverviewViewProps {
  selectedMonth: string;
  report: MonthlyReportSummary;
  categoryReport: CategoryReportItem[];
  monthAlerts: BudgetAlert[];
  monthTransactions: Transaction[];
  onNavigate: (tab: NavSection) => void;
  onOpenAddModal: (type: TransactionType) => void;
}

export function OverviewView({
  selectedMonth,
  report,
  categoryReport,
  monthAlerts,
  monthTransactions,
  onNavigate,
  onOpenAddModal,
}: OverviewViewProps) {
  const activeCategories = categoryReport
    .filter((c) => c.spent > 0 || c.budgetLimit !== null)
    .sort((a, b) => b.spent - a.spent);

  const recentTransactions = [...monthTransactions]
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.id - a.id;
    })
    .slice(0, 6);

  const utilizationPct =
    report.budgetUtilization !== null ? Math.min(report.budgetUtilization, 100) : 0;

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
      {/* Monthly Report Header & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Monthly Report
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Financial summary and budget status for{' '}
            <span className="font-medium text-slate-700">
              {formatYearMonthLabel(selectedMonth)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenAddModal('INCOME')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 text-emerald-600" />
            Add Income
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('EXPENSE')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Active Budget Alerts */}
      {monthAlerts.length > 0 && (
        <section
          aria-label="Budget alerts"
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex flex-col gap-2.5">
            {monthAlerts.map((alert) => {
              const isExceeded = alert.severity === 'exceeded';
              return (
                <div
                  key={alert.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 ${
                    isExceeded
                      ? 'border-red-200 bg-red-50/70 text-red-900'
                      : 'border-amber-200 bg-amber-50/70 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-sm">
                    {isExceeded ? (
                      <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    )}
                    <span className="font-semibold">
                      {isExceeded ? 'Warning:' : 'Alert:'}
                    </span>
                    <span>{alert.message}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                    <span>
                      {formatINR(alert.spent)} of {formatINR(alert.limit)}
                    </span>
                    <span className="font-semibold">
                      {alert.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Income</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {formatINR(report.totalIncome)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {monthTransactions.filter((t) => t.type === 'INCOME').length} income
            entries
          </p>
        </div>

        <div className="border-slate-200 p-5 sm:border-l lg:border-l-0">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Expenses</span>
            <ArrowDownRight className="h-4 w-4 text-red-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {formatINR(report.totalExpense)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {monthTransactions.filter((t) => t.type === 'EXPENSE').length}{' '}
            expense entries
          </p>
        </div>

        <div className="border-t border-slate-200 p-5 lg:border-t-0">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Net Savings</span>
            <span
              className={`text-xs font-medium ${
                report.savings >= 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {report.savings >= 0 ? 'Surplus' : 'Deficit'}
            </span>
          </div>
          <div
            className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              report.savings >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {formatINR(report.savings)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Income minus monthly expenses
          </p>
        </div>

        <div className="border-t border-slate-200 p-5 sm:border-l lg:border-t-0 lg:border-l-0">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Remaining Budget</span>
            {monthlyStatus === 'nominal' && (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Nominal
              </span>
            )}
            {monthlyStatus === 'warning' && (
              <span className="inline-flex items-center gap-1 text-amber-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                80% Used
              </span>
            )}
            {monthlyStatus === 'exceeded' && (
              <span className="inline-flex items-center gap-1 text-red-700">
                <ShieldAlert className="h-3.5 w-3.5" />
                Exceeded
              </span>
            )}
          </div>
          {report.monthlyBudget !== null && report.remainingBudget !== null ? (
            <>
              <div
                className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
                  report.remainingBudget < 0 ? 'text-red-700' : 'text-slate-900'
                }`}
              >
                {formatINR(report.remainingBudget)}
              </div>
              <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                of {formatINR(report.monthlyBudget)} cap
              </p>
            </>
          ) : (
            <>
              <div className="mt-2 font-display text-lg font-medium text-slate-400">
                Not configured
              </div>
              <button
                type="button"
                onClick={() => onNavigate('budgets')}
                className="mt-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Set monthly budget
              </button>
            </>
          )}
        </div>
      </section>

      {/* Main 2-Column Workspace Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Monthly Budget Progress + Category Breakdown */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Budget Utilization & Categories
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                Full Category Report
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Monthly Cap Bar */}
            <div className="mt-5 border-b border-slate-100 pb-5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium text-slate-700">
                  Overall Monthly Cap
                </span>
                {report.monthlyBudget !== null ? (
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {formatINR(report.totalExpense)} /{' '}
                    {formatINR(report.monthlyBudget)} (
                    {report.budgetUtilization?.toFixed(1)}%)
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('budgets')}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Configure cap
                  </button>
                )}
              </div>

              {report.monthlyBudget !== null && (
                <div className="relative mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full transition-all duration-300 ${
                      monthlyStatus === 'exceeded'
                        ? 'bg-red-600'
                        : monthlyStatus === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-slate-900'
                    }`}
                    style={{ width: `${utilizationPct}%` }}
                  />
                  {/* 80% threshold marker */}
                  <div
                    title="80% Alert Threshold"
                    className="absolute inset-y-0 left-[80%] w-0.5 bg-slate-400/70"
                  />
                </div>
              )}
            </div>

            {/* Category Breakdown List */}
            <div className="mt-5 space-y-4">
              {activeCategories.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-slate-500">
                    No expenses or category budgets recorded for{' '}
                    {formatYearMonthLabel(selectedMonth)}.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenAddModal('EXPENSE')}
                    className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Log First Expense
                  </button>
                </div>
              ) : (
                activeCategories.slice(0, 6).map((item) => {
                  const barPct =
                    item.utilization !== null
                      ? Math.min(item.utilization, 100)
                      : item.shareOfExpense;

                  return (
                    <div key={item.category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-800">
                            {item.category}
                          </span>
                          {item.status === 'exceeded' && (
                            <span className="text-xs font-medium text-red-600">
                              · Exceeded
                            </span>
                          )}
                          {item.status === 'warning' && (
                            <span className="text-xs font-medium text-amber-600">
                              · 80% Alert
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-xs text-slate-700 tabular-nums">
                          <span className="font-semibold text-slate-900">
                            {formatINR(item.spent)}
                          </span>
                          {item.budgetLimit !== null ? (
                            <span className="text-slate-400">
                              {' '}
                              / {formatINR(item.budgetLimit)}
                            </span>
                          ) : (
                            <span className="text-slate-400">
                              {' '}
                              · {item.shareOfExpense.toFixed(0)}%
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full transition-all duration-300 ${
                            item.status === 'exceeded'
                              ? 'bg-red-600'
                              : item.status === 'warning'
                              ? 'bg-amber-500'
                              : 'bg-blue-600'
                          }`}
                          style={{ width: `${Math.max(barPct, item.spent > 0 ? 2 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Right: Recent Transactions */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
            >
              View Ledger
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 flex-1 divide-y divide-slate-100">
            {recentTransactions.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <p className="text-sm text-slate-500">
                  No transactions in {formatYearMonthLabel(selectedMonth)}.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAddModal('EXPENSE')}
                  className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Add Transaction
                </button>
              </div>
            ) : (
              recentTransactions.map((tx) => {
                const isIncome = tx.type === 'INCOME';
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {tx.description}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{tx.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{tx.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">#{tx.id}</span>
                      </div>
                    </div>
                    <div
                      className={`font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                        isIncome ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
