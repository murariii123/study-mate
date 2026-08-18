import Link from "next/link";
import { CalendarDays, ChartNoAxesColumnIncreasing, RefreshCcw, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <p className="mb-3 inline-flex rounded-full bg-slate-200 px-3 py-1 text-sm font-medium text-slate-700">AI-powered study planning</p>
          <h1 className="text-4xl font-black tracking-tight text-slate-950 md:text-6xl">Plan smarter. Track better. Revise on time.</h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            StudyMate AI creates personalized schedules from your subjects, topics, exam date, and daily available hours. It also tracks progress and reschedules pending topics.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/create-plan" className="btn-primary">Create Study Plan</Link>
            <Link href="/plans" className="btn-secondary">View Plans</Link>
          </div>
        </div>
        <div className="card bg-gradient-to-br from-white to-slate-100">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-bold">Today&apos;s AI Plan</p>
            <div className="mt-4 space-y-3">
              {[
                "DBMS Normalization - 2h",
                "OS Paging Practice - 1h",
                "Revise SQL Joins - 1h",
              ].map((item) => (
                <div key={item} className="rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{item}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-4">
        {[
          { icon: Sparkles, title: "AI Plan", text: "Generate daily schedule using Gemini or rule-based fallback." },
          { icon: CalendarDays, title: "Daily Tasks", text: "Break large topics into practical study blocks." },
          { icon: ChartNoAxesColumnIncreasing, title: "Progress", text: "Track completed, pending, and skipped tasks." },
          { icon: RefreshCcw, title: "Reschedule", text: "Rebuild your plan when tasks are missed." },
        ].map((feature) => (
          <div className="card" key={feature.title}>
            <feature.icon className="mb-4" />
            <h3 className="font-bold">{feature.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{feature.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
