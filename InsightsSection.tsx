import { Insight, Budget, Transaction } from './types';
import { useCurrency } from '@/contexts/CurrencyContext';
import { AlertTriangle, CheckCircle, Info, Lightbulb, TrendingUp, Target, Shield } from 'lucide-react';

interface InsightsSectionProps {
  insights: Insight[];
  budgets: Budget[];
  transactions: Transaction[];
}

export const InsightsSection = ({ insights, budgets, transactions }: InsightsSectionProps) => {
  const { formatAmount, currency, convertAmount } = useCurrency();
  
  // Convert all amounts to current currency
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;
  
  // Convert budget values
  const budgetsConverted = budgets.map(b => ({
    ...b,
    spentConverted: convertAmount(b.spent, b.currencyCode),
    limitConverted: convertAmount(b.limit, b.currencyCode)
  }));
  
  const budgetAdherence = Math.round((budgetsConverted.filter(b => b.spentConverted <= b.limitConverted).length / budgetsConverted.length) * 100);

  const overBudgetItems = budgetsConverted.filter(b => b.spentConverted > b.limitConverted);
  const nearLimitItems = budgetsConverted.filter(b => b.spentConverted > b.limitConverted * 0.8 && b.spentConverted <= b.limitConverted);

  const formatDisplayAmount = (amount: number) => {
    return `${currency.symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning': return AlertTriangle;
      case 'success': return CheckCircle;
      default: return Info;
    }
  };

  const getInsightStyles = (type: string) => {
    switch (type) {
      case 'warning': return 'bg-warning/10 border-warning/20 text-warning';
      case 'success': return 'bg-success/10 border-success/20 text-success';
      default: return 'bg-accent/10 border-accent/20 text-accent';
    }
  };

  const recommendations = [
    { title: 'Start an Emergency Fund', description: 'Aim for 3-6 months of expenses saved', priority: 'High', icon: Shield, potential: 500 },
    { title: 'Track Daily Expenses', description: 'Log every purchase for better awareness', priority: 'Medium', icon: Target, potential: 100 },
    { title: 'Review Subscriptions', description: 'Cancel unused services to save money', priority: 'Medium', icon: TrendingUp, potential: 50 },
    { title: 'Set Savings Goals', description: 'Define specific targets for motivation', priority: 'Low', icon: Lightbulb, potential: 200 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Alerts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {overBudgetItems.length > 0 && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Over Budget Alert</h4>
                <p className="text-sm text-muted-foreground">{overBudgetItems.length} categories exceeded</p>
              </div>
            </div>
            <div className="space-y-2">
              {overBudgetItems.map(item => (
                <div key={item.category} className="flex justify-between text-sm">
                  <span className="text-foreground">{item.icon} {item.category}</span>
                  <span className="text-destructive font-medium">+{formatDisplayAmount(item.spentConverted - item.limitConverted)} over</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {nearLimitItems.length > 0 && (
          <div className="bg-warning/10 border border-warning/20 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-warning/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-warning" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Near Limit Warning</h4>
                <p className="text-sm text-muted-foreground">{nearLimitItems.length} categories at 80%+</p>
              </div>
            </div>
            <div className="space-y-2">
              {nearLimitItems.map(item => (
                <div key={item.category} className="flex justify-between text-sm">
                  <span className="text-foreground">{item.icon} {item.category}</span>
                  <span className="text-warning font-medium">{Math.round((item.spentConverted / item.limitConverted) * 100)}% used</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Insights */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          AI-Powered Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insights.slice(0, 3).map((insight) => {
            const Icon = getInsightIcon(insight.type);
            return (
              <div
                key={insight.id}
                className={`p-4 rounded-xl border ${getInsightStyles(insight.type)}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className="w-5 h-5 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground">{insight.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                    {insight.savings && (
                      <p className="text-sm font-semibold mt-2">Save: {formatAmount(insight.savings, 'USD')}/month</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Savings Recommendations</h3>
        <div className="space-y-3">
          {recommendations.map((rec, index) => {
            const Icon = rec.icon;
            return (
              <div key={index} className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">{rec.title}</h4>
                    <p className="text-sm text-muted-foreground">{rec.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    rec.priority === 'High' ? 'bg-destructive/10 text-destructive' :
                    rec.priority === 'Medium' ? 'bg-warning/10 text-warning' :
                    'bg-success/10 text-success'
                  }`}>
                    {rec.priority}
                  </span>
                  <p className="text-sm font-semibold text-primary mt-1">{formatAmount(rec.potential, 'USD')}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 p-4 gradient-secondary rounded-xl text-center">
          <p className="text-primary-foreground/80 text-sm">Total Potential Savings</p>
          <div className="flex items-center justify-center gap-4 mt-1">
            <div>
              <p className="text-2xl font-bold text-primary-foreground">{formatAmount(850, 'USD')}</p>
              <p className="text-xs text-primary-foreground/70">per month</p>
            </div>
            <div className="h-10 w-px bg-primary-foreground/20" />
            <div>
              <p className="text-2xl font-bold text-primary-foreground">{formatAmount(10200, 'USD')}</p>
              <p className="text-xs text-primary-foreground/70">per year</p>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Health Score */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h3 className="text-lg font-semibold text-foreground mb-4">Financial Health Score</h3>
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="hsl(var(--secondary))"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#scoreGradient)"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${(72 / 100) * 251.2} 251.2`}
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--accent))" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-foreground">72</span>
              <span className="text-xs text-muted-foreground">out of 100</span>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Budget Adherence</span>
                <span className="font-medium text-foreground">{budgetAdherence}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full gradient-primary" style={{ width: `${budgetAdherence}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Savings Rate</span>
                <span className="font-medium text-foreground">{savingsRate}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full gradient-success" style={{ width: `${savingsRate}%` }} />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Your financial health is <span className="text-primary font-medium">Good</span>. 
              Focus on reducing over-budget categories to reach "Excellent" status.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
