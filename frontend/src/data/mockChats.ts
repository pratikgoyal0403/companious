export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  codeBlock?: {
    language: string;
    code: string;
  };
}

export interface ChatThread {
  id: string;
  title: string;
  group: 'Today' | 'Yesterday' | 'Previous 7 Days';
  messages: ChatMessage[];
}

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  badge?: string;
}

export interface PromptSuggestion {
  title: string;
  subtitle: string;
  prompt: string;
}

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: 'companious-1',
    name: 'Companious 1.0',
    description: 'Great for everyday writing, coding, and Q&A',
  },
  {
    id: 'companious-reason',
    name: 'Companious Reason',
    description: 'Deeper step-by-step analysis for hard problems',
    badge: 'New',
  },
  {
    id: 'companious-fast',
    name: 'Companious Fast',
    description: 'Instant replies for quick summaries and edits',
  },
];

export const PROMPT_SUGGESTIONS: PromptSuggestion[] = [
  {
    title: 'Design a Fastify plugin',
    subtitle: 'for JWT cookie authentication',
    prompt: 'Write a clean TypeScript Fastify plugin that verifies JWT cookies and attaches the user to the request.',
  },
  {
    title: 'Explain RAG simply',
    subtitle: 'with a real-world analogy',
    prompt: 'Explain Retrieval-Augmented Generation (RAG) simply using a real-world analogy and list the 3 main steps.',
  },
  {
    title: 'Refactor React state',
    subtitle: 'using TanStack Query mutations',
    prompt: 'Show how to replace manual loading/error useState boilerplate with TanStack Query useMutation.',
  },
  {
    title: 'Draft a launch note',
    subtitle: 'short, crisp, and human',
    prompt: 'Draft a concise 2-paragraph product launch note for an AI workspace called Companious.',
  },
];

export const MOCK_THREADS: ChatThread[] = [
  {
    id: 'thread-1',
    title: 'Fastify JWT cookie auth plugin',
    group: 'Today',
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'How should I protect routes in Fastify using my existing JWT cookie?',
      },
      {
        id: 'm2',
        role: 'assistant',
        content:
          'You can attach a reusable `preHandler` hook that reads the `companious_access` cookie and verifies it with `@fastify/jwt`. If verification fails, return a `401` before the route handler runs.',
        codeBlock: {
          language: 'typescript',
          code: `export async function requireAuth(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    await request.jwtVerify();
  } catch {
    return reply.code(401).send({
      success: false,
      message: 'Unauthorized',
    });
  }
}`,
        },
      },
    ],
  },
  {
    id: 'thread-2',
    title: 'Explain vector embeddings',
    group: 'Today',
    messages: [
      {
        id: 'm3',
        role: 'user',
        content: 'Explain vector embeddings like I build web apps.',
      },
      {
        id: 'm4',
        role: 'assistant',
        content:
          'Think of embeddings as GPS coordinates for meaning. Instead of matching exact keywords, you convert text into a list of numbers so similar ideas land close together.\n\nWhen a user searches "how to reset password", it can still match a doc titled "Account recovery steps" because their vectors point in nearly the same direction.',
      },
    ],
  },
  {
    id: 'thread-3',
    title: 'TanStack Query vs useEffect',
    group: 'Yesterday',
    messages: [
      {
        id: 'm5',
        role: 'user',
        content: 'Why should I use TanStack Query instead of plain fetch + useState?',
      },
      {
        id: 'm6',
        role: 'assistant',
        content:
          'TanStack Query removes repetitive boilerplate around loading flags, error states, caching, retries, and stale data syncing. For login and signup, `useMutation` gives you `isPending`, `isError`, `error`, and `onSuccess` callbacks right out of the box.',
      },
    ],
  },
  {
    id: 'thread-4',
    title: 'Q1 AI roadmap outline',
    group: 'Yesterday',
    messages: [
      {
        id: 'm7',
        role: 'user',
        content: 'Give me a focused 3-milestone roadmap for Companious.',
      },
      {
        id: 'm8',
        role: 'assistant',
        content:
          '1. **Core Auth & Sessions** — Login, signup, refresh token rotation, and protected routes.\n2. **Streaming Chat** — SSE token streaming with persistent MongoDB thread history.\n3. **Knowledge & RAG** — File uploads, chunking, embeddings, and inline citations.',
      },
    ],
  },
  {
    id: 'thread-5',
    title: 'Tailwind v4 dark mode setup',
    group: 'Previous 7 Days',
    messages: [
      {
        id: 'm9',
        role: 'user',
        content: 'How do I toggle dark mode manually with Tailwind v4?',
      },
      {
        id: 'm10',
        role: 'assistant',
        content:
          'Add `@custom-variant dark (&:where(.dark, .dark *));` in your main CSS file, then toggle the `dark` class on `document.documentElement`.',
      },
    ],
  },
  {
    id: 'thread-6',
    title: 'Product launch email draft',
    group: 'Previous 7 Days',
    messages: [
      {
        id: 'm11',
        role: 'user',
        content: 'Write a short, friendly welcome email for beta users.',
      },
      {
        id: 'm12',
        role: 'assistant',
        content:
          'Subject: Welcome to Companious\n\nHi there — thanks for joining early. Companious is a calm, fast AI workspace designed to help you think, write, and build without clutter. Jump in, start a conversation, and reply anytime with feedback.',
      },
    ],
  },
];
