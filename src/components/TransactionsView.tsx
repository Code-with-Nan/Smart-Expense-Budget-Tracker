import { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Download,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  extractYearMonth,
  formatINR,
  formatYearMonthLabel,
  Transaction,
  TransactionType,
} from '../types/expense';
import { exportTransactionsToCSV } from '../utils/budgetEngine';

interface TransactionsViewProps {
  transactions: Transaction[];
  selectedMonth: string;
  initialCategoryFilter?: string;
  onDeleteTransaction: (id: number) => boolean;
  onOpenAddModal: (type?: TransactionType) => void;
  onLoadSampleData: () => void;
}

type TypeFilter = 'ALL' | 'INCOME' | 'EXPENSE';
type ScopeFilter = 'MONTH' | 'ALL_TIME';
type SortField = 'date' | 'amount' | 'id';

export function TransactionsView({
  transactions,
  selectedMonth,
  initialCategoryFilter = 'ALL',
  onDeleteTransaction,
  onOpenAddModal,
  onLoadSampleData,
}: TransactionsViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategoryFilter);
  const [scope, setScope] = useState<ScopeFilter>('MONTH');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (scope === 'MONTH' && extractYearMonth(tx.date) !== selectedMonth) {
          return false;
        }
        if (typeFilter !== 'ALL' && tx.type !== typeFilter) {
          return false;
        }
        if (categoryFilter !== 'ALL' && tx.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const matchesDesc = tx.description.toLowerCase().includes(q);
          const matchesCat = tx.category.toLowerCase().includes(q);
          const matchesId = String(tx.id) === q || `#${tx.id}` === q;
          if (!matchesDesc && !matchesCat && !matchesId) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'date') {
          cmp = a.date.localeCompare(b.date);
          if (cmp === 0) cmp = a.id - b.id;
        } else if (sortField === 'amount') {
          cmp = a.amount - b.amount;
        } else {
          cmp = a.id - b.id;
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [
    transactions,
    scope,
    selectedMonth,
    typeFilter,
    categoryFilter,
    search,
    sortField,
    sortAsc,
  ]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, tx) => {
        if (tx.type === 'INCOME') acc.income += tx.amount;
        else acc.expense += tx.amount;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [filtered]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const handleExportCSV = () => {
    const csv = exportTransactionsToCSV(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${scope === 'MONTH' ? selectedMonth : 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Transactions Ledger
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {scope === 'MONTH'
              ? `Showing entries for ${formatYearMonthLabel(selectedMonth)}`
              : 'Showing all recorded transactions across months'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('EXPENSE')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search description, category, or #ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(['ALL', 'EXPENSE', 'INCOME'] as TypeFilter[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'ALL' ? 'All Types' : t === 'EXPENSE' ? 'Expenses' : 'Income'}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Income">Income</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex self-start rounded-lg bg-slate-100 p-1 lg:self-auto">
          <button
            type="button"
            onClick={() => setScope('MONTH')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              scope === 'MONTH'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Selected Month
          </button>
          <button
            type="button"
            onClick={() => setScope('ALL_TIME')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              scope === 'ALL_TIME'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Ledger Data Grid */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-base font-medium text-slate-900">
              {transactions.length === 0
                ? 'No transactions available'
                : 'No matching transactions'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {transactions.length === 0
                ? 'Start recording your income and expenses, or load a sample month to explore.'
                : 'Try clearing your search or switching to All Time.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAddModal('EXPENSE')}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Add Transaction
              </button>
              {transactions.length === 0 && (
                <button
                  type="button"
                  onClick={onLoadSampleData}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Load Sample Month
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                    <th className="py-3 pr-3 pl-5">
                      <button
                        type="button"
                        onClick={() => toggleSort('id')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        ID
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Description</th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('amount')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Amount
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('date')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Date
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3 pr-5 pl-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((tx) => {
                    const isIncome = tx.type === 'INCOME';
                    const isConfirming = confirmDeleteId === tx.id;
                    return (
                      <tr
                        key={tx.id}
                        className="h-11 transition-colors hover:bg-slate-50/70"
                      >
                        <td className="py-2.5 pr-3 pl-5 font-mono text-xs text-slate-500 tabular-nums">
                          #{tx.id}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-xs font-medium whitespace-nowrap ${
                            isIncome ? 'text-emerald-700' : 'text-slate-700'
                          }`}
                        >
                          {isIncome ? 'Income' : 'Expense'}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-slate-700 whitespace-nowrap">
                          {tx.category}
                        </td>
                        <td className="max-w-xs truncate px-3 py-2.5 font-medium text-slate-900">
                          {tx.description}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                            isIncome ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="py-2.5 pr-5 pl-3 text-right whitespace-nowrap">
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteTransaction(tx.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete transaction ${tx.id}`}
                              onClick={() => setConfirmDeleteId(tx.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer Totals */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50/60 px-5 py-3 text-xs text-slate-600">
              <span>
                Showing <strong className="font-semibold text-slate-900">{filtered.length}</strong>{' '}
                {filtered.length === 1 ? 'entry' : 'entries'}
              </span>
              <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
                <span>
                  Income:{' '}
                  <strong className="text-emerald-700">
                    {formatINR(totals.income)}
                  </strong>
                </span>
                <span>
                  Expenses:{' '}
                  <strong className="text-slate-900">
                    {formatINR(totals.expense)}
                  </strong>
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
