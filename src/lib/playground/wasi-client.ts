'use client';

import type { CuratedWasiExample } from '@/lib/playground/examples';
import {
  getCachedWasmArtifact,
  putCachedWasmArtifact,
} from '@/lib/playground/indexeddb';

export interface WasiProgressUpdate {
  phase: 'checking-cache' | 'downloading' | 'booting-worker' | 'instantiating' | 'running';
  percent: number;
  label: string;
}

export interface WasiRunResult {
  success: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
  fromIndexedDbCache: boolean;
  artifactBytes: number;
}

const WORKER_TIMEOUT_MS = 5000;

async function fetchWasmWithProgress(
  url: string,
  onProgress?: (update: WasiProgressUpdate) => void,
): Promise<ArrayBuffer> {
  onProgress?.({
    phase: 'downloading',
    percent: 20,
    label: `Downloading ${url.split('/').pop() ?? 'module.wasm'}...`,
  });

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch WASI artifact (${response.status})`);
  }

  const totalHeader = response.headers.get('content-length');
  const totalBytes = totalHeader ? Number(totalHeader) : 0;

  if (!response.body || !totalBytes) {
    const buffer = await response.arrayBuffer();
    onProgress?.({ phase: 'downloading', percent: 60, label: 'Downloaded WASI artifact' });
    return buffer;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loaded += value.byteLength;
      const pct = Math.min(60, 20 + Math.round((loaded / totalBytes) * 40));
      onProgress?.({
        phase: 'downloading',
        percent: pct,
        label: `Downloading WASI binary (${loaded} / ${totalBytes} B)`,
      });
    }
  }

  const out = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out.buffer;
}

export async function runCuratedWasiInWorker(
  example: CuratedWasiExample,
  options?: {
    stdin?: string;
    onProgress?: (update: WasiProgressUpdate) => void;
  },
): Promise<WasiRunResult> {
  const onProgress = options?.onProgress;
  const cacheKey = `${example.id}@${example.version}`;

  onProgress?.({
    phase: 'checking-cache',
    percent: 10,
    label: 'Checking IndexedDB WASI artifact cache...',
  });

  let fromCache = false;
  let wasmBytes: ArrayBuffer;

  const cached = await getCachedWasmArtifact(cacheKey);
  if (cached?.bytes) {
    fromCache = true;
    wasmBytes = cached.bytes;
    onProgress?.({
      phase: 'downloading',
      percent: 60,
      label: `Loaded ${example.id}.wasm (${cached.byteLength} B) from IndexedDB cache`,
    });
  } else {
    wasmBytes = await fetchWasmWithProgress(example.wasmPath, onProgress);
    await putCachedWasmArtifact(cacheKey, wasmBytes);
  }

  const artifactBytes = wasmBytes.byteLength;

  onProgress?.({
    phase: 'booting-worker',
    percent: 72,
    label: 'Starting isolated WASI Web Worker...',
  });

  // Transfer a fresh copy so IndexedDB buffer remains reusable if worker transfers memory
  const workerPayload = wasmBytes.slice(0);

  return await new Promise<WasiRunResult>((resolve, reject) => {
    const worker = new Worker('/workers/wasi-runner.worker.js');
    const requestId = `${example.id}-${Date.now()}`;
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      resolve({
        success: false,
        exitCode: 124,
        stdout: '',
        stderr: `Worker timeout exceeded (${WORKER_TIMEOUT_MS}ms defense-in-depth guard terminated execution).`,
        durationMs: WORKER_TIMEOUT_MS,
        fromIndexedDbCache: fromCache,
        artifactBytes,
      });
    }, WORKER_TIMEOUT_MS);

    worker.onmessage = (event) => {
      const msg = event.data as
        | { id?: string; type?: 'progress'; phase?: string; percent?: number }
        | {
            id?: string;
            type?: 'result';
            success: boolean;
            exitCode: number;
            stdout: string;
            stderr: string;
            durationMs: number;
          };

      if (msg.id !== requestId) return;

      if (msg.type === 'progress') {
        onProgress?.({
          phase: 'instantiating',
          percent: msg.percent ?? 85,
          label: 'Running _start inside WASI linear memory...',
        });
        return;
      }

      if (msg.type === 'result' && !settled) {
        settled = true;
        clearTimeout(timer);
        worker.terminate();
        resolve({
          success: msg.success,
          exitCode: msg.exitCode,
          stdout: msg.stdout,
          stderr: msg.stderr,
          durationMs: msg.durationMs,
          fromIndexedDbCache: fromCache,
          artifactBytes,
        });
      }
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      reject(new Error(err.message || 'WASI Web Worker crashed'));
    };

    worker.postMessage(
      {
        id: requestId,
        wasmBuffer: workerPayload,
        stdin: options?.stdin ?? '',
      },
      [workerPayload],
    );
  });
}
