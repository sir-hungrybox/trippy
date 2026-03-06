'use client';

import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Drawer } from 'vaul';
import {
  Plus,
  Plane as PlaneIcon,
  BedDouble,
  Utensils,
  Car,
  Ticket,
  ShoppingBag,
  Shield,
  MoreHorizontal,
  X,
  ArrowRight,
  Check,
  Clock,
} from 'lucide-react';
import { db } from '@/lib/db';
import type { Trip, Expense } from '@/lib/types';
import { CURRENCIES } from '@/lib/utils';

interface BudgetViewProps {
  trip: Trip | null;
}

const CATEGORIES = [
  { value: 'all', label: 'All', Icon: MoreHorizontal },
  { value: 'flights', label: 'Flights', Icon: PlaneIcon },
  { value: 'stay', label: 'Stay', Icon: BedDouble },
  { value: 'food', label: 'Food', Icon: Utensils },
  { value: 'transport', label: 'Transport', Icon: Car },
  { value: 'activities', label: 'Activities', Icon: Ticket },
  { value: 'shopping', label: 'Shopping', Icon: ShoppingBag },
  { value: 'insurance', label: 'Insurance', Icon: Shield },
] as const;

function getCategoryIcon(cat: string) {
  const found = CATEGORIES.find((c) => c.value === cat);
  return found ? found.Icon : MoreHorizontal;
}

