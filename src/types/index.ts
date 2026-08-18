export type Difficulty = "Easy" | "Medium" | "Hard";
export type TaskStatus = "Pending" | "Completed" | "Skipped";
export type TaskType = "Study" | "Revision" | "Practice";

export interface TopicInput {
  id: string;
  name: string;
  difficulty: Difficulty;
  estimatedHours: number;
}

export interface SubjectInput {
  id: string;
  name: string;
  topics: TopicInput[];
}

export interface PlanRequest {
  title: string;
  examDate: string;
  dailyHours: number;
  subjects: SubjectInput[];
}

export interface StudyTask {
  id: string;
  subject: string;
  topic: string;
  hours: number;
  type: TaskType;
  status: TaskStatus;
}

export interface StudyDay {
  id: string;
  day: number;
  date: string;
  tasks: StudyTask[];
}

export interface StudyPlan {
  id: string;
  title: string;
  examDate: string;
  dailyHours: number;
  subjects: SubjectInput[];
  days: StudyDay[];
  createdAt: string;
}

export interface TopicHelperResponse {
  summary: string;
  checklist: string[];
  quiz: string[];
}
