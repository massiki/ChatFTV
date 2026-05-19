import { useState, useCallback, useRef } from "react";
import { Menu, Trash2 } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/ChatArea";
import { MessageInput } from "@/components/MessageInput";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { streamChat } from "@/services/api";
import type { Message } from "@/types";

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function generateTitle(content: string): string {
  const trimmed = content.trim();
  if (trimmed.length <= 40) return trimmed;
  return trimmed.slice(0, 40).trim() + "...";
}

export default function App() {
  const {
    conversations,
    addConversation,
    updateConversation,
    deleteConversation,
    renameConversation,
  } = useLocalStorage();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const streamingContentRef = useRef<string>("");

  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  const handleNewChat = useCallback(() => {
    setActiveId(null);
    setSidebarOpen(false);
  }, []);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const handleDeleteConversation = useCallback(
    (id: string) => {
      deleteConversation(id);
      if (activeId === id) {
        setActiveId(null);
      }
    },
    [activeId, deleteConversation]
  );

  const handleStopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setStreamingMessageId(null);
  }, []);

  const handleSend = useCallback(
    (content: string) => {
      const userMessage: Message = {
        id: generateId(),
        role: "user",
        content,
        timestamp: Date.now(),
      };

      let convId: string = activeId ?? "";
      let conv = conversations.find((c) => c.id === convId);

      if (!conv) {
        convId = generateId();
        conv = {
          id: convId,
          title: generateTitle(content),
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        addConversation(conv);
        setActiveId(convId);
      }

      const updatedMessages = [...conv.messages, userMessage];
      updateConversation(convId, { messages: updatedMessages });

      // Prepare for streaming response
      const assistantMessageId = generateId();
      streamingContentRef.current = "";
      setStreamingMessageId(assistantMessageId);
      setIsLoading(true);

      // Add empty assistant message
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      const allMessages = [...updatedMessages, assistantMessage];
      updateConversation(convId, { messages: allMessages });

      // Stream from API
      const apiMessages = updatedMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      streamChat(apiMessages, {
        onToken: (token) => {
          streamingContentRef.current += token;
          const currentContent = streamingContentRef.current;

          setActiveId((currentId) => {
            if (currentId) {
              updateConversation(currentId, {
                messages: allMessages.map((m) =>
                  m.id === assistantMessageId ? { ...m, content: currentContent } : m
                ),
              });
            }
            return currentId;
          });
        },
        onDone: () => {
          setIsLoading(false);
          setStreamingMessageId(null);
          const finalContent = streamingContentRef.current;
          if (convId) {
            updateConversation(convId, {
              messages: allMessages.map((m) =>
                m.id === assistantMessageId ? { ...m, content: finalContent } : m
              ),
            });
          }
        },
        onError: (error) => {
          setIsLoading(false);
          setStreamingMessageId(null);
          const errorContent = streamingContentRef.current
            ? streamingContentRef.current
            : `*Error: ${error}*`;

          if (convId) {
            updateConversation(convId, {
              messages: allMessages.map((m) =>
                m.id === assistantMessageId ? { ...m, content: errorContent } : m
              ),
            });
          }
        },
      });
    },
    [activeId, conversations, addConversation, updateConversation]
  );

  const handleSuggestionClick = useCallback(
    (text: string) => {
      handleSend(text);
    },
    [handleSend]
  );

  const handleClearChat = useCallback(() => {
    if (activeId) {
      updateConversation(activeId, { messages: [] });
    }
  }, [activeId, updateConversation]);

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={renameConversation}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/80 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="hidden md:flex"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h2 className="text-sm font-medium text-foreground truncate max-w-[50vw]">
              {activeConversation?.title || "ChatFTV"}
            </h2>
          </div>
          {activeConversation && activeConversation.messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearChat}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </header>

        {/* Chat Content */}
        {activeConversation && activeConversation.messages.length > 0 ? (
          <ChatArea
            messages={activeConversation.messages}
            streamingMessageId={streamingMessageId}
            isStreaming={isLoading}
          />
        ) : (
          <WelcomeScreen
            onSuggestionClick={handleSuggestionClick}
          />
        )}

        {/* Input */}
        <MessageInput
          onSend={handleSend}
          onStop={handleStopStreaming}
          isLoading={isLoading}
        />
      </main>

      {/* Settings Modal */}
      {/* <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      /> */}
    </div>
  );
}
