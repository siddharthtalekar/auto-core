"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Editor from "@monaco-editor/react";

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
  const [step, setStep] = useState(1);
  
  // Config state
  const [quizMode, setQuizMode] = useState<"MCQ" | "Practical">("MCQ");
  const [language, setLanguage] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [numQuestions, setNumQuestions] = useState<number | string>(5);
  
  // MCQ state
  const [quizData, setQuizData] = useState<any[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  
  // Practical state
  const [practicalData, setPracticalData] = useState<any>(null);
  const [practicalCode, setPracticalCode] = useState<string>("");
  const [practicalResult, setPracticalResult] = useState<any>(null);

  // General state
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  
  const generateQuiz = async () => {
    setLoading(true);
    try {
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
          setStep(2); // MCQ quiz step
        } else {
          alert("Failed to generate quiz properly. Try again.");
        }
      } else {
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
          setStep(4); // Practical quiz step
        } else {
          alert("Failed to generate practical problem properly. Try again.");
        }
      }
    } catch (e) {
      alert("Error generating quiz: " + e);
    }
    setLoading(false);
  };

  const submitMCQ = () => {
    setStep(3); // MCQ result step
  };

  const submitPractical = async () => {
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
        setStep(5); // Practical result step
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

  if (step === 1) {
    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-primary">Create a Quiz</h1>
          <p className="text-muted-foreground">Customize your learning experience.</p>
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
            <h2 className="text-xl font-semibold">3. Select Difficulty</h2>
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

        {difficulty && language && quizMode === "MCQ" && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-semibold">5. Number of Questions</h2>
            <div className="flex items-center gap-4 max-w-xs">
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

        <div className="pt-8">
          <Button 
            size="lg" 
            disabled={!language || !difficulty || loading || (quizMode === "MCQ" && !numQuestions)} 
            onClick={generateQuiz}
            className="w-full sm:w-auto"
          >
            {loading ? "Generating with Llama..." : "Generate Quiz"}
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
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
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
            <Button onClick={submitMCQ} disabled={!hasAnswered}>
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
                </div>
              );
            })}
          </div>
        </ScrollArea>

        <div className="flex justify-center pt-4">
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
      <div className="flex h-full w-full overflow-hidden">
        {/* Left pane: Problem description */}
        <div className="w-1/3 flex flex-col h-full border-r bg-card overflow-y-auto">
          <div className="p-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge>{language}</Badge>
                <Badge variant="outline">{difficulty}</Badge>
              </div>
              <h1 className="text-2xl font-bold">{practicalData.title}</h1>
            </div>
            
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
            <Button variant="ghost" onClick={() => setStep(1)}>Cancel</Button>
            <Button 
              onClick={submitPractical} 
              disabled={checking || !practicalCode.trim()}
            >
              {checking ? "AI Checking..." : "Submit Code"}
            </Button>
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
              <h3 className="font-semibold text-lg mb-2">AI Feedback</h3>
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

        <div className="flex justify-center pt-4">
          <Button size="lg" onClick={() => {
            setStep(1);
            setPracticalData(null);
            setPracticalCode("");
            setPracticalResult(null);
          }}>
            Try Another Problem
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
