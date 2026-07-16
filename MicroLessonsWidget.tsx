import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, Trophy, ChevronRight, X, Star } from 'lucide-react';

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

interface MicroLessonsWidgetProps {
  compact?: boolean;
}

export const MicroLessonsWidget = ({ compact = false }: MicroLessonsWidgetProps) => {
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    const saved = localStorage.getItem('finbuddy-completed-lessons');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [lessonStep, setLessonStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    localStorage.setItem('finbuddy-completed-lessons', JSON.stringify(completedLessons));
  }, [completedLessons]);

  const handleStartLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setLessonStep(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleNextStep = () => {
    if (!activeLesson) return;
    if (lessonStep < activeLesson.content.length) {
      setLessonStep(prev => prev + 1);
    }
  };

  const handleAnswerSelect = (index: number) => {
    if (showResult) return;
    setSelectedAnswer(index);
  };

  const handleSubmitQuiz = () => {
    if (!activeLesson || selectedAnswer === null) return;
    setShowResult(true);
    if (selectedAnswer === activeLesson.quiz.correct && !completedLessons.includes(activeLesson.id)) {
      setCompletedLessons(prev => [...prev, activeLesson.id]);
    }
  };

  const handleCloseLesson = () => {
    setActiveLesson(null);
    setLessonStep(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const progress = Math.round((completedLessons.length / lessons.length) * 100);

  if (compact) {
    return (
      <div className="bg-card rounded-2xl p-4 shadow-card border border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <span className="font-medium text-foreground">Micro-Lessons</span>
          </div>
          <div className="flex items-center gap-1">
            <Trophy className="w-4 h-4 text-warning" />
            <span className="text-sm font-medium text-foreground">{completedLessons.length}/{lessons.length}</span>
          </div>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div className="h-full gradient-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
        <button
          onClick={() => handleStartLesson(lessons.find(l => !completedLessons.includes(l.id)) || lessons[0])}
          className="mt-3 w-full py-2 bg-secondary hover:bg-secondary/80 rounded-lg text-sm font-medium text-foreground transition-colors"
        >
          Continue Learning
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Finance Micro-Lessons</h3>
              <p className="text-sm text-muted-foreground">30-60 seconds each</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-warning/10 rounded-full">
            <Trophy className="w-4 h-4 text-warning" />
            <span className="text-sm font-medium text-foreground">{completedLessons.length}/{lessons.length}</span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium text-foreground">{progress}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full gradient-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="space-y-2">
          {lessons.map((lesson) => {
            const isCompleted = completedLessons.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                onClick={() => handleStartLesson(lesson)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors ${
                  isCompleted ? 'bg-success/10' : 'bg-secondary/50 hover:bg-secondary'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-success" />
                  ) : (
                    <BookOpen className="w-5 h-5 text-muted-foreground" />
                  )}
                  <div className="text-left">
                    <p className="font-medium text-foreground">{lesson.title}</p>
                    <p className="text-xs text-muted-foreground">{lesson.duration}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Lesson Modal */}
      {activeLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl p-6 shadow-lg border border-border max-w-lg w-full max-h-[80vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">{activeLesson.title}</h3>
              <button onClick={handleCloseLesson} className="p-1 rounded-lg hover:bg-secondary">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            {lessonStep < activeLesson.content.length ? (
              // Content steps
              <div>
                <div className="mb-4 p-4 bg-secondary/50 rounded-xl">
                  <p className="text-foreground">{activeLesson.content[lessonStep]}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Step {lessonStep + 1} of {activeLesson.content.length + 1}
                  </span>
                  <button
                    onClick={handleNextStep}
                    className="px-4 py-2 gradient-primary rounded-xl font-medium text-primary-foreground hover:opacity-90"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : (
              // Quiz
              <div>
                <p className="font-medium text-foreground mb-4">{activeLesson.quiz.question}</p>
                <div className="space-y-2 mb-4">
                  {activeLesson.quiz.options.map((option, i) => {
                    let btnClass = 'bg-secondary/50 hover:bg-secondary';
                    if (showResult) {
                      if (i === activeLesson.quiz.correct) {
                        btnClass = 'bg-success/20 border-success';
                      } else if (i === selectedAnswer && i !== activeLesson.quiz.correct) {
                        btnClass = 'bg-destructive/20 border-destructive';
                      }
                    } else if (selectedAnswer === i) {
                      btnClass = 'bg-primary/20 border-primary';
                    }
                    return (
                      <button
                        key={i}
                        onClick={() => handleAnswerSelect(i)}
                        className={`w-full p-3 rounded-xl text-left border transition-colors ${btnClass}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                
                {showResult ? (
                  <div className="text-center">
                    {selectedAnswer === activeLesson.quiz.correct ? (
                      <div className="flex items-center justify-center gap-2 text-success mb-4">
                        <Star className="w-5 h-5" />
                        <span className="font-medium">Correct! Lesson completed!</span>
                      </div>
                    ) : (
                      <p className="text-destructive mb-4">Not quite. The correct answer is highlighted.</p>
                    )}
                    <button
                      onClick={handleCloseLesson}
                      className="px-6 py-2 gradient-primary rounded-xl font-medium text-primary-foreground"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={selectedAnswer === null}
                    className="w-full py-3 gradient-primary rounded-xl font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                  >
                    Submit Answer
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
