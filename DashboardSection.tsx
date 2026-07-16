import { Transaction, Budget } from './types';
import { categoryColors } from './data';
import { useCurrency } from '@/contexts/CurrencyContext';
import { FinancialPersonaWidget } from './FinancialPersonaWidget';
import { MicroLessonsWidget } from './MicroLessonsWidget';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight, DollarSign } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DashboardSectionProps {
  transactions: Transaction[];
  budgets: Budget[];
}

export const DashboardSection = ({ transactions, budgets }: DashboardSectionProps) => {
  const { formatAmount, currency, convertAmount } = useCurrency();
  
  // Convert all amounts to current currency for calculations
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
  const balance = totalIncome - totalExpenses;

  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const convertedAmount = convertAmount(t.amount, t.currencyCode);
      acc[t.category] = (acc[t.category] || 0) + convertedAmount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({
    name,
    value,
    color: categoryColors[name] || '#6b7280',
  }));

  const monthlyData = [
    { month: 'Oct', amount: 2100 },
    { month: 'Nov', amount: 2450 },
    { month: 'Dec', amount: 1980 },
    { month: 'Jan', amount: totalExpenses },
  ];

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const topCategories = Object.entries(expensesByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const formatDisplayAmount = (amount: number) => {
    return `${currency.symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Income</p>
              <p className="text-3xl font-bold text-foreground mt-1">{formatDisplayAmount(totalIncome)}</p>
              <div className="flex items-center mt-2 text-success">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">+12% from last month</span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl gradient-success flex items-center justify-center">
              <ArrowUpRight className="w-7 h-7 text-success-foreground" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Expenses</p>
              <p className="text-3xl font-bold text-foreground mt-1">{formatDisplayAmount(totalExpenses)}</p>
              <div className="flex items-center mt-2 text-destructive">
                <TrendingDown className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">-8% from last month</span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl gradient-danger flex items-center justify-center">
              <ArrowDownRight className="w-7 h-7 text-destructive-foreground" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-card border border-border gradient-primary relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-sm text-primary-foreground/80 font-medium">Current Balance</p>
              <p className="text-3xl font-bold text-primary-foreground mt-1">{formatDisplayAmount(balance)}</p>
              <div className="flex items-center mt-2 text-primary-foreground/80">
                <Wallet className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">Available funds</span>
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
              <DollarSign className="w-7 h-7 text-primary-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Persona Badge & Micro-Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FinancialPersonaWidget transactions={transactions} budgets={budgets} />
        <MicroLessonsWidget compact />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Spending by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-card)',
                  }}
                  formatter={(value: number) => [formatDisplayAmount(value), '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-muted-foreground">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Monthly Spending Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `${currency.symbol}${v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-card)',
                  }}
                  formatter={(value: number) => [formatDisplayAmount(value), 'Spent']}
                />
                <Bar dataKey="amount" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--accent))" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Top Spending Categories</h3>
          <div className="space-y-4">
            {topCategories.map(([category, amount], index) => (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                    style={{ backgroundColor: `${categoryColors[category]}20` }}
                  >
                    {budgets.find(b => b.category === category)?.icon || '💰'}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{category}</p>
                    <p className="text-sm text-muted-foreground">{Math.round((amount / totalExpenses) * 100)}% of total</p>
                  </div>
                </div>
                <p className="font-semibold text-foreground">{formatDisplayAmount(amount)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Transactions</h3>
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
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
                    <p className="font-medium text-foreground">{transaction.description}</p>
                    <p className="text-sm text-muted-foreground">{transaction.category}</p>
                  </div>
                </div>
                <p className={`font-semibold ${transaction.type === 'income' ? 'text-success' : 'text-destructive'}`}>
                  {transaction.type === 'income' ? '+' : '-'}{formatAmount(transaction.amount, transaction.currencyCode)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
