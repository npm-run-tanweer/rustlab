import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = body.code;

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Code is required' },
        { status: 400 }
      );
    }

    const response = await fetch('https://play.rust-lang.org/format', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code,
        edition: '2021',
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { formatted: code },
        { status: 200 }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      formatted: data.code || code,
    });
  } catch (error) {
    console.error('Format error:', error);
    return NextResponse.json(
      { formatted: '' },
      { status: 200 }
    );
  }
}