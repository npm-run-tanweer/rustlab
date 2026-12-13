import http from 'http';
import { execFile } from 'child_process';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);
const PORT = Number(process.env.PORT || 4001);
const WARM_POOL_SIZE = Number(process.env.WARM_POOL_SIZE || 4);
const USE_NSJAIL = process.env.USE_NSJAIL === 'true';
const ALLOWED_TARGETS = new Set([
  'x86_64-unknown-linux-gnu',
  'x86_64-pc-windows-msvc',
  'aarch64-apple-darwin',
]);

// Pre-allocated warm workspace directories ready for zero-cold-start execution
const warmPool = [];

async function allocateWarmSlot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'rustlab-warm-'));
  return { dir, createdAt: Date.now() };
}

async function refillPool() {
  while (warmPool.length < WARM_POOL_SIZE) {
    warmPool.push(await allocateWarmSlot());
  }
}

async function acquireSlot() {
  const slot = warmPool.shift();
  void refillPool().catch(() => {});
  return slot ?? (await allocateWarmSlot());
}

async function runIsolated(binPath, cwd) {
  if (USE_NSJAIL) {
    return execFileAsync(
      'nsjail',
      ['--config', '/app/nsjail.cfg', '--', binPath],
      { cwd, timeout: 10000, maxBuffer: 1024 * 1024 },
    );
  }
  return execFileAsync(binPath, [], {
    cwd,
    timeout: 10000,
    maxBuffer: 1024 * 1024,
  });
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32768) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, warmPoolReady: warmPool.length, nsjail: USE_NSJAIL }));
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const slot = await acquireSlot();
  const srcPath = path.join(slot.dir, 'main.rs');

  try {
    const body = await readJson(req);
    const code = typeof body.code === 'string' ? body.code : '';
    const edition = body.edition === '2024' ? '2024' : '2021';
    const mode = body.mode === 'release' ? 'release' : 'debug';

    if (!code || code.length > 10000) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid code payload' }));
      return;
    }

    await fs.writeFile(srcPath, code, 'utf8');

    if (req.url === '/compile-artifact') {
      const target = ALLOWED_TARGETS.has(body.target) ? body.target : 'x86_64-unknown-linux-gnu';
      const outBin = path.join(slot.dir, target.includes('windows') ? 'main.exe' : 'main');
      await execFileAsync(
        'rustc',
        ['--edition', edition, '--target', target, '-C', 'opt-level=3', srcPath, '-o', outBin],
        { timeout: 15000, maxBuffer: 1024 * 1024 },
      );
      const binBytes = await fs.readFile(outBin);
      res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
      res.end(binBytes);
      return;
    }

    if (req.url === '/execute') {
      const binPath = path.join(slot.dir, process.platform === 'win32' ? 'main.exe' : 'main');
      const args = ['--edition', edition];
      if (mode === 'release') args.push('-C', 'opt-level=3');
      args.push(srcPath, '-o', binPath);

      let compileStderr = '';
      try {
        const compiled = await execFileAsync('rustc', args, {
          timeout: 10000,
          maxBuffer: 1024 * 1024,
        });
        compileStderr = compiled.stderr ?? '';
      } catch (err) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            success: false,
            stdout: '',
            stderr: err.stderr || err.message || 'Compilation failed',
            sandboxProvider: USE_NSJAIL ? 'nsjail Warm Sandbox Pool' : 'Isolated Runner Pool',
          }),
        );
        return;
      }

      try {
        const ran = await runIsolated(binPath, slot.dir);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            success: true,
            stdout: ran.stdout ?? '',
            stderr: [compileStderr, ran.stderr].filter(Boolean).join('\n'),
            sandboxProvider: USE_NSJAIL ? 'nsjail Warm Sandbox Pool' : 'Isolated Runner Pool',
          }),
        );
      } catch (runErr) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            success: false,
            stdout: runErr.stdout ?? '',
            stderr: [compileStderr, runErr.stderr || runErr.message].filter(Boolean).join('\n'),
            sandboxProvider: USE_NSJAIL ? 'nsjail Warm Sandbox Pool' : 'Isolated Runner Pool',
          }),
        );
      }
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Sandbox error' }));
  } finally {
    // Disposable ephemeral teardown after every run
    await fs.rm(slot.dir, { recursive: true, force: true }).catch(() => {});
  }
});

refillPool().then(() => {
  server.listen(PORT, () => {
    console.log(`RustLab sandbox runner listening on :${PORT} (warmPool=${WARM_POOL_SIZE}, nsjail=${USE_NSJAIL})`);
  });
});
