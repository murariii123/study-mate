import { NextResponse } from "next/server";
import { generateStudyPlan } from "@/lib/ai";
import { PlanRequest } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PlanRequest;

    if (!body.title || !body.examDate || !body.dailyHours || body.subjects.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const plan = await generateStudyPlan(body);
    return NextResponse.json({ plan });
  } catch {
    return NextResponse.json({ error: "Unable to generate plan" }, { status: 500 });
  }
}
