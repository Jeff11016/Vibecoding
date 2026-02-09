"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExamResult, Exam } from "@/lib/types";

export default function ResultPage() {
  const router = useRouter();

  const [exam, setExam] = useState<Exam | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    const examInfo = sessionStorage.getItem("examInfo");
    const examResult = sessionStorage.getItem("examResult");

    if (!examInfo || !examResult) {
      router.push("/");
      return;
    }

    setExam(JSON.parse(examInfo));
    setResult(JSON.parse(examResult));
  }, [router]);

  if (!result || !exam) return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">測驗結果</CardTitle>
          <p className="text-muted-foreground">{exam.exam_title}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center p-6 bg-accent rounded-lg">
            <p className="text-4xl font-bold">{result.accuracy_rate}%</p>
            <p className="text-muted-foreground mt-2">
              答對 {result.correct} / {result.total} 題
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-lg">答題明細</h3>
            {result.details.map((detail, index) => (
              <div
                key={detail.id}
                className={`p-4 rounded-lg border ${
                  detail.is_correct
                    ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950"
                    : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                      detail.is_correct ? "bg-green-500" : "bg-red-500"
                    }`}
                  >
                    {detail.is_correct ? "O" : "X"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">
                      第 {index + 1} 題：{detail.question_title}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      你的答案：{detail.your_answer || "未作答"} ｜ 正確答案：{detail.correct_answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-4">
            <Button
              variant="outline"
              onClick={() => {
                sessionStorage.clear();
                router.push("/");
              }}
            >
              回到首頁
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
