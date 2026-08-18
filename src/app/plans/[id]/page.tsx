"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProgressChart from "@/components/ProgressChart";
import StatCard from "@/components/StatCard";
import TaskCard from "@/components/TaskCard";
import { getPlanById, savePlan } from "@/lib/storage";
import { calculateProgress } from "@/lib/planner";
import { StudyPlan, TaskStatus, TopicHelperResponse } from "@/types";

export default function PlanDetailsPage({ params }: { params: { id: string } }) {
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [helperLoading, setHelperLoading] = useState(false);
  const [helper, setHelper] = useState<TopicHelperResponse | null>(null);

  useEffect(() => {
    setPlan(getPlanById(params.id) || null);
  }, [params.id]);

  const progress = useMemo(() => (plan ? calculateProgress(plan) : null), [plan]);

  function updateTask(dayId: string, taskId: string, status: TaskStatus) {
    if (!plan) return;
    const updated: StudyPlan = {
      ...plan,
      days: plan.days.map((day) =>
        day.id === dayId
          ? { ...day, tasks: day.tasks.map((task) => (task.id === taskId ? { ...task, status } : task)) }
          : day
      ),
    };
    setPlan(updated);
    savePlan(updated);
  }

  async function reschedule() {
    if (!plan) return;
    setLoading(true);
    try {
      const response = await fetch("/api/reschedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to reschedule");
      savePlan(data.plan);
      setPlan(data.plan);
    } finally {
      setLoading(false);
    }
  }

  async function getTopicHelp(subject: string, topic: string) {
    setHelperLoading(true);
    setHelper(null);
    try {
      const response = await fetch("/api/topic-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, topic }),
      });
      const data = await response.json();
      setHelper(data);
    } finally {
      setHelperLoading(false);
    }
  }

  if (!plan || !progress) {
    return (
      <div className="card text-center">
        <h1 className="text-2xl font-bold">Plan not found</h1>
        <Link href="/plans" className="btn-primary mt-5 inline-block">Back to Plans</Link>
      </div>
    );
  }

  const firstPending = plan.days.flatMap((day) => day.tasks).find((task) => task.status !== "Completed");

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <Link href="/plans" className="text-sm font-medium text-slate-500 hover:text-slate-900">← Back to plans</Link>
          <h1 className="mt-2 text-3xl font-black">{plan.title}</h1>
          <p className="mt-2 text-slate-600">Exam date: {plan.examDate} • Daily goal: {plan.dailyHours} hours</p>
        </div>
        <button className="btn-primary" onClick={reschedule} disabled={loading}>{loading ? "Rescheduling..." : "Reschedule Pending"}</button>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Progress" value={`${progress.percent}%`} />
        <StatCard label="Completed" value={progress.completed} />
        <StatCard label="Pending" value={progress.pending} />
        <StatCard label="Skipped" value={progress.skipped} />
      </section>

      <section className="card">
        <h2 className="text-xl font-bold">Subject-wise progress</h2>
        <div className="mt-5"><ProgressChart data={progress.subjectProgress} /></div>
      </section>

      <section className="card">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-bold">AI Topic Helper</h2>
            <p className="text-sm text-slate-500">Generate a short summary, checklist, and quiz for your next pending topic.</p>
          </div>
          <button
            className="btn-secondary"
            disabled={!firstPending || helperLoading}
            onClick={() => firstPending && getTopicHelp(firstPending.subject, firstPending.topic)}
          >
            {helperLoading ? "Generating..." : "Help with Next Topic"}
          </button>
        </div>
        {helper && (
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <h3 className="font-bold">Summary</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{helper.summary}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <h3 className="font-bold">Checklist</h3>
              <ul className="mt-2 list-inside list-disc text-sm leading-6 text-slate-600">
                {helper.checklist.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <h3 className="font-bold">Quiz</h3>
              <ul className="mt-2 list-inside list-decimal text-sm leading-6 text-slate-600">
                {helper.quiz.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-5">
        {plan.days.map((day) => (
          <div className="card" key={day.id}>
            <div className="mb-4 flex flex-col justify-between gap-1 md:flex-row md:items-center">
              <h2 className="text-xl font-bold">Day {day.day}</h2>
              <p className="text-sm font-medium text-slate-500">{day.date}</p>
            </div>
            {day.tasks.length === 0 ? (
              <p className="text-sm text-slate-500">No tasks for this day.</p>
            ) : (
              <div className="space-y-3">
                {day.tasks.map((task) => (
                  <TaskCard key={task.id} task={task} onStatusChange={(status) => updateTask(day.id, task.id, status)} />
                ))}
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
