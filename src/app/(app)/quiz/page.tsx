"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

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
  const [language, setLanguage] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [numQuestions, setNumQuestions] = useState(5);
  
  // Quiz state
  const [quizData, setQuizData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  
  const generateQuiz = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          difficulty,
          topics: selectedTopics.length > 0 ? selectedTopics : ["General"],
          num_questions: numQuestions
        })
      });
      const data = await res.json();
      if (data.quiz && data.quiz.length > 0) {
        setQuizData(data.quiz);
        setStep(2);
      } else {
        alert("Failed to generate quiz properly. Try again.");
      }
    } catch (e) {
      alert("Error generating quiz: " + e);
    }
    setLoading(false);
  };

  const submitQuiz = () => {
    setStep(3);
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
          <h2 className="text-xl font-semibold">1. Select Language</h2>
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
            <h2 className="text-xl font-semibold">2. Select Difficulty</h2>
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
            <h2 className="text-xl font-semibold">3. Select Topics (Optional)</h2>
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
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-semibold">4. Number of Questions</h2>
            <div className="flex items-center gap-4 max-w-xs">
              <Input 
                type="number" 
                min={1} 
                max={20} 
                value={numQuestions} 
                onChange={(e) => setNumQuestions(parseInt(e.target.value) || 5)} 
              />
            </div>
          </div>
        )}

        <div className="pt-8">
          <Button 
            size="lg" 
            disabled={!language || !difficulty || loading} 
            onClick={generateQuiz}
            className="w-full sm:w-auto"
          >
            {loading ? "Generating with Llama..." : "Generate Quiz"}
          </Button>
        </div>
      </div>
    );
  }

  if (step === 2) {
    const q = quizData[currentQuestionIdx];
    return (
      <div className="flex flex-col h-full p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Question {currentQuestionIdx + 1} of {quizData.length}</h1>
          <Badge variant="secondary">{language} - {difficulty}</Badge>
        </div>
        
        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
          <p className="text-lg">{q.question}</p>
          
          <div className="space-y-3">
            {q.options.map((opt: string, idx: number) => (
              <div 
                key={idx} 
                onClick={() => setUserAnswers({ ...userAnswers, [currentQuestionIdx]: idx })}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  userAnswers[currentQuestionIdx] === idx 
                    ? "bg-primary/10 border-primary" 
                    : "hover:bg-accent"
                }`}
              >
                {opt}
              </div>
            ))}
          </div>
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
            <Button onClick={submitQuiz} disabled={userAnswers[currentQuestionIdx] === undefined}>
              Submit Quiz
            </Button>
          ) : (
            <Button 
              onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
              disabled={userAnswers[currentQuestionIdx] === undefined}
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

  return null;
}
