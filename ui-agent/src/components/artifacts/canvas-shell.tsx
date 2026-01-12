"use client";

import React from "react";
import { ReportView } from "./report-view";
import { CodeViewer } from "./code-viewer";
import { FileText, Terminal, X } from "lucide-react";

// Using a Named Export
export function CanvasShell({ artifact, onClose }: {
  artifact?: { type: string; title: string; data: string } | null;
  onClose: () => void;
}) {
  if (!artifact) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 p-8 text-center">
        <FileText size={48} className="opacity-10 mb-4" />
        <p className="text-sm italic">Analysis artifacts will appear here</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950">
      <header className="flex items-center justify-between p-4 border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2">
          {artifact.type === "code" ? <Terminal size={16} className="text-purple-400" /> : <FileText size={16} className="text-blue-400" />}
          <span className="text-xs font-bold uppercase text-zinc-300 tracking-tight">{artifact.title}</span>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-zinc-800 rounded text-zinc-500 transition-colors">
          <X size={16} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 bg-zinc-900/10">
        {artifact.type === "code" ? (
          <CodeViewer code={artifact.data} />
        ) : (
          <ReportView content={artifact.data} />
        )}
      </div>
    </div>
  );
}