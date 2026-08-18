import { GoogleGenerativeAI } from "@google/generative-ai";
import { PlanRequest, StudyPlan, TopicHelperResponse } from "@/types";
import { createRuleBasedPlan } from "./planner";

const GEMINI_TIMEOUT_MS = 5000;

function extractJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  return text.slice(start, end + 1);
}

function getGeminiApiKey() {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.NEXT_PUBLIC_GEMINI_API_KEY,
    process.env.NEXT_PUBLIC_GOOGLE_API_KEY,
  ];

  for (const candidate of candidates) {
    const value = candidate?.trim();
    if (value) return value;
  }

  return "";
}

async function withGeminiTimeout<T>(operation: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Gemini request timed out")), GEMINI_TIMEOUT_MS);

    operation()
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

export async function generateStudyPlan(input: PlanRequest): Promise<StudyPlan> {
  const apiKey = getGeminiApiKey();
  const fallback = createRuleBasedPlan(input);

  if (!apiKey) return fallback;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are helping a student make a realistic study plan.
Return ONLY valid JSON with this exact shape:
{
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "tasks": [
        {"subject":"DBMS", "topic":"Normalization", "hours":2, "type":"Study"}
      ]
    }
  ]
}
Rules:
- Use the exam date and daily available hours.
- Do not exceed daily available hours too much.
- Put harder topics earlier.
- Add revision/practice tasks near the end.
- type must be one of Study, Revision, Practice.
- Dates should start from today.

User input:
${JSON.stringify(input, null, 2)}
`;

    const result = await withGeminiTimeout(() => model.generateContent(prompt));
    const text = await withGeminiTimeout(() => Promise.resolve(result.response.text()));
    const jsonText = extractJson(text);
    if (!jsonText) return fallback;

    const parsed = JSON.parse(jsonText) as Pick<StudyPlan, "days">;
    return {
      ...fallback,
      days: parsed.days.map((day, dayIndex) => ({
        id: fallback.days[dayIndex]?.id || crypto.randomUUID(),
        day: day.day,
        date: day.date,
        tasks: day.tasks.map((task) => ({
          id: crypto.randomUUID(),
          subject: task.subject,
          topic: task.topic,
          hours: Number(task.hours) || 1,
          type: task.type,
          status: "Pending",
        })),
      })),
    };
  } catch (error) {
    console.error("Gemini plan generation failed:", error);
    return fallback;
  }
}

export async function generateTopicHelper(subject: string, topic: string): Promise<TopicHelperResponse> {
  const apiKey = getGeminiApiKey();

  const fallback: TopicHelperResponse = {
    summary: `${topic} is an important topic in ${subject}. Focus on definitions, main concepts, examples, and common exam-style questions.`,
    checklist: [
      `Understand the basic definition of ${topic}`,
      "Write short notes in your own words",
      "Solve at least 3 practice questions",
      "Revise key formulas or rules",
    ],
    quiz: [
      `What is the main idea behind ${topic}?`,
      `Why is ${topic} important in ${subject}?`,
      `Give one practical example of ${topic}.`,
    ],
  };

  if (!apiKey) return fallback;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
Return ONLY valid JSON:
{
 "summary": "short exam-focused summary",
 "checklist": ["point1", "point2", "point3", "point4"],
 "quiz": ["question1", "question2", "question3", "question4", "question5"]
}
Subject: ${subject}
Topic: ${topic}
Keep it concise and student-friendly.
`;
    const result = await withGeminiTimeout(() => model.generateContent(prompt));
    const text = await withGeminiTimeout(() => Promise.resolve(result.response.text()));
    const jsonText = extractJson(text);
    if (!jsonText) return fallback;
    return JSON.parse(jsonText) as TopicHelperResponse;
  } catch (error) {
    console.error("Gemini topic helper failed:", error);
    return fallback;
  }
}
