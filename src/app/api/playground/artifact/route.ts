import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_TARGETS = new Set([
  'x86_64-unknown-linux-gnu',
  'x86_64-pc-windows-msvc',
  'aarch64-apple-darwin',
]);

/**
 * Compilation-as-a-service endpoint for native target binary downloads.
 * Requires a dedicated server-side sandbox runner (RUSTLAB_SANDBOX_URL);
 * cross-compilation never runs inside the browser or directly on the Next.js host.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      code?: unknown;
      target?: unknown;
      edition?: unknown;
    };

    if (!body.code || typeof body.code !== 'string') {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }
    if (body.code.length > 10000) {
      return NextResponse.json({ error: 'Code too long (max 10000 chars)' }, { status: 400 });
    }

    const target = typeof body.target === 'string' && ALLOWED_TARGETS.has(body.target)
      ? body.target
      : 'x86_64-unknown-linux-gnu';
    const edition = body.edition === '2024' ? '2024' : '2021';

    const sandboxUrl = process.env.RUSTLAB_SANDBOX_URL;
    if (!sandboxUrl) {
      return NextResponse.json(
        {
          error:
            `Binary download compilation for ${target} requires a dedicated server sandbox runner (RUSTLAB_SANDBOX_URL). The public play.rust-lang.org fallback executes code inside ephemeral containers without streaming native ELF/EXE/Mach-O downloads.`,
        },
        { status: 501 },
      );
    }

    const upstream = await fetch(`${sandboxUrl.replace(/\/$/, '')}/compile-artifact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.RUSTLAB_SANDBOX_TOKEN
          ? { Authorization: `Bearer ${process.env.RUSTLAB_SANDBOX_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({ code: body.code, target, edition }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => 'Artifact compilation failed');
      return NextResponse.json({ error: errText }, { status: upstream.status });
    }

    const arrayBuffer = await upstream.arrayBuffer();
    const ext = target.includes('windows') ? '.exe' : '';
    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="rustlab-${target}${ext}"`,
        'X-RustLab-Artifact-Target': target,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Artifact compilation request failed' }, { status: 500 });
  }
}
