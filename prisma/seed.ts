import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with real initial data...");

  // Clean existing data
  await prisma.bookmark.deleteMany();
  await prisma.like.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  // Real Owner / Admin User
  const adminUser = await prisma.user.create({
    data: {
      name: "Shani Prajapati",
      email: "shani@summation.dev",
      passwordHash,
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=faces",
      bio: "Founder of Summation. Software architect building scalable web systems and modern publishing platforms.",
      title: "Lead Architect & Founder",
      role: "ADMIN",
      provider: "credentials",
    },
  });

  // Real In-Depth Articles
  await prisma.post.createMany({
    data: [
      {
        title: "Architecting Ultra-Fast React Server Components in Next.js 16",
        slug: "architecting-ultra-fast-react-server-components-nextjs-16",
        summary: "A deep dive into zero-bundle-size server components, streaming SSR, and edge execution strategies for enterprise software.",
        category: "Technology",
        tags: "technology,nextjs,react,webdev",
        readingTime: 6,
        featured: true,
        published: true,
        views: 1420,
        coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=675&fit=crop",
        authorId: adminUser.id,
        content: `## The Evolution of Server-Driven User Interfaces

When we examine modern client-server architectures, the boundary between data fetching and UI orchestration has continuously shifted. **React Server Components (RSC)** represent the most significant paradigm leap since hooks debuted in 2018.

By shifting rendering to the server while preserving full component tree interactivity, RSC eliminates the perennial tradeoff between initial page latency and dynamic client capabilities.

### Why Server Components Matter at Scale

Traditional Single Page Applications (SPAs) force the browser to download massive JavaScript bundles before executing the first render frame:

- **Zero Client Bundle Cost**: Server components are never downloaded to the client bundle. Libraries like syntax highlighters and markdown parsers run entirely on the server.
- **Direct Database & Microservice Access**: Access your Postgres database or Redis cache with zero network overhead.
- **Automatic Streaming**: Send HTML chunks progressively as promises resolve using React Suspense.

\`\`\`typescript
// Server Component - Direct Data Fetching
import { prisma } from "@/lib/prisma";

export async function ArticleFeed({ category }: { category: string }) {
  const posts = await prisma.post.findMany({
    where: { category, published: true },
    orderBy: { createdAt: "desc" },
    include: { author: true }
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {posts.map((post) => (
        <ArticleCard key={post.id} post={post} />
      ))}
    </div>
  );
}
\`\`\`

### Practical Production Lessons

1. **Keep Client Boundaries at Leaf Nodes**: Only use \`"use client"\` where state, browser listeners, or animation hooks are strictly required.
2. **Embrace Parallel Data Fetching**: Avoid sequential waterfalls by initiating promises in parallel using \`Promise.all()\`.
3. **Optimistic Updates**: Pair Server Actions with \`useOptimistic\` for instantaneous UI feedback without waiting on roundtrips.

> *"Perfection in software engineering is achieved not when there is nothing more to add, but when there is nothing left to take away from the client bundle."*`,
      },
      {
        title: "Mastering TypeScript Generics: Patterns That Will Upgrade Your Codebase",
        slug: "mastering-typescript-generics-clean-patterns",
        summary: "Unlock compile-time safety, conditional types, mapped types, and infer tricks used in top open-source libraries.",
        category: "Coding",
        tags: "coding,typescript,software-engineering,patterns",
        readingTime: 6,
        featured: false,
        published: true,
        views: 1670,
        coverImage: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=675&fit=crop",
        authorId: adminUser.id,
        content: `## Beyond \`<T>\`: Advanced Type-Level Programming

Generics are frequently introduced as simple placeholders for arrays and promises. However, TypeScript's type system is Turing-complete, allowing you to validate complex runtime invariants at compile time.

### 1. Conditional Types with the \`infer\` Keyword

One of the most potent weapons in library development is extracting inner types using \`infer\`:

\`\`\`typescript
type AwaitType<T> = T extends Promise<infer U> ? U : T;
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

type ApiResponse<T> = {
  data: T;
  status: 200 | 201;
  timestamp: string;
};

type Unpacked<T> = T extends ApiResponse<infer Payload> ? Payload : T;
\`\`\`

### 2. Strongly Typed Event Emitters

Avoid passing loose string events. Constrain keys using mapped types and \`keyof\`:

\`\`\`typescript
interface EventMap {
  "post:created": { id: string; title: string };
  "user:login": { userId: string; timestamp: number };
  "comment:added": { postId: string; text: string };
}

class TypedEmitter {
  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]) {
    console.log(\`Dispatching \${event}\`, payload);
  }
}
\`\`\``,
      },
      {
        title: "Attention Mechanisms in Transformers: An Intuitive Visual Breakdown",
        slug: "attention-mechanisms-transformers-visual-breakdown",
        summary: "Understand the mathematical intuition and matrix operations behind Transformer self-attention that power modern LLMs.",
        category: "AI",
        tags: "ai,transformers,deeplearning",
        readingTime: 7,
        featured: false,
        published: true,
        views: 950,
        coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&h=675&fit=crop",
        authorId: adminUser.id,
        content: `## Beyond the Hype: The Mathematics of Self-Attention

Every revolution in modern artificial intelligence traces back to a deceptively elegant equation proposed in Vaswani et al.'s landmark paper *Attention Is All You Need*:

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$

### Scaled Dot-Product Attention in Python

\`\`\`python
import numpy as np

def scaled_dot_product_attention(Q, K, V):
    d_k = Q.shape[-1]
    scores = np.matmul(Q, K.T) / np.sqrt(d_k)
    attention_weights = np.exp(scores) / np.sum(np.exp(scores), axis=-1, keepdims=True)
    output = np.matmul(attention_weights, V)
    return output, attention_weights
\`\`\`

### Why Attention Outperformed Recurrent Networks

1. **Parallelization**: Transformers process entire sequences simultaneously on GPUs.
2. **Constant Path Length**: Distance between arbitrary tokens is O(1), preventing gradient decay.`,
      },
      {
        title: "Balancing CS Coursework, Open Source Projects, and Career Preparation",
        slug: "balancing-cs-coursework-opensource-career-prep",
        summary: "A practical, actionable framework for computer science students to maximize technical learning without burning out.",
        category: "College Life",
        tags: "collegelife,careers,engineering",
        readingTime: 5,
        featured: false,
        published: true,
        views: 1350,
        coverImage: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&h=675&fit=crop",
        authorId: adminUser.id,
        content: `## Surviving and Thriving in Computer Science

Balancing data structures, operating systems labs, personal projects, and job interviews is one of the toughest challenges for engineering undergraduates.

### The 3 Core Tenets

1. **Focus on High-Leverage Projects**: Rather than building 10 small clones, build one real application that solves a genuine problem.
2. **Group Study for Theoretical Foundations**: Discrete mathematics and algorithm proofs are mastered much faster when collaborating with peers.
3. **Consistent Interview Practice**: Solving 2 targeted problems a week is far more sustainable than cramming 100 problems during finals week.`,
      },
    ],
  });

  // Fetch created posts
  const posts = await prisma.post.findMany();

  // Add real comments, likes, and bookmarks for Shani
  for (const post of posts) {
    await prisma.like.create({
      data: { postId: post.id, userId: adminUser.id },
    });
    await prisma.bookmark.create({
      data: { postId: post.id, userId: adminUser.id },
    });
  }

  if (posts.length > 0) {
    await prisma.comment.createMany({
      data: [
        {
          content: "Welcome to Summation! Feel free to ask questions or discuss the architecture here.",
          postId: posts[0].id,
          authorId: adminUser.id,
        },
        {
          content: "Detailed benchmarks will be published in the upcoming follow-up article.",
          postId: posts[1].id,
          authorId: adminUser.id,
        },
      ],
    });
  }

  console.log("Database seeded with real user Shani Prajapati, articles, comments, and likes.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