export default function BudgetView({ trip }: BudgetViewProps) {
  const expenses = useLiveQuery(
    () => (trip ? db.expenses.where('tripId').equals(trip.id).toArray() : []),
    [trip?.id]
  );

  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  if (!trip) {
    return (
      <div className="h-full flex flex-col">
        <Header title="Budget" />
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          <PlaneIcon size={40} className="text-trippy-accent/40 mb-4" />
          <p className="text-trippy-text-secondary text-sm text-center">
            Select a trip from the Plan tab
          </p>
        </div>
      </div>
    );
  }

  const allExpenses = expenses ?? [];
  const total = allExpenses.reduce((s, e) => s + e.amount, 0);
  const paid = allExpenses.filter((e) => e.isPaid).reduce((s, e) => s + e.amount, 0);
  const due = total - paid;
  const paidRatio = total > 0 ? (paid / total) * 100 : 0;

  const filtered =
    filter === 'all'
      ? allExpenses
      : allExpenses.filter((e) => e.category === filter);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.paidDate ?? b.dueDate ?? '').getTime() - new Date(a.paidDate ?? a.dueDate ?? '').getTime()
  );

  const currencySymbol = trip.homeCurrency;

  return (
    <div className="h-full flex flex-col">
      <Header title="Budget" subtitle={trip.name} />

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {/* Summary Card */}
        <div className="mx-5 p-4 rounded-2xl bg-trippy-dark-bg text-white mb-4">
          <p className="text-xs text-white/50 uppercase tracking-wider font-semibold mb-1">
            Total Budget
          </p>
          <p className="text-2xl font-bold">
            {currencySymbol} {total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>

          {/* Progress bar */}
          <div className="h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-trippy-accent rounded-full transition-all duration-500"
              style={{ width: `${paidRatio}%` }}
            />
          </div>

          <div className="flex justify-between mt-3">
            <div>
              <p className="text-[10px] text-white/40 uppercase font-semibold">Paid</p>
              <p className="text-sm font-bold text-trippy-success">
                {currencySymbol} {paid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/40 uppercase font-semibold">Due</p>
              <p className={`text-sm font-bold ${due > 0 ? 'text-trippy-warning' : 'text-white/60'}`}>
                {currencySymbol} {due.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 px-5 pb-3 overflow-x-auto scrollbar-hide">
          {CATEGORIES.map(({ value, label, Icon }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
                filter === value
                  ? 'bg-trippy-accent text-white'
                  : 'bg-trippy-surface text-trippy-text-secondary'
              }`}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>

        {/* Expense List */}
        <div className="px-5 pb-6 space-y-2">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center py-12">
              <ShoppingBag size={28} className="text-trippy-accent/30 mb-2" />
              <p className="text-sm text-trippy-text-secondary">No expenses yet</p>
            </div>
          ) : (
            sorted.map((expense) => {
              const Icon = getCategoryIcon(expense.category);
              return (
                <div
                  key={expense.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-100 shadow-sm"
                  onClick={() => setEditingExpense(expense)}
                >
                  <div className="w-10 h-10 rounded-xl bg-trippy-accent/10 flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-trippy-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-trippy-text-primary truncate">
                      {expense.title}
                    </p>
                    <p className="text-[11px] text-trippy-text-secondary capitalize">
                      {expense.category}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-trippy-text-primary">
                      {expense.currency} {expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        expense.isPaid
                          ? 'bg-trippy-success/10 text-trippy-success'
                          : 'bg-trippy-warning/10 text-trippy-warning'
                      }`}
                    >
                      {expense.isPaid ? <Check size={9} /> : <Clock size={9} />}
                      {expense.isPaid ? 'Paid' : 'Due'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add Button */}
      <div className="px-5 pb-4 pb-safe">
        <button
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-trippy-accent text-white text-sm font-semibold touch-press"
        >
          <Plus size={16} />
          Add Expense
        </button>
      </div>

      {/* Add/Edit Sheet */}
      <ExpenseSheet
        open={showAdd || !!editingExpense}
        onOpenChange={(open) => {
          if (!open) { setShowAdd(false); setEditingExpense(null); }
        }}
        tripId={trip.id}
        currency={trip.homeCurrency}
        expense={editingExpense}
      />
    </div>
  );
}

// --- Expense Sheet ---

function ExpenseSheet({
  open,
  onOpenChange,
  tripId,
  currency,
  expense,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tripId: string;
  currency: string;
  expense: Expense | null;
}) {
  const isEditing = !!expense;
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('other');
  const [isPaid, setIsPaid] = useState(false);
  const [notes, setNotes] = useState('');
  const [expCurrency, setExpCurrency] = useState(currency);

  useEffect(() => {
    if (open && expense) {
      setTitle(expense.title);
      setAmount(expense.amount.toString());
      setCategory(expense.category);
      setIsPaid(expense.isPaid);
      setNotes(expense.notes);
      setExpCurrency(expense.currency);
    } else if (open) {
      setTitle('');
      setAmount('');
      setCategory('other');
      setIsPaid(false);
      setNotes('');
      setExpCurrency(currency);
    }
  }, [open, expense, currency]);

  async function handleSave() {
    if (!title.trim() || !amount) return;
    const data = {
      title: title.trim(),
      amount: parseFloat(amount) || 0,
      currency: expCurrency,
      category: category as Expense['category'],
      isPaid,
      paidDate: isPaid ? new Date().toISOString() : undefined,
      notes,
    };

    if (isEditing && expense) {
      await db.expenses.update(expense.id, data);
    } else {
      await db.expenses.add({
        id: crypto.randomUUID(),
        tripId,
        ...data,
      });
    }
    onOpenChange(false);
  }

  async function handleDelete() {
    if (expense) {
      await db.expenses.delete(expense.id);
      onOpenChange(false);
    }
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-[20px] max-h-[85dvh] flex flex-col outline-none">
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-gray-300" />
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
            <Drawer.Title className="text-lg font-bold">
              {isEditing ? 'Edit Expense' : 'Add Expense'}
            </Drawer.Title>
            <div className="flex items-center gap-2">
              {isEditing && (
                <button onClick={handleDelete} className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50">
                  <X size={16} className="text-trippy-warning" />
                </button>
              )}
              <button onClick={() => onOpenChange(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100">
                <X size={16} className="text-trippy-text-secondary" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            <Field label="Title">
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Flight to Zurich" className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30" />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount">
                <input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30" />
              </Field>
              <Field label="Currency">
                <select value={expCurrency} onChange={(e) => setExpCurrency(e.target.value)} className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30 appearance-none">
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Category">
              <div className="grid grid-cols-4 gap-2">
                {CATEGORIES.filter((c) => c.value !== 'all').map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    onClick={() => setCategory(value)}
                    className={`flex flex-col items-center gap-1 p-2.5 rounded-xl text-[10px] font-medium transition-all ${
                      category === value
                        ? 'bg-trippy-accent text-white'
                        : 'bg-trippy-surface text-trippy-text-secondary'
                    }`}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Status">
              <div className="flex gap-2">
                <button
                  onClick={() => setIsPaid(true)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isPaid ? 'bg-trippy-success text-white' : 'bg-trippy-surface text-trippy-text-secondary'
                  }`}
                >
                  Paid
                </button>
                <button
                  onClick={() => setIsPaid(false)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    !isPaid ? 'bg-trippy-warning text-white' : 'bg-trippy-surface text-trippy-text-secondary'
                  }`}
                >
                  Due
                </button>
              </div>
            </Field>

            <Field label="Notes">
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes..." rows={2} className="w-full px-4 py-3 bg-trippy-surface rounded-xl text-sm outline-none focus:ring-2 focus:ring-trippy-accent/30 resize-none" />
            </Field>
          </div>

          <div className="px-5 py-4 border-t border-gray-100 pb-safe">
            <button
              onClick={handleSave}
              disabled={!title.trim() || !amount}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold text-white transition-all touch-press ${
                title.trim() && amount ? 'bg-trippy-accent' : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              {isEditing ? 'Save Changes' : 'Add Expense'}
              <ArrowRight size={16} />
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl">
      <div className="px-5 pb-3" style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)' }}>
        <h1 className="text-2xl font-bold text-trippy-text-primary">{title}</h1>
        {subtitle && <p className="text-xs text-trippy-text-secondary mt-0.5">{subtitle}</p>}
      </div>
    </header>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-trippy-text-secondary uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
