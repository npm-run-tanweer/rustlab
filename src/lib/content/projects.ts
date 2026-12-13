export type ProjectDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ProjectItem {
  id: string;
  title: string;
  difficulty: ProjectDifficulty;
  estimatedTime: string;
  summary: string;
  overview: string;
  topics: string[];
  learningObjectives: string[];
  prerequisites: string[];
  architecture: string[];
  milestones: string[];
  starterCode: string;
  sourceName: string;
  sourceAuthor: string;
  sourceUrl: string;
}

export const projectsData: ProjectItem[] = [
  // ─── BEGINNER ───────────────────────────────────────────────────────────────
  {
    id: 'cli-book',
    title: 'Command Line Applications in Rust (grrs)',
    difficulty: 'beginner',
    estimatedTime: '2 hours',
    summary:
      'Build a fast grep-like CLI tool with structured argument parsing, buffered file I/O, and clean error reporting.',
    overview:
      'Learn the idiomatic foundations of Rust CLI development by building a pattern-searching command-line tool. You will parse flags safely, stream files without loading them completely into RAM, and write unit + integration tests.',
    topics: ['clap', 'BufReader', 'Result & ?'],
    learningObjectives: [
      'Parse positional arguments and flags with std::env or clap',
      'Read files efficiently line-by-line using std::io::BufReader',
      'Return meaningful exit codes and contextual errors',
      'Separate pure search logic into a library module for easy testing',
    ],
    prerequisites: ['Getting Started', 'Fundamentals', 'Error Handling basics'],
    architecture: [
      'src/main.rs — CLI argument parsing and stdout/stderr wiring',
      'src/lib.rs — Pure find_matches(content, pattern, writer) function',
      'tests/cli.rs — End-to-end binary tests',
    ],
    milestones: [
      'Initialize Cargo project and accept pattern + file path arguments',
      'Read target file via BufReader and print matching lines',
      'Extract matching logic into find_matches and add unit tests',
      'Return proper Result<(), Box<dyn Error>> errors instead of panicking',
    ],
    starterCode: `fn find_matches(content: &str, pattern: &str) -> Vec<(usize, &str)> {
    content
        .lines()
        .enumerate()
        .filter(|(_, line)| line.contains(pattern))
        .map(|(idx, line)| (idx + 1, line))
        .collect()
}

fn main() {
    let sample = "Rust is fast.\\nFerris loves ownership.\\nRust is safe.";
    for (line_no, line) in find_matches(sample, "Rust") {
        println!("{line_no}: {line}");
    }
}`,
    sourceName: 'Command Line Applications in Rust',
    sourceAuthor: 'The Rust CLI Working Group',
    sourceUrl: 'https://rust-cli.github.io/book/index.html',
  },
  {
    id: 'cli-app-walkthrough',
    title: 'Writing a Practical CLI App in Rust',
    difficulty: 'beginner',
    estimatedTime: '1.5 hours',
    summary:
      'Build a real-world CLI utility from scratch covering argument design, file downloads/processing, and terminal progress output.',
    overview:
      'Step through the practical ergonomics of shipping a useful Rust CLI tool—from structuring subcommands and validating user input to formatting human-friendly terminal output.',
    topics: ['CLI Parsing', 'Subcommands', 'Stdio'],
    learningObjectives: [
      'Structure CLI input options cleanly with structs and enums',
      'Validate paths and arguments before executing work',
      'Format clean user-facing terminal output and error hints',
    ],
    prerequisites: ['Variables & Types', 'Structs & Enums', 'Result handling'],
    architecture: [
      'Config struct — Validated CLI flags and targets',
      'Runner module — Core file/network task execution',
      'Formatter — Clean terminal status output',
    ],
    milestones: [
      'Define a Config struct parsed from std::env::args()',
      'Handle missing arguments with clear usage instructions',
      'Process input items and report a summary count',
    ],
    starterCode: `use std::env;

struct Config {
    query: String,
    verbose: bool,
}

impl Config {
    fn from_args(args: &[String]) -> Result<Self, &'static str> {
        let query = args.get(1).cloned().ok_or("Missing required <query> argument")?;
        let verbose = args.iter().any(|a| a == "--verbose" || a == "-v");
        Ok(Self { query, verbose })
    }
}

fn main() {
    let sample_args = vec!["app".into(), "ferris".into(), "--verbose".into()];
    match Config::from_args(&sample_args) {
        Ok(cfg) => println!("Running query='{}' (verbose={})", cfg.query, cfg.verbose),
        Err(err) => eprintln!("Usage error: {err}"),
    }
}`,
    sourceName: 'Writing a CLI App in Rust',
    sourceAuthor: 'Matt Gathu',
    sourceUrl: 'https://mattgathu.dev/2017/08/29/writing-cli-app-rust.html',
  },
  {
    id: 'roguelike-game',
    title: 'Roguelike Dungeon Crawler in Rust',
    difficulty: 'beginner',
    estimatedTime: '4 hours',
    summary:
      'Build a turn-based tile-map roguelike exploring structs, vectors, enums, and ownership in a game loop.',
    overview:
      'Games are an intuitive playground for Rust ownership. You will model a 2D dungeon grid, player & monster entities, turn-based movement, field-of-view, and combat actions using clean Rust data structures.',
    topics: ['Structs', 'Vec<T>', 'Enums', 'Traits'],
    learningObjectives: [
      'Model heterogeneous entities in a single Vec<Entity> cleanly',
      'Update mutable world state without fighting the borrow checker',
      'Represent AI, actions, and game items with Rust enums',
    ],
    prerequisites: ['Structs & Methods', 'Enums & Pattern Matching', 'Vectors'],
    architecture: [
      'Map — 2D grid of Tile structs (wall, floor, explored)',
      'Entity — Position, glyph, HP, and optional AI state',
      'Turn Loop — Input -> Action enum -> World mutation -> Render',
    ],
    milestones: [
      'Create a Tile struct and generate a simple room grid',
      'Represent Player and Monster entities with coordinates and HP',
      'Implement collision detection against walls and entities',
      'Add turn-based bump-to-attack combat with message log',
    ],
    starterCode: `#[derive(Clone, Copy)]
struct Pos {
    x: i32,
    y: i32,
}

struct Entity {
    name: &'static str,
    pos: Pos,
    hp: i32,
}

impl Entity {
    fn move_by(&mut self, dx: i32, dy: i32) {
        self.pos.x += dx;
        self.pos.y += dy;
    }
}

fn main() {
    let mut player = Entity { name: "Ferris", pos: Pos { x: 2, y: 2 }, hp: 30 };
    player.move_by(1, 0);
    println!("{} moved to ({}, {}) with {} HP", player.name, player.pos.x, player.pos.y, player.hp);
}`,
    sourceName: 'Roguelike Tutorial in Rust + tcod',
    sourceAuthor: 'Tomáš Sedovič',
    sourceUrl: 'https://tomassedovic.github.io/roguelike-tutorial/',
  },
  {
    id: 'adventures-in-rust',
    title: 'Adventures in Rust',
    difficulty: 'beginner',
    estimatedTime: '2.5 hours',
    summary:
      'Hands-on exploration of Rust fundamentals through practical mini-programs, type-driven design, and iterative refactoring.',
    overview:
      'Follow a practical learning journey focused on bridging mental models from garbage-collected languages into idiomatic Rust: iterators, Option/Result combinators, and clean module organization.',
    topics: ['Iterators', 'Option & Result', 'Traits'],
    learningObjectives: [
      'Replace imperative index loops with zero-cost iterator pipelines',
      'Eliminate null checks with Option<T> combinators',
      'Write expressive unit tests alongside implementation modules',
    ],
    prerequisites: ['Fundamentals', 'Ownership Basics'],
    architecture: [
      'Domain types — Small strongly typed structs & enums',
      'Pipeline — Iterator-based data transformations',
      'Tests — #[cfg(test)] unit verification',
    ],
    milestones: [
      'Define domain types without raw primitive obsession',
      'Transform collections using map, filter, and fold',
      'Handle missing values cleanly with unwrap_or_else and ok_or',
    ],
    starterCode: `#[derive(Debug)]
struct Task {
    title: &'static str,
    done: bool,
}

fn main() {
    let tasks = vec![
        Task { title: "Install rustup", done: true },
        Task { title: "Understand ownership", done: true },
        Task { title: "Build a project", done: false },
    ];

    let remaining: Vec<&str> = tasks
        .iter()
        .filter(|t| !t.done)
        .map(|t| t.title)
        .collect();

    println!("Remaining tasks: {remaining:?}");
}`,
    sourceName: 'Adventures in Rust',
    sourceAuthor: 'Andrew Huynh',
    sourceUrl: 'https://a5huynh.github.io/posts/2018/adventures-in-rust/',
  },

  // ─── INTERMEDIATE ───────────────────────────────────────────────────────────
  {
    id: 'own-shell',
    title: 'Build Your Own Shell in Rust',
    difficulty: 'intermediate',
    estimatedTime: '3 hours',
    summary:
      'Implement a Unix-style interactive shell supporting command parsing, pipes, built-ins, and child process orchestration.',
    overview:
      'Understand how operating systems spawn processes and connect standard streams by writing a working shell in Rust using std::process::Command, stdio piping, and a clean REPL loop.',
    topics: ['std::process', 'Pipelines', 'Stdio', 'Error Handling'],
    learningObjectives: [
      'Read interactive lines from stdin and tokenize commands',
      'Spawn child processes and wait for exit statuses',
      'Chain stdout of one command into stdin of the next',
      'Handle built-in commands like cd and exit in-process',
    ],
    prerequisites: ['Ownership & Borrowing', 'Error Handling', 'Slices'],
    architecture: [
      'REPL Loop — Print prompt, flush stdout, read stdin',
      'Parser — Split pipeline stages on "|" and arguments on whitespace',
      'Executor — Built-in dispatch or std::process::Command chaining',
    ],
    milestones: [
      'Build a prompt loop with io::stdout().flush()',
      'Execute single commands with std::process::Command::new',
      'Support built-in cd using std::env::set_current_dir',
      'Chain multi-stage pipes using Stdio::piped()',
    ],
    starterCode: `fn parse_pipeline(input: &str) -> Vec<Vec<&str>> {
    input
        .split('|')
        .map(|segment| segment.split_whitespace().collect::<Vec<_>>())
        .filter(|parts| !parts.is_empty())
        .collect()
}

fn main() {
    let line = "cat Cargo.toml | grep name | head -n 1";
    let stages = parse_pipeline(line);
    for (idx, cmd) in stages.iter().enumerate() {
        println!("Stage {}: bin='{}', args={:?}", idx + 1, cmd[0], &cmd[1..]);
    }
}`,
    sourceName: 'Build Your Own Shell in Rust',
    sourceAuthor: 'Josh McGuigan',
    sourceUrl: 'https://www.joshmcguigan.com/blog/build-your-own-shell-rust/',
  },
  {
    id: 'hecto-editor',
    title: 'Hecto: Build Your Own Text Editor in Rust',
    difficulty: 'intermediate',
    estimatedTime: '6 hours',
    summary:
      'Create a terminal text editor from scratch with raw terminal mode, cursor navigation, UTF-8 rows, search, and syntax highlighting.',
    overview:
      'Inspired by Kilo, Hecto walks you through building a full terminal editor in safe Rust. You will manage screen buffers, handle key events, scroll viewports, and avoid flickering with buffered ANSI escape sequences.',
    topics: ['ANSI Escape Codes', 'UTF-8 & Graphemes', 'Buffer Management'],
    learningObjectives: [
      'Safely manage terminal raw mode and restore state on Drop',
      'Render viewport rows cleanly without terminal flicker',
      'Implement incremental search and basic syntax highlighting',
    ],
    prerequisites: ['Structs & Methods', 'Traits & Drop', 'Strings & Slices'],
    architecture: [
      'Terminal — Raw mode wrapper with RAII cleanup',
      'Document & Row — Line storage with UTF-8 safe indexing',
      'Editor — Event loop, viewport scrolling, status bar',
    ],
    milestones: [
      'Create a Terminal struct that restores terminal state on Drop',
      'Render rows and a status bar using ANSI cursor commands',
      'Implement arrow-key navigation, insert/delete, and file saving',
      'Add incremental forward/backward search',
    ],
    starterCode: `struct Cursor {
    x: usize,
    y: usize,
}

struct Document {
    rows: Vec<String>,
}

impl Document {
    fn insert_char(&mut self, at: &Cursor, ch: char) {
        if let Some(row) = self.rows.get_mut(at.y) {
            let idx = row.char_indices().nth(at.x).map(|(i, _)| i).unwrap_or(row.len());
            row.insert(idx, ch);
        }
    }
}

fn main() {
    let mut doc = Document { rows: vec![String::from("fn main() {}")] };
    let cursor = Cursor { x: 11, y: 0 };
    doc.insert_char(&cursor, ' ');
    println!("{}", doc.rows[0]);
}`,
    sourceName: 'Hecto: Build Your Own Text Editor in Rust',
    sourceAuthor: 'Philipp Flenker',
    sourceUrl: 'https://philippflenker.com/hecto/',
  },
  {
    id: 'tokio-mini-redis',
    title: 'Tokio Tutorial: Async Rust & Mini-Redis',
    difficulty: 'intermediate',
    estimatedTime: '5 hours',
    summary:
      'Build an asynchronous Redis client and server using Tokio tasks, async I/O, Arc<Mutex<...>>, and mpsc channels.',
    overview:
      'Master asynchronous Rust by constructing a working Redis-compatible server. You will handle concurrent TCP sockets, parse RESP protocol frames, share an in-memory key-value map across tasks, and manage graceful shutdown.',
    topics: ['Tokio', 'async/await', 'Arc<Mutex>', 'mpsc Channels'],
    learningObjectives: [
      'Spawn lightweight async tasks with tokio::spawn',
      'Share state safely across tasks without holding locks across .await',
      'Coordinate connection actors using tokio::sync::mpsc channels',
      'Implement graceful shutdown with broadcast and select!',
    ],
    prerequisites: ['Generics & Traits', 'Smart Pointers', 'Concurrency basics'],
    architecture: [
      'Listener — Accepts TcpStream and spawns per-connection tasks',
      'Framing — Async BufReader/BufWriter parsing Redis frames',
      'Shared Db — Arc<Mutex<HashMap<String, Bytes>>>',
    ],
    milestones: [
      'Set up a Tokio runtime and accept concurrent TCP connections',
      'Parse GET and SET protocol commands into a Command enum',
      'Share state across tasks with Arc<Mutex<HashMap<...>>>',
      'Add pub/sub channels and graceful shutdown signals',
    ],
    starterCode: `use std::collections::HashMap;
use std::sync::{Arc, Mutex};

type Db = Arc<Mutex<HashMap<String, String>>>;

fn main() {
    let db: Db = Arc::new(Mutex::new(HashMap::new()));
    {
        let mut guard = db.lock().unwrap();
        guard.insert("mascot".into(), "Ferris".into());
    }
    let value = db.lock().unwrap().get("mascot").cloned();
    println!("GET mascot -> {value:?}");
}`,
    sourceName: 'Tokio Tutorial — Async Rust',
    sourceAuthor: 'Tokio Contributors',
    sourceUrl: 'https://tokio.rs/tokio/tutorial/setup',
  },
  {
    id: 'habr-systems-guide',
    title: 'Practical Rust Systems & Memory Deep Dive',
    difficulty: 'intermediate',
    estimatedTime: '3 hours',
    summary:
      'Bridge high-level ergonomics with low-level systems guarantees: lifetimes, zero-cost iterators, and predictable memory behavior.',
    overview:
      'Explore practical systems patterns in Rust: avoiding unnecessary heap allocations with slices and Cow, designing clear lifetime contracts, and writing idiomatic error boundaries.',
    topics: ['Lifetimes', 'Zero-Cost Abstractions', 'Cow<str>'],
    learningObjectives: [
      'Use borrowed slices (&[T], &str) to avoid redundant allocations',
      'Apply Cow<str> when functions conditionally mutate strings',
      'Design lifetime bounds cleanly for zero-copy parsers',
    ],
    prerequisites: ['Ownership & Borrowing', 'Lifetimes', 'Traits'],
    architecture: [
      'Zero-copy Token<' + "'a" + '> — Borrows directly from input buffer',
      'Normalization — Uses Cow<' + "'a" + ', str> to allocate only when needed',
    ],
    milestones: [
      'Parse input records using borrowed &str slices instead of String clones',
      'Benchmark or inspect allocation count before and after Cow',
      'Annotate explicit lifetimes on struct views',
    ],
    starterCode: `use std::borrow::Cow;

fn normalize_identifier(input: &str) -> Cow<'_, str> {
    if input.contains('-') {
        Cow::Owned(input.replace('-', "_"))
    } else {
        Cow::Borrowed(input)
    }
}

fn main() {
    let a = normalize_identifier("rust_lab");
    let b = normalize_identifier("rust-lab");
    println!("a={a} (borrowed={}), b={b} (borrowed={})", matches!(a, Cow::Borrowed(_)), matches!(b, Cow::Borrowed(_)));
}`,
    sourceName: 'Rust Systems Practical Guide (Habr #436254)',
    sourceAuthor: 'Habr Community Author',
    sourceUrl: 'https://habr.com/en/articles/436254/',
  },

  // ─── ADVANCED ───────────────────────────────────────────────────────────────
  {
    id: 'mini-lsm',
    title: 'mini-lsm: Build an LSM-Tree Storage Engine in Rust',
    difficulty: 'advanced',
    estimatedTime: '12+ hours',
    summary:
      'Design and implement a production-style Log-Structured Merge-Tree storage engine with MemTables, WAL, SSTables, compaction, and MVCC.',
    overview:
      'Understand the internals of RocksDB and modern databases by building an LSM-tree engine in Rust. You will implement lock-free skiplist memtables, block-based SSTables with bloom filters, leveled compaction, and snapshot isolation.',
    topics: ['LSM-Tree', 'SSTables', 'WAL', 'Compaction', 'MVCC'],
    learningObjectives: [
      'Implement immutable MemTables and write-ahead logging (WAL)',
      'Encode sorted key-value blocks and Bloom filters into SSTable files',
      'Merge iterators cleanly across MemTables and SSTable levels',
      'Enforce snapshot isolation and MVCC timestamps',
    ],
    prerequisites: ['Advanced Rust', 'Concurrency & Arc', 'Binary File I/O'],
    architecture: [
      'MemTable — Concurrent in-memory ordered map + WAL persistence',
      'SSTable — Block cache, index block, and Bloom filter',
      'Compaction — Background worker merging L0 -> L1+ sorted runs',
    ],
    milestones: [
      'Implement MemTable get/put and freeze into immutable memtables',
      'Encode/decode 4KB data blocks and SSTable builders',
      'Build a MergeIterator combining MemTables and SSTables',
      'Add Write-Ahead Log recovery and leveled compaction',
    ],
    starterCode: `use std::collections::BTreeMap;

struct MemTable {
    map: BTreeMap<String, Option<String>>, // None represents a tombstone delete
}

impl MemTable {
    fn new() -> Self { Self { map: BTreeMap::new() } }
    fn put(&mut self, k: &str, v: &str) { self.map.insert(k.into(), Some(v.into())); }
    fn delete(&mut self, k: &str) { self.map.insert(k.into(), None); }
    fn get(&self, k: &str) -> Option<Option<&str>> {
        self.map.get(k).map(|v| v.as_deref())
    }
}

fn main() {
    let mut mem = MemTable::new();
    mem.put("user:1", "Ferris");
    mem.delete("user:1");
    println!("Lookup user:1 -> {:?} (Some(None) = tombstone)", mem.get("user:1"));
}`,
    sourceName: 'mini-lsm: Build an LSM-Tree Storage Engine',
    sourceAuthor: 'Alex Chi (skyzh)',
    sourceUrl: 'https://skyzh.github.io/mini-lsm/',
  },
  {
    id: 'vector-db-from-scratch',
    title: 'Vector Database from Scratch in Rust',
    difficulty: 'advanced',
    estimatedTime: '8 hours',
    summary:
      'Build an in-memory and disk-backed vector search engine implementing cosine distance, flat scan, and HNSW graph indexing.',
    overview:
      'Learn how AI retrieval systems work under the hood by writing a vector database in Rust. You will implement distance kernels (L2, cosine, dot product), quantization, and hierarchical navigable small-world (HNSW) graphs.',
    topics: ['Vector Search', 'HNSW', 'SIMD/Math', 'Binary Serialization'],
    learningObjectives: [
      'Compute L2 and cosine similarity efficiently over float slices',
      'Build a flat exact-nearest-neighbor baseline index',
      'Implement multi-layer HNSW graph insertion and greedy beam search',
    ],
    prerequisites: ['Slices & Iterators', 'Generics & Traits', 'Systems Programming'],
    architecture: [
      'Metric — Cosine / Euclidean distance functions on &[f32]',
      'FlatIndex — Exact brute-force Top-K with BinaryHeap',
      'HNSWIndex — Multi-layer proximity graph for sub-linear ANN search',
    ],
    milestones: [
      'Implement cosine similarity and L2 squared distance on &[f32]',
      'Return Top-K nearest neighbors using a bounded max-heap',
      'Add multi-layer HNSW graph links and greedy search',
    ],
    starterCode: `fn cosine_similarity(a: &[f32], b: &[f32]) -> f32 {
    let mut dot = 0.0_f32;
    let mut na = 0.0_f32;
    let mut nb = 0.0_f32;
    for (x, y) in a.iter().zip(b.iter()) {
        dot += x * y;
        na += x * x;
        nb += y * y;
    }
    dot / (na.sqrt() * nb.sqrt())
}

fn main() {
    let q = [1.0, 0.2, 0.0];
    let docs = [("rust", [0.95, 0.25, 0.0]), ("go", [0.1, 0.9, 0.3])];
    for (name, vec) in docs {
        println!("{name}: cosine = {:.4}", cosine_similarity(&q, &vec));
    }
}`,
    sourceName: 'Vector Database from Scratch in Rust',
    sourceAuthor: 'Alex Chi (skyzh)',
    sourceUrl: 'https://skyzh.github.io/vector-db-from-scratch/',
  },
  {
    id: 'riscv-os',
    title: 'Writing an Operating System in Rust (RISC-V)',
    difficulty: 'advanced',
    estimatedTime: '15+ hours',
    summary:
      'Write a bare-metal #![no_std] RISC-V operating system kernel covering boot assembly, UART console, page tables, traps, and drivers.',
    overview:
      'Step outside the OS and become the OS. Using Rust #![no_std], linker scripts, and QEMU, you will initialize hardware registers, manage physical page frames, map Sv39 virtual memory, and handle hardware interrupts.',
    topics: ['no_std', 'Unsafe Rust', 'Virtual Memory', 'Interrupts'],
    learningObjectives: [
      'Configure #![no_std] targets and custom linker scripts',
      'Write safe Rust abstractions around MMIO registers and UART',
      'Implement a physical page allocator and Sv39 virtual memory mapper',
      'Handle machine/supervisor traps and context switching',
    ],
    prerequisites: ['Unsafe Rust', 'Memory Layout & Alignment', 'FFI & Assembly'],
    architecture: [
      'boot.S — Stack setup, BSS zeroing, jump to kmain',
      'uart.rs — Memory-mapped NS16550A serial console',
      'page.rs — 4KB page allocator and Sv39 MMU page tables',
    ],
    milestones: [
      'Boot a minimal #![no_std] kernel in QEMU and print over UART',
      'Build a 4KB physical page frame allocator',
      'Enable Sv39 virtual memory paging and trap handlers',
    ],
    starterCode: `// Conceptual page-alignment math used in OS kernels (no_std compatible)
const PAGE_SIZE: usize = 4096;

const fn align_up(addr: usize, align: usize) -> usize {
    (addr + align - 1) & !(align - 1)
}

fn main() {
    let heap_start = 0x8000_1234;
    let first_page = align_up(heap_start, PAGE_SIZE);
    println!("Raw: {heap_start:#x} -> Page-aligned: {first_page:#x}");
}`,
    sourceName: 'The Adventures of OS: Making a RISC-V OS using Rust',
    sourceAuthor: 'Stephen Marz',
    sourceUrl: 'https://osblog.stephenmarz.com/',
  },
  {
    id: 'substrate-blockchain',
    title: 'Building a Blockchain in Rust and Substrate',
    difficulty: 'advanced',
    estimatedTime: '6 hours',
    summary:
      'Build a custom state-transition runtime, pallet modules, and deterministic block validation using Rust and the Substrate framework.',
    overview:
      'Explore how deterministic distributed ledgers leverage Rust traits, macros, and WebAssembly runtimes to guarantee consensus-safe state transitions without undefined behavior.',
    topics: ['WASM Runtime', 'Traits & Macros', 'State Transitions'],
    learningObjectives: [
      'Model deterministic state transitions with strict overflow checks',
      'Understand how Rust traits and macros compose modular runtime pallets',
      'Verify cryptographic hashes and block linkage invariants',
    ],
    prerequisites: ['Generics & Traits', 'Macros', 'Error Handling'],
    architecture: [
      'Block — Header (parent_hash, height) + Extrinsics',
      'State Machine — Deterministic apply_extrinsic() transition',
      'Pallet — Modular storage + dispatchable calls',
    ],
    milestones: [
      'Define Block, Header, and deterministic State types',
      'Verify parent hash linkage across chained blocks',
      'Reject invalid balance transfers cleanly via Result',
    ],
    starterCode: `use std::collections::HashMap;

struct Ledger {
    balances: HashMap<&'static str, u64>,
}

impl Ledger {
    fn transfer(&mut self, from: &'static str, to: &'static str, amount: u64) -> Result<(), &'static str> {
        let sender_bal = self.balances.get(from).copied().unwrap_or(0);
        if sender_bal < amount {
            return Err("insufficient balance");
        }
        *self.balances.entry(from).or_insert(0) -= amount;
        *self.balances.entry(to).or_insert(0) += amount;
        Ok(())
    }
}

fn main() {
    let mut ledger = Ledger { balances: HashMap::from([("alice", 100)]) };
    ledger.transfer("alice", "ferris", 35).unwrap();
    println!("Balances: {:?}", ledger.balances);
}`,
    sourceName: 'Building a Blockchain in Rust and Substrate',
    sourceAuthor: 'HackerNoon',
    sourceUrl:
      'https://hackernoon.com/building-a-blockchain-in-rust-and-substrate-a-step-by-step-guide-for-developers-kc223ybp',
  },
];

export function getProjectById(id: string): ProjectItem | undefined {
  return projectsData.find((p) => p.id === id);
}
