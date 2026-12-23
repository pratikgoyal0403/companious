import { useEffect, useState } from 'react';
import { Sparkles, ArrowUp } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface PreviewConversation {
  prompt: string;
  response: string;
  tag: string;
}

const PREVIEW_CONVERSATIONS: PreviewConversation[] = [
  {
    tag: 'Engineering',
    prompt: 'Explain vector embeddings like I build web apps.',
    response:
      'Think of embeddings as GPS coordinates for meaning. Similar ideas land close together in space, so search finds intent — not just exact keywords.',
  },
  {
    tag: 'Writing',
    prompt: 'Tighten my product launch note to 2 crisp sentences.',
    response:
      'Meet Companious — a fast, focused AI workspace built for deep work. Ask questions, refine ideas, and ship your best thinking without the clutter.',
  },
  {
    tag: 'Planning',
    prompt: 'Outline a 3-step roadmap to add RAG to our Fastify API.',
    response:
      '1. Chunk and embed your docs into a vector store. 2. Retrieve top-k matches per query. 3. Inject relevant context into the prompt before streaming the reply.',
  },
];

export function AuthShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PREVIEW_CONVERSATIONS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  const current = PREVIEW_CONVERSATIONS[activeIndex];

  return (
    <aside className="relative hidden overflow-hidden bg-[#0a0a0a] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
      {/* Subtle atmospheric dot grid & ambient glow */}
      <div className="showcase-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="animate-subtle-pulse pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/12 blur-[110px]" />
      <div className="pointer-events-none absolute right-[-60px] bottom-[-80px] h-80 w-80 rounded-full bg-neutral-400/10 blur-[100px]" />

      {/* Top brand mark */}
      <div className="relative z-10 flex items-center justify-between">
        <BrandLogo inverted />
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium tracking-wide text-neutral-300">
          AI Workspace
        </span>
      </div>

      {/* Center serene chat preview card */}
      <div className="relative z-10 my-auto max-w-lg py-10">
        <div className="mb-8 space-y-3">
          <h2 className="text-3xl leading-[1.15] font-semibold tracking-tight text-white xl:text-[34px]">
            Think faster.
            <br />
            <span className="text-neutral-400">Write clearer. Build anything.</span>
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-neutral-400">
            Your calm, intelligent companion for reasoning, code, writing, and everyday questions — all in one quiet space.
          </p>
        </div>

        {/* Simulated ChatGPT-style conversation card */}
        <div className="rounded-2xl border border-white/10 bg-[#141414]/90 p-5 shadow-2xl shadow-black/40 backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              {current.tag}
            </span>
            <div className="flex items-center gap-1.5">
              {PREVIEW_CONVERSATIONS.map((item, idx) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show ${item.tag} example`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? 'w-5 bg-white'
                      : 'w-1.5 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>

          <div key={current.tag} className="animate-fade-in-up space-y-4">
            {/* User bubble */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-[#262626] px-4 py-2.5 text-[13px] leading-relaxed text-neutral-100">
                {current.prompt}
              </div>
            </div>

            {/* Assistant reply */}
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white text-[#0d0d0d]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 3L14.3 9.7L21 12L14.3 14.3L12 21L9.7 14.3L3 12L9.7 9.7L12 3Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <p className="text-[13px] leading-relaxed text-neutral-300">
                {current.response}
                <span className="animate-blink-cursor ml-1 inline-block h-3.5 w-[2px] translate-y-[2px] bg-emerald-400" />
              </p>
            </div>
          </div>

          {/* Faux composer bar */}
          <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-[#1c1c1c] px-3.5 py-2.5">
            <span className="text-xs text-neutral-500">Ask Companious anything...</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0d0d0d]">
              <ArrowUp className="h-3.5 w-3.5 stroke-[2.25]" />
            </span>
          </div>
        </div>
      </div>

      {/* Bottom footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-neutral-500">
        <span>Private by design · End-to-end TLS</span>
        <span>v1.0 Preview</span>
      </div>
    </aside>
  );
}
