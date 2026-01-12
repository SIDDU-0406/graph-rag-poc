"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

export type Message = {
  role: 'user' | 'agent';
  content: string;
  thought?: string;
  artifact?: { type: string; title: string; data: string };
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
};

const STORAGE_KEY = 'agent-chat-history';

// Generate a unique ID for conversations
function generateId(): string {
  return `conv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Generate a title from the first user message
function generateTitle(messages: Message[]): string {
  const firstUserMsg = messages.find(m => m.role === 'user');
  if (firstUserMsg) {
    const title = firstUserMsg.content.slice(0, 40);
    return title.length < firstUserMsg.content.length ? `${title}...` : title;
  }
  return 'New Conversation';
}

export function useAgentChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [streamingContent, setStreamingContent] = useState<string>('');

  // Ref to track current conversation ID during streaming
  const currentConvIdRef = useRef<string | null>(null);

  // Load conversations from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed: Conversation[] = JSON.parse(stored);
          setConversations(parsed);
          // Load the most recent conversation if exists
          if (parsed.length > 0) {
            const mostRecent = parsed.sort((a, b) => b.updatedAt - a.updatedAt)[0];
            setCurrentConversationId(mostRecent.id);
            currentConvIdRef.current = mostRecent.id;
            setMessages(mostRecent.messages);
          }
        } catch (e) {
          console.error('Failed to parse chat history:', e);
        }
      }
      setIsLoaded(true);
    }
  }, []);

  // Save conversations to localStorage whenever they change
  useEffect(() => {
    if (isLoaded && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    }
  }, [conversations, isLoaded]);

  // Update current conversation in the list
  const updateConversation = useCallback((newMessages: Message[]) => {
    const convId = currentConvIdRef.current;
    if (!convId) return;

    setConversations(prev => prev.map(conv =>
      conv.id === convId
        ? {
          ...conv,
          messages: newMessages,
          title: generateTitle(newMessages),
          updatedAt: Date.now()
        }
        : conv
    ));
  }, []);

  const sendMessage = async (content: string) => {
    const userMsg: Message = { role: 'user', content };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsTyping(true);
    setStreamingContent('');

    // Create a new conversation if this is the first message
    let convId = currentConversationId;
    if (!convId) {
      convId = generateId();
      const newConv: Conversation = {
        id: convId,
        title: content.slice(0, 40) + (content.length > 40 ? '...' : ''),
        messages: newMessages,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setCurrentConversationId(convId);
      currentConvIdRef.current = convId;
      setConversations(prev => [newConv, ...prev]);
    } else {
      updateConversation(newMessages);
    }

    try {
      // Use the streaming endpoint
      const response = await fetch("http://localhost:8000/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map(m => ({
            // OpenAI expects 'assistant' not 'agent'
            role: m.role === 'agent' ? 'assistant' : m.role,
            content: m.content
          }))
        }),
      });

      if (!response.ok) throw new Error("Backend unavailable");
      if (!response.body) throw new Error("No response body");

      // Read the stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      // Add an empty agent message that we'll update
      const agentMsg: Message = {
        role: 'agent',
        content: '',
        thought: "Streaming response...",
      };
      setMessages([...newMessages, agentMsg]);

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        // Decode the chunk
        const chunk = decoder.decode(value, { stream: true });

        // Parse SSE events (format: "data: {...}\n\n")
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.token) {
                fullContent += data.token;
                setStreamingContent(fullContent);

                // Update the message in real-time
                setMessages(prev => {
                  const updated = [...prev];
                  const lastIdx = updated.length - 1;
                  if (lastIdx >= 0 && updated[lastIdx].role === 'agent') {
                    updated[lastIdx] = {
                      ...updated[lastIdx],
                      content: fullContent,
                    };
                  }
                  return updated;
                });
              }

              if (data.done) {
                // Streaming complete
                break;
              }

              if (data.error) {
                throw new Error(data.error);
              }
            } catch (parseErr) {
              // Skip invalid JSON lines
            }
          }
        }
      }

      // Final update with complete content
      const finalMessages: Message[] = [
        ...newMessages,
        {
          role: 'agent',
          content: fullContent,
          thought: "Processing with gpt-4o-mini...",
        }
      ];
      setMessages(finalMessages);

      // Update the conversation with the final response
      setConversations(prev => prev.map(conv =>
        conv.id === convId
          ? { ...conv, messages: finalMessages, updatedAt: Date.now() }
          : conv
      ));

    } catch (err) {
      console.error("Agent communication error:", err);
      const errorMsg: Message = {
        role: 'agent',
        content: "Error: Could not connect to the backend server. Ensure api/server.py is running."
      };
      const updatedMessages = [...newMessages, errorMsg];
      setMessages(updatedMessages);
      updateConversation(updatedMessages);
    } finally {
      setIsTyping(false);
      setStreamingContent('');
    }
  };

  // Start a new conversation
  const startNewChat = useCallback(() => {
    setCurrentConversationId(null);
    currentConvIdRef.current = null;
    setMessages([]);
  }, []);

  // Load a specific conversation
  const loadConversation = useCallback((conversationId: string) => {
    const conv = conversations.find(c => c.id === conversationId);
    if (conv) {
      setCurrentConversationId(conv.id);
      currentConvIdRef.current = conv.id;
      setMessages(conv.messages);
    }
  }, [conversations]);

  // Delete a conversation
  const deleteConversation = useCallback((conversationId: string) => {
    setConversations(prev => prev.filter(c => c.id !== conversationId));
    if (currentConversationId === conversationId) {
      setCurrentConversationId(null);
      currentConvIdRef.current = null;
      setMessages([]);
    }
  }, [currentConversationId]);

  // Export all conversations as JSON
  const exportHistory = useCallback(() => {
    const dataStr = JSON.stringify(conversations, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [conversations]);

  return {
    messages,
    sendMessage,
    isTyping,
    streamingContent,
    conversations,
    currentConversationId,
    startNewChat,
    loadConversation,
    deleteConversation,
    exportHistory,
    isLoaded,
  };
}