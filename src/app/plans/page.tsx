"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PlanCard from "@/components/PlanCard";
import { deletePlan, getPlans } from "@/lib/storage";
import { StudyPlan } from "@/types";

export default function PlansPage() {
  const [plans, setPlans] = useState<StudyPlan[]>([]);

  useEffect(() => {
    setPlans(getPlans());
  }, []);

  function remove(id: string) {
    deletePlan(id);
    setPlans(getPlans());
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-black">My Study Plans</h1>
          <p className="mt-2 text-slate-600">All plans are saved in browser localStorage for this simple version.</p>
        </div>
        <Link href="/create-plan" className="btn-primary">Create New Plan</Link>
      </div>

      {plans.length === 0 ? (
        <div className="card text-center">
          <h2 className="text-xl font-bold">No plans yet</h2>
          <p className="mt-2 text-slate-600">Create your first AI study plan.</p>
          <Link href="/create-plan" className="btn-primary mt-5 inline-block">Create Plan</Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {plans.map((plan) => <PlanCard key={plan.id} plan={plan} onDelete={remove} />)}
        </div>
      )}
    </div>
  );
}
