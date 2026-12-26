export class InputError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function objectInput(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new InputError('Expected a JSON object.');
  }
  return value as Record<string, unknown>;
}

export async function readJsonInput(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new InputError('Send an application/json request.', 415);
  }
  const maxBytes = 32 * 1024;
  const reader = request.body?.getReader();
  if (!reader) throw new InputError('The request body is required.');
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = '';
  try {
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      bytes += part.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new InputError('The request is too large.', 413);
      }
      body += decoder.decode(part.value, { stream: true });
    }
    body += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new InputError('Malformed JSON.');
  }
  return objectInput(parsed);
}

export function textInput(value: unknown, field: string, max: number, required = true): string {
  if (value == null && !required) return '';
  if (typeof value !== 'string' || value.length > max || (required && !value.trim()) || value.includes('\0')) {
    throw new InputError(`${field} must be valid text (up to ${max} characters).`);
  }
  return value.trim();
}

export function choiceInput<T extends string>(value: unknown, field: string, choices: readonly T[]): T {
  const choice = choices.find(item => item === value);
  if (!choice) throw new InputError(`Choose a valid ${field}.`);
  return choice;
}

export function emailInput(value: unknown): string {
  const email = textInput(value, 'Email', 128);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError('Enter a valid email address.');
  return email;
}

export function inputErrorResponse(error: unknown, fallback: string): Response {
  if (error instanceof InputError) return Response.json({ error: error.message }, { status: error.status });
  console.error('[API]', fallback);
  return Response.json({ error: fallback }, { status: 500 });
}
