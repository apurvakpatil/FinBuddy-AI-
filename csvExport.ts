import { Transaction, Budget, Insight } from '@/components/finbuddy/types';

interface ExportData {
  transactions: Transaction[];
  budgets: Budget[];
  insights: Insight[];
  username?: string;
}

export const exportToCSV = ({ transactions, budgets, insights, username = 'user' }: ExportData) => {
  const date = new Date().toISOString().split('T')[0];
  const filename = `finance-data-${username}-${date}.csv`;

  // Build CSV content
  let csv = '';

  // Transactions section - now includes currency
  csv += '=== TRANSACTIONS ===\n';
  csv += 'Type,Amount,Currency,Category,Description,Date\n';
  transactions.forEach(t => {
    csv += `${t.type},${t.amount},${t.currencyCode || 'USD'},"${t.category}","${t.description}",${t.date}\n`;
  });

  csv += '\n=== BUDGETS ===\n';
  csv += 'Category,Limit,Currency,Spent,Remaining,Status\n';
  budgets.forEach(b => {
    const remaining = b.limit - b.spent;
    const status = b.spent > b.limit ? 'Over Budget' : b.spent > b.limit * 0.8 ? 'Near Limit' : 'On Track';
    csv += `"${b.category}",${b.limit},${b.currencyCode || 'USD'},${b.spent},${remaining},${status}\n`;
  });

  csv += '\n=== INSIGHTS ===\n';
  csv += 'Type,Title,Description,Potential Savings\n';
  insights.forEach(i => {
    csv += `${i.type},"${i.title}","${i.description}",${i.savings || 0}\n`;
  });

  // Summary section
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

  csv += '\n=== SUMMARY ===\n';
  csv += 'Metric,Value\n';
  csv += `Total Income,${totalIncome}\n`;
  csv += `Total Expenses,${totalExpenses}\n`;
  csv += `Balance,${balance}\n`;
  csv += `Savings Rate,${savingsRate}%\n`;
  csv += `Total Transactions,${transactions.length}\n`;
  csv += `Export Date,${date}\n`;

  // Create download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
