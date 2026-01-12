"use client";

import React, { useState } from 'react';
import { useAgentChat, Conversation } from '@/hooks/use-agent-chat';
import { Menu, PanelRight, Sparkles, Plus, Trash2, Download, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

// Import modular components
import { MessageList } from '@/components/chat/message-list';
import { ChatInput } from '@/components/chat/chat-input';
import { CanvasShell } from '@/components/artifacts/canvas-shell';

export default function Workspace() {
  // 1. Connect to the FastAPI Backend through our custom hook
  const {
    messages,
    sendMessage,
    isTyping,
    conversations,
    currentConversationId,
    startNewChat,
    loadConversation,
    deleteConversation,
    exportHistory,
    isLoaded,
  } = useAgentChat();

  // 2. Local UI State for Layout
  const [showArtifact, setShowArtifact] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // 3. Logic to determine which artifact to show in the Right Pane
  const lastMessageWithArtifact = [...messages].reverse().find(m => m.artifact);
  const currentArtifact = lastMessageWithArtifact?.artifact || null;

  // Format timestamp for display
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  // Show loading state while hydrating
  if (!isLoaded) {
    return (
      <main className="flex h-screen bg-zinc-950 text-zinc-100 items-center justify-center">
        <div className="animate-pulse text-zinc-500">Loading...</div>
      </main>
    );
  }

  return (
    <main className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden">

      {/* --- LEFT PANE: Sidebar (Navigation & History) --- */}
      <nav className={cn(
        "border-r border-zinc-800 bg-zinc-900/50 flex flex-col shrink-0 transition-all duration-300",
        sidebarOpen ? "w-64" : "w-0 overflow-hidden md:w-64"
      )}>
        {/* Header */}
        <div className="p-4 font-bold flex items-center gap-2 border-b border-zinc-800">
          <Sparkles className="text-blue-500 w-5 h-5" />
          <span className="tracking-tight text-sm">Agentic Workspace</span>
        </div>

        {/* New Chat Button */}
        <div className="p-3 border-b border-zinc-800">
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Plus size={18} />
            New Chat
          </button>
        </div>

        {/* History Section */}
        <div className="p-4 text-[10px] text-zinc-500 uppercase tracking-widest font-bold flex items-center justify-between">
          <span>History</span>
          {conversations.length > 0 && (
            <button
              onClick={exportHistory}
              className="p-1 hover:bg-zinc-800 rounded text-zinc-500 hover:text-zinc-300 transition-colors"
              title="Export all chats as JSON"
            >
              <Download size={12} />
            </button>
          )}
        </div>

        {/* Conversation List */}
        <div className="flex-1 px-2 space-y-1 overflow-y-auto pb-4">
          {conversations.length === 0 ? (
            <div className="text-xs text-zinc-600 text-center py-8 px-4">
              No conversations yet. Start a new chat!
            </div>
          ) : (
            conversations
              .sort((a, b) => b.updatedAt - a.updatedAt)
              .map((conv) => (
                <div
                  key={conv.id}
                  className={cn(
                    "group p-2.5 rounded-lg text-xs cursor-pointer transition-all flex items-start gap-2",
                    currentConversationId === conv.id
                      ? "bg-zinc-800 border border-zinc-700"
                      : "bg-zinc-800/30 border border-transparent hover:bg-zinc-800/60 hover:border-zinc-700/50"
                  )}
                  onClick={() => loadConversation(conv.id)}
                >
                  <MessageSquare size={14} className="text-zinc-500 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-zinc-200 font-medium">
                      {conv.title}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">
                      {formatDate(conv.updatedAt)} · {conv.messages.length} messages
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conv.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-700 rounded text-zinc-500 hover:text-red-400 transition-all"
                    title="Delete conversation"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
          )}
        </div>
      </nav>

      {/* --- CENTER PANE: Chat Stream --- */}
      <section className="flex-1 flex flex-col relative min-w-0 bg-zinc-950">
        {/* Header with Control Buttons */}
        <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-4 shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-zinc-900 rounded-md transition-colors text-zinc-400 md:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            {currentConversationId ? 'Market Intelligence Agent' : 'New Conversation'}
          </div>

          <button
            onClick={() => setShowArtifact(!showArtifact)}
            className={cn(
              "p-2 rounded-md transition-all",
              showArtifact ? "text-blue-500 bg-blue-500/10" : "text-zinc-500 hover:bg-zinc-900"
            )}
          >
            <PanelRight className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Conversation History */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="max-w-2xl mx-auto w-full">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                <div className="w-16 h-16 rounded-full bg-zinc-800/50 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-blue-500" />
                </div>
                <h2 className="text-xl font-semibold text-zinc-200 mb-2">
                  Start a New Conversation
                </h2>
                <p className="text-sm text-zinc-500 max-w-sm">
                  Ask me anything about market intelligence, research, or analysis.
                  I'm here to help you make informed decisions.
                </p>
              </div>
            ) : (
              <MessageList messages={messages} />
            )}

            {/* Thinking Indicator */}
            {isTyping && (
              <div className="flex gap-4 items-start animate-pulse mt-4">
                <div className="w-8 h-8 rounded-full bg-blue-900/20" />
                <div className="text-[10px] font-mono text-zinc-600 mt-2 italic">
                  Agent is synthesizing response...
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Input Section */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
          <div className="max-w-2xl mx-auto">
            <ChatInput onSend={sendMessage} disabled={isTyping} />
            <p className="text-[9px] text-center text-zinc-600 mt-2 uppercase tracking-tighter">
              Standardized Inference Layer | Powered by gpt-4o-mini
            </p>
          </div>
        </div>
      </section>

      {/* --- RIGHT PANE: Artifact Canvas --- */}
      <aside
        className={cn(
          "border-l border-zinc-800 bg-zinc-900/20 transition-all duration-300 ease-in-out flex flex-col overflow-hidden shrink-0",
          showArtifact ? "w-[480px]" : "w-0"
        )}
      >
        <CanvasShell
          artifact={currentArtifact}
          onClose={() => setShowArtifact(false)}
        />
      </aside>

    </main>
  );
}