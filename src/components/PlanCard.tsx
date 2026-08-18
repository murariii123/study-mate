"use client";

import Link from "next/link";
import { StudyPlan } from "@/types";
import { calculateProgress } from "@/lib/planner";

export default function PlanCard({ plan, onDelete }: { plan: StudyPlan; onDelete?: (id: string) => void }) {
  const progress = calculateProgress(plan);

  return (
    <div className="card">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h3 className="text-xl font-bold text-slate-900">{plan.title}</h3>
          <p className="mt-1 text-sm text-slate-500">Exam date: {plan.examDate}</p>
          <p className="text-sm text-slate-500">Daily goal: {plan.dailyHours} hours</p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-2xl font-bold">{progress.percent}%</p>
          <p className="text-sm text-slate-500">completed</p>
        </div>
      </div>

      <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-slate-900" style={{ width: `${progress.percent}%` }} />
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link className="btn-primary" href={`/plans/${plan.id}`}>Open Plan</Link>
        {onDelete && (
          <button className="btn-secondary" onClick={() => onDelete(plan.id)}>Delete</button>
        )}
      </div>
    </div>
  );
}
