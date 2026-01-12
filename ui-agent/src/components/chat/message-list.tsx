"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Message } from "@/hooks/use-agent-chat";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThoughtChain } from "./thought-chain";

export function MessageList({ messages }: { messages: Message[] }) {
  return (
    <div className="flex flex-col gap-8 pb-20">
      {messages.map((msg, idx) => (
        <div
          key={idx}
          className={cn("flex gap-4 w-full", msg.role === "user" ? "justify-end" : "justify-start")}
        >
          {msg.role === "agent" && (
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
              <Bot size={18} className="text-white" />
            </div>
          )}

          <div className={cn("flex flex-col max-w-[85%]", msg.role === "user" ? "items-end" : "items-start")}>
            {msg.thought && <ThoughtChain thought={msg.thought} />}

            {msg.role === "user" ? (
              // User messages - plain text with bubble style
              <div className="bg-zinc-800 px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm leading-relaxed">
                {msg.content}
              </div>
            ) : (
              // Agent messages - render as Markdown
              <div className="prose prose-invert prose-sm max-w-none text-zinc-200">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    // Customize heading styles
                    h1: ({ children }) => (
                      <h1 className="text-xl font-bold text-white mt-4 mb-2 first:mt-0">{children}</h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-lg font-semibold text-zinc-100 mt-4 mb-2">{children}</h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-base font-semibold text-zinc-200 mt-3 mb-1">{children}</h3>
                    ),
                    // Style paragraphs
                    p: ({ children }) => (
                      <p className="mb-3 text-zinc-300 leading-relaxed last:mb-0">{children}</p>
                    ),
                    // Style lists
                    ul: ({ children }) => (
                      <ul className="list-disc list-outside ml-4 mb-3 space-y-1 text-zinc-300">{children}</ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal list-outside ml-4 mb-3 space-y-1 text-zinc-300">{children}</ol>
                    ),
                    li: ({ children }) => (
                      <li className="text-zinc-300 pl-1">{children}</li>
                    ),
                    // Style bold and italic
                    strong: ({ children }) => (
                      <strong className="font-semibold text-white">{children}</strong>
                    ),
                    em: ({ children }) => (
                      <em className="italic text-zinc-200">{children}</em>
                    ),
                    // Style code blocks
                    code: ({ className, children }) => {
                      const isInline = !className;
                      if (isInline) {
                        return (
                          <code className="bg-zinc-800 px-1.5 py-0.5 rounded text-blue-400 font-mono text-xs">
                            {children}
                          </code>
                        );
                      }
                      return (
                        <code className="block bg-zinc-900 p-3 rounded-lg font-mono text-xs text-blue-300 overflow-x-auto">
                          {children}
                        </code>
                      );
                    },
                    pre: ({ children }) => (
                      <pre className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 my-3 overflow-x-auto">
                        {children}
                      </pre>
                    ),
                    // Style blockquotes
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-2 border-blue-500 pl-4 my-3 italic text-zinc-400">
                        {children}
                      </blockquote>
                    ),
                    // Style links
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
                      >
                        {children}
                      </a>
                    ),
                    // Style horizontal rules
                    hr: () => <hr className="border-zinc-700 my-4" />,
                    // Style tables
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-3">
                        <table className="min-w-full border border-zinc-700 rounded-lg overflow-hidden">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="bg-zinc-800">{children}</thead>
                    ),
                    th: ({ children }) => (
                      <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-200 border-b border-zinc-700">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="px-3 py-2 text-sm text-zinc-300 border-b border-zinc-800">
                        {children}
                      </td>
                    ),
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {msg.role === "user" && (
            <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center shrink-0">
              <User size={18} className="text-zinc-300" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}