export interface CuratedWasiExample {
  id: string;
  label: string;
  wasmPath: string;
  version: string;
  description: string;
  code: string;
}

export const CURATED_WASI_EXAMPLES: CuratedWasiExample[] = [
  {
    id: 'hello-world',
    label: 'Hello World',
    wasmPath: '/wasm-examples/hello-world.wasm',
    version: '1.0.0',
    description: 'Precompiled wasm32-wasi stdout binary',
    code: `fn main() {
    let message = String::from("Hello, Ferris!");
    println!("{message}");
}`,
  },
  {
    id: 'variables-mutability',
    label: 'Variables & Mutability',
    wasmPath: '/wasm-examples/variables-mutability.wasm',
    version: '1.0.0',
    description: 'Precompiled wasm32-wasi loop & accumulator',
    code: `fn main() {
    let mut counter = 0;
    for step in 1..=5 {
        counter += step;
    }
    println!("Sum 1..=5 = {counter}");
}`,
  },
  {
    id: 'ownership-moves',
    label: 'Ownership & Moves',
    wasmPath: '/wasm-examples/ownership-moves.wasm',
    version: '1.0.0',
    description: 'Precompiled wasm32-wasi ownership & clone trace',
    code: `fn greet(name: String) {
    println!("Welcome to RustLab, {name}!");
}

fn main() {
    let mascot = String::from("Ferris");
    greet(mascot.clone()); // try removing .clone() to see the move error!
    println!("Still owned: {mascot}");
}`,
  },
  {
    id: 'vectors-iterators',
    label: 'Vectors & Iterators',
    wasmPath: '/wasm-examples/vectors-iterators.wasm',
    version: '1.0.0',
    description: 'Precompiled wasm32-wasi iterator map & collect',
    code: `fn main() {
    let numbers = vec![1, 2, 3, 4, 5];
    let doubled: Vec<i32> = numbers.iter().map(|x| x * 2).collect();
    println!("Doubled: {doubled:?}");
}`,
  },
];

function normalizeCode(source: string): string {
  return source.replace(/\r\n/g, '\n').trim();
}

export function matchCuratedWasiExample(source: string): CuratedWasiExample | null {
  const normalized = normalizeCode(source);
  return CURATED_WASI_EXAMPLES.find((ex) => normalizeCode(ex.code) === normalized) ?? null;
}

export interface AllowlistedCrate {
  name: string;
  version: string;
  note: string;
}

/**
 * Vetted crates available inside the isolated server sandbox path (e.g. play.rust-lang.org
 * top-crates environment). Client-side WASI mode is strictly std-only with zero crate resolution.
 */
export const ALLOWLISTED_SANDBOX_CRATES: AllowlistedCrate[] = [
  { name: 'serde', version: '1.x', note: 'Serialization framework (server sandbox only)' },
  { name: 'serde_json', version: '1.x', note: 'JSON parser & serializer (server sandbox only)' },
  { name: 'rand', version: '0.8.x', note: 'RNG utilities (server sandbox only)' },
  { name: 'regex', version: '1.x', note: 'Regular expressions (server sandbox only)' },
  { name: 'itertools', version: '0.13.x', note: 'Iterator adaptors (server sandbox only)' },
  { name: 'tokio', version: '1.x', note: 'Async runtime (server sandbox only)' },
];

export interface DownloadTargetOption {
  triple: 'x86_64-unknown-linux-gnu' | 'x86_64-pc-windows-msvc' | 'aarch64-apple-darwin';
  label: string;
  ext: string;
}

export const SERVER_DOWNLOAD_TARGETS: DownloadTargetOption[] = [
  { triple: 'x86_64-unknown-linux-gnu', label: 'Linux (x86_64 ELF)', ext: '' },
  { triple: 'x86_64-pc-windows-msvc', label: 'Windows (x86_64 .exe)', ext: '.exe' },
  { triple: 'aarch64-apple-darwin', label: 'macOS (Apple Silicon Mach-O)', ext: '' },
];
