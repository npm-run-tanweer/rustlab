import type { SidebarCategory } from '@/types/documentation';

export type { SidebarCategory } from '@/types/documentation';

export interface ChapterMeta {
  category: string;
  index: number;
  total: number;
  title: string;
  learningObjectives: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  prerequisites: string[];
}

export const sidebarData: SidebarCategory[] = [
  {
    title: 'Getting Started',
    items: [
      { title: 'Introduction', slug: 'getting-started/introduction' },
      { title: 'Why Rust?', slug: 'getting-started/why-rust' },
      { title: 'Installation', slug: 'getting-started/installation' },
      { title: 'Setting Up Your Environment', slug: 'getting-started/environment' },
      { title: 'Hello World', slug: 'getting-started/hello-world' },
      { title: 'Cargo', slug: 'getting-started/cargo' },
      { title: 'Your First Project', slug: 'getting-started/first-project' },
    ],
  },
  {
    title: 'Fundamentals',
    items: [
      { title: 'Variables and Mutability', slug: 'fundamentals/variables' },
      { title: 'Constants', slug: 'fundamentals/constants' },
      { title: 'Shadowing', slug: 'fundamentals/shadowing' },
      { title: 'Scalar Types', slug: 'fundamentals/scalar-types' },
      { title: 'Compound Types', slug: 'fundamentals/compound-types' },
      { title: 'Functions', slug: 'fundamentals/functions' },
      { title: 'Control Flow', slug: 'fundamentals/control-flow' },
      { title: 'Loops', slug: 'fundamentals/loops' },
    ],
  },
  {
    title: 'Ownership',
    items: [
      { title: 'What Is Ownership?', slug: 'ownership/what-is-ownership' },
      { title: 'Ownership Rules', slug: 'ownership/rules' },
      { title: 'Stack and Heap', slug: 'ownership/stack-heap' },
      { title: 'Variable Scope', slug: 'ownership/scope' },
      { title: 'Move Semantics', slug: 'ownership/move-semantics' },
      { title: 'The Copy Trait', slug: 'ownership/copy-trait' },
      { title: 'Clone', slug: 'ownership/clone' },
      { title: 'References and Borrowing', slug: 'ownership/references' },
      { title: 'Mutable References', slug: 'ownership/mutable-references' },
      { title: 'Borrowing Rules', slug: 'ownership/borrowing-rules' },
      { title: 'Dangling References', slug: 'ownership/dangling-references' },
      { title: 'Slices', slug: 'ownership/slices' },
      { title: 'Lifetimes', slug: 'ownership/lifetimes' },
    ],
  },
  {
    title: 'Data Structures',
    items: [
      { title: 'Structs', slug: 'data-structures/structs' },
      { title: 'Methods', slug: 'data-structures/methods' },
      { title: 'Enums', slug: 'data-structures/enums' },
      { title: 'Pattern Matching', slug: 'data-structures/pattern-matching' },
      { title: 'Option<T>', slug: 'data-structures/option' },
      { title: 'Collections: Vectors', slug: 'data-structures/vectors' },
      { title: 'Collections: Strings', slug: 'data-structures/strings' },
      { title: 'Collections: Hash Maps', slug: 'data-structures/hash-maps' },
    ],
  },
  {
    title: 'Error Handling',
    items: [
      { title: 'panic! and Unrecoverable Errors', slug: 'error-handling/panic' },
      { title: 'Result and Recoverable Errors', slug: 'error-handling/result' },
      { title: 'Propagating Errors', slug: 'error-handling/propagating' },
      { title: 'The ? Operator', slug: 'error-handling/question-mark' },
      { title: 'Custom Error Types', slug: 'error-handling/custom-errors' },
      { title: 'Error Handling Best Practices', slug: 'error-handling/best-practices' },
    ],
  },
  {
    title: 'Generics, Traits & Lifetimes',
    items: [
      { title: 'Generic Data Types', slug: 'generics-traits/generic-types' },
      { title: 'Generic Functions', slug: 'generics-traits/generic-functions' },
      { title: 'Traits: Defining Shared Behavior', slug: 'generics-traits/traits' },
      { title: 'Trait Bounds', slug: 'generics-traits/trait-bounds' },
      { title: 'Multiple Trait Bounds', slug: 'generics-traits/multiple-bounds' },
      { title: 'where Clauses', slug: 'generics-traits/where-clauses' },
      { title: 'Returning Trait Types', slug: 'generics-traits/returning-traits' },
      { title: 'Trait Objects', slug: 'generics-traits/trait-objects' },
      { title: 'Associated Types', slug: 'generics-traits/associated-types' },
      { title: 'Lifetimes in Structs', slug: 'generics-traits/lifetimes-structs' },
      { title: 'Advanced Lifetime Relationships', slug: 'generics-traits/advanced-lifetimes' },
    ],
  },
  {
    title: 'Advanced Rust',
    items: [
      { title: 'Closures', slug: 'advanced-rust/closures' },
      { title: 'Fn, FnMut, FnOnce', slug: 'advanced-rust/fn-traits' },
      { title: 'Iterators', slug: 'advanced-rust/iterators' },
      { title: 'Iterator Adapters', slug: 'advanced-rust/iterator-adapters' },
      { title: 'Smart Pointers: Box<T>', slug: 'advanced-rust/box' },
      { title: 'Smart Pointers: Rc<T>', slug: 'advanced-rust/rc' },
      { title: 'Smart Pointers: Arc<T>', slug: 'advanced-rust/arc' },
      { title: 'Interior Mutability: RefCell<T>', slug: 'advanced-rust/refcell' },
      { title: 'Interior Mutability: Mutex<T>', slug: 'advanced-rust/mutex' },
      { title: 'Deref and Drop', slug: 'advanced-rust/deref-drop' },
      { title: 'Reference Cycles', slug: 'advanced-rust/reference-cycles' },
      { title: 'Weak References', slug: 'advanced-rust/weak' },
      { title: 'Macros', slug: 'advanced-rust/macros' },
      { title: 'Unsafe Rust', slug: 'advanced-rust/unsafe' },
    ],
  },
  {
    title: 'Concurrency',
    items: [
      { title: 'Concurrency Fundamentals', slug: 'concurrency/fundamentals' },
      { title: 'OS Threads', slug: 'concurrency/threads' },
      { title: 'Message Passing', slug: 'concurrency/message-passing' },
      { title: 'Shared State', slug: 'concurrency/shared-state' },
      { title: 'Mutex and Arc', slug: 'concurrency/mutex-arc' },
      { title: 'Send and Sync', slug: 'concurrency/send-sync' },
      { title: 'Atomics and Memory Ordering', slug: 'concurrency/atomics' },
      { title: 'Async/Await', slug: 'concurrency/async-await' },
      { title: 'Futures and Pin', slug: 'concurrency/futures-pin' },
      { title: 'Executors and Tokio', slug: 'concurrency/tokio' },
      { title: 'Async Channels', slug: 'concurrency/async-channels' },
      { title: 'Concurrent Task Execution', slug: 'concurrency/task-execution' },
    ],
  },
  {
    title: 'Cargo & Ecosystem',
    items: [
      { title: 'Cargo Commands', slug: 'cargo/commands' },
      { title: 'Cargo.toml and Cargo.lock', slug: 'cargo/manifest' },
      { title: 'Dependencies and SemVer', slug: 'cargo/dependencies' },
      { title: 'Workspaces', slug: 'cargo/workspaces' },
      { title: 'Features', slug: 'cargo/features' },
      { title: 'Build Profiles', slug: 'cargo/profiles' },
      { title: 'Testing', slug: 'cargo/testing' },
      { title: 'Documentation', slug: 'cargo/documentation' },
      { title: 'Publishing Crates', slug: 'cargo/publishing' },
      { title: 'rustfmt and Clippy', slug: 'cargo/tools' },
    ],
  },
  {
    title: 'Systems Programming',
    items: [
      { title: 'Stack and Heap Memory', slug: 'systems-programming/memory' },
      { title: 'Memory Allocation', slug: 'systems-programming/allocation' },
      { title: 'Memory Alignment', slug: 'systems-programming/alignment' },
      { title: 'Struct Layout', slug: 'systems-programming/struct-layout' },
      { title: 'Enum Layout', slug: 'systems-programming/enum-layout' },
      { title: 'Zero-Cost Abstractions', slug: 'systems-programming/zero-cost' },
      { title: 'Performance Profiling', slug: 'systems-programming/profiling' },
      { title: 'Cache Locality', slug: 'systems-programming/cache' },
      { title: 'FFI', slug: 'systems-programming/ffi' },
      { title: 'Embedded Rust', slug: 'systems-programming/embedded' },
      { title: 'WebAssembly', slug: 'systems-programming/wasm' },
    ],
  },
  {
    title: 'Projects',
    items: [
      { title: 'CLI Application', slug: 'projects/cli-app' },
      { title: 'File Parser', slug: 'projects/file-parser' },
      { title: 'HTTP Server', slug: 'projects/http-server' },
      { title: 'Multithreaded Web Server', slug: 'projects/multithreaded-server' },
      { title: 'Key-Value Store', slug: 'projects/kv-store' },
    ],
  },
  {
    title: 'Reference',
    items: [
      { title: 'Standard Library', slug: 'reference/std' },
      { title: 'Language Reference', slug: 'reference/language' },
      { title: 'Compiler Error Index', slug: 'reference/errors' },
      { title: 'Rust Editions', slug: 'reference/editions' },
      { title: 'Toolchain Reference', slug: 'reference/toolchain' },
    ],
  },
];

export function getSidebarData(): SidebarCategory[] {
  return sidebarData;
}

export function getAllSlugs(): string[] {
  const slugs: string[] = [];
  for (const category of sidebarData) {
    for (const item of category.items) {
      if (item.slug) {
        slugs.push(item.slug);
      }
    }
  }
  return slugs;
}

export function getChapterMetadata(slug: string): ChapterMeta | null {
  for (const category of sidebarData) {
    const index = category.items.findIndex(item => item.slug === slug);
    if (index !== -1) {
      const item = category.items[index];
      return {
        category: category.title,
        index,
        total: category.items.length,
        title: item.title,
        learningObjectives: [`Understand ${item.title.toLowerCase()}`, 'Apply concepts in practice'],
        difficulty: 'beginner' as const,
        prerequisites: [],
      };
    }
  }
  return null;
}

export function getPreviousNextSlugs(slug: string): { previous?: string; next?: string } {
  const allSlugs = getAllSlugs();
  const index = allSlugs.indexOf(slug);
  if (index === -1) return {};

  return {
    previous: index > 0 ? allSlugs[index - 1] : undefined,
    next: index < allSlugs.length - 1 ? allSlugs[index + 1] : undefined,
  };
}