import { useState } from 'react';
import { Transaction } from './types';
import { categoryColors } from './data';
import { useCurrency } from '@/contexts/CurrencyContext';
import { ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface CalendarSectionProps {
  transactions: Transaction[];
}

export const CalendarSection = ({ transactions }: CalendarSectionProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const { formatAmount, currency, convertAmount } = useCurrency();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDay = firstDayOfMonth.getDay();

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const getTransactionsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return transactions.filter(t => t.date === dateStr);
  };

  const getDayTotal = (day: number) => {
    const dayTransactions = getTransactionsForDate(day);
    const expenses = dayTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
    const income = dayTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
    return { expenses, income, hasTransactions: dayTransactions.length > 0 };
  };

  const selectedDateStr = selectedDate;
  const selectedTransactions = selectedDate 
    ? transactions.filter(t => t.date === selectedDate)
    : [];

  const monthExpenses = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);

  const monthIncome = transactions
    .filter(t => t.type === 'income' && t.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Month Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <p className="text-sm text-muted-foreground">Month Income</p>
          <p className="text-2xl font-bold text-success">
            {currency.symbol}{monthIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <p className="text-sm text-muted-foreground">Month Expenses</p>
          <p className="text-2xl font-bold text-destructive">
            {currency.symbol}{monthExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-card rounded-2xl p-6 shadow-card border border-border">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-foreground">
              {monthNames[month]} {year}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={prevMonth}
                className="p-2 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-foreground" />
              </button>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for days before month starts */}
            {Array.from({ length: startingDay }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square p-1" />
            ))}

            {/* Days of the month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const { expenses, income, hasTransactions } = getDayTotal(day);
              const isSelected = selectedDate === dateStr;
              const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`aspect-square p-1 rounded-xl transition-all relative ${
                    isSelected
                      ? 'gradient-primary text-primary-foreground shadow-soft'
                      : isToday
                      ? 'bg-accent/20 text-accent'
                      : 'hover:bg-secondary text-foreground'
                  }`}
                >
                  <span className={`text-sm font-medium ${isSelected ? 'text-primary-foreground' : ''}`}>
                    {day}
                  </span>
                  {hasTransactions && !isSelected && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {expenses > 0 && <span className="w-1.5 h-1.5 rounded-full bg-destructive" />}
                      {income > 0 && <span className="w-1.5 h-1.5 rounded-full bg-success" />}
                    </div>
                  )}
                  {hasTransactions && isSelected && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {expenses > 0 && <span className="w-1.5 h-1.5 rounded-full bg-primary-foreground/60" />}
                      {income > 0 && <span className="w-1.5 h-1.5 rounded-full bg-primary-foreground" />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-destructive" />
              <span className="text-sm text-muted-foreground">Expense</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-success" />
              <span className="text-sm text-muted-foreground">Income</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-accent/50" />
              <span className="text-sm text-muted-foreground">Today</span>
            </div>
          </div>
        </div>

        {/* Selected Date Details */}
        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            {selectedDate 
              ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'short', 
                  day: 'numeric' 
                })
              : 'Select a date'}
          </h3>

          {selectedTransactions.length > 0 ? (
            <div className="space-y-3">
              {selectedTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 bg-secondary/50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        transaction.type === 'income' ? 'bg-success/10' : 'bg-destructive/10'
                      }`}
                    >
                      {transaction.type === 'income' ? (
                        <ArrowUpRight className="w-5 h-5 text-success" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5 text-destructive" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">{transaction.category}</p>
                    </div>
                  </div>
                  <p className={`font-semibold text-sm ${
                    transaction.type === 'income' ? 'text-success' : 'text-destructive'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatAmount(transaction.amount, transaction.currencyCode)}
                  </p>
                </div>
              ))}

              {/* Day Summary */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Day Income</span>
                  <span className="text-success font-medium">
                    +{currency.symbol}{selectedTransactions
                      .filter(t => t.type === 'income')
                      .reduce((s, t) => s + convertAmount(t.amount, t.currencyCode), 0)
                      .toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Day Expenses</span>
                  <span className="text-destructive font-medium">
                    -{currency.symbol}{selectedTransactions
                      .filter(t => t.type === 'expense')
                      .reduce((s, t) => s + convertAmount(t.amount, t.currencyCode), 0)
                      .toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          ) : selectedDate ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No transactions on this date</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Add transactions to track your spending</p>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Click on a date to view transactions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
