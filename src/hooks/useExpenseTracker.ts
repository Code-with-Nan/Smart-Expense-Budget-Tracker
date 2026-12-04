import { useCallback, useEffect, useState } from 'react';
import {
  BudgetAlert,
  getCurrentYearMonth,
  getTodayDate,
  isValidISODate,
  Transaction,
} from '../types/expense';
import {
  categoryBudgetKey,
  checkBudgetAlerts,
  createInitialSampleState,
} from '../utils/budgetEngine';

const STORAGE_KEY = 'rupeeledger_expense_tracker_v1';

interface PersistedState {
  transactions: Transaction[];
  monthlyBudgets: Record<string, number>;
  categoryBudgets: Record<string, number>;
  nextId: number;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        Array.isArray(parsed.transactions) &&
        typeof parsed.monthlyBudgets === 'object' &&
        typeof parsed.categoryBudgets === 'object' &&
        typeof parsed.nextId === 'number'
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial sample data if storage is unavailable or corrupted
  }
  return createInitialSampleState();
}

export function useExpenseTracker() {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentYearMonth()
  );
  const [recentAlerts, setRecentAlerts] = useState<BudgetAlert[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const addIncome = useCallback(
    (payload: { amount: number; description: string; date?: string }) => {
      if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
        return { ok: false as const, error: 'Please enter an amount greater than 0.' };
      }
      const desc = payload.description.trim();
      if (!desc) {
        return { ok: false as const, error: 'Please enter an income description.' };
      }
      const date = payload.date && payload.date.trim() ? payload.date.trim() : getTodayDate();
      if (!isValidISODate(date)) {
        return { ok: false as const, error: 'Please enter a valid date (YYYY-MM-DD).' };
      }

      setState((prev) => {
        const tx: Transaction = {
          id: prev.nextId,
          type: 'INCOME',
          category: 'Income',
          description: desc,
          amount: payload.amount,
          date,
        };
        return {
          ...prev,
          transactions: [...prev.transactions, tx],
          nextId: prev.nextId + 1,
        };
      });

      return { ok: true as const, alerts: [] as BudgetAlert[] };
    },
    []
  );

  const addExpense = useCallback(
    (payload: {
      amount: number;
      category: string;
      description: string;
      date: string;
    }) => {
      if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
        return { ok: false as const, error: 'Please enter an amount greater than 0.' };
      }
      if (!payload.category.trim()) {
        return { ok: false as const, error: 'Please select an expense category.' };
      }
      const desc = payload.description.trim();
      if (!desc) {
        return { ok: false as const, error: 'Please enter an expense description.' };
      }
      const date = payload.date.trim();
      if (!isValidISODate(date)) {
        return { ok: false as const, error: 'Invalid date format. Use YYYY-MM-DD.' };
      }

      const newTx: Transaction = {
        id: state.nextId,
        type: 'EXPENSE',
        category: payload.category,
        description: desc,
        amount: payload.amount,
        date,
      };

      const nextTransactions = [...state.transactions, newTx];
      const alerts = checkBudgetAlerts(
        nextTransactions,
        state.monthlyBudgets,
        state.categoryBudgets,
        date,
        payload.category
      );

      setState((prev) => ({
        ...prev,
        transactions: [
          ...prev.transactions,
          { ...newTx, id: prev.nextId },
        ],
        nextId: prev.nextId + 1,
      }));

      if (alerts.length > 0) {
        setRecentAlerts(alerts);
      }

      return { ok: true as const, alerts };
    },
    [state.nextId, state.transactions, state.monthlyBudgets, state.categoryBudgets]
  );

  const setMonthlyBudget = useCallback((month: string, budget: number) => {
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return { ok: false as const, error: 'Invalid month format.' };
    }
    if (!Number.isFinite(budget) || budget <= 0) {
      return { ok: false as const, error: 'Monthly budget must be greater than 0.' };
    }

    setState((prev) => ({
      ...prev,
      monthlyBudgets: {
        ...prev.monthlyBudgets,
        [month]: budget,
      },
    }));

    return { ok: true as const };
  }, []);

  const removeMonthlyBudget = useCallback((month: string) => {
    setState((prev) => {
      const next = { ...prev.monthlyBudgets };
      delete next[month];
      return { ...prev, monthlyBudgets: next };
    });
  }, []);

  const setCategoryBudget = useCallback(
    (month: string, category: string, budget: number) => {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return { ok: false as const, error: 'Invalid month format.' };
      }
      if (!category.trim()) {
        return { ok: false as const, error: 'Please select a category.' };
      }
      if (!Number.isFinite(budget) || budget <= 0) {
        return { ok: false as const, error: 'Category budget must be greater than 0.' };
      }

      const key = categoryBudgetKey(month, category);
      setState((prev) => ({
        ...prev,
        categoryBudgets: {
          ...prev.categoryBudgets,
          [key]: budget,
        },
      }));

      return { ok: true as const };
    },
    []
  );

  const removeCategoryBudget = useCallback((month: string, category: string) => {
    const key = categoryBudgetKey(month, category);
    setState((prev) => {
      const next = { ...prev.categoryBudgets };
      delete next[key];
      return { ...prev, categoryBudgets: next };
    });
  }, []);

  const deleteTransaction = useCallback((id: number) => {
    let found = false;
    setState((prev) => {
      const exists = prev.transactions.some((t) => t.id === id);
      if (!exists) return prev;
      found = true;
      return {
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== id),
      };
    });
    return found;
  }, []);

  const clearAllData = useCallback(() => {
    setState({
      transactions: [],
      monthlyBudgets: {},
      categoryBudgets: {},
      nextId: 1,
    });
    setRecentAlerts([]);
  }, []);

  const loadSampleData = useCallback(() => {
    setState(createInitialSampleState());
    setSelectedMonth(getCurrentYearMonth());
    setRecentAlerts([]);
  }, []);

  const dismissAlerts = useCallback(() => {
    setRecentAlerts([]);
  }, []);

  return {
    transactions: state.transactions,
    monthlyBudgets: state.monthlyBudgets,
    categoryBudgets: state.categoryBudgets,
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
  };
}
