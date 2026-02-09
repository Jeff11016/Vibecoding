"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ApiResponse, Question, ExamResult, Exam } from "@/lib/types";

export default function TestPage() {
  const router = useRouter();
  const params = useParams();
  const examId = params.id as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const examInfo = sessionStorage.getItem("examInfo");
    const studentInfo = sessionStorage.getItem("studentInfo");

    if (!examInfo || !studentInfo) {
      router.push("/");
      return;
    }

    setExam(JSON.parse(examInfo));

    const fetchQuestions = async () => {
      try {
        const res = await fetch(`/api/exam/${examId}/questions`);
        const data: ApiResponse<Question[]> = await res.json();

        if (data.success && data.data) {
          setQuestions(data.data);
        } else {
          setError(data.error || "無法載入題目");
        }
      } catch {
        setError("網路錯誤，請稍後再試");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [examId, router]);

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (submitted || submitting) return;

    const studentInfo = sessionStorage.getItem("studentInfo");
    if (!studentInfo) {
      router.push("/");
      return;
    }

    const { student_name, student_number } = JSON.parse(studentInfo);

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/exam/${examId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name,
          student_number,
          answers,
        }),
      });

      const data: ApiResponse<ExamResult> = await res.json();

      if (data.success && data.data) {
        setSubmitted(true);
        sessionStorage.setItem("examResult", JSON.stringify(data.data));
        router.push(`/exam/${examId}/result`);
      } else {
        setError(data.error || "提交失敗");
      }
    } catch {
      setError("網路錯誤，請稍後再試");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-lg text-muted-foreground">載入題目中...</p>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-lg text-muted-foreground">此考卷沒有題目</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{exam?.exam_title}</CardTitle>
            <span className="text-sm text-muted-foreground">
              已作答 {answeredCount} / {questions.length} 題
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            第 {currentIndex + 1} 題 / 共 {questions.length} 題
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-1">
              {currentQuestion.question_title}
            </h3>
            {currentQuestion.question && (
              <p className="text-muted-foreground">{currentQuestion.question}</p>
            )}
          </div>

          <RadioGroup
            value={answers[currentQuestion.id] || ""}
            onValueChange={(value) => handleAnswer(currentQuestion.id, value)}
          >
            {[
              { key: "A", text: currentQuestion.option_a },
              { key: "B", text: currentQuestion.option_b },
              { key: "C", text: currentQuestion.option_c },
              { key: "D", text: currentQuestion.option_d },
            ].map((option) => (
              <div key={option.key} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                <RadioGroupItem value={option.key} id={`${currentQuestion.id}-${option.key}`} />
                <Label
                  htmlFor={`${currentQuestion.id}-${option.key}`}
                  className="flex-1 cursor-pointer"
                >
                  {option.key}. {option.text}
                </Label>
              </div>
            ))}
          </RadioGroup>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex items-center justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setCurrentIndex((i) => i - 1)}
              disabled={currentIndex === 0}
            >
              上一題
            </Button>

            <div className="flex gap-2">
              {currentIndex < questions.length - 1 ? (
                <Button onClick={() => setCurrentIndex((i) => i + 1)}>
                  下一題
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={submitting || submitted}
                >
                  {submitting ? "提交中..." : "提交答案"}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
