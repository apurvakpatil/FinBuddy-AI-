import { useState } from 'react';
import { TabType, Transaction, Budget, ChatMessage, Insight } from './types';
import { initialTransactions, initialBudgets, initialMessages, initialInsights } from './data';
import { DashboardSection } from './DashboardSection';
import { ChatbotSection } from './ChatbotSection';
import { CalendarSection } from './CalendarSection';
import { AddTransactionSection } from './AddTransactionSection';
import { BudgetsSection } from './BudgetsSection';
import { InsightsSection } from './InsightsSection';
import { SettingsSection } from './SettingsSection';
import { CarbonFootprintAnalyzer } from './CarbonFootprintAnalyzer';
import { useTheme } from '@/contexts/ThemeContext';
import { useCurrency, currencies } from '@/contexts/CurrencyContext';
import {
  LayoutDashboard,
  MessageCircle,
  CalendarDays,
  PlusCircle,
  Wallet,
  Lightbulb,
  Settings,
  Bell,
  User,
  Sparkles,
  Moon,
  Sun,
  Leaf,
  ChevronDown,
} from 'lucide-react';
import { useState as useDropdownState } from 'react';

const tabs: { id: TabType; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'chatbot', label: 'Chatbot', icon: MessageCircle },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'add', label: 'Add', icon: PlusCircle },
  { id: 'budgets', label: 'Budgets', icon: Wallet },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
  { id: 'carbon', label: 'Carbon', icon: Leaf },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const FinBuddyApp = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [budgets, setBudgets] = useState<Budget[]>(initialBudgets);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [insights] = useState<Insight[]>(initialInsights);
  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardSection transactions={transactions} budgets={budgets} />;
      case 'chatbot':
        return <ChatbotSection messages={messages} setMessages={setMessages} transactions={transactions} budgets={budgets} />;
      case 'calendar':
        return <CalendarSection transactions={transactions} />;
      case 'add':
        return <AddTransactionSection transactions={transactions} setTransactions={setTransactions} />;
      case 'budgets':
        return <BudgetsSection budgets={budgets} setBudgets={setBudgets} />;
      case 'insights':
        return <InsightsSection insights={insights} budgets={budgets} transactions={transactions} />;
      case 'carbon':
        return <CarbonFootprintAnalyzer transactions={transactions} />;
      case 'settings':
        return <SettingsSection transactions={transactions} budgets={budgets} insights={insights} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-gradient">FinBuddy AI</span>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2">
              {/* Currency Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
                >
                  <span className="text-sm font-medium text-foreground">{currency.symbol} {currency.code}</span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </button>
                {showCurrencyDropdown && (
                  <>
                    <div className="fixed inset-0" onClick={() => setShowCurrencyDropdown(false)} />
                    <div className="absolute right-0 top-full mt-2 w-48 bg-card rounded-xl shadow-lg border border-border overflow-hidden z-50">
                      {currencies.map((c) => (
                        <button
                          key={c.code}
                          onClick={() => {
                            setCurrency(c);
                            setShowCurrencyDropdown(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-sm hover:bg-secondary transition-colors flex items-center justify-between ${
                            currency.code === c.code ? 'bg-primary/10 text-primary' : 'text-foreground'
                          }`}
                        >
                          <span>{c.symbol} {c.name}</span>
                          <span className="text-muted-foreground text-xs">{c.code}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-warning" />
                ) : (
                  <Moon className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
              <button className="relative p-2.5 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
              </button>
              <div className="flex items-center gap-3 pl-3 border-l border-border">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-foreground">Alex Student</p>
                  <p className="text-xs text-muted-foreground">Free Plan</p>
                </div>
                <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                  <User className="w-5 h-5 text-primary-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="sticky top-16 z-40 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'gradient-primary text-primary-foreground shadow-soft'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderContent()}
      </main>
    </div>
  );
};
