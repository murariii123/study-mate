"use client";

import { StudyTask, TaskStatus } from "@/types";

export default function TaskCard({ task, onStatusChange }: { task: StudyTask; onStatusChange: (status: TaskStatus) => void }) {
  const statusClass =
    task.status === "Completed"
      ? "bg-green-100 text-green-700"
      : task.status === "Skipped"
      ? "bg-amber-100 text-amber-700"
      : "bg-slate-100 text-slate-700";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-900 px-2 py-1 text-xs font-medium text-white">{task.type}</span>
            <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusClass}`}>{task.status}</span>
          </div>
          <h4 className="mt-3 font-bold text-slate-900">{task.topic}</h4>
          <p className="text-sm text-slate-500">{task.subject} • {task.hours} hour(s)</p>
        </div>
        <select className="input max-w-40" value={task.status} onChange={(event) => onStatusChange(event.target.value as TaskStatus)}>
          <option>Pending</option>
          <option>Completed</option>
          <option>Skipped</option>
        </select>
      </div>
    </div>
  );
}
