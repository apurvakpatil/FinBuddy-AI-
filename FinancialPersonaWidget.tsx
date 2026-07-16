import { Transaction, Budget } from './types';
import { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, Target, Leaf, ShoppingBag, Zap, PiggyBank } from 'lucide-react';

interface FinancialPersonaWidgetProps {
  transactions: Transaction[];
  budgets: Budget[];
  compact?: boolean;
}

export interface FinancialPersona {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  description: string;
  tips: string[];
}

const personas: FinancialPersona[] = [
  {
    id: 'planner',
    name: 'The Planner',
    icon: Target,
    color: 'bg-primary',
    description: 'You\'re organized and methodical with your finances. You track expenses carefully and prefer sticking to budgets.',
    tips: ['Consider automating your savings', 'Review your budget quarterly for optimization', 'Explore investment options for your surplus'],
  },
  {
    id: 'minimalist',
    name: 'The Minimalist',
    icon: Leaf,
    color: 'bg-success',
    description: 'You keep spending simple and prioritize needs over wants. You naturally save by not buying unnecessary items.',
    tips: ['Focus on quality over quantity', 'Consider sustainable spending choices', 'Your discipline can help build an emergency fund faster'],
  },
  {
    id: 'social',
    name: 'The Social Spender',
    icon: ShoppingBag,
    color: 'bg-warning',
    description: 'You enjoy experiences and spending time with others. Entertainment and dining are your top categories.',
    tips: ['Set a monthly "fun fund" budget', 'Look for group discounts and deals', 'Host potlucks instead of dining out'],
  },
  {
    id: 'spontaneous',
    name: 'The Spontaneous Shopper',
    icon: Zap,
    color: 'bg-destructive',
    description: 'You make quick purchase decisions and enjoy retail therapy. Shopping brings you joy but can impact savings.',
    tips: ['Try the 24-hour rule before purchases', 'Unsubscribe from marketing emails', 'Use cash for discretionary spending'],
  },
  {
    id: 'saver',
    name: 'The Saver-in-Training',
    icon: PiggyBank,
    color: 'bg-accent',
    description: 'You\'re learning to balance spending and saving. You\'re making progress but still building financial habits.',
    tips: ['Start with small, achievable savings goals', 'Track every expense for awareness', 'Celebrate small wins to stay motivated'],
  },
];

export const analyzePersona = (transactions: Transaction[], budgets: Budget[]): FinancialPersona => {
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;
  
  const overBudgetCount = budgets.filter(b => b.spent > b.limit).length;
  const budgetAdherence = budgets.length > 0 ? ((budgets.length - overBudgetCount) / budgets.length) * 100 : 0;
  
  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
  
  const entertainmentFood = (expensesByCategory['Entertainment'] || 0) + (expensesByCategory['Food'] || 0);
  const shopping = expensesByCategory['Shopping'] || 0;
  
  // High saver with good budget adherence
  if (savingsRate >= 25 && budgetAdherence >= 80) return personas[0]; // Planner
  
  // Low spending overall
  if (totalExpenses < totalIncome * 0.5) return personas[1]; // Minimalist
  
  // High entertainment/food spending
  if (entertainmentFood > totalExpenses * 0.4) return personas[2]; // Social Spender
  
  // High shopping, many over-budget categories
  if (shopping > totalExpenses * 0.3 || overBudgetCount >= 2) return personas[3]; // Spontaneous
  
  // Default - learning
  return personas[4]; // Saver-in-Training
};

export const FinancialPersonaWidget = ({ transactions, budgets, compact = false }: FinancialPersonaWidgetProps) => {
  const [persona, setPersona] = useState<FinancialPersona | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('finbuddy-persona');
    if (saved) {
      const found = personas.find(p => p.id === saved);
      if (found) setPersona(found);
    }
  }, []);

  const handleAnalyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      const result = analyzePersona(transactions, budgets);
      setPersona(result);
      localStorage.setItem('finbuddy-persona', result.id);
      setAnalyzing(false);
    }, 1500);
  };

  if (compact && persona) {
    const Icon = persona.icon;
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${persona.color}/20`}>
        <Icon className={`w-4 h-4 ${persona.color.replace('bg-', 'text-')}`} />
        <span className="text-sm font-medium text-foreground">{persona.name}</span>
      </div>
    );
  }

  if (!persona) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Financial Persona</h3>
            <p className="text-sm text-muted-foreground">Discover your spending personality</p>
          </div>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className="w-full py-3 gradient-primary rounded-xl font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {analyzing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate My Persona
            </>
          )}
        </button>
      </div>
    );
  }

  const Icon = persona.icon;
  
  return (
    <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          Your Financial Persona
        </h3>
        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"
          title="Re-analyze"
        >
          <RefreshCw className={`w-4 h-4 text-muted-foreground ${analyzing ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-16 h-16 rounded-2xl ${persona.color} flex items-center justify-center`}>
          <Icon className="w-8 h-8 text-primary-foreground" />
        </div>
        <div>
          <h4 className="text-lg font-bold text-foreground">{persona.name}</h4>
          <p className="text-sm text-muted-foreground">{persona.description}</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">Personalized Tips:</p>
        {persona.tips.map((tip, i) => (
          <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="text-primary mt-0.5">•</span>
            <span>{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
