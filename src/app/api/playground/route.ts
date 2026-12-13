import { NextRequest, NextResponse } from 'next/server';

export interface SandboxExecutionResponse {
  stdout: string;
  stderr: string;
  success: boolean;
  executionMode: 'cloud-sandbox';
  sandboxProvider: string;
  edition: '2021' | '2024';
  mode: 'debug' | 'release';
  durationMs: number;
  constraints: {
    network: 'disabled';
    timeoutSeconds: number;
    memoryLimitMb: number;
    filesystem: 'ephemeral';
  };
}

const DEFAULT_CONSTRAINTS = {
  network: 'disabled' as const,
  timeoutSeconds: 10,
  memoryLimitMb: 256,
  filesystem: 'ephemeral' as const,
};

async function executeViaDedicatedSandbox(
  sandboxUrl: string,
  payload: {
    code: string;
    edition: '2021' | '2024';
    mode: 'debug' | 'release';
    channel: 'stable' | 'beta' | 'nightly';
  },
): Promise<SandboxExecutionResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);
  const startedAt = Date.now();

  try {
    const response = await fetch(`${sandboxUrl.replace(/\/$/, '')}/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.RUSTLAB_SANDBOX_TOKEN
          ? { Authorization: `Bearer ${process.env.RUSTLAB_SANDBOX_TOKEN}` }
          : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json()) as {
      stdout?: string;
      stderr?: string;
      success?: boolean;
      error?: string;
      sandboxProvider?: string;
    };

    if (!response.ok || data.error) {
      throw new Error(data.error || `Sandbox service returned HTTP ${response.status}`);
    }

    return {
      stdout: data.stdout ?? '',
      stderr: data.stderr ?? '',
      success: Boolean(data.success),
      executionMode: 'cloud-sandbox',
      sandboxProvider: data.sandboxProvider ?? 'Firecracker / nsjail Warm Pool',
      edition: payload.edition,
      mode: payload.mode,
      durationMs: Date.now() - startedAt,
      constraints: DEFAULT_CONSTRAINTS,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function executeViaOfficialRustPlayground(payload: {
  code: string;
  edition: '2021' | '2024';
  mode: 'debug' | 'release';
  channel: 'stable' | 'beta' | 'nightly';
}): Promise<SandboxExecutionResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  const startedAt = Date.now();

  try {
    const response = await fetch('https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'RustLab/1.0',
      },
      body: JSON.stringify({
        channel: payload.channel,
        mode: payload.mode,
        edition: payload.edition,
        crateType: 'bin',
        tests: false,
        backtrace: false,
        code: payload.code,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(
        `Sandboxed compile service returned HTTP ${response.status}${text ? `: ${text}` : ''}`,
      );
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
      executionMode: 'cloud-sandbox',
      sandboxProvider: 'Rust Playground Ephemeral Container (play.rust-lang.org)',
      edition: payload.edition,
      mode: payload.mode,
      durationMs: Date.now() - startedAt,
      constraints: DEFAULT_CONSTRAINTS,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      code?: unknown;
      edition?: unknown;
      mode?: unknown;
      channel?: unknown;
    };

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

    const edition = body.edition === '2024' ? '2024' : '2021';
    const mode = body.mode === 'release' ? 'release' : 'debug';
    const channel =
      body.channel === 'beta' || body.channel === 'nightly' ? body.channel : 'stable';

    const payload = { code, edition, mode, channel } as const;
    const customSandboxUrl = process.env.RUSTLAB_SANDBOX_URL;

    // Never execute arbitrary user Rust code on the Next.js application host.
    // All execution runs either in a dedicated Firecracker/nsjail pool or an
    // isolated ephemeral cloud sandbox container.
    try {
      const result = customSandboxUrl
        ? await executeViaDedicatedSandbox(customSandboxUrl, payload)
        : await executeViaOfficialRustPlayground(payload);
      return NextResponse.json(result);
    } catch (sandboxErr) {
      const message =
        sandboxErr instanceof Error
          ? sandboxErr.message
          : 'Isolated compile sandbox unavailable';
      return NextResponse.json(
        {
          error: message,
          stdout: '',
          stderr: message,
          success: false,
          executionMode: 'cloud-sandbox',
          sandboxProvider: customSandboxUrl
            ? 'Dedicated Sandbox Unavailable'
            : 'Rust Playground Ephemeral Container',
          constraints: DEFAULT_CONSTRAINTS,
        },
        { status: 503 },
      );
    }
  } catch (error) {
    console.error('Playground execution error:', error);
    return NextResponse.json(
      {
        error: 'Failed to execute code in sandbox',
        stdout: '',
        stderr: 'Failed to execute code in sandbox',
        success: false,
      },
      { status: 500 },
    );
  }
}
