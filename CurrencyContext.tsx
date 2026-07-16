import { createContext, useContext, useState, ReactNode } from 'react';

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  rate: number; // Rate relative to USD
}

export const currencies: Currency[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', rate: 1 },
  { code: 'EUR', name: 'Euro', symbol: '€', rate: 0.92 },
  { code: 'GBP', name: 'British Pound', symbol: '£', rate: 0.79 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 83.12 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rate: 1.36 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rate: 1.53 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rate: 149.50 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', rate: 3.67 },
];

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatAmount: (amount: number, originalCurrencyCode?: string) => string;
  convertAmount: (amount: number, fromCurrencyCode: string) => number;
  getSymbol: (currencyCode: string) => string;
  formatOriginal: (amount: number, currencyCode: string) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    const saved = localStorage.getItem('finbuddy-currency');
    if (saved) {
      const found = currencies.find(c => c.code === saved);
      return found || currencies[0];
    }
    return currencies[0];
  });

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    localStorage.setItem('finbuddy-currency', newCurrency.code);
  };

  // Get symbol for any currency code
  const getSymbol = (currencyCode: string): string => {
    const found = currencies.find(c => c.code === currencyCode);
    return found?.symbol || '$';
  };

  // Format amount in its original currency (no conversion)
  const formatOriginal = (amount: number, currencyCode: string): string => {
    const symbol = getSymbol(currencyCode);
    return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Convert amount from original currency to current display currency
  const convertAmount = (amount: number, fromCurrencyCode: string): number => {
    const fromCurrency = currencies.find(c => c.code === fromCurrencyCode);
    if (!fromCurrency) return amount;
    
    // Convert to USD first, then to target currency
    const amountInUSD = amount / fromCurrency.rate;
    const converted = amountInUSD * currency.rate;
    
    return Math.round(converted * 100) / 100;
  };

  // Format and display amount - converts if originalCurrencyCode provided and differs from current
  const formatAmount = (amount: number, originalCurrencyCode?: string): string => {
    let displayAmount = amount;
    
    if (originalCurrencyCode && originalCurrencyCode !== currency.code) {
      displayAmount = convertAmount(amount, originalCurrencyCode);
    }
    
    return `${currency.symbol}${displayAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <CurrencyContext.Provider value={{ 
      currency, 
      setCurrency, 
      formatAmount, 
      convertAmount,
      getSymbol,
      formatOriginal
    }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within CurrencyProvider');
  return context;
};
