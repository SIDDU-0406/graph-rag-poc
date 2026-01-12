import React from "react";
import { ChevronDown, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThoughtChain({ thought }: { thought: string }) {
  return (
    <details className="group mb-3 w-full">
      <summary className="flex items-center gap-2 cursor-pointer list-none text-[10px] font-mono uppercase tracking-wider text-zinc-500 hover:text-zinc-300 transition-colors">
        <BrainCircuit size={14} className="group-open:text-blue-500" />
        <span>Agent Reasoning</span>
        <ChevronDown size={12} className="transition-transform group-open:rotate-180" />
      </summary>
      
      <div className="mt-2 p-3 bg-zinc-900/50 border border-zinc-800 rounded-lg text-[11px] font-mono text-zinc-400 whitespace-pre-wrap leading-tight animate-accordion-down overflow-hidden">
        {thought}
      </div>
    </details>
  );
}