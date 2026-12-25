import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  LogOut,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  RefreshCw,
  Search,
  Settings,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import type {
  ConversationGroup,
  NormalizedConversation,
} from '../../hooks/useConversations';

interface DashboardSidebarProps {
  threads: NormalizedConversation[];
  activeThreadId: string | null;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string | null;
  onRetry: () => void;
  isOpen: boolean;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onSelectThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  deletingThreadId?: string | null;
  onNewChat: () => void;
  onLogout: () => void;
  onActionPreview: (message: string) => void;
  userName: string;
  userEmail: string;
}

const GROUP_ORDER: ConversationGroup[] = [
  'Today',
  'Yesterday',
  'Previous 7 Days',
  'Older',
  'Recent',
];

export function DashboardSidebar({
  threads,
  activeThreadId,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  isOpen,
  onCloseMobile,
  onCollapseDesktop,
  onSelectThread,
  onDeleteThread,
  deletingThreadId = null,
  onNewChat,
  onLogout,
  onActionPreview,
  userName,
  userEmail,
}: DashboardSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenuThreadId, setOpenMenuThreadId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenuThreadId) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuThreadId(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuThreadId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuThreadId]);

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter((t) => t.title.toLowerCase().includes(q));
  }, [searchQuery, threads]);

  const initials = useMemo(() => {
    return (
      userName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'U'
    );
  }, [userName]);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[1px] md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-full w-[264px] shrink-0 flex-col border-r border-neutral-200 bg-[#f9f9f9] text-[#0d0d0d] transition-transform duration-200 ease-out dark:border-neutral-800/80 dark:bg-[#141414] dark:text-[#ececec] md:static md:z-auto md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:hidden'
        }`}
      >
        {/* Top bar */}
        <div className="flex h-14 shrink-0 items-center justify-between px-3">
          <button
            type="button"
            onClick={onNewChat}
            className="rounded-lg px-1.5 py-1 transition-colors hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <BrandLogo />
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onCollapseDesktop}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white md:inline-flex cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white md:hidden cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* New chat + Search */}
        <div className="space-y-2 px-3 pb-3">
          <button
            type="button"
            onClick={onNewChat}
            className="flex h-9 w-full items-center gap-2.5 rounded-xl bg-white px-3 text-[13px] font-medium text-[#0d0d0d] shadow-xs ring-1 ring-neutral-200/80 transition-all hover:bg-neutral-100/80 dark:bg-[#1f1f1f] dark:text-[#ececec] dark:ring-neutral-800 dark:hover:bg-[#262626] cursor-pointer"
          >
            <SquarePen className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
            <span>New chat</span>
          </button>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400 dark:text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              aria-label="Search chats"
              className="h-8 w-full rounded-lg bg-neutral-200/50 pr-2.5 pl-8 text-xs text-[#0d0d0d] placeholder:text-neutral-400 outline-none transition-colors focus:bg-neutral-200/80 dark:bg-[#1d1d1d] dark:text-[#ececec] dark:placeholder:text-neutral-500 dark:focus:bg-[#242424]"
            />
          </div>
        </div>

        {/* Scrollable chat history */}
        <nav
          aria-label="Chat history"
          className="thin-scrollbar flex-1 space-y-5 overflow-y-auto px-2.5 py-1"
        >
          {isLoading ? (
            <div className="space-y-2 px-1 py-2" aria-label="Loading conversations">
              <div className="h-3 w-16 animate-pulse rounded bg-neutral-200/80 dark:bg-neutral-800" />
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-8 animate-pulse rounded-lg bg-neutral-200/60 dark:bg-neutral-800/70"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="mx-1 rounded-xl border border-red-200 bg-red-50/80 p-3 text-xs text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <p className="leading-relaxed">
                  {errorMessage || 'Could not load conversations.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-800 ring-1 ring-neutral-200 transition-colors hover:bg-neutral-100 dark:bg-[#1f1f1f] dark:text-neutral-100 dark:ring-neutral-700 dark:hover:bg-[#2a2a2a] cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          ) : (
            <>
              {GROUP_ORDER.map((group) => {
                const items = filteredThreads.filter((t) => t.group === group);
                if (items.length === 0) return null;

                return (
                  <div key={group} className="space-y-0.5">
                    <p className="px-2 pb-1 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                      {group}
                    </p>
                    {items.map((thread) => {
                      const isActive = thread.id === activeThreadId;
                      const isMenuOpen = openMenuThreadId === thread.id;
                      const isDeleting = deletingThreadId === thread.id;
                      return (
                        <div
                          key={thread.id}
                          ref={isMenuOpen ? menuContainerRef : undefined}
                          className={`group relative flex items-center rounded-lg transition-colors ${
                            isActive || isMenuOpen
                              ? 'bg-neutral-200/80 text-[#0d0d0d] dark:bg-[#242424] dark:text-white'
                              : 'text-neutral-700 hover:bg-neutral-200/50 dark:text-neutral-300 dark:hover:bg-[#1e1e1e]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuThreadId(null);
                              onSelectThread(thread.id);
                            }}
                            disabled={isDeleting}
                            className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left text-[13px] disabled:opacity-60 cursor-pointer"
                          >
                            <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-45" />
                            <span className="truncate">{thread.title}</span>
                          </button>

                          <button
                            type="button"
                            aria-label={`Options for ${thread.title}`}
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            disabled={isDeleting}
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuThreadId((prev) =>
                                prev === thread.id ? null : thread.id
                              );
                            }}
                            className={`mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-400 transition-opacity hover:bg-neutral-300/60 hover:text-neutral-800 dark:hover:bg-neutral-700/60 dark:hover:text-white cursor-pointer ${
                              isActive || isMenuOpen || isDeleting
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-100 focus:opacity-100'
                            }`}
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <MoreHorizontal className="h-4 w-4" />
                            )}
                          </button>

                          {isMenuOpen && (
                            <div
                              role="menu"
                              className="animate-fade-in-up absolute top-9 right-1 z-50 w-36 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg shadow-black/10 dark:border-neutral-800 dark:bg-[#1f1f1f] dark:shadow-black/50"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuThreadId(null);
                                  onDeleteThread(thread.id);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {threads.length === 0 ? (
                <p className="px-2 py-8 text-center text-xs text-neutral-400 dark:text-neutral-500">
                  No conversations yet.
                </p>
              ) : (
                filteredThreads.length === 0 && (
                  <p className="px-2 py-6 text-center text-xs text-neutral-400 dark:text-neutral-500">
                    No chats match &ldquo;{searchQuery}&rdquo;
                  </p>
                )
              )}
            </>
          )}
        </nav>

        {/* Bottom user profile strip */}
        <div className="shrink-0 border-t border-neutral-200 p-2.5 dark:border-neutral-800/80">
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-neutral-200/50 dark:hover:bg-[#1e1e1e]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d0d0d] text-xs font-semibold text-white dark:bg-white dark:text-[#0d0d0d]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium leading-tight">
                {userName}
              </p>
              <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                {userEmail}
              </p>
            </div>
            <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 dark:border-neutral-700 dark:bg-[#222222] dark:text-neutral-400">
              Free
            </span>
          </div>

          <div className="mt-1 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() =>
                onActionPreview('Settings modal is a design placeholder for now.')
              }
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs text-neutral-600 transition-colors hover:bg-neutral-200/60 hover:text-[#0d0d0d] dark:text-neutral-400 dark:hover:bg-[#222222] dark:hover:text-white cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs text-neutral-600 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-neutral-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
