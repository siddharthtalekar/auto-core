"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Editor from "@monaco-editor/react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";

const LANGUAGES = ["Python", "Java", "JavaScript", "C++", "Go"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const TOPICS_BY_LANG: Record<string, string[]> = {
  Python: ["Variables", "Loops", "Functions", "OOP", "Decorators", "Generators"],
  Java: ["Basics", "Classes", "Interfaces", "Streams", "Concurrency", "Collections"],
  JavaScript: ["DOM", "Promises", "Closures", "ES6", "Async/Await", "React"],
  "C++": ["Pointers", "Classes", "STL", "Memory Management", "Templates"],
  Go: ["Goroutines", "Channels", "Structs", "Interfaces", "Error Handling"],
};

export default function QuizPage() {
  const [activeTab, setActiveTab] = useState<"create" | "history" | "analytics">("create");
  const [history, setHistory] = useState<any[]>([]);
  const [step, setStep] = useState(1);
  
  // Config state
  const [quizMode, setQuizMode] = useState<"MCQ" | "Practical" | "Interview">("MCQ");
  const [language, setLanguage] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [numQuestions, setNumQuestions] = useState<number | string>(5);
  const [timerMinutes, setTimerMinutes] = useState<number | string>(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  
  // MCQ state
  const [quizData, setQuizData] = useState<any[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  
  // Practical state
  const [practicalData, setPracticalData] = useState<any>(null);
  const [practicalCode, setPracticalCode] = useState<string>("");
  const [practicalResult, setPracticalResult] = useState<any>(null);
  const [practicalHint, setPracticalHint] = useState<string>("");
  const [gettingHint, setGettingHint] = useState(false);
  // Interview state
  const [interviewMessages, setInterviewMessages] = useState<any[]>([]);
  const [interviewInput, setInterviewInput] = useState("");
  const [interviewLoading, setInterviewLoading] = useState(false);

  // General state
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [flashcardAdding, setFlashcardAdding] = useState<Record<number, boolean>>({});

  const gamification = useMemo(() => {
    let totalXp = 0;
    history.forEach(h => {
      if (h.mode === "MCQ") {
        totalXp += (h.score || 0) * 10;
      } else if (h.mode === "Practical") {
        if (h.is_correct) totalXp += 50;
      }
    });
    
    const dates = history.map(h => new Date(h.created_at).toDateString());
    const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let streak = 0;
    const today = new Date();
    today.setHours(0,0,0,0);

    let checkDate = new Date(today);
    
    if (uniqueDates.length > 0) {
       const firstDate = new Date(uniqueDates[0]);
       firstDate.setHours(0,0,0,0);
       
       const diff = (today.getTime() - firstDate.getTime()) / (1000 * 3600 * 24);
       if (diff <= 1) {
         streak = 1;
         checkDate = firstDate;
         for (let i = 1; i < uniqueDates.length; i++) {
            const nextDate = new Date(uniqueDates[i]);
            nextDate.setHours(0,0,0,0);
            if ((checkDate.getTime() - nextDate.getTime()) / (1000 * 3600 * 24) === 1) {
                streak++;
                checkDate = nextDate;
            } else {
                break;
            }
         }
       }
    }

    const level = Math.floor(totalXp / 100) + 1;
    const currentLevelXp = totalXp % 100;
    return { totalXp, streak, level, currentLevelXp };
  }, [history]);

  useEffect(() => {
    if (language && history.length > 0) {
      const langHistory = history.filter(h => h.language === language && h.mode === "MCQ" && h.score !== null);
      if (langHistory.length > 0) {
        // Calculate average score percentage for the most recent 5 quizzes in this language
        const recent = langHistory.slice(0, 5);
        let totalScore = 0;
        let totalQs = 0;
        recent.forEach(h => {
          totalScore += h.score;
          totalQs += h.total_questions;
        });
        const avg = totalQs > 0 ? (totalScore / totalQs) : 0;
        
        // Find most common difficulty played recently (if we stored it... wait, we didn't store difficulty in QuizResult!)
        // Since we don't store difficulty, let's just use absolute average score to recommend.
        if (avg >= 0.8) setDifficulty("Hard");
        else if (avg >= 0.5) setDifficulty("Medium");
        else setDifficulty("Easy");
      } else {
        setDifficulty("Medium"); // Default
      }
    }
  }, [language, history]);

  const addToFlashcards = async (front: string, back: string, idx: number) => {
    setFlashcardAdding(prev => ({ ...prev, [idx]: true }));
    try {
      const deckName = `Quiz - ${language}`;
      let decksRes = await fetch("http://localhost:8000/api/v1/flashcards/decks");
      let decks = await decksRes.json();
      let targetDeck = decks.find((d: any) => d.name === deckName);
      
      if (!targetDeck) {
        const createDeckRes = await fetch("http://localhost:8000/api/v1/flashcards/decks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: deckName, description: `Flashcards generated from ${language} quizzes.` })
        });
        targetDeck = await createDeckRes.json();
      }

      await fetch("http://localhost:8000/api/v1/flashcards/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deck_id: targetDeck.id,
          front: front,
          back: back
        })
      });
      alert("Added to flashcards!");
    } catch (e) {
      alert("Error adding to flashcards: " + e);
    }
    setFlashcardAdding(prev => ({ ...prev, [idx]: false }));
  };

  useEffect(() => {
    if (activeTab === "history" || activeTab === "analytics") {
      fetchHistory();
    }
  }, [activeTab]);

  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (timeLeft !== null && timeLeft > 0 && (step === 2 || step === 4)) {
      timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0 && (step === 2 || step === 4)) {
      if (step === 2) submitMCQ();
      if (step === 4) submitPractical();
    }
    return () => clearTimeout(timerId);
  }, [timeLeft, step]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/quiz/history");
      const data = await res.json();
      setHistory(data.history || []);
    } catch (e) {
      console.error("Failed to fetch history:", e);
    }
  };

  const generateQuiz = async () => {
    setLoading(true);
    try {
      const time = parseInt(timerMinutes as string) || 0;
      if (time > 0) setTimeLeft(time * 60);
      else setTimeLeft(null);

      if (quizMode === "MCQ") {
        const res = await fetch("http://localhost:8000/api/v1/quiz/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language,
            difficulty,
            topics: selectedTopics.length > 0 ? selectedTopics : ["General"],
            num_questions: typeof numQuestions === 'number' ? numQuestions : parseInt(numQuestions as string) || 5
          })
        });
        const data = await res.json();
        if (data.quiz && data.quiz.length > 0) {
          setQuizData(data.quiz);
          setStep(2);
        } else {
          alert("Failed to generate quiz properly. Try again.");
        }
      } else if (quizMode === "Practical") {
        const res = await fetch("http://localhost:8000/api/v1/quiz/practical/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language,
            difficulty,
            topics: selectedTopics.length > 0 ? selectedTopics : ["General"]
          })
        });
        const data = await res.json();
        if (data.problem) {
          setPracticalData(data.problem);
          setPracticalCode(data.problem.starter_code || "");
          setPracticalHint("");
          setStep(4);
        } else {
          alert("Failed to generate practical problem properly. Try again.");
        }
      } else if (quizMode === "Interview") {
        setInterviewMessages([]);
        setStep(6);
        sendInterviewMessage("Start", true); // Send initial hidden message to start
      }
    } catch (e) {
      alert("Error generating quiz: " + e);
    }
    setLoading(false);
  };

  const sendInterviewMessage = async (text: string, isStart = false) => {
    if (!isStart && !text.trim()) return;
    
    let currentMsgs = [...interviewMessages];
    if (!isStart) {
      currentMsgs.push({ role: "user", content: text });
      setInterviewMessages([...currentMsgs]);
      setInterviewInput("");
    }
    
    setInterviewLoading(true);
    try {
      const apiMessages = currentMsgs.map(m => ({ role: m.role, content: m.content }));
      const res = await fetch("http://localhost:8000/api/v1/quiz/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          difficulty,
          topics: selectedTopics.length > 0 ? selectedTopics : ["General"],
          messages: apiMessages
        })
      });
      const data = await res.json();
      if (data.response) {
        setInterviewMessages([...currentMsgs, { role: "assistant", content: data.response }]);
      }
    } catch (e) {
      alert("Error getting interview response: " + e);
    }
    setInterviewLoading(false);
  };

  const endInterview = async () => {
    const details = JSON.stringify({ messages: interviewMessages });
    await saveQuizResult("Interview", null, null, null, details);
    setStep(1);
    setActiveTab("history");
    setInterviewMessages([]);
  };

  const saveQuizResult = async (mode: string, score: number | null, total: number | null, isCorrect: boolean | null, details: string) => {
    try {
      await fetch("http://localhost:8000/api/v1/quiz/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          language,
          topics: selectedTopics.length > 0 ? selectedTopics : ["General"],
          score,
          total_questions: total,
          is_correct: isCorrect,
          details
        })
      });
    } catch (e) {
      console.error("Failed to save result:", e);
    }
  };

  const submitMCQ = async () => {
    setTimeLeft(null); // stop timer
    setStep(3); // Result step

    const score = quizData.reduce((acc, q, idx) => {
      return acc + (userAnswers[idx] === q.correct_answer_index ? 1 : 0);
    }, 0);

    const details = JSON.stringify({ quizData, userAnswers });
    await saveQuizResult("MCQ", score, quizData.length, null, details);
  };

  const getPracticalHint = async () => {
    setGettingHint(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/quiz/practical/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          problem_description: practicalData.description,
          user_code: practicalCode
        })
      });
      const data = await res.json();
      if (data.hint) {
        setPracticalHint(data.hint);
      }
    } catch (e) {
      alert("Error getting hint: " + e);
    }
    setGettingHint(false);
  };

  const submitPractical = async () => {
    setTimeLeft(null);
    setChecking(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/quiz/practical/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          problem_description: practicalData.description,
          user_code: practicalCode
        })
      });
      const data = await res.json();
      if (data.result) {
        setPracticalResult(data.result);
        setStep(5);

        const details = JSON.stringify({ problem: practicalData, user_code: practicalCode, result: data.result });
        await saveQuizResult("Practical", null, null, data.result.is_correct, details);
      } else {
        alert("Failed to check practical code.");
      }
    } catch (e) {
      alert("Error checking code: " + e);
    }
    setChecking(false);
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  if (activeTab === "history" && step === 1) {
    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-primary">Quiz History</h1>
            <p className="text-muted-foreground">Review your past performance.</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-4 bg-muted/50 p-2 rounded-lg">
              <div className="text-center px-2">
                <div className="text-xs text-muted-foreground font-semibold uppercase">Level</div>
                <div className="text-lg font-bold text-primary">{gamification.level}</div>
              </div>
              <div className="text-center px-2 border-l border-r border-border/50">
                <div className="text-xs text-muted-foreground font-semibold uppercase">XP</div>
                <div className="text-lg font-bold">{gamification.totalXp}</div>
              </div>
              <div className="text-center px-2">
                <div className="text-xs text-muted-foreground font-semibold uppercase">Streak</div>
                <div className="text-lg font-bold text-orange-500">{gamification.streak} 🔥</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setActiveTab("analytics")}>View Analytics</Button>
              <Button variant="outline" onClick={() => setActiveTab("create")}>Back to Create</Button>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 rounded-xl border bg-card p-4 h-[60vh]">
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No past quizzes found.</p>
          ) : (
            <div className="space-y-4">
              {history.map((h, i) => (
                <div key={i} className="flex justify-between items-center p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={h.mode === "MCQ" ? "default" : "secondary"}>{h.mode}</Badge>
                      <Badge variant="outline">{h.language}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mt-2 truncate max-w-xs">{h.topics}</div>
                    <div className="text-xs text-muted-foreground mt-1">{new Date(h.created_at).toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    {h.mode === "MCQ" ? (
                      <div className="text-2xl font-bold">{h.score} / {h.total_questions}</div>
                    ) : (
                      <div className={`text-lg font-bold ${h.is_correct ? 'text-green-500' : 'text-red-500'}`}>
                        {h.is_correct ? "Correct" : "Failed"}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    );
  }

  if (activeTab === "analytics" && step === 1) {
    const mcqHistory = history.filter(h => h.mode === "MCQ" && h.score !== null);
    const accuracyData = mcqHistory.map((h, i) => ({
      name: `Q${i+1}`,
      score: (h.score / h.total_questions) * 100
    }));

    const langCount: Record<string, number> = {};
    history.forEach(h => {
      langCount[h.language] = (langCount[h.language] || 0) + 1;
    });
    const langData = Object.keys(langCount).map(k => ({ name: k, count: langCount[k] }));

    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-primary">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Track your learning progress.</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-4 bg-muted/50 p-2 rounded-lg">
              <div className="text-center px-2">
                <div className="text-xs text-muted-foreground font-semibold uppercase">Level</div>
                <div className="text-lg font-bold text-primary">{gamification.level}</div>
              </div>
              <div className="text-center px-2 border-l border-r border-border/50">
                <div className="text-xs text-muted-foreground font-semibold uppercase">XP</div>
                <div className="text-lg font-bold">{gamification.totalXp}</div>
              </div>
              <div className="text-center px-2">
                <div className="text-xs text-muted-foreground font-semibold uppercase">Streak</div>
                <div className="text-lg font-bold text-orange-500">{gamification.streak} 🔥</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setActiveTab("history")}>View History</Button>
              <Button variant="outline" onClick={() => setActiveTab("create")}>Back to Create</Button>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 rounded-xl border bg-card p-6 h-[60vh]">
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Not enough data for analytics. Complete some quizzes first!</p>
          ) : (
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">MCQ Accuracy Over Time (%)</h3>
                <div className="h-64 border rounded-xl p-4 bg-background">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={accuracyData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="score" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Quizzes by Language</h3>
                <div className="h-64 border rounded-xl p-4 bg-background">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={langData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </ScrollArea>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-primary">Create a Quiz</h1>
            <p className="text-muted-foreground">Customize your learning experience.</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-4 bg-muted/50 p-2 rounded-lg">
              <div className="text-center px-2">
                <div className="text-xs text-muted-foreground font-semibold uppercase">Level</div>
                <div className="text-lg font-bold text-primary">{gamification.level}</div>
              </div>
              <div className="text-center px-2 border-l border-r border-border/50">
                <div className="text-xs text-muted-foreground font-semibold uppercase">XP</div>
                <div className="text-lg font-bold">{gamification.totalXp}</div>
              </div>
              <div className="text-center px-2">
                <div className="text-xs text-muted-foreground font-semibold uppercase">Streak</div>
                <div className="text-lg font-bold text-orange-500">{gamification.streak} 🔥</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setActiveTab("analytics")}>View Analytics</Button>
              <Button variant="outline" onClick={() => setActiveTab("history")}>View History</Button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">1. Select Mode</h2>
          <div className="flex gap-2">
            <Button 
              variant={quizMode === "MCQ" ? "default" : "outline"} 
              onClick={() => setQuizMode("MCQ")}
            >
              Multiple Choice
            </Button>
            <Button 
              variant={quizMode === "Practical" ? "default" : "outline"} 
              onClick={() => setQuizMode("Practical")}
            >
              Practical (Coding)
            </Button>
            <Button 
              variant={quizMode === "Interview" ? "default" : "outline"} 
              onClick={() => setQuizMode("Interview")}
            >
              Mock Interview
            </Button>
          </div>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">2. Select Language</h2>
          <div className="flex gap-2 flex-wrap">
            {LANGUAGES.map(lang => (
              <Button 
                key={lang} 
                variant={language === lang ? "default" : "outline"} 
                onClick={() => { setLanguage(lang); setSelectedTopics([]); }}
              >
                {lang}
              </Button>
            ))}
          </div>
        </div>

        {language && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">3. Select Difficulty</h2>
              {history.filter(h => h.language === language).length > 0 && (
                <Badge variant="secondary" className="ml-2 bg-blue-500/10 text-blue-500 border-blue-500/20">AI Recommended: {difficulty}</Badge>
              )}
            </div>
            <div className="flex gap-2">
              {DIFFICULTIES.map(diff => (
                <Button 
                  key={diff} 
                  variant={difficulty === diff ? "default" : "outline"} 
                  onClick={() => setDifficulty(diff)}
                >
                  {diff}
                </Button>
              ))}
            </div>
          </div>
        )}

        {difficulty && language && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-semibold">4. Select Topics (Optional)</h2>
            <div className="flex gap-2 flex-wrap">
              {TOPICS_BY_LANG[language]?.map(topic => (
                <Badge 
                  key={topic} 
                  variant={selectedTopics.includes(topic) ? "default" : "outline"}
                  className="cursor-pointer text-sm py-1 px-3"
                  onClick={() => toggleTopic(topic)}
                >
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {difficulty && language && (
          <div className="grid grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4">
            {quizMode === "MCQ" && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Number of Questions</h2>
                <div className="flex items-center gap-4">
                  <Input 
                    type="text" 
                    inputMode="numeric"
                    value={numQuestions} 
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setNumQuestions(val);
                    }} 
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Timer (Minutes, 0 = off)</h2>
              <div className="flex items-center gap-4">
                <Input 
                  type="text" 
                  inputMode="numeric"
                  value={timerMinutes} 
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setTimerMinutes(val);
                  }} 
                />
              </div>
            </div>
          </div>
        )}

        <div className="pt-8">
          <Button 
            size="lg" 
            disabled={!language || !difficulty || loading || (quizMode === "MCQ" && !numQuestions)} 
            onClick={generateQuiz}
            className="w-full sm:w-auto"
          >
            {loading ? "Generating with Llama..." : quizMode === "Interview" ? "Start Interview" : "Generate Quiz"}
          </Button>
        </div>
      </div>
    );
  }

  // --- MCQ Views ---
  if (step === 2) {
    const q = quizData[currentQuestionIdx];
    const hasAnswered = userAnswers[currentQuestionIdx] !== undefined;
    const isCorrect = hasAnswered ? userAnswers[currentQuestionIdx] === q.correct_answer_index : null;

    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8 relative">
        {timeLeft !== null && (
           <div className="absolute top-4 right-8 text-2xl font-mono font-bold text-red-500 animate-pulse">
             {formatTime(timeLeft)}
           </div>
        )}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Question {currentQuestionIdx + 1} of {quizData.length}</h1>
          <Badge variant="secondary">{language} - {difficulty}</Badge>
        </div>
        
        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
          <p className="text-lg">{q.question}</p>
          
          <div className="space-y-3">
            {q.options.map((opt: string, idx: number) => {
              const isSelected = userAnswers[currentQuestionIdx] === idx;
              const isActualCorrect = q.correct_answer_index === idx;
              
              let styleClass = "hover:bg-accent";
              if (hasAnswered) {
                 if (isActualCorrect) {
                    styleClass = "bg-green-500/20 border-green-500";
                 } else if (isSelected && !isActualCorrect) {
                    styleClass = "bg-red-500/20 border-red-500";
                 } else {
                    styleClass = "opacity-50 cursor-not-allowed border-transparent";
                 }
              } else if (isSelected) {
                 styleClass = "bg-primary/10 border-primary";
              }

              return (
                <div 
                  key={idx} 
                  onClick={() => !hasAnswered && setUserAnswers({ ...userAnswers, [currentQuestionIdx]: idx })}
                  className={`p-4 border rounded-lg transition-colors ${hasAnswered ? "cursor-default" : "cursor-pointer"} ${styleClass}`}
                >
                  {opt}
                </div>
              );
            })}
          </div>

          {hasAnswered && (
             <div className="mt-4 p-4 bg-background rounded-lg border text-sm text-muted-foreground animate-in fade-in slide-in-from-bottom-2">
               <strong className={`text-base ${isCorrect ? "text-green-500" : "text-red-500"}`}>
                 {isCorrect ? "Correct!" : "Incorrect."}
               </strong> 
               <br />
               <span className="text-foreground font-semibold">Explanation:</span> {q.explanation}
             </div>
          )}
        </div>

        <div className="flex justify-between pt-4">
          <Button 
            variant="outline" 
            disabled={currentQuestionIdx === 0}
            onClick={() => setCurrentQuestionIdx(prev => prev - 1)}
          >
            Previous
          </Button>
          
          {currentQuestionIdx === quizData.length - 1 ? (
            <Button onClick={submitMCQ} disabled={!hasAnswered && timeLeft !== null && timeLeft > 0}>
              Submit Quiz
            </Button>
          ) : (
            <Button 
              onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
              disabled={!hasAnswered}
            >
              Next
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (step === 3) {
    const score = quizData.reduce((acc, q, idx) => {
      return acc + (userAnswers[idx] === q.correct_answer_index ? 1 : 0);
    }, 0);

    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Quiz Results</h1>
          <p className="text-xl">You scored <span className="text-primary font-bold">{score}</span> out of {quizData.length}</p>
        </div>

        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6">
            {quizData.map((q, idx) => {
              const isCorrect = userAnswers[idx] === q.correct_answer_index;
              return (
                <div key={idx} className={`border rounded-xl p-6 space-y-4 ${isCorrect ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"}`}>
                  <h3 className="font-semibold text-lg">{idx + 1}. {q.question}</h3>
                  <div className="space-y-2">
                    {q.options.map((opt: string, optIdx: number) => {
                      const isSelected = userAnswers[idx] === optIdx;
                      const isActualCorrect = q.correct_answer_index === optIdx;
                      let badge = null;
                      if (isSelected && isActualCorrect) badge = <Badge className="bg-green-500 ml-2">Your Answer (Correct)</Badge>;
                      else if (isSelected && !isActualCorrect) badge = <Badge variant="destructive" className="ml-2">Your Answer (Incorrect)</Badge>;
                      else if (!isSelected && isActualCorrect) badge = <Badge className="bg-green-500 ml-2">Correct Answer</Badge>;

                      return (
                        <div key={optIdx} className="p-3 border rounded bg-background flex items-center justify-between">
                          <span>{opt}</span>
                          {badge}
                        </div>
                      )
                    })}
                  </div>
                  <div className="mt-4 p-4 bg-background rounded-lg border text-sm text-muted-foreground">
                    <strong className="text-foreground">Explanation:</strong> {q.explanation}
                  </div>
                  {!isCorrect && (
                    <div className="mt-4 flex justify-end">
                      <Button 
                        variant="secondary" 
                        size="sm"
                        disabled={flashcardAdding[idx]}
                        onClick={() => addToFlashcards(q.question, q.explanation, idx)}
                      >
                        {flashcardAdding[idx] ? "Adding..." : "Send to Flashcards"}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>

        <div className="flex justify-center gap-4 pt-4">
          <Button variant="outline" onClick={() => {
            setStep(1);
            setActiveTab("history");
            setQuizData([]);
            setUserAnswers({});
            setCurrentQuestionIdx(0);
          }}>
            View History
          </Button>
          <Button size="lg" onClick={() => {
            setStep(1);
            setQuizData([]);
            setUserAnswers({});
            setCurrentQuestionIdx(0);
          }}>
            Create Another Quiz
          </Button>
        </div>
      </div>
    );
  }

  // --- Practical Views ---
  if (step === 4) {
    const languageLower = language.toLowerCase();
    const editorLanguage = languageLower === "c++" ? "cpp" : languageLower === "go" ? "go" : languageLower;

    return (
      <div className="flex flex-col h-full w-full overflow-hidden">
        {/* Header toolbar */}
        <div className="h-14 border-b bg-background flex items-center justify-between px-6">
           <div className="flex items-center gap-4">
             <h2 className="font-semibold text-lg">{practicalData.title}</h2>
             <Badge>{language}</Badge>
             <Badge variant="outline">{difficulty}</Badge>
           </div>
           {timeLeft !== null && (
             <div className="text-xl font-mono font-bold text-red-500 animate-pulse">
               {formatTime(timeLeft)}
             </div>
           )}
        </div>
        
        <div className="flex flex-1 overflow-hidden">
          {/* Left pane: Problem description */}
          <div className="w-1/3 flex flex-col h-full border-r bg-card overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{practicalData.description}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-2">Examples</h3>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                    {practicalData.examples}
                  </pre>
                </div>

                {practicalHint && (
                  <div className="p-4 border rounded-lg bg-blue-500/10 border-blue-500/20 text-blue-100 mt-4 animate-in fade-in">
                    <h3 className="font-semibold mb-1">AI Hint:</h3>
                    <p className="text-sm">{practicalHint}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right pane: Editor */}
          <div className="w-2/3 flex flex-col h-full">
            <div className="flex-1">
              <Editor
                height="100%"
                language={editorLanguage}
                theme="vs-dark"
                value={practicalCode}
                onChange={(value) => setPracticalCode(value || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  padding: { top: 16 },
                }}
              />
            </div>
            <div className="p-4 border-t bg-background flex justify-between items-center">
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setStep(1)}>Cancel</Button>
                <Button 
                  variant="outline" 
                  onClick={getPracticalHint}
                  disabled={gettingHint || !practicalCode.trim()}
                >
                  {gettingHint ? "Getting hint..." : "Get Hint"}
                </Button>
              </div>
              <Button 
                onClick={submitPractical} 
                disabled={checking || !practicalCode.trim()}
              >
                {checking ? "AI Checking..." : "Submit Code"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 5) {
    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Practical Results</h1>
          {practicalResult.is_correct ? (
            <Badge className="bg-green-500 text-lg py-1 px-4">Correct Solution!</Badge>
          ) : (
            <Badge variant="destructive" className="text-lg py-1 px-4">Needs Improvement</Badge>
          )}
        </div>

        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-8">
            <div className={`border rounded-xl p-6 ${practicalResult.is_correct ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-lg">AI Feedback</h3>
                {!practicalResult.is_correct && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={flashcardAdding[999]}
                    onClick={() => addToFlashcards(practicalData.title + "\n\n" + practicalData.description, practicalResult.reference_solution, 999)}
                  >
                    {flashcardAdding[999] ? "Adding..." : "Send to Flashcards"}
                  </Button>
                )}
              </div>
              <p className="whitespace-pre-wrap">{practicalResult.feedback}</p>
            </div>

            <div className="border rounded-xl p-6 bg-card">
              <h3 className="font-semibold text-lg mb-2">Reference Solution</h3>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                <code>{practicalResult.reference_solution}</code>
              </pre>
            </div>

            <div className="border rounded-xl p-6 bg-card">
              <h3 className="font-semibold text-lg mb-2">Your Code</h3>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm opacity-80">
                <code>{practicalCode}</code>
              </pre>
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-center gap-4 pt-4">
          <Button variant="outline" onClick={() => {
            setStep(1);
            setActiveTab("history");
            setPracticalData(null);
            setPracticalCode("");
            setPracticalResult(null);
            setPracticalHint("");
          }}>
            View History
          </Button>
          <Button size="lg" onClick={() => {
            setStep(1);
            setPracticalData(null);
            setPracticalCode("");
            setPracticalResult(null);
            setPracticalHint("");
          }}>
            Try Another Problem
          </Button>
        </div>
      </div>
    );
  }

  // --- Interview Views ---
  if (step === 6) {
    return (
      <div className="flex flex-col h-full w-full max-w-4xl mx-auto overflow-hidden">
        <div className="h-16 border-b bg-background flex items-center justify-between px-6 shrink-0">
           <div className="flex items-center gap-4">
             <h2 className="font-semibold text-lg">Mock Interview</h2>
             <Badge>{language}</Badge>
             <Badge variant="outline">{difficulty}</Badge>
           </div>
           <Button variant="destructive" onClick={endInterview}>End Interview & Save</Button>
        </div>
        
        <ScrollArea className="flex-1 p-6 bg-card">
          <div className="space-y-6">
            {interviewMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-xl p-4 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted border'}`}>
                  <div className="text-sm font-semibold mb-1 opacity-80">{msg.role === 'user' ? 'You' : 'Interviewer'}</div>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            ))}
            {interviewLoading && (
              <div className="flex justify-start">
                <div className="bg-muted border rounded-xl p-4 text-muted-foreground animate-pulse">
                  Interviewer is typing...
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-background shrink-0">
          <div className="flex gap-2">
            <Input 
              value={interviewInput}
              onChange={e => setInterviewInput(e.target.value)}
              placeholder="Type your answer..."
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendInterviewMessage(interviewInput)}
              disabled={interviewLoading}
              className="flex-1"
            />
            <Button onClick={() => sendInterviewMessage(interviewInput)} disabled={interviewLoading || !interviewInput.trim()}>
              Send
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
