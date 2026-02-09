import { NextResponse } from "next/server";
import { notion, getTitle, getRichText, getRelationIds } from "@/lib/notion";
import type { ApiResponse, Question } from "@/lib/types";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const examId = params.id;

    // Get the exam page to find related question IDs
    const examPage = await notion.pages.retrieve({ page_id: examId }) as PageObjectResponse;
    const questionIds = getRelationIds(examPage.properties, "question_db");

    if (questionIds.length === 0) {
      return NextResponse.json<ApiResponse<Question[]>>({
        success: true,
        data: [],
      });
    }

    // Fetch each question page
    const questions: Question[] = await Promise.all(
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
          // answer is intentionally omitted
        };
      })
    );

    return NextResponse.json<ApiResponse<Question[]>>({
      success: true,
      data: questions,
    });
  } catch (error) {
    console.error("Questions error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "無法取得題目，請稍後再試" },
      { status: 500 }
    );
  }
}
