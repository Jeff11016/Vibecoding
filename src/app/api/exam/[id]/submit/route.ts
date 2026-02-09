import { NextResponse } from "next/server";
import {
  notion,
  STUDENT_DB_ID,
  getTitle,
  getRichText,
  getSelect,
  getRelationIds,
} from "@/lib/notion";
import type { ApiResponse, ExamResult, QuestionResult, SubmitPayload } from "@/lib/types";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const examId = params.id;
    const body: SubmitPayload = await request.json();
    const { student_name, student_number, answers } = body;

    if (!student_name || !student_number || !answers) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "缺少必要欄位" },
        { status: 400 }
      );
    }

    // Get exam page and related question IDs
    const examPage = await notion.pages.retrieve({ page_id: examId }) as PageObjectResponse;
    const questionIds = getRelationIds(examPage.properties, "question_db");

    if (questionIds.length === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "此考卷沒有題目" },
        { status: 400 }
      );
    }

    // Fetch questions WITH answers (server-side only)
    const questionsWithAnswers = await Promise.all(
      questionIds.map(async (qId) => {
        const page = await notion.pages.retrieve({ page_id: qId }) as PageObjectResponse;
        const props = page.properties;
        return {
          id: page.id,
          question_title: getTitle(props, "question_title"),
          question: getRichText(props, "question"),
          option_a: getRichText(props, "option_a"),
          option_b: getRichText(props, "option_b"),
          option_c: getRichText(props, "option_c"),
          option_d: getRichText(props, "option_d"),
          answer: getSelect(props, "answer"),
        };
      })
    );

    // Grade on server side
    let correctCount = 0;
    const details: QuestionResult[] = questionsWithAnswers.map((q) => {
      const yourAnswer = answers[q.id] || "";
      const isCorrect = yourAnswer === q.answer;
      if (isCorrect) correctCount++;
      return {
        id: q.id,
        question_title: q.question_title,
        question: q.question,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        your_answer: yourAnswer,
        correct_answer: q.answer,
        is_correct: isCorrect,
      };
    });

    const total = questionsWithAnswers.length;
    const accuracyRate = Math.round((correctCount / total) * 100);

    // Write result to Notion student_db
    await notion.pages.create({
      parent: { database_id: STUDENT_DB_ID },
      properties: {
        student_name: {
          title: [{ text: { content: student_name } }],
        },
        student_number: {
          rich_text: [{ text: { content: student_number } }],
        },
        exam_db: {
          relation: [{ id: examId }],
        },
        accuracy_rate: {
          number: correctCount / total,
        },
      },
    });

    const result: ExamResult = {
      total,
      correct: correctCount,
      accuracy_rate: accuracyRate,
      details,
    };

    return NextResponse.json<ApiResponse<ExamResult>>({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Submit error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "提交失敗，請稍後再試" },
      { status: 500 }
    );
  }
}
