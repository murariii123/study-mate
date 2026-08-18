import { StudyPlan } from "@/types";

const STORAGE_KEY = "studymate-ai-plans";

export function getPlans(): StudyPlan[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as StudyPlan[];
  } catch {
    return [];
  }
}

export function savePlan(plan: StudyPlan) {
  const plans = getPlans();
  const withoutOldCopy = plans.filter((item) => item.id !== plan.id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([plan, ...withoutOldCopy]));
}

export function savePlans(plans: StudyPlan[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

export function getPlanById(id: string) {
  return getPlans().find((plan) => plan.id === id);
}

export function deletePlan(id: string) {
  const plans = getPlans().filter((plan) => plan.id !== id);
  savePlans(plans);
}
