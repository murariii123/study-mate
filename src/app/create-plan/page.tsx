"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuid } from "uuid";
import { Difficulty, PlanRequest, SubjectInput } from "@/types";
import { savePlan } from "@/lib/storage";

function emptySubject(): SubjectInput {
  return {
    id: uuid(),
    name: "",
    topics: [{ id: uuid(), name: "", difficulty: "Medium", estimatedHours: 2 }],
  };
}

export default function CreatePlanPage() {
  const router = useRouter();
  const [title, setTitle] = useState("End Semester Preparation");
  const [examDate, setExamDate] = useState("");
  const [dailyHours, setDailyHours] = useState(3);
  const [subjects, setSubjects] = useState<SubjectInput[]>([emptySubject()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateSubject(id: string, name: string) {
    setSubjects((old) => old.map((subject) => (subject.id === id ? { ...subject, name } : subject)));
  }

  function addSubject() {
    setSubjects((old) => [...old, emptySubject()]);
  }

  function removeSubject(id: string) {
    setSubjects((old) => old.filter((subject) => subject.id !== id));
  }

  function addTopic(subjectId: string) {
    setSubjects((old) =>
      old.map((subject) =>
        subject.id === subjectId
          ? { ...subject, topics: [...subject.topics, { id: uuid(), name: "", difficulty: "Medium", estimatedHours: 2 }] }
          : subject
      )
    );
  }

  function updateTopic(subjectId: string, topicId: string, field: "name" | "difficulty" | "estimatedHours", value: string | number) {
    setSubjects((old) =>
      old.map((subject) =>
        subject.id === subjectId
          ? {
              ...subject,
              topics: subject.topics.map((topic) =>
                topic.id === topicId ? { ...topic, [field]: value } : topic
              ),
            }
          : subject
      )
    );
  }

  function removeTopic(subjectId: string, topicId: string) {
    setSubjects((old) =>
      old.map((subject) =>
        subject.id === subjectId ? { ...subject, topics: subject.topics.filter((topic) => topic.id !== topicId) } : subject
      )
    );
  }

  async function submit() {
    setError("");

    const cleanedSubjects = subjects
      .map((subject) => ({
        ...subject,
        name: subject.name.trim(),
        topics: subject.topics.filter((topic) => topic.name.trim()),
      }))
      .filter((subject) => subject.name && subject.topics.length > 0);

    if (!title.trim() || !examDate || dailyHours <= 0 || cleanedSubjects.length === 0) {
      setError("Please fill title, exam date, daily hours, and at least one subject with one topic.");
      return;
    }

    const payload: PlanRequest = {
      title,
      examDate,
      dailyHours,
      subjects: cleanedSubjects,
    };

    setLoading(true);
    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate plan");
      savePlan(data.plan);
      router.push(`/plans/${data.plan.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Create AI Study Plan</h1>
        <p className="mt-2 text-slate-600">Add your subjects and topics. The app will generate a practical day-wise plan.</p>
      </div>

      <div className="card space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Plan title</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="label">Exam date</label>
            <input className="input" type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
          </div>
          <div>
            <label className="label">Daily available hours</label>
            <input className="input" type="number" min="1" max="12" value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value))} />
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {subjects.map((subject, subjectIndex) => (
          <div className="card space-y-4" key={subject.id}>
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="flex-1">
                <label className="label">Subject {subjectIndex + 1}</label>
                <input className="input" placeholder="Example: DBMS" value={subject.name} onChange={(e) => updateSubject(subject.id, e.target.value)} />
              </div>
              {subjects.length > 1 && <button className="btn-secondary" onClick={() => removeSubject(subject.id)}>Remove subject</button>}
            </div>

            <div className="space-y-3">
              {subject.topics.map((topic) => (
                <div className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_150px_150px_auto]" key={topic.id}>
                  <input className="input" placeholder="Topic name" value={topic.name} onChange={(e) => updateTopic(subject.id, topic.id, "name", e.target.value)} />
                  <select className="input" value={topic.difficulty} onChange={(e) => updateTopic(subject.id, topic.id, "difficulty", e.target.value as Difficulty)}>
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                  <input className="input" type="number" min="1" value={topic.estimatedHours} onChange={(e) => updateTopic(subject.id, topic.id, "estimatedHours", Number(e.target.value))} />
                  {subject.topics.length > 1 && <button className="btn-secondary" onClick={() => removeTopic(subject.id, topic.id)}>Remove</button>}
                </div>
              ))}
            </div>

            <button className="btn-secondary" onClick={() => addTopic(subject.id)}>+ Add topic</button>
          </div>
        ))}
      </div>

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button className="btn-secondary" onClick={addSubject}>+ Add subject</button>
        <button className="btn-primary" disabled={loading} onClick={submit}>{loading ? "Generating..." : "Generate Plan"}</button>
      </div>
    </div>
  );
}
