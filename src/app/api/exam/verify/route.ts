import { NextResponse } from "next/server";
import { notion, EXAM_DB_ID, getTitle, getSelect, getDate } from "@/lib/notion";
import type { ApiResponse, Exam } from "@/lib/types";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    if (!password || typeof password !== "string") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "請輸入考試密碼" },
        { status: 400 }
      );
    }

    const response = await notion.databases.query({
      database_id: EXAM_DB_ID,
      filter: {
        and: [
          { property: "password", rich_text: { equals: password.trim() } },
          { property: "status", select: { equals: "進行中" } },
        ],
      },
    });

    if (response.results.length === 0) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "密碼錯誤或目前非測驗時間" },
        { status: 401 }
      );
    }

    const page = response.results[0] as PageObjectResponse;
    const props = page.properties;

    const startTime = getDate(props, "start_time");
    const endTime = getDate(props, "end_time");
    const now = new Date();

    if (startTime && new Date(startTime) > now) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "考試尚未開始" },
        { status: 403 }
      );
    }

    if (endTime && new Date(endTime) < now) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "考試已結束" },
        { status: 403 }
      );
    }

    const exam: Exam = {
      id: page.id,
      exam_title: getTitle(props, "exam_title"),
      status: getSelect(props, "status"),
      start_time: startTime,
      end_time: endTime,
    };

    return NextResponse.json<ApiResponse<Exam>>({
      success: true,
      data: exam,
    });
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "伺服器錯誤，請稍後再試" },
      { status: 500 }
    );
  }
}
