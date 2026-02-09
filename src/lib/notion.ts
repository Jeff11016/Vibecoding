import { Client } from "@notionhq/client";
import type {
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client/build/src/api-endpoints";

export const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

export const EXAM_DB_ID = process.env.NOTION_EXAM_DB_ID!;
export const QUESTION_DB_ID = process.env.NOTION_QUESTION_DB_ID!;
export const STUDENT_DB_ID = process.env.NOTION_STUDENT_DB_ID!;

type Properties = PageObjectResponse["properties"];
type PropertyValue = Properties[string];

function getPropertyValue(properties: Properties, name: string): PropertyValue | undefined {
  return properties[name];
}

export function getRichText(properties: Properties, name: string): string {
  const prop = getPropertyValue(properties, name);
  if (prop?.type === "rich_text") {
    return (prop.rich_text as RichTextItemResponse[]).map((t) => t.plain_text).join("");
  }
  return "";
}

export function getTitle(properties: Properties, name: string): string {
  const prop = getPropertyValue(properties, name);
  if (prop?.type === "title") {
    return (prop.title as RichTextItemResponse[]).map((t) => t.plain_text).join("");
  }
  return "";
}

export function getSelect(properties: Properties, name: string): string {
  const prop = getPropertyValue(properties, name);
  if (prop?.type === "select" && prop.select) {
    return prop.select.name;
  }
  return "";
}

export function getDate(properties: Properties, name: string): string | null {
  const prop = getPropertyValue(properties, name);
  if (prop?.type === "date" && prop.date) {
    return prop.date.start;
  }
  return null;
}

export function getRelationIds(properties: Properties, name: string): string[] {
  const prop = getPropertyValue(properties, name);
  if (prop?.type === "relation") {
    return prop.relation.map((r) => r.id);
  }
  return [];
}
