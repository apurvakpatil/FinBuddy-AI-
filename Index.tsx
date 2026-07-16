import { ThemeProvider } from '@/contexts/ThemeContext';
import { CurrencyProvider } from '@/contexts/CurrencyContext';
import { FinBuddyApp } from '@/components/finbuddy/FinBuddyApp';

const Index = () => {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <FinBuddyApp />
      </CurrencyProvider>
    </ThemeProvider>
  );
};

export default Index;
