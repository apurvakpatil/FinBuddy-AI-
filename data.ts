import { Transaction, Budget, ChatMessage, Insight } from './types';

export const initialTransactions: Transaction[] = [
  { id: '1', type: 'income', amount: 3500, category: 'Salary', description: 'Monthly salary', date: '2024-01-01', currencyCode: 'USD' },
  { id: '2', type: 'expense', amount: 450, category: 'Food', description: 'Groceries', date: '2024-01-05', currencyCode: 'USD' },
  { id: '3', type: 'expense', amount: 120, category: 'Transport', description: 'Uber rides', date: '2024-01-08', currencyCode: 'USD' },
  { id: '4', type: 'expense', amount: 280, category: 'Shopping', description: 'New clothes', date: '2024-01-12', currencyCode: 'USD' },
  { id: '5', type: 'expense', amount: 85, category: 'Entertainment', description: 'Netflix & Spotify', date: '2024-01-15', currencyCode: 'USD' },
  { id: '6', type: 'expense', amount: 200, category: 'Bills', description: 'Electricity', date: '2024-01-18', currencyCode: 'USD' },
  { id: '7', type: 'expense', amount: 150, category: 'Food', description: 'Dining out', date: '2024-01-20', currencyCode: 'USD' },
  { id: '8', type: 'expense', amount: 65, category: 'Transport', description: 'Bus pass', date: '2024-01-22', currencyCode: 'USD' },
];

export const initialBudgets: Budget[] = [
  { category: 'Food', limit: 500, spent: 600, icon: '🍔', currencyCode: 'USD' },
  { category: 'Transport', limit: 200, spent: 185, icon: '🚗', currencyCode: 'USD' },
  { category: 'Shopping', limit: 300, spent: 280, icon: '🛍️', currencyCode: 'USD' },
  { category: 'Entertainment', limit: 100, spent: 85, icon: '🎬', currencyCode: 'USD' },
  { category: 'Bills', limit: 250, spent: 200, icon: '📄', currencyCode: 'USD' },
];

export const initialMessages: ChatMessage[] = [
  {
    id: '1',
    role: 'bot',
    content: "Hi! I'm FinBuddy, your personal finance assistant. I'm here to help you track spending, plan budgets, and reach your financial goals. How can I help you today?",
    timestamp: new Date(),
  },
];

export const initialInsights: Insight[] = [
  { id: '1', type: 'warning', title: 'Food Budget Exceeded', description: 'You\'ve spent $600 on Food this month, exceeding your $500 budget by 20%.', savings: 100 },
  { id: '2', type: 'success', title: 'Transport Savings', description: 'Great job! You\'re under your transport budget. Consider saving the extra $15.', savings: 15 },
  { id: '3', type: 'info', title: 'Spending Pattern', description: 'You tend to spend more on weekends. Try setting daily limits for better control.' },
  { id: '4', type: 'warning', title: 'Shopping Alert', description: 'You\'re at 93% of your shopping budget with 10 days left in the month.' },
];

export const expenseCategories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Health', 'Education', 'Other'];
export const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];

export const categoryColors: Record<string, string> = {
  Food: '#14b8a6',
  Transport: '#3b82f6',
  Shopping: '#f59e0b',
  Entertainment: '#8b5cf6',
  Bills: '#ef4444',
  Health: '#10b981',
  Education: '#6366f1',
  Other: '#6b7280',
};
