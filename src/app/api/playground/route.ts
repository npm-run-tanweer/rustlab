import { NextRequest, NextResponse } from 'next/server';
import { execFile } from 'child_process';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

interface PlaygroundResult {
  stdout: string;
  stderr: string;
  success: boolean;
  runner: 'rust-playground' | 'local-rustc';
}

async function runViaRustPlayground(code: string): Promise<PlaygroundResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch('https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'RustLab/1.0',
      },
      body: JSON.stringify({
        channel: 'stable',
        mode: 'debug',
        edition: '2021',
        crateType: 'bin',
        tests: false,
        backtrace: false,
        code,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`Rust Playground returned HTTP ${response.status}${text ? `: ${text}` : ''}`);
    }

    const data = (await response.json()) as {
      success?: boolean;
      stdout?: string;
      stderr?: string;
      error?: string;
    };

    if (data.error) {
      throw new Error(data.error);
    }

    return {
      stdout: data.stdout ?? '',
      stderr: data.stderr ?? '',
      success: Boolean(data.success),
      runner: 'rust-playground',
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function runViaLocalRustc(code: string): Promise<PlaygroundResult> {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'rustlab-play-'));
  const srcPath = path.join(tempDir, 'main.rs');
  const binPath = path.join(tempDir, process.platform === 'win32' ? 'main.exe' : 'main');

  try {
    await fs.writeFile(srcPath, code, 'utf8');

    let compileStderr = '';
    try {
      const compiled = await execFileAsync(
        'rustc',
        ['--edition', '2021', srcPath, '-o', binPath],
        { timeout: 10000, maxBuffer: 1024 * 1024 },
      );
      compileStderr = compiled.stderr ?? '';
    } catch (err) {
      const e = err as { stderr?: string; message?: string };
      return {
        stdout: '',
        stderr: e.stderr || e.message || 'Compilation failed',
        success: false,
        runner: 'local-rustc',
      };
    }

    try {
      const executed = await execFileAsync(binPath, [], {
        timeout: 5000,
        maxBuffer: 1024 * 1024,
      });
      return {
        stdout: executed.stdout ?? '',
        stderr: [compileStderr, executed.stderr].filter(Boolean).join('\n'),
        success: true,
        runner: 'local-rustc',
      };
    } catch (err) {
      const e = err as { stdout?: string; stderr?: string; message?: string };
      return {
        stdout: e.stdout ?? '',
        stderr: [compileStderr, e.stderr || e.message].filter(Boolean).join('\n'),
        success: false,
        runner: 'local-rustc',
      };
    }
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { code?: unknown };
    const code = body.code;

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }

    if (code.length > 10000) {
      return NextResponse.json(
        { error: 'Code too long (max 10000 characters)' },
        { status: 400 },
      );
    }

    try {
      const remote = await runViaRustPlayground(code);
      return NextResponse.json(remote);
    } catch (remoteErr) {
      try {
        const local = await runViaLocalRustc(code);
        return NextResponse.json(local);
      } catch {
        const message =
          remoteErr instanceof Error
            ? remoteErr.message
            : 'Execution service unavailable';
        return NextResponse.json(
          { error: message, stdout: '', stderr: message, success: false },
          { status: 503 },
        );
      }
    }
  } catch (error) {
    console.error('Playground execution error:', error);
    return NextResponse.json(
      { error: 'Failed to execute code', stdout: '', stderr: 'Failed to execute code', success: false },
      { status: 500 },
    );
  }
}
