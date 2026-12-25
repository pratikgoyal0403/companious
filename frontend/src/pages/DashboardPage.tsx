import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  Loader2,
  PanelLeftOpen,
  RefreshCw,
  RotateCcw,
  Share,
  Sparkles,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { ThemeToggle } from "../components/ThemeToggle";
import { DashboardSidebar } from "../components/dashboard/DashboardSidebar";
import {
  ChatComposer,
  type AttachedFileState,
} from "../components/dashboard/ChatComposer";
import { AUTH_USER_QUERY_KEY } from "../hooks/useAuth";
import {
  CONVERSATIONS_QUERY_KEY,
  conversationMessagesQueryKey,
  useConversationMessagesQuery,
  useConversationsQuery,
  useDeleteConversationMutation,
  useSendMessageMutation,
  type NormalizedMessage,
} from "../hooks/useConversations";
import { useUploadFileMutation } from "../hooks/useUpload";
import type { ConversationMessageDocument } from "../api/conversation.api";
import { getApiErrorMessage, type AuthUser } from "../api/auth.api";
import { MODEL_OPTIONS, PROMPT_SUGGESTIONS } from "../data/mockChats";

type DisplayMessage = NormalizedMessage;

interface DashboardPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function DashboardPage({ isDark, onToggleTheme }: DashboardPageProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cachedUser = queryClient.getQueryData<AuthUser>(AUTH_USER_QUERY_KEY);

  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth >= 768,
  );
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [selectedModelId, setSelectedModelId] = useState(MODEL_OPTIONS[0].id);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [composerValue, setComposerValue] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sessionMessagesByThread, setSessionMessagesByThread] = useState<
    Record<string, DisplayMessage[]>
  >({});
  const [pendingNewMessages, setPendingNewMessages] = useState<
    DisplayMessage[]
  >([]);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(
    null,
  );
  const [threadPendingDelete, setThreadPendingDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [attachedFile, setAttachedFile] = useState<AttachedFileState | null>(
    null,
  );

  const modelMenuRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    data: threads = [],
    isLoading: isConversationsLoading,
    isError: isConversationsError,
    error: conversationsError,
    refetch: refetchConversations,
  } = useConversationsQuery();
  const {
    data: fetchedMessages = [],
    isLoading: isMessagesLoading,
    isFetching: isMessagesFetching,
    isError: isMessagesError,
    error: messagesError,
    refetch: refetchMessages,
  } = useConversationMessagesQuery(activeThreadId);
  const sendMessageMutation = useSendMessageMutation();
  const deleteConversationMutation = useDeleteConversationMutation();
  const uploadFileMutation = useUploadFileMutation();

  const activeThread =
    threads.find((thread) => thread.id === activeThreadId) ?? null;
  const selectedModel =
    MODEL_OPTIONS.find((m) => m.id === selectedModelId) ?? MODEL_OPTIONS[0];

  const displayedMessages: DisplayMessage[] = activeThreadId
    ? [...fetchedMessages, ...(sessionMessagesByThread[activeThreadId] ?? [])]
    : pendingNewMessages;

  const messagesErrorMessage = isMessagesError
    ? getApiErrorMessage(messagesError, "Failed to load conversation messages.")
    : null;

  const isChatViewOpen =
    activeThreadId !== null ||
    displayedMessages.length > 0 ||
    sendMessageMutation.isPending;

  const conversationsErrorMessage = isConversationsError
    ? getApiErrorMessage(conversationsError, "Failed to load conversations.")
    : null;

  const userName = cachedUser?.fullname || "Your Workspace";
  const userEmail = cachedUser?.email || "you@companious.ai";

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        modelMenuRef.current &&
        !modelMenuRef.current.contains(event.target as Node)
      ) {
        setIsModelMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const lastDisplayedContentLength =
    displayedMessages[displayedMessages.length - 1]?.content.length ?? 0;

  useEffect(() => {
    if (isChatViewOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [
    displayedMessages.length,
    lastDisplayedContentLength,
    isChatViewOpen,
    sendMessageMutation.isPending,
  ]);

  const handleLogout = () => {
    queryClient.removeQueries({ queryKey: AUTH_USER_QUERY_KEY });
    queryClient.removeQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
    navigate("/login", { replace: true });
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const handleSend = (message: string) => {
    const trimmed = message.trim();
    if (!trimmed || sendMessageMutation.isPending) return;

    const currentConversationId = activeThreadId ?? undefined;
    const timestamp = Date.now();
    const userMsg: DisplayMessage = {
      id: `local-user-${timestamp}`,
      role: "user",
      content: trimmed,
    };
    const assistantMsgId = `local-assistant-${timestamp}`;
    const assistantPlaceholder: DisplayMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
    };

    setComposerValue("");
    setStreamingMessageId(assistantMsgId);

    const updateAssistantText = (content: string) => {
      if (currentConversationId) {
        setSessionMessagesByThread((prev) => ({
          ...prev,
          [currentConversationId]: (prev[currentConversationId] ?? []).map(
            (msg) => (msg.id === assistantMsgId ? { ...msg, content } : msg),
          ),
        }));
      } else {
        setPendingNewMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId ? { ...msg, content } : msg,
          ),
        );
      }
    };

    if (currentConversationId) {
      setSessionMessagesByThread((prev) => ({
        ...prev,
        [currentConversationId]: [
          ...(prev[currentConversationId] ?? []),
          userMsg,
          assistantPlaceholder,
        ],
      }));
    } else {
      setPendingNewMessages([userMsg, assistantPlaceholder]);
    }

    sendMessageMutation.mutate(
      {
        ...(currentConversationId
          ? { conversationId: currentConversationId }
          : {}),
        message: trimmed,
        onChunk: (_chunkText, fullText) => {
          updateAssistantText(fullText);
        },
      },
      {
        onSuccess: (fullText) => {
          const finalContent = fullText.trim()
            ? fullText
            : "Received an empty response.";
          setStreamingMessageId(null);

          if (currentConversationId) {
            queryClient.setQueryData<ConversationMessageDocument[]>(
              conversationMessagesQueryKey(currentConversationId),
              (old = []) => [
                ...old,
                {
                  _id: userMsg.id,
                  conversationId: currentConversationId,
                  role: "USER",
                  text: trimmed,
                },
                {
                  _id: assistantMsgId,
                  conversationId: currentConversationId,
                  role: "MODEL",
                  text: finalContent,
                },
              ],
            );
            setSessionMessagesByThread((prev) => ({
              ...prev,
              [currentConversationId]: (
                prev[currentConversationId] ?? []
              ).filter(
                (msg) => msg.id !== userMsg.id && msg.id !== assistantMsgId,
              ),
            }));
          } else {
            updateAssistantText(finalContent);
          }
        },
        onError: (error) => {
          setStreamingMessageId(null);
          if (currentConversationId) {
            setSessionMessagesByThread((prev) => ({
              ...prev,
              [currentConversationId]: (
                prev[currentConversationId] ?? []
              ).filter(
                (msg) => msg.id !== userMsg.id && msg.id !== assistantMsgId,
              ),
            }));
          } else {
            setPendingNewMessages([]);
          }
          setComposerValue(trimmed);
          setNotice(
            getApiErrorMessage(
              error,
              "Failed to send message. Please try again.",
            ),
          );
        },
      },
    );
  };

  const handleFileUpload = (file: File) => {
    setAttachedFile({ file, status: "uploading", progress: 0 });

    uploadFileMutation.mutate(
      {
        file,
        onProgress: (progress) => {
          setAttachedFile((prev) =>
            prev && prev.file === file ? { ...prev, progress } : prev,
          );
        },
      },
      {
        onSuccess: () => {
          setAttachedFile({ file, status: "uploaded", progress: 100 });
          setNotice(`Uploaded "${file.name}" successfully.`);
        },
        onError: (error) => {
          setAttachedFile({ file, status: "error" });
          setNotice(
            getApiErrorMessage(error, `Failed to upload "${file.name}".`),
          );
        },
      },
    );
  };

  const handleClearFile = () => {
    setAttachedFile(null);
  };

  const handleNewChat = () => {
    setActiveThreadId(null);
    setPendingNewMessages([]);
    setComposerValue("");
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleConfirmDeleteThread = () => {
    if (!threadPendingDelete || deleteConversationMutation.isPending) return;
    const { id } = threadPendingDelete;

    deleteConversationMutation.mutate(id, {
      onSuccess: (res) => {
        setSessionMessagesByThread((prev) => {
          if (!(id in prev)) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });

        if (activeThreadId === id) {
          setActiveThreadId(null);
          setPendingNewMessages([]);
          setStreamingMessageId(null);
          setComposerValue("");
        }

        setThreadPendingDelete(null);
        setNotice(res?.message || "Conversation deleted.");
      },
      onError: (error) => {
        setThreadPendingDelete(null);
        setNotice(
          getApiErrorMessage(error, "Failed to delete conversation."),
        );
      },
    });
  };

  useEffect(() => {
    if (!threadPendingDelete) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleteConversationMutation.isPending) {
        setThreadPendingDelete(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [threadPendingDelete, deleteConversationMutation.isPending]);

  const handleSelectThread = (threadId: string) => {
    setSessionMessagesByThread((prev) => {
      if (!(threadId in prev)) return prev;
      const next = { ...prev };
      delete next[threadId];
      return next;
    });
    setPendingNewMessages([]);
    if (threadId === activeThreadId) {
      void refetchMessages();
    } else {
      setActiveThreadId(threadId);
    }
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-[#0d0d0d] transition-colors duration-200 dark:bg-[#0d0d0d] dark:text-[#ececec]">
      <DashboardSidebar
        threads={threads}
        activeThreadId={activeThreadId}
        isLoading={isConversationsLoading}
        isError={isConversationsError}
        errorMessage={conversationsErrorMessage}
        onRetry={() => {
          void refetchConversations();
        }}
        isOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
        onCollapseDesktop={() => setIsSidebarOpen(false)}
        onSelectThread={handleSelectThread}
        onDeleteThread={(threadId) => {
          const target = threads.find((t) => t.id === threadId);
          setThreadPendingDelete({
            id: threadId,
            title: target?.title || "Untitled conversation",
          });
        }}
        deletingThreadId={
          deleteConversationMutation.isPending
            ? (deleteConversationMutation.variables ?? null)
            : null
        }
        onNewChat={handleNewChat}
        onLogout={handleLogout}
        onActionPreview={setNotice}
        userName={userName}
        userEmail={userEmail}
      />

      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-3 sm:px-4">
          <div className="flex items-center gap-1.5">
            {!isSidebarOpen && (
              <>
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(true)}
                  aria-label="Open sidebar"
                  title="Open sidebar"
                  className="hidden h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-[#0d0d0d] dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white md:inline-flex cursor-pointer"
                >
                  <PanelLeftOpen className="h-[18px] w-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={handleNewChat}
                  aria-label="New chat"
                  title="New chat"
                  className="hidden h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-[#0d0d0d] dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white md:inline-flex cursor-pointer"
                >
                  <SquarePen className="h-[18px] w-[18px]" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-[#0d0d0d] dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white md:hidden cursor-pointer"
            >
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            </button>

            {/* Model selector dropdown */}
            <div ref={modelMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsModelMenuOpen((prev) => !prev)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold tracking-tight text-[#0d0d0d] transition-colors hover:bg-neutral-100 dark:text-[#ececec] dark:hover:bg-neutral-800/80 cursor-pointer"
              >
                <span>{selectedModel.name}</span>
                <ChevronDown
                  className={`h-4 w-4 text-neutral-400 transition-transform ${
                    isModelMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isModelMenuOpen && (
                <div
                  role="menu"
                  className="animate-fade-in-up absolute top-11 left-0 z-30 w-72 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-xl shadow-black/10 dark:border-neutral-800 dark:bg-[#1a1a1a] dark:shadow-black/50"
                >
                  {MODEL_OPTIONS.map((model) => {
                    const isSelected = model.id === selectedModelId;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setSelectedModelId(model.id);
                          setIsModelMenuOpen(false);
                        }}
                        className="flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-neutral-100 dark:hover:bg-[#242424] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-medium text-[#0d0d0d] dark:text-white">
                              {model.name}
                            </span>
                            {model.badge && (
                              <span className="rounded-full bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                                {model.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                            {model.description}
                          </p>
                        </div>
                        {isSelected && (
                          <Check className="mt-1 h-4 w-4 shrink-0 text-[#0d0d0d] dark:text-white" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeThread && (
              <button
                type="button"
                onClick={() =>
                  setNotice("Share link preview — connect your API when ready.")
                }
                className="hidden h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-200 dark:hover:bg-neutral-800 sm:inline-flex cursor-pointer"
              >
                <Share className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>
            )}
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          </div>
        </header>

        {/* Subtle toast notice */}
        {notice && (
          <div className="pointer-events-none absolute top-16 left-1/2 z-20 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
            <div
              role="status"
              className="animate-fade-in-up pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white/95 px-4 py-2.5 text-xs text-neutral-700 shadow-lg backdrop-blur-md dark:border-neutral-800 dark:bg-[#1c1c1c]/95 dark:text-neutral-200"
            >
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notice"
                className="text-neutral-400 hover:text-neutral-800 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Main workspace content */}
        {!isChatViewOpen ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 pb-10">
            <div className="animate-fade-in-up w-full max-w-[740px] space-y-7">
              <div className="space-y-2 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0d0d0d] text-white shadow-sm dark:bg-white dark:text-[#0d0d0d]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h1 className="text-[28px] font-semibold tracking-tight text-[#0d0d0d] dark:text-[#ececec] sm:text-[32px]">
                  What can I help with?
                </h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Pick a prompt below or select a conversation from the sidebar.
                </p>
              </div>

              <ChatComposer
                value={composerValue}
                onChange={setComposerValue}
                onSubmit={handleSend}
                onActionPreview={setNotice}
                onFileUpload={handleFileUpload}
                attachedFile={attachedFile}
                onClearFile={handleClearFile}
                isSending={sendMessageMutation.isPending}
              />

              {/* Suggested prompt cards */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {PROMPT_SUGGESTIONS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setComposerValue(item.prompt)}
                    className="group rounded-2xl border border-neutral-200/90 bg-white px-4 py-3 text-left transition-all hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:hover:border-neutral-700 dark:hover:bg-[#1b1b1b] cursor-pointer"
                  >
                    <p className="text-[13px] font-medium text-[#0d0d0d] dark:text-[#ececec]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                      {item.subtitle}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <main className="thin-scrollbar flex-1 overflow-y-auto px-4 pt-4 pb-8">
              <div className="animate-fade-in-up mx-auto max-w-[740px] space-y-6">
                {isMessagesLoading ||
                (isMessagesFetching && displayedMessages.length === 0) ? (
                  <div
                    className="space-y-6 py-4"
                    aria-label="Loading messages"
                  >
                    <div className="flex justify-end">
                      <div className="h-11 w-2/5 animate-pulse rounded-3xl bg-neutral-200/70 dark:bg-neutral-800/80" />
                    </div>
                    <div className="flex items-start gap-3.5">
                      <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-neutral-200/80 dark:bg-neutral-800" />
                      <div className="flex-1 space-y-2.5 pt-1">
                        <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-200/70 dark:bg-neutral-800/80" />
                        <div className="h-4 w-3/5 animate-pulse rounded bg-neutral-200/70 dark:bg-neutral-800/80" />
                      </div>
                    </div>
                  </div>
                ) : isMessagesError && displayedMessages.length === 0 ? (
                  <div className="mx-auto my-12 max-w-md rounded-2xl border border-red-200 bg-red-50/80 p-5 text-center text-sm text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300">
                    <AlertCircle className="mx-auto mb-2 h-5 w-5" />
                    <p>{messagesErrorMessage}</p>
                    <button
                      type="button"
                      onClick={() => {
                        void refetchMessages();
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 ring-1 ring-neutral-200 transition-colors hover:bg-neutral-100 dark:bg-[#1f1f1f] dark:text-neutral-100 dark:ring-neutral-700 dark:hover:bg-[#2a2a2a] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                  </div>
                ) : displayedMessages.length === 0 &&
                  !sendMessageMutation.isPending ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-[#0d0d0d] dark:border-neutral-800 dark:bg-[#1a1a1a] dark:text-white">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight text-[#0d0d0d] dark:text-[#ececec]">
                      {activeThread?.title || "New conversation"}
                    </h2>
                    <p className="mt-1 max-w-sm text-sm text-neutral-500 dark:text-neutral-400">
                      No messages in this conversation yet. Send a message below
                      to continue.
                    </p>
                  </div>
                ) : (
                  displayedMessages.map((msg) => {
                    const isStreamingThisMsg = msg.id === streamingMessageId;
                    return (
                    <div
                      key={msg.id}
                      className={
                        msg.role === "user"
                          ? "flex justify-end"
                          : "flex items-start gap-3.5"
                      }
                    >
                      {msg.role === "user" ? (
                        <div className="max-w-[82%] rounded-3xl rounded-tr-lg bg-[#f2f2f3] px-4 py-2.5 text-[14px] leading-relaxed text-[#0d0d0d] dark:bg-[#242424] dark:text-[#ececec]">
                          {msg.content}
                        </div>
                      ) : (
                        <>
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#0d0d0d] dark:border-neutral-800 dark:bg-[#1a1a1a] dark:text-white">
                            <Sparkles
                              className={`h-3.5 w-3.5 ${
                                isStreamingThisMsg ? "animate-pulse" : ""
                              }`}
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-3">
                            {isStreamingThisMsg && msg.content.length === 0 ? (
                              <div className="flex items-center gap-1.5 pt-2">
                                <span className="h-2 w-2 animate-bounce rounded-full bg-neutral-400 [animation-delay:-0.3s] dark:bg-neutral-500" />
                                <span className="h-2 w-2 animate-bounce rounded-full bg-neutral-400 [animation-delay:-0.15s] dark:bg-neutral-500" />
                                <span className="h-2 w-2 animate-bounce rounded-full bg-neutral-400 dark:bg-neutral-500" />
                              </div>
                            ) : (
                              <div className="whitespace-pre-line text-[14px] leading-7 text-neutral-800 dark:text-neutral-200">
                                {msg.content}
                                {isStreamingThisMsg && (
                                  <span className="animate-blink-cursor ml-1 inline-block h-4 w-[2px] translate-y-[3px] bg-neutral-800 dark:bg-neutral-200" />
                                )}
                              </div>
                            )}

                            {msg.codeBlock && (
                              <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-[#0f0f10] text-neutral-100">
                                <div className="flex items-center justify-between border-b border-white/10 bg-[#18181b] px-4 py-2 text-[11px] text-neutral-400">
                                  <span>{msg.codeBlock.language}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy(msg.id, msg.codeBlock!.code)
                                    }
                                    className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-white cursor-pointer"
                                  >
                                    {copiedId === msg.id ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Copy code</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                                <pre className="thin-scrollbar overflow-x-auto p-4 text-[13px] leading-6">
                                  <code>{msg.codeBlock.code}</code>
                                </pre>
                              </div>
                            )}

                            {/* Message action row */}
                            {!isStreamingThisMsg && (
                            <div className="flex items-center gap-1 pt-0.5 text-neutral-400 dark:text-neutral-500">
                              <button
                                type="button"
                                aria-label="Copy response"
                                onClick={() =>
                                  handleCopy(`msg-${msg.id}`, msg.content)
                                }
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                              >
                                {copiedId === `msg-${msg.id}` ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label="Good response"
                                onClick={() =>
                                  setNotice(
                                    "Feedback button preview — wire to API later.",
                                  )
                                }
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Bad response"
                                onClick={() =>
                                  setNotice(
                                    "Feedback button preview — wire to API later.",
                                  )
                                }
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Regenerate response"
                                onClick={() =>
                                  setNotice(
                                    "Regenerate preview — wire to API later.",
                                  )
                                }
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>
            </main>

            <div className="shrink-0 px-4 pb-3 pt-1">
              <div className="mx-auto max-w-[740px]">
                <ChatComposer
                  value={composerValue}
                  onChange={setComposerValue}
                  onSubmit={handleSend}
                  onActionPreview={setNotice}
                  onFileUpload={handleFileUpload}
                  attachedFile={attachedFile}
                  onClearFile={handleClearFile}
                  isSending={sendMessageMutation.isPending}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete conversation confirmation modal */}
      {threadPendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-[2px]"
          onClick={() => {
            if (!deleteConversationMutation.isPending) {
              setThreadPendingDelete(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-chat-title"
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl dark:border-neutral-800 dark:bg-[#1a1a1a]"
          >
            <h2
              id="delete-chat-title"
              className="text-base font-semibold text-[#0d0d0d] dark:text-[#ececec]"
            >
              Delete chat?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              This will permanently delete{" "}
              <span className="font-medium text-[#0d0d0d] dark:text-neutral-200">
                {threadPendingDelete.title}
              </span>{" "}
              and all of its messages.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleteConversationMutation.isPending}
                onClick={() => setThreadPendingDelete(null)}
                className="h-9 rounded-xl border border-neutral-200 bg-white px-3.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:opacity-60 dark:border-neutral-700 dark:bg-[#242424] dark:text-neutral-200 dark:hover:bg-[#2c2c2c] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConversationMutation.isPending}
                onClick={handleConfirmDeleteThread}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
              >
                {deleteConversationMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
