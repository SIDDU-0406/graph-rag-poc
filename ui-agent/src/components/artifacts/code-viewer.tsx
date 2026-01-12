export function CodeViewer({ code }: { code: string }) {
  return (
    <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
      <pre className="p-4 font-mono text-xs text-blue-300 overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
}