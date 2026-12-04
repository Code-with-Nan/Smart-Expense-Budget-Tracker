import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  ListOrdered,
  Menu,
  PiggyBank,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { AddTransactionModal } from './components/AddTransactionModal';
import { BudgetsView } from './components/BudgetsView';
import { CategoriesView } from './components/CategoriesView';
import { OverviewView } from './components/OverviewView';
import { TransactionsView } from './components/TransactionsView';
import { useExpenseTracker } from './hooks/useExpenseTracker';
import {
  extractYearMonth,
  formatINR,
  formatYearMonthLabel,
  getCurrentYearMonth,
  NavSection,
  TransactionType,
} from './types/expense';
import {
  buildCategoryReport,
  buildMonthlyReport,
  getMonthAlerts,
} from './utils/budgetEngine';

function shiftYearMonth(ym: string, delta: number): string {
  const [yStr, mStr] = ym.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!y || !m) return getCurrentYearMonth();
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ListOrdered },
  { id: 'budgets', label: 'Budgets', icon: PiggyBank },
  { id: 'categories', label: 'Categories', icon: BarChart3 },
];

export default function App() {
  const {
    transactions,
    monthlyBudgets,
    categoryBudgets,
    selectedMonth,
    setSelectedMonth,
    recentAlerts,
    dismissAlerts,
    addIncome,
    addExpense,
    setMonthlyBudget,
    removeMonthlyBudget,
    setCategoryBudget,
    removeCategoryBudget,
    deleteTransaction,
    clearAllData,
    loadSampleData,
  } = useExpenseTracker();

  const [activeTab, setActiveTab] = useState<NavSection>('overview');
  const [txCategoryFilter, setTxCategoryFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialType, setModalInitialType] =
    useState<TransactionType>('EXPENSE');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const monthTransactions = useMemo(
    () =>
      transactions.filter(
        (tx) => extractYearMonth(tx.date) === selectedMonth
      ),
    [transactions, selectedMonth]
  );

  const monthlyReport = useMemo(
    () => buildMonthlyReport(transactions, monthlyBudgets, selectedMonth),
    [transactions, monthlyBudgets, selectedMonth]
  );

  const categoryReport = useMemo(
    () => buildCategoryReport(transactions, categoryBudgets, selectedMonth),
    [transactions, categoryBudgets, selectedMonth]
  );

  const monthAlerts = useMemo(
    () =>
      getMonthAlerts(
        transactions,
        monthlyBudgets,
        categoryBudgets,
        selectedMonth
      ),
    [transactions, monthlyBudgets, categoryBudgets, selectedMonth]
  );

  const openAddModal = (type: TransactionType = 'EXPENSE') => {
    setModalInitialType(type);
    setModalOpen(true);
  };

  const handleNavigate = (tab: NavSection) => {
    if (tab === 'transactions') {
      setTxCategoryFilter('ALL');
    }
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleInspectCategory = (category: string) => {
    setTxCategoryFilter(category);
    setActiveTab('transactions');
  };

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Overview';

  const currentMonth = getCurrentYearMonth();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('overview');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            RupeeLedger
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Period Selector */}
        <div className="border-b border-slate-100 px-4 py-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Reporting Month
            </span>
            {selectedMonth !== currentMonth && (
              <button
                type="button"
                onClick={() => setSelectedMonth(currentMonth)}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Today
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setSelectedMonth(shiftYearMonth(selectedMonth, -1))}
              className="flex h-9 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 shrink-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="month"
              aria-label="Select reporting month"
              value={selectedMonth}
              onChange={(e) => {
                if (e.target.value) setSelectedMonth(e.target.value);
              }}
              className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs font-medium text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setSelectedMonth(shiftYearMonth(selectedMonth, 1))}
              className="flex h-9 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 shrink-0"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Workspace">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Data Controls */}
        <div className="space-y-2 border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={() => {
              loadSampleData();
              setConfirmClear(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            Load Sample Data
          </button>

          {confirmClear ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <span className="text-xs font-medium text-red-800">
                Clear all?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearAllData();
                    setConfirmClear(false);
                  }}
                  className="text-xs font-semibold text-red-700 hover:underline"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs font-medium text-slate-600 hover:underline"
                >
                  No
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All Entries
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">Ledger</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="font-medium text-slate-900 truncate">
                {activeNavLabel}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-slate-500 truncate">
                {formatYearMonthLabel(selectedMonth)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openAddModal('EXPENSE')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </header>

        {/* Immediate Post-Entry Budget Alert Banner */}
        {recentAlerts.length > 0 && (
          <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
            <div className="mx-auto flex max-w-6xl items-start justify-between gap-4">
              <div className="space-y-1">
                {recentAlerts.map((alert) => {
                  const isExceeded = alert.severity === 'exceeded';
                  return (
                    <div
                      key={alert.id}
                      className={`flex items-center gap-2 text-xs sm:text-sm ${
                        isExceeded ? 'text-red-700' : 'text-amber-800'
                      }`}
                    >
                      {isExceeded ? (
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                      )}
                      <span className="font-semibold">
                        {isExceeded ? 'Warning:' : 'Alert:'}
                      </span>
                      <span>{alert.message}</span>
                      <span className="font-mono text-xs tabular-nums">
                        ({formatINR(alert.spent)} / {formatINR(alert.limit)})
                      </span>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={dismissAlerts}
                aria-label="Dismiss budget alert"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeTab === 'overview' && (
            <OverviewView
              selectedMonth={selectedMonth}
              report={monthlyReport}
              categoryReport={categoryReport}
              monthAlerts={monthAlerts}
              monthTransactions={monthTransactions}
              onNavigate={handleNavigate}
              onOpenAddModal={openAddModal}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              key={txCategoryFilter}
              transactions={transactions}
              selectedMonth={selectedMonth}
              initialCategoryFilter={txCategoryFilter}
              onDeleteTransaction={deleteTransaction}
              onOpenAddModal={openAddModal}
              onLoadSampleData={loadSampleData}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsView
              selectedMonth={selectedMonth}
              report={monthlyReport}
              categoryReport={categoryReport}
              onSetMonthlyBudget={setMonthlyBudget}
              onRemoveMonthlyBudget={removeMonthlyBudget}
              onSetCategoryBudget={setCategoryBudget}
              onRemoveCategoryBudget={removeCategoryBudget}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesView
              selectedMonth={selectedMonth}
              totalMonthExpense={monthlyReport.totalExpense}
              categoryReport={categoryReport}
              monthTransactions={monthTransactions}
              onInspectCategory={handleInspectCategory}
            />
          )}
        </main>
      </div>

      {/* Add Income / Expense Modal */}
      <AddTransactionModal
        isOpen={modalOpen}
        initialType={modalInitialType}
        transactions={transactions}
        monthlyBudgets={monthlyBudgets}
        categoryBudgets={categoryBudgets}
        onClose={() => setModalOpen(false)}
        onAddIncome={addIncome}
        onAddExpense={addExpense}
      />
    </div>
  );
}
