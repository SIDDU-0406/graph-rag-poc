export function ReportView({ content }: { content: string }) {
  return (
    <div className="artifact-content max-w-none">
      {/* In a real app, use a lib like 'react-markdown' here */}
      <div className="whitespace-pre-wrap text-zinc-300 text-sm leading-relaxed">
        {content}
      </div>
    </div>
  );
}