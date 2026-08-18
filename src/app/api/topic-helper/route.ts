import { NextResponse } from "next/server";
import { generateTopicHelper } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = await generateTopicHelper(body.subject, body.topic);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Unable to generate topic helper" }, { status: 500 });
  }
}
