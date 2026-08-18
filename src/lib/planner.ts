import { PlanRequest, StudyDay, StudyPlan, StudyTask, TaskType } from "@/types";
import { v4 as uuid } from "uuid";

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function taskTypeForIndex(index: number): TaskType {
  if (index % 5 === 4) return "Revision";
  if (index % 3 === 2) return "Practice";
  return "Study";
}

function difficultyWeight(difficulty: string) {
  if (difficulty === "Hard") return 3;
  if (difficulty === "Medium") return 2;
  return 1;
}

export function createRuleBasedPlan(input: PlanRequest): StudyPlan {
  const today = new Date();
  const exam = new Date(input.examDate);
  const totalDays = Math.max(1, Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  const topics = input.subjects.flatMap((subject) =>
    subject.topics.map((topic) => ({
      subject: subject.name,
      topic: topic.name,
      hours: Math.max(1, topic.estimatedHours || difficultyWeight(topic.difficulty)),
      difficulty: topic.difficulty,
    }))
  );

  const ordered = topics.sort((a, b) => difficultyWeight(b.difficulty) - difficultyWeight(a.difficulty));

  const days: StudyDay[] = Array.from({ length: totalDays }, (_, index) => ({
    id: uuid(),
    day: index + 1,
    date: toDateInput(addDays(today, index)),
    tasks: [],
  }));

  let dayIndex = 0;
  let taskIndex = 0;

  ordered.forEach((item) => {
    let remaining = item.hours;

    while (remaining > 0) {
      const currentDay = days[dayIndex % days.length];
      const usedToday = currentDay.tasks.reduce((sum, task) => sum + task.hours, 0);
      const free = Math.max(0, input.dailyHours - usedToday);

      if (free === 0) {
        dayIndex++;
        continue;
      }

      const assigned = Math.min(free, remaining, 2);
      const task: StudyTask = {
        id: uuid(),
        subject: item.subject,
        topic: item.topic,
        hours: assigned,
        type: taskTypeForIndex(taskIndex),
        status: "Pending",
      };

      currentDay.tasks.push(task);
      remaining -= assigned;
      taskIndex++;

      if (remaining > 0 || currentDay.tasks.reduce((sum, t) => sum + t.hours, 0) >= input.dailyHours) {
        dayIndex++;
      }
    }
  });

  // Add light revision tasks in the last two days when possible.
  const lastDays = days.slice(-2);
  const importantTopics = ordered.slice(0, 4);
  lastDays.forEach((day) => {
    const used = day.tasks.reduce((sum, task) => sum + task.hours, 0);
    if (used < input.dailyHours && importantTopics.length > 0) {
      const item = importantTopics.shift();
      if (item) {
        day.tasks.push({
          id: uuid(),
          subject: item.subject,
          topic: `${item.topic} quick revision`,
          hours: 1,
          type: "Revision",
          status: "Pending",
        });
      }
    }
  });

  return {
    id: uuid(),
    title: input.title || "Untitled Study Plan",
    examDate: input.examDate,
    dailyHours: input.dailyHours,
    subjects: input.subjects,
    days,
    createdAt: new Date().toISOString(),
  };
}

export function calculateProgress(plan: StudyPlan) {
  const tasks = plan.days.flatMap((day) => day.tasks);
  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const skipped = tasks.filter((task) => task.status === "Skipped").length;
  const pending = total - completed - skipped;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  const subjectMap = new Map<string, { subject: string; completed: number; total: number }>();
  tasks.forEach((task) => {
    const row = subjectMap.get(task.subject) || { subject: task.subject, completed: 0, total: 0 };
    row.total += 1;
    if (task.status === "Completed") row.completed += 1;
    subjectMap.set(task.subject, row);
  });

  return {
    total,
    completed,
    pending,
    skipped,
    percent,
    subjectProgress: Array.from(subjectMap.values()).map((item) => ({
      ...item,
      percent: item.total === 0 ? 0 : Math.round((item.completed / item.total) * 100),
    })),
  };
}
