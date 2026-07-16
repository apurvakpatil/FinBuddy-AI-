import { useState, useRef, useEffect } from 'react';
import { ChatMessage, Transaction, Budget } from './types';
import { useCurrency } from '@/contexts/CurrencyContext';
import { analyzePersona } from './FinancialPersonaWidget';
import { Send, Mic, Paperclip, Bot, User, Sparkles, TrendingUp, PiggyBank, Lightbulb, Target, BookOpen, CheckCircle, Star } from 'lucide-react';

interface ChatbotSectionProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  transactions: Transaction[];
  budgets: Budget[];
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  content: string[];
  quiz: {
    question: string;
    options: string[];
    correct: number;
  };
}

const lessons: Lesson[] = [
  {
    id: 'budgeting-basics',
    title: 'Budgeting Basics',
    description: 'Learn the fundamentals of creating and sticking to a budget',
    duration: '45 sec',
    content: [
      'A budget is a plan for your money that helps you track income and expenses.',
      'The 50/30/20 rule is a simple starting point: 50% for needs, 30% for wants, 20% for savings.',
      'Track every expense for one month to understand your spending patterns.',
      'Review and adjust your budget monthly to stay on track.',
    ],
    quiz: {
      question: 'What percentage should go to savings in the 50/30/20 rule?',
      options: ['10%', '20%', '30%', '50%'],
      correct: 1,
    },
  },
  {
    id: 'saving-strategies',
    title: 'Saving Strategies',
    description: 'Discover effective ways to grow your savings',
    duration: '60 sec',
    content: [
      'Pay yourself first - transfer savings before spending on anything else.',
      'Set up automatic transfers to a savings account on payday.',
      'Start an emergency fund with 3-6 months of living expenses.',
      'Use the "24-hour rule" for impulse purchases - wait before buying.',
    ],
    quiz: {
      question: 'What is "pay yourself first"?',
      options: ['Buying treats', 'Saving before spending', 'Paying bills early', 'Getting a raise'],
      correct: 1,
    },
  },
  {
    id: 'credit-basics',
    title: 'Credit Score Basics',
    description: 'Understand what affects your credit score',
    duration: '50 sec',
    content: [
      'Credit scores range from 300-850. Higher is better.',
      'Payment history is the biggest factor - always pay on time.',
      'Keep credit utilization below 30% of your limit.',
      'Check your credit report annually for free at annualcreditreport.com.',
    ],
    quiz: {
      question: 'What is the ideal credit utilization rate?',
      options: ['Under 30%', 'Under 50%', 'Under 80%', '100%'],
      correct: 0,
    },
  },
  {
    id: 'interest-loans',
    title: 'Interest & Loans',
    description: 'Learn how interest works and smart borrowing',
    duration: '55 sec',
    content: [
      'APR (Annual Percentage Rate) is the true cost of borrowing.',
      'Compound interest can work for you (savings) or against you (debt).',
      'Pay more than the minimum on credit cards to avoid interest traps.',
      'Compare loan offers and negotiate rates when possible.',
    ],
    quiz: {
      question: 'What does APR stand for?',
      options: ['Annual Payment Rate', 'Annual Percentage Rate', 'Average Payment Required', 'Annual Principal Return'],
      correct: 1,
    },
  },
  {
    id: 'smart-spending',
    title: 'Smart Spending Habits',
    description: 'Make your money go further with smart choices',
    duration: '45 sec',
    content: [
      'Distinguish between needs (essentials) and wants (nice-to-haves).',
      'Use cashback apps and student discounts wherever possible.',
      'Meal prep to save money and eat healthier.',
      'Wait for sales on non-essential purchases.',
    ],
    quiz: {
      question: 'Which is considered a "need"?',
      options: ['Latest smartphone', 'Rent payment', 'Concert tickets', 'Designer clothes'],
      correct: 1,
    },
  },
];

