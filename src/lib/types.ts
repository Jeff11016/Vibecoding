export interface Exam {
  id: string;
  exam_title: string;
  status: string;
  start_time: string | null;
  end_time: string | null;
}

export interface Question {
  id: string;
  question_title: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
}

export interface QuestionWithAnswer extends Question {
  answer: string;
}

export interface SubmitPayload {
  student_name: string;
  student_number: string;
  answers: Record<string, string>;
}

export interface QuestionResult {
  id: string;
  question_title: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  your_answer: string;
  correct_answer: string;
  is_correct: boolean;
}

export interface ExamResult {
  total: number;
  correct: number;
  accuracy_rate: number;
  details: QuestionResult[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
