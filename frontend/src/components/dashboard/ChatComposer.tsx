import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  ArrowUp,
  Globe,
  Loader2,
  Mic,
  Plus,
  Sparkles,
} from 'lucide-react';

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (message: string) => void;
  onActionPreview: (message: string) => void;
  placeholder?: string;
  isSending?: boolean;
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onActionPreview,
  placeholder = 'Message Companious...',
  isSending = false,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [deepThinkEnabled, setDeepThinkEnabled] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const handleFormSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    if (isSending) return;
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit();
    }
  };

  const canSend = value.trim().length > 0 && !isSending;

  return (
    <form onSubmit={handleFormSubmit} className="w-full">
      <div className="rounded-3xl border border-neutral-200 bg-[#f7f7f8] px-3.5 pt-3 pb-2.5 shadow-sm transition-all focus-within:border-neutral-300 focus-within:bg-white focus-within:shadow-md dark:border-neutral-800 dark:bg-[#1c1c1c] dark:focus-within:border-neutral-700 dark:focus-within:bg-[#202020]">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Message Companious"
          className="thin-scrollbar max-h-[180px] w-full resize-none bg-transparent px-1 text-[14px] leading-relaxed text-[#0d0d0d] placeholder:text-neutral-400 outline-none dark:text-[#ececec] dark:placeholder:text-neutral-500"
        />

        <div className="mt-2 flex items-center justify-between gap-2">
          {/* Left tool pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onActionPreview('File attachment button preview — connect upload API later.')
              }
              aria-label="Attach file"
              title="Attach file"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#0d0d0d] dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setWebSearchEnabled((prev) => !prev)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                webSearchEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-300 dark:hover:bg-neutral-700'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setDeepThinkEnabled((prev) => !prev)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                deepThinkEnabled
                  ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-[#0d0d0d]'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#262626] dark:text-neutral-300 dark:hover:bg-neutral-700'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reason</span>
            </button>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onActionPreview('Voice input button preview — connect speech API later.')
              }
              aria-label="Voice input"
              title="Voice input"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-[#0d0d0d] dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-white cursor-pointer"
            >
              <Mic className="h-4 w-4" />
            </button>

            <button
              type="submit"
              disabled={!canSend}
              aria-label={isSending ? 'Sending message' : 'Send message'}
              title={isSending ? 'Sending...' : 'Send message'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                canSend
                  ? 'bg-[#0d0d0d] text-white hover:bg-neutral-800 active:scale-95 dark:bg-white dark:text-[#0d0d0d] dark:hover:bg-neutral-200 cursor-pointer'
                  : 'bg-neutral-200 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-600 cursor-not-allowed'
              }`}
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4 stroke-[2.25]" />
              )}
            </button>
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-neutral-400 dark:text-neutral-500">
        Companious can make mistakes. Check important info.
      </p>
    </form>
  );
}
