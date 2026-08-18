import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="rounded-xl bg-slate-900 p-2 text-white"><Sparkles size={18} /></span>
          StudyMate AI
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <Link href="/create-plan" className="hover:text-slate-900">Create Plan</Link>
          <Link href="/plans" className="hover:text-slate-900">My Plans</Link>
        </nav>
      </div>
    </header>
  );
}
