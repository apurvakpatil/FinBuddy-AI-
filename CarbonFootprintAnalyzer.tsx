import { Transaction } from './types';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Leaf, Car, Utensils, ShoppingBag, Zap, TrendingDown, Info } from 'lucide-react';

interface CarbonFootprintAnalyzerProps {
  transactions: Transaction[];
}

// Simplified CO2 estimates (kg per dollar spent)
const carbonFactors: Record<string, { factor: number; icon: React.ElementType; color: string }> = {
  Transport: { factor: 0.35, icon: Car, color: '#ef4444' },
  Food: { factor: 0.15, icon: Utensils, color: '#f59e0b' },
  Shopping: { factor: 0.20, icon: ShoppingBag, color: '#8b5cf6' },
  Bills: { factor: 0.08, icon: Zap, color: '#3b82f6' },
  Entertainment: { factor: 0.05, icon: ShoppingBag, color: '#10b981' },
};

const ecoTips = [
  { category: 'Transport', tip: 'Consider public transport or cycling for 2+ days/week', savings: '15%' },
  { category: 'Food', tip: 'Reduce food waste by meal planning and composting', savings: '20%' },
  { category: 'Shopping', tip: 'Choose sustainable brands and second-hand options', savings: '25%' },
  { category: 'Bills', tip: 'Switch to renewable energy and LED lights', savings: '30%' },
];

export const CarbonFootprintAnalyzer = ({ transactions }: CarbonFootprintAnalyzerProps) => {
  const { formatAmount } = useCurrency();

  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const carbonByCategory = Object.entries(expensesByCategory).map(([category, amount]) => {
    const factor = carbonFactors[category]?.factor || 0.1;
    return {
      category,
      amount,
      carbon: Math.round(amount * factor),
      icon: carbonFactors[category]?.icon || ShoppingBag,
      color: carbonFactors[category]?.color || '#6b7280',
    };
  }).sort((a, b) => b.carbon - a.carbon);

  const totalCarbon = carbonByCategory.reduce((sum, c) => sum + c.carbon, 0);
  const maxCarbon = Math.max(...carbonByCategory.map(c => c.carbon), 1);

  // Score out of 100 (lower carbon = higher score)
  const carbonScore = Math.max(0, Math.min(100, Math.round(100 - (totalCarbon / 50))));
  const scoreLabel = carbonScore >= 70 ? 'Eco-Friendly' : carbonScore >= 40 ? 'Moderate' : 'High Impact';
  const scoreColor = carbonScore >= 70 ? 'text-success' : carbonScore >= 40 ? 'text-warning' : 'text-destructive';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Card */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center">
            <Leaf className="w-6 h-6 text-success" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Carbon Footprint Analyzer</h3>
            <p className="text-sm text-muted-foreground">Estimate your environmental impact from spending</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-secondary/50 rounded-xl text-center">
            <p className="text-sm text-muted-foreground">Monthly CO₂</p>
            <p className="text-2xl font-bold text-foreground">{totalCarbon} kg</p>
          </div>
          <div className="p-4 bg-secondary/50 rounded-xl text-center">
            <p className="text-sm text-muted-foreground">Eco Score</p>
            <p className={`text-2xl font-bold ${scoreColor}`}>{carbonScore}/100</p>
          </div>
          <div className="p-4 bg-secondary/50 rounded-xl text-center">
            <p className="text-sm text-muted-foreground">Status</p>
            <p className={`text-lg font-bold ${scoreColor}`}>{scoreLabel}</p>
          </div>
        </div>
      </div>

      {/* Carbon by Category */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h4 className="font-semibold text-foreground mb-4">CO₂ by Spending Category</h4>
        <div className="space-y-4">
          {carbonByCategory.map((item) => {
            const Icon = item.icon;
            const percentage = Math.round((item.carbon / maxCarbon) * 100);
            return (
              <div key={item.category}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" style={{ color: item.color }} />
                    <span className="text-sm font-medium text-foreground">{item.category}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-foreground">{item.carbon} kg</span>
                    <span className="text-xs text-muted-foreground ml-2">({formatAmount(item.amount)} spent)</span>
                  </div>
                </div>
                <div className="h-3 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${percentage}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Summary */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h4 className="font-semibold text-foreground mb-4">Impact Visualization</h4>
        <div className="flex flex-wrap gap-2">
          {carbonByCategory.map((item) => {
            const size = Math.max(40, Math.min(100, (item.carbon / maxCarbon) * 100));
            const Icon = item.icon;
            return (
              <div
                key={item.category}
                className="rounded-full flex items-center justify-center transition-transform hover:scale-110"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  backgroundColor: `${item.color}20`,
                  border: `2px solid ${item.color}`,
                }}
                title={`${item.category}: ${item.carbon}kg CO₂`}
              >
                <Icon className="w-1/2 h-1/2" style={{ color: item.color }} />
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
          <Info className="w-3 h-3" />
          Bubble size represents relative carbon impact
        </p>
      </div>

      {/* Eco-Friendly Suggestions */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="w-5 h-5 text-success" />
          <h4 className="font-semibold text-foreground">Eco-Friendly Suggestions</h4>
        </div>
        <div className="space-y-3">
          {ecoTips.map((tip, i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-success/5 rounded-xl border border-success/10">
              <Leaf className="w-5 h-5 text-success mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">{tip.category}</span>
                  <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full">
                    Save {tip.savings} CO₂
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{tip.tip}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-4 bg-gradient-to-br from-success/10 to-primary/10 rounded-xl text-center">
          <p className="text-sm text-muted-foreground">By following these tips, you could reduce</p>
          <p className="text-xl font-bold text-success">{Math.round(totalCarbon * 0.25)} kg CO₂/month</p>
          <p className="text-xs text-muted-foreground">That's like planting {Math.round(totalCarbon * 0.25 / 20)} trees!</p>
        </div>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        * Carbon estimates are simplified approximations for educational purposes.
      </p>
    </div>
  );
};
