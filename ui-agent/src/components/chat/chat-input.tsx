"use client"; //

import React, { useState, useRef, useEffect } from "react";
import { Send, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input);
      setInput("");
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  return (
    <div className="relative flex items-end gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-2 transition-all focus-within:border-zinc-700">
      <button className="p-2 text-zinc-500 hover:text-zinc-300 transition-colors">
        <Paperclip size={18} />
      </button>
      
      <textarea
        ref={textareaRef}
        rows={1}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        placeholder="Ask a question or upload a file..."
        className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 resize-none max-h-32 placeholder:text-zinc-600"
      />

      <button
        onClick={handleSend}
        disabled={!input.trim() || disabled}
        className={cn(
          "p-2 rounded-lg transition-all",
          input.trim() && !disabled ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-500"
        )}
      >
        <Send size={18} />
      </button>
    </div>
  );
}