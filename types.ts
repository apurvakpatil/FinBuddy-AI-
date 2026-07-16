export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  currencyCode: string; // Currency code when transaction was created
}

export interface Budget {
  category: string;
  limit: number;
  spent: number;
  icon: string;
  currencyCode: string; // Currency code when budget was set
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export interface Insight {
  id: string;
  type: 'warning' | 'success' | 'info';
  title: string;
  description: string;
  savings?: number;
}

export type TabType = 'dashboard' | 'chatbot' | 'calendar' | 'add' | 'budgets' | 'insights' | 'carbon' | 'settings';
