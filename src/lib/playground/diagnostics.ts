export interface RustDiagnostic {
  severity: 'error' | 'warning';
  code?: string;
  message: string;
  line: number;
  column: number;
  endColumn: number;
}

/**
 * Extracts line/column compiler diagnostics from rustc standard error output
 * so Monaco Editor can highlight squiggles and tooltips inline.
 */
export function parseRustDiagnostics(stderr: string): RustDiagnostic[] {
  if (!stderr) return [];

  const lines = stderr.split(/\r?\n/);
  const diagnostics: RustDiagnostic[] = [];

  for (let i = 0; i < lines.length; i++) {
    const header = /^(error|warning)(?:\[(E\d+)\])?:\s*(.+)$/.exec(lines[i]);
    if (!header) continue;

    const severity = header[1] === 'warning' ? 'warning' : 'error';
    const code = header[2];
    const message = header[3].trim();

    if (
      message.startsWith('aborting due to') ||
      message.startsWith('could not compile') ||
      /^\d+\s+warning/.test(message)
    ) {
      continue;
    }

    // Scan the next few lines for the source location arrow `--> file:line:col`
    for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
      const loc = /^\s*-->\s+[^:]+:(\d+):(\d+)\s*$/.exec(lines[j]);
      if (loc) {
        const line = Math.max(1, Number(loc[1]));
        const column = Math.max(1, Number(loc[2]));
        diagnostics.push({
          severity,
          code,
          message,
          line,
          column,
          endColumn: column + 6,
        });
        break;
      }
    }
  }

  return diagnostics;
}
