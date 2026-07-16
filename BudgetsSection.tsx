import { useState, useEffect } from 'react';
import { Budget } from './types';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Sparkles, Save, PiggyBank, AlertTriangle, CheckCircle } from 'lucide-react';

interface BudgetsSectionProps {
  budgets: Budget[];
  setBudgets: React.Dispatch<React.SetStateAction<Budget[]>>;
}

export const BudgetsSection = ({ budgets, setBudgets }: BudgetsSectionProps) => {
  const [monthlyIncome, setMonthlyIncome] = useState('3500');
  const { formatAmount, currency, convertAmount } = useCurrency();

  // Convert budget values to current display currency
  const getDisplayLimit = (budget: Budget) => convertAmount(budget.limit, budget.currencyCode);
  const getDisplaySpent = (budget: Budget) => convertAmount(budget.spent, budget.currencyCode);

  const totalBudget = budgets.reduce((sum, b) => sum + getDisplayLimit(b), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + getDisplaySpent(b), 0);
  const remaining = totalBudget - totalSpent;

  const autoGenerateBudget = () => {
    const income = parseFloat(monthlyIncome) || 3500;
    // 50/30/20 rule adjusted for categories
    const newBudgets = budgets.map(budget => {
      const percentages: Record<string, number> = {
        Food: 0.15,
        Transport: 0.10,
        Shopping: 0.10,
        Entertainment: 0.05,
        Bills: 0.25,
      };
      return {
        ...budget,
        limit: Math.round(income * (percentages[budget.category] || 0.07)),
        currencyCode: currency.code, // Update to current currency
      };
    });
    setBudgets(newBudgets);
  };

  const updateBudgetLimit = (category: string, newLimit: number) => {
    setBudgets(prev =>
      prev.map(b => (b.category === category ? { ...b, limit: newLimit, currencyCode: currency.code } : b))
    );
  };

  const getStatus = (budget: Budget) => {
    const displayLimit = getDisplayLimit(budget);
    const displaySpent = getDisplaySpent(budget);
    const percentage = (displaySpent / displayLimit) * 100;
    if (percentage >= 100) return { label: 'Over Budget', color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertTriangle };
    if (percentage >= 80) return { label: 'Close to Limit', color: 'text-warning', bg: 'bg-warning/10', icon: AlertTriangle };
    return { label: 'On Track', color: 'text-success', bg: 'bg-success/10', icon: CheckCircle };
  };

  const getProgressColor = (budget: Budget) => {
    const displayLimit = getDisplayLimit(budget);
    const displaySpent = getDisplaySpent(budget);
    const percentage = (displaySpent / displayLimit) * 100;
    if (percentage >= 100) return 'bg-destructive';
    if (percentage >= 80) return 'bg-warning';
    return 'bg-success';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header with Auto-Generate */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground">Monthly Budget Planner</h3>
            <p className="text-muted-foreground text-sm mt-1">Set limits for each category to track your spending</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{currency.symbol}</span>
              <input
                type="number"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder="Monthly Income"
                className="pl-8 pr-4 py-3 bg-secondary rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 w-full sm:w-40"
              />
            </div>
            <button
              onClick={autoGenerateBudget}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl gradient-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5" />
              Auto-Generate (AI)
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-secondary/50 rounded-xl p-4 text-center">
            <p className="text-sm text-muted-foreground">Total Budget</p>
            <p className="text-2xl font-bold text-foreground">
              {currency.symbol}{totalBudget.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-secondary/50 rounded-xl p-4 text-center">
            <p className="text-sm text-muted-foreground">Spent</p>
            <p className="text-2xl font-bold text-destructive">
              {currency.symbol}{totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-secondary/50 rounded-xl p-4 text-center">
            <p className="text-sm text-muted-foreground">Remaining</p>
            <p className={`text-2xl font-bold ${remaining >= 0 ? 'text-success' : 'text-destructive'}`}>
              {currency.symbol}{Math.abs(remaining).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      {/* Budget Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgets.map((budget) => {
          const status = getStatus(budget);
          const displayLimit = getDisplayLimit(budget);
          const displaySpent = getDisplaySpent(budget);
          const percentage = Math.min((displaySpent / displayLimit) * 100, 100);
          const StatusIcon = status.icon;

          return (
            <div key={budget.category} className="bg-card rounded-2xl p-5 shadow-card border border-border">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{budget.icon}</span>
                  <div>
                    <h4 className="font-semibold text-foreground">{budget.category}</h4>
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${status.bg} ${status.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="h-3 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getProgressColor(budget)} transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="flex justify-between text-sm mb-4">
                <span className="text-muted-foreground">
                  Spent: <span className="text-foreground font-medium">
                    {currency.symbol}{displaySpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </span>
                <span className={displayLimit - displaySpent >= 0 ? 'text-success' : 'text-destructive'}>
                  {displayLimit - displaySpent >= 0 ? 'Left: ' : 'Over: '}
                  {currency.symbol}{Math.abs(displayLimit - displaySpent).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {/* Budget Input - shows converted value but saves in current currency */}
              <div className="flex items-center gap-2">
                <label className="text-sm text-muted-foreground">Limit:</label>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{currency.symbol}</span>
                  <input
                    type="number"
                    value={Math.round(displayLimit)}
                    onChange={(e) => updateBudgetLimit(budget.category, parseInt(e.target.value) || 0)}
                    className="w-full pl-8 pr-3 py-2 bg-secondary rounded-lg text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Suggestions */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <PiggyBank className="w-5 h-5 text-primary" />
          AI Savings Suggestions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-warning/10 rounded-xl border border-warning/20">
            <p className="font-medium text-foreground">Reduce Food Spending</p>
            <p className="text-sm text-muted-foreground mt-1">Try meal prepping to save up to {formatAmount(150, 'USD')}/month</p>
            <p className="text-sm font-semibold text-warning mt-2">Potential: {formatAmount(150, 'USD')}</p>
          </div>
          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
            <p className="font-medium text-foreground">Optimize Shopping</p>
            <p className="text-sm text-muted-foreground mt-1">Use student discounts and cashback apps</p>
            <p className="text-sm font-semibold text-primary mt-2">Potential: {formatAmount(45, 'USD')}</p>
          </div>
          <div className="p-4 bg-success/10 rounded-xl border border-success/20">
            <p className="font-medium text-foreground">Smart Transportation</p>
            <p className="text-sm text-muted-foreground mt-1">Consider a monthly bus pass instead</p>
            <p className="text-sm font-semibold text-success mt-2">Potential: {formatAmount(35, 'USD')}</p>
          </div>
        </div>

        <div className="mt-4 p-4 gradient-primary rounded-xl text-center">
          <p className="text-primary-foreground/80 text-sm">Total Potential Monthly Savings</p>
          <p className="text-3xl font-bold text-primary-foreground">{formatAmount(230, 'USD')}</p>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button className="flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-soft">
          <Save className="w-5 h-5" />
          Save Budget Plan
        </button>
      </div>
    </div>
  );
};