export const ChatbotSection = ({ messages, setMessages, transactions, budgets }: ChatbotSectionProps) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [lessonStep, setLessonStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    const saved = localStorage.getItem('finbuddy-completed-lessons');
    return saved ? JSON.parse(saved) : [];
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { formatAmount, currency, convertAmount } = useCurrency();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeLesson, lessonStep]);

  useEffect(() => {
    localStorage.setItem('finbuddy-completed-lessons', JSON.stringify(completedLessons));
  }, [completedLessons]);

  // Helper to format amounts in current currency
  const formatDisplayAmount = (amount: number) => {
    return `${currency.symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const generateBotResponse = (userMessage: string): string => {
    const lowerMsg = userMessage.toLowerCase();
    
    // Calculate totals by converting all transactions to current currency
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + convertAmount(t.amount, t.currencyCode), 0);
    const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

    // Calculate budget spent in current currency
    const budgetSpent = budgets.map(b => ({
      ...b,
      spentConverted: convertAmount(b.spent, b.currencyCode),
      limitConverted: convertAmount(b.limit, b.currencyCode)
    }));

    // Financial Persona analysis
    if (lowerMsg.includes('persona') || lowerMsg.includes('personality') || lowerMsg.includes('what type')) {
      const persona = analyzePersona(transactions, budgets);
      return `✨ **Your Financial Persona: ${persona.name}**\n\n${persona.description}\n\n💡 **Personalized Tips:**\n${persona.tips.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\nWant me to re-analyze after you add more transactions?`;
    }

    if (lowerMsg.includes('analyze') || lowerMsg.includes('expense') || lowerMsg.includes('spending')) {
      const topBudget = budgetSpent.reduce((max, b) => b.spentConverted > max.spentConverted ? b : max, budgetSpent[0]);
      return `📊 **Expense Analysis**\n\nYou've spent **${formatDisplayAmount(totalExpenses)}** this month across ${budgets.length} categories.\n\n🔸 Top spending: **${topBudget.category}** (${formatDisplayAmount(topBudget.spentConverted)})\n🔸 Savings rate: **${savingsRate}%**\n\n💡 Tip: Try reducing ${topBudget.category} expenses by 10% to save an extra ${formatDisplayAmount(Math.round(topBudget.spentConverted * 0.1))}/month!`;
    }

    if (lowerMsg.includes('budget') || lowerMsg.includes('generate')) {
      const overBudget = budgetSpent.filter(b => b.spentConverted > b.limitConverted);
      return `📋 **Budget Status**\n\n${overBudget.length > 0 
        ? `⚠️ **${overBudget.length} categories over budget:**\n${overBudget.map(b => `• ${b.category}: ${formatDisplayAmount(b.spentConverted)}/${formatDisplayAmount(b.limitConverted)} (+${formatDisplayAmount(b.spentConverted - b.limitConverted)})`).join('\n')}`
        : '✅ All budgets on track!'}\n\n💡 Consider the 50/30/20 rule:\n• 50% needs (${formatDisplayAmount(Math.round(totalIncome * 0.5))})\n• 30% wants (${formatDisplayAmount(Math.round(totalIncome * 0.3))})\n• 20% savings (${formatDisplayAmount(Math.round(totalIncome * 0.2))})`;
    }

    if (lowerMsg.includes('saving') || lowerMsg.includes('tip') || lowerMsg.includes('advice')) {
      return `💰 **Savings Tips for Students**\n\n1. **Meal prep** - Save ${formatAmount(150, 'USD')}-${formatAmount(200, 'USD')}/month on food\n2. **Student discounts** - Always ask! Save 10-20%\n3. **Public transport** - Consider monthly passes\n4. **Free entertainment** - Campus events, libraries\n5. **Automate savings** - Even ${formatAmount(25, 'USD')}/week = ${formatAmount(1300, 'USD')}/year\n\n🎯 Your current savings rate is **${savingsRate}%** - ${savingsRate >= 20 ? 'Great job!' : 'Aim for 20%!'}`;
    }

    if (lowerMsg.includes('balance') || lowerMsg.includes('summary') || lowerMsg.includes('overview')) {
      return `📈 **Financial Summary**\n\n💵 Income: **${formatDisplayAmount(totalIncome)}**\n💸 Expenses: **${formatDisplayAmount(totalExpenses)}**\n💰 Balance: **${formatDisplayAmount(totalIncome - totalExpenses)}**\n📊 Savings Rate: **${savingsRate}%**\n\n${savingsRate >= 20 ? '🌟 You\'re on track! Keep it up!' : '💡 Try to boost your savings rate to 20% for financial security.'}`;
    }

    if (lowerMsg.includes('carbon') || lowerMsg.includes('environment') || lowerMsg.includes('eco')) {
      const carbonEstimate = Math.round(totalExpenses * 0.15);
      return `🌱 **Your Carbon Footprint Estimate**\n\nBased on your spending of ${formatDisplayAmount(totalExpenses)}, your estimated monthly CO₂ impact is approximately **${carbonEstimate} kg**.\n\n🌿 **Eco-Tips:**\n• Use public transport 2+ days/week\n• Meal plan to reduce food waste\n• Choose sustainable brands\n\nCheck the Carbon tab for detailed analysis!`;
    }

    return `I can help you with:\n\n• **Analyze expenses** - Get insights on your spending\n• **Budget tips** - See your budget status\n• **Savings advice** - Personalized saving tips\n• **Summary** - Quick financial overview\n• **My persona** - Discover your financial personality\n• **Teach me a finance lesson** - Start learning!\n• **Carbon footprint** - Check eco-impact\n\nWhat would you like to know? 😊`;
  };

  const startLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setLessonStep(0);
    setSelectedAnswer(null);
    setShowQuizResult(false);
    
    const botMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'bot',
      content: `📚 **Starting Lesson: ${lesson.title}**\n\n${lesson.description}\n\n⏱️ Duration: ${lesson.duration}`,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, botMessage]);
  };

  const handleLessonNext = () => {
    if (!activeLesson) return;
    
    if (lessonStep < activeLesson.content.length) {
      const contentMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'bot',
        content: `📖 **Step ${lessonStep + 1}/${activeLesson.content.length}**\n\n${activeLesson.content[lessonStep]}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, contentMessage]);
      setLessonStep(prev => prev + 1);
    }
  };

  const handleQuizAnswer = (index: number) => {
    if (showQuizResult || !activeLesson) return;
    setSelectedAnswer(index);
  };

  const handleQuizSubmit = () => {
    if (!activeLesson || selectedAnswer === null) return;
    setShowQuizResult(true);
    
    const isCorrect = selectedAnswer === activeLesson.quiz.correct;
    
    if (isCorrect && !completedLessons.includes(activeLesson.id)) {
      setCompletedLessons(prev => [...prev, activeLesson.id]);
    }

    const resultMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'bot',
      content: isCorrect 
        ? `🎉 **Correct!** Great job! You've completed the "${activeLesson.title}" lesson and earned a badge! 🏅\n\nYou've completed ${completedLessons.length + 1}/${lessons.length} lessons.`
        : `❌ **Not quite!** The correct answer was: **${activeLesson.quiz.options[activeLesson.quiz.correct]}**\n\nDon't worry, learning takes practice! Try another lesson or revisit this one later.`,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, resultMessage]);
  };

  const finishLesson = () => {
    setActiveLesson(null);
    setLessonStep(0);
    setSelectedAnswer(null);
    setShowQuizResult(false);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setIsTyping(true);

    // Check for lesson commands
    const lowerInput = userInput.toLowerCase();
    if (lowerInput.includes('teach') || lowerInput.includes('lesson') || lowerInput.includes('learn')) {
      setTimeout(() => {
        setIsTyping(false);
        const availableLessons = lessons.filter(l => !completedLessons.includes(l.id));
        const nextLesson = availableLessons.length > 0 ? availableLessons[0] : lessons[0];
        
        const botMessage: ChatMessage = {
          id: Date.now().toString(),
          role: 'bot',
          content: `📚 **Finance Micro-Lessons**\n\nYou've completed ${completedLessons.length}/${lessons.length} lessons.\n\nAvailable lessons:\n${lessons.map((l, i) => `${completedLessons.includes(l.id) ? '✅' : '📖'} ${i + 1}. ${l.title} (${l.duration})`).join('\n')}\n\nI'll start with "${nextLesson.title}". Ready to learn?`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botMessage]);
        
        setTimeout(() => startLesson(nextLesson), 500);
      }, 800);
      return;
    }

    setTimeout(() => {
      const botResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: generateBotResponse(userInput),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1200);
  };

  const quickActions = [
    { label: 'Analyze expenses', icon: TrendingUp },
    { label: 'Generate budget', icon: PiggyBank },
    { label: 'Savings tips', icon: Lightbulb },
    { label: 'My persona', icon: Target },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-220px)] animate-fade-in">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                message.role === 'bot' ? 'gradient-primary' : 'bg-secondary'
              }`}
            >
              {message.role === 'bot' ? (
                <Bot className="w-5 h-5 text-primary-foreground" />
              ) : (
                <User className="w-5 h-5 text-secondary-foreground" />
              )}
            </div>
            <div
              className={`max-w-[75%] rounded-2xl p-4 ${
                message.role === 'bot'
                  ? 'bg-card border border-border shadow-soft'
                  : 'gradient-primary text-primary-foreground'
              }`}
            >
              <div className={`text-sm whitespace-pre-line ${message.role === 'user' ? 'text-primary-foreground' : 'text-foreground'}`}>
                {message.content.split('**').map((part, i) => 
                  i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                )}
              </div>
              <p className={`text-xs mt-2 ${message.role === 'bot' ? 'text-muted-foreground' : 'text-primary-foreground/70'}`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* Active Lesson Content */}
        {activeLesson && lessonStep < activeLesson.content.length && (
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="max-w-[75%] bg-card border border-border rounded-2xl p-4 shadow-soft">
              <p className="text-sm text-foreground mb-3">{activeLesson.content[lessonStep]}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Step {lessonStep + 1}/{activeLesson.content.length}</span>
                <button
                  onClick={handleLessonNext}
                  className="px-4 py-2 gradient-primary rounded-lg text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  {lessonStep < activeLesson.content.length - 1 ? 'Next' : 'Start Quiz'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quiz Section */}
        {activeLesson && lessonStep >= activeLesson.content.length && !showQuizResult && (
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center flex-shrink-0">
              <Star className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="max-w-[85%] bg-card border border-border rounded-2xl p-4 shadow-soft">
              <p className="font-medium text-foreground mb-3">📝 Quiz: {activeLesson.quiz.question}</p>
              <div className="space-y-2 mb-4">
                {activeLesson.quiz.options.map((option, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuizAnswer(i)}
                    className={`w-full p-3 rounded-xl text-left text-sm transition-colors border ${
                      selectedAnswer === i 
                        ? 'bg-primary/20 border-primary text-foreground' 
                        : 'bg-secondary/50 border-transparent hover:bg-secondary text-foreground'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <button
                onClick={handleQuizSubmit}
                disabled={selectedAnswer === null}
                className="w-full py-2 gradient-primary rounded-lg text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                Submit Answer
              </button>
            </div>
          </div>
        )}

        {/* Quiz Result Actions */}
        {showQuizResult && (
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-success/20 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 shadow-soft">
              <p className="text-sm text-foreground mb-3">What would you like to do next?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    finishLesson();
                    setInput('teach me a finance lesson');
                    setTimeout(() => handleSend(), 100);
                  }}
                  className="px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium text-foreground"
                >
                  Another Lesson
                </button>
                <button
                  onClick={finishLesson}
                  className="px-4 py-2 gradient-primary rounded-lg text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {isTyping && (
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 shadow-soft">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 flex gap-2 overflow-x-auto">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => setInput(action.label)}
            className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-full text-sm font-medium text-secondary-foreground whitespace-nowrap transition-colors"
          >
            <action.icon className="w-4 h-4 text-primary" />
            {action.label}
          </button>
        ))}
        <button
          onClick={() => setInput('teach me a finance lesson')}
          className="flex items-center gap-2 px-4 py-2 bg-accent/20 hover:bg-accent/30 rounded-full text-sm font-medium text-foreground whitespace-nowrap transition-colors"
        >
          <BookOpen className="w-4 h-4 text-accent" />
          📚 Learn Finance
        </button>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border bg-card">
        <div className="flex items-center gap-3">
          <button className="p-3 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors">
            <Paperclip className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask FinBuddy anything about your finances..."
              className="w-full px-4 py-3 bg-secondary rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
            <Sparkles className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/50" />
          </div>
          <button className="p-3 rounded-xl bg-secondary hover:bg-secondary/80 transition-colors">
            <Mic className="w-5 h-5 text-muted-foreground" />
          </button>
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-3 rounded-xl gradient-primary hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Send className="w-5 h-5 text-primary-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
};
