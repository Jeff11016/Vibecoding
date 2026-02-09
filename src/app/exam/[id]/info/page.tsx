"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { Exam } from "@/lib/types";

export default function InfoPage() {
  const router = useRouter();
  const params = useParams();
  const examId = params.id as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [studentName, setStudentName] = useState("");
  const [studentNumber, setStudentNumber] = useState("");

  useEffect(() => {
    const stored = sessionStorage.getItem("examInfo");
    if (!stored) {
      router.push("/");
      return;
    }
    setExam(JSON.parse(stored));
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!studentName.trim() || !studentNumber.trim()) return;

    sessionStorage.setItem(
      "studentInfo",
      JSON.stringify({
        student_name: studentName.trim(),
        student_number: studentNumber.trim(),
      })
    );

    router.push(`/exam/${examId}/test`);
  };

  if (!exam) return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{exam.exam_title}</CardTitle>
          <CardDescription>請填寫個人資訊以開始測驗</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="studentName">姓名</Label>
              <Input
                id="studentName"
                type="text"
                placeholder="請輸入姓名"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentNumber">學號</Label>
              <Input
                id="studentNumber"
                type="text"
                placeholder="請輸入學號"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full">
              開始測驗
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
