import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useCurrency, currencies } from '@/contexts/CurrencyContext';
import { exportToCSV } from '@/lib/csvExport';
import { Transaction, Budget, Insight } from './types';
import { Globe, Bell, Moon, Sun, Download, Trash2, User, Info, FileDown, Check } from 'lucide-react';
import { toast } from 'sonner';

interface SettingsSectionProps {
  transactions: Transaction[];
  budgets: Budget[];
  insights: Insight[];
}

export const SettingsSection = ({ transactions, budgets, insights }: SettingsSectionProps) => {
  const [notifications, setNotifications] = useState(true);
  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();

  const handleExport = () => {
    exportToCSV({
      transactions,
      budgets,
      insights,
      username: 'alex-student',
    });
    toast.success('Data exported successfully!');
  };

  const handleDeleteData = () => {
    if (confirm('Are you sure you want to delete all data? This cannot be undone.')) {
      localStorage.clear();
      toast.success('All data deleted. Refreshing...');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Currency */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Globe className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Currency</h3>
            <p className="text-sm text-muted-foreground">Select your preferred currency</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {currencies.map((c) => (
            <button
              key={c.code}
              onClick={() => setCurrency(c)}
              className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                currency.code === c.code
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-secondary/50 border-transparent hover:bg-secondary text-foreground'
              }`}
            >
              <span className="font-medium">{c.symbol} {c.name}</span>
              {currency.code === c.code && <Check className="w-5 h-5" />}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Currency updates instantly across all pages, charts, and chatbot.
        </p>
      </div>

      {/* Notifications */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Push Notifications</h3>
              <p className="text-sm text-muted-foreground">Get alerts for budget limits and tips</p>
            </div>
          </div>
          <button
            onClick={() => setNotifications(!notifications)}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              notifications ? 'bg-primary' : 'bg-secondary'
            }`}
          >
            <span
              className={`absolute top-1 w-6 h-6 bg-card rounded-full shadow transition-transform ${
                notifications ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Dark Mode */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'gradient-secondary' : 'gradient-primary'}`}>
              {theme === 'dark' ? (
                <Moon className="w-5 h-5 text-primary-foreground" />
              ) : (
                <Sun className="w-5 h-5 text-primary-foreground" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Dark Mode</h3>
              <p className="text-sm text-muted-foreground">
                {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              </p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              theme === 'dark' ? 'bg-primary' : 'bg-secondary'
            }`}
          >
            <span
              className={`absolute top-1 w-6 h-6 bg-card rounded-full shadow transition-transform ${
                theme === 'dark' ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Data Export */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
            <FileDown className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Download Your Data as CSV</h3>
            <p className="text-sm text-muted-foreground">Export expenses, income, categories, dates & insights</p>
          </div>
        </div>
        <button
          onClick={handleExport}
          className="w-full py-3 gradient-primary rounded-xl font-medium text-primary-foreground hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <Download className="w-5 h-5" />
          Download finance-data-alex-student-{new Date().toISOString().split('T')[0]}.csv
        </button>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          File includes: Transactions, Budgets, Insights, and Summary
        </p>
      </div>

      {/* Delete Data */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-destructive/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Delete All Data</h3>
              <p className="text-sm text-muted-foreground">Permanently remove all your data</p>
            </div>
          </div>
          <button
            onClick={handleDeleteData}
            className="px-5 py-2.5 bg-destructive hover:bg-destructive/90 rounded-xl font-medium text-destructive-foreground transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          Account Information
        </h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-secondary/50 rounded-xl">
            <p className="text-muted-foreground">Account Type</p>
            <p className="font-medium text-foreground">Free Plan</p>
          </div>
          <div className="p-3 bg-secondary/50 rounded-xl">
            <p className="text-muted-foreground">Member Since</p>
            <p className="font-medium text-foreground">Jan 2024</p>
          </div>
          <div className="p-3 bg-secondary/50 rounded-xl">
            <p className="text-muted-foreground">Transactions</p>
            <p className="font-medium text-foreground">{transactions.length}</p>
          </div>
          <div className="p-3 bg-secondary/50 rounded-xl">
            <p className="text-muted-foreground">Currency</p>
            <p className="font-medium text-foreground">{currency.symbol} {currency.code}</p>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Info className="w-5 h-5 text-primary" />
          About FinBuddy AI
        </h3>
        <div className="text-sm text-muted-foreground space-y-2">
          <p>Version 2.0.0</p>
          <p>Your AI-powered personal finance assistant for students and first-time earners.</p>
          <div className="flex gap-4 mt-4">
            <button className="text-primary hover:underline">Privacy Policy</button>
            <button className="text-primary hover:underline">Terms of Service</button>
            <button className="text-primary hover:underline">Help Center</button>
          </div>
        </div>
      </div>
    </div>
  );
};
