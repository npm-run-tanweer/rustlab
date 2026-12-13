// Dedicated Web Worker for client-side precompiled wasm32-wasi execution.
// Lazy-loaded on demand by /playground. Executes strictly precompiled .wasm
// artifacts under a browser worker timeout guard (defense-in-depth, not OS isolation).

const decoder = new TextDecoder('utf-8');
const encoder = new TextEncoder();

function buildWasiImports(state) {
  const getView = () => new DataView(state.memory.buffer);
  const getU8 = () => new Uint8Array(state.memory.buffer);

  return {
    wasi_snapshot_preview1: {
      fd_write(fd, iovsPtr, iovsLen, nwrittenPtr) {
        const view = getView();
        const mem = getU8();
        let written = 0;

        for (let i = 0; i < iovsLen; i++) {
          const ptr = view.getUint32(iovsPtr + i * 8, true);
          const len = view.getUint32(iovsPtr + i * 8 + 4, true);
          const chunk = decoder.decode(mem.subarray(ptr, ptr + len));
          if (fd === 1) state.stdout.push(chunk);
          else if (fd === 2) state.stderr.push(chunk);
          written += len;
        }

        view.setUint32(nwrittenPtr, written, true);
        return 0;
      },

      fd_read(fd, iovsPtr, iovsLen, nreadPtr) {
        const view = getView();
        const mem = getU8();
        if (fd !== 0) {
          view.setUint32(nreadPtr, 0, true);
          return 8; // EBADF
        }
        let totalRead = 0;
        for (let i = 0; i < iovsLen; i++) {
          const ptr = view.getUint32(iovsPtr + i * 8, true);
          const len = view.getUint32(iovsPtr + i * 8 + 4, true);
          const remaining = state.stdinBytes.length - state.stdinOffset;
          if (remaining <= 0) break;
          const count = Math.min(len, remaining);
          mem.set(
            state.stdinBytes.subarray(state.stdinOffset, state.stdinOffset + count),
            ptr,
          );
          state.stdinOffset += count;
          totalRead += count;
        }
        view.setUint32(nreadPtr, totalRead, true);
        return 0;
      },

      fd_close() {
        return 0;
      },

      fd_seek(_fd, _offset, _whence, newOffsetPtr) {
        const view = getView();
        view.setBigUint64(newOffsetPtr, 0n, true);
        return 0;
      },

      fd_fdstat_get(_fd, statPtr) {
        const view = getView();
        view.setUint8(statPtr, 4); // character device
        view.setUint16(statPtr + 2, 0, true);
        view.setBigUint64(statPtr + 8, 0n, true);
        view.setBigUint64(statPtr + 16, 0n, true);
        return 0;
      },

      args_sizes_get(argcPtr, argvBufSizePtr) {
        const view = getView();
        view.setUint32(argcPtr, 0, true);
        view.setUint32(argvBufSizePtr, 0, true);
        return 0;
      },

      args_get() {
        return 0;
      },

      environ_sizes_get(countPtr, bufSizePtr) {
        const view = getView();
        view.setUint32(countPtr, 0, true);
        view.setUint32(bufSizePtr, 0, true);
        return 0;
      },

      environ_get() {
        return 0;
      },

      clock_time_get(_id, _precision, timePtr) {
        const view = getView();
        view.setBigUint64(timePtr, BigInt(Date.now()) * 1_000_000n, true);
        return 0;
      },

      random_get(bufPtr, bufLen) {
        const slice = getU8().subarray(bufPtr, bufPtr + bufLen);
        crypto.getRandomValues(slice);
        return 0;
      },

      proc_exit(code) {
        const err = new Error('WASI_PROC_EXIT');
        err.exitCode = code;
        throw err;
      },
    },
  };
}

self.onmessage = async (event) => {
  const { id, wasmBuffer, stdin = '' } = event.data || {};
  const startedAt = performance.now();

  try {
    const state = {
      memory: null,
      stdout: [],
      stderr: [],
      stdinBytes: encoder.encode(stdin),
      stdinOffset: 0,
    };

    self.postMessage({ id, type: 'progress', phase: 'instantiating', percent: 85 });

    const { instance } = await WebAssembly.instantiate(wasmBuffer, buildWasiImports(state));
    state.memory = instance.exports.memory;

    if (!state.memory) {
      throw new Error('WASI module does not export linear memory');
    }

    let exitCode = 0;
    try {
      if (typeof instance.exports._start === 'function') {
        instance.exports._start();
      } else {
        throw new Error('WASI module missing _start entrypoint');
      }
    } catch (err) {
      if (err && err.message === 'WASI_PROC_EXIT') {
        exitCode = typeof err.exitCode === 'number' ? err.exitCode : 0;
      } else {
        throw err;
      }
    }

    const durationMs = Math.round(performance.now() - startedAt);
    self.postMessage({
      id,
      type: 'result',
      success: exitCode === 0,
      exitCode,
      stdout: state.stdout.join(''),
      stderr: state.stderr.join(''),
      durationMs,
    });
  } catch (err) {
    self.postMessage({
      id,
      type: 'result',
      success: false,
      exitCode: 1,
      stdout: '',
      stderr: err instanceof Error ? err.message : 'WASI execution failed in worker',
      durationMs: Math.round(performance.now() - startedAt),
    });
  }
};
