export type Difficulty = "simple" | "medium" | "hard";
export type QuestionType = "short-answer" | "structured";
export type Grade = "10" | "11";
export type GeneratorKey = "simultaneous" | "percentages" | "ratio" | "angles";

export interface LessonTopic {
  id: string;
  nameSi: string;
  generatorKey: GeneratorKey;
  constraints?: Record<string, unknown>;
}

export interface OptionTopic {
  id: string;
  unitNo: string;
  nameSi: string;
  generatorKey?: GeneratorKey | null;
  supported: boolean;
  constraints?: Record<string, unknown>;
}

export interface Question {
  id: string;
  topicId: string;
  type: QuestionType;
  prompt: string;
  finalAnswer: string;
  solutionSteps: string[];
  marks: number;
  difficulty: Difficulty;
  tags?: string[];
}

export interface GenerateArgs {
  topicId: string;
  count: number;
  difficulty: Difficulty;
  type: QuestionType;
}