import { NextResponse } from "next/server";
import { PlanRequest, StudyPlan } from "@/types";
import { generateStudyPlan } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { plan: StudyPlan };
    const pendingTopics = body.plan.days.flatMap((day) =>
      day.tasks
        .filter((task) => task.status !== "Completed")
        .map((task) => ({ id: crypto.randomUUID(), name: task.topic, difficulty: "Medium" as const, estimatedHours: task.hours }))
    );

    const input: PlanRequest = {
      title: `${body.plan.title} - Rescheduled`,
      examDate: body.plan.examDate,
      dailyHours: body.plan.dailyHours,
      subjects: [
        {
          id: crypto.randomUUID(),
          name: "Pending Topics",
          topics: pendingTopics,
        },
      ],
    };

    const newPlan = await generateStudyPlan(input);
    return NextResponse.json({ plan: { ...newPlan, id: body.plan.id, title: body.plan.title } });
  } catch {
    return NextResponse.json({ error: "Unable to reschedule" }, { status: 500 });
  }
}
