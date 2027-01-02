/** Shared validation for operator updates. Amounts are recorded receipts, not checkout. */
export const salesStages = ['new','contacted','replied','quoted','won','lost','closed'] as const;
export const salesPaymentStatuses = ['unpaid','partial','paid','refunded'] as const;
const fields = ['stage','owner','notes','last_contact_at','next_follow_up','quoted_amount','received_amount','currency','payment_status','published_url'] as const;
export type SalesPatch = Partial<Record<typeof fields[number], string | number | null>>;
export function validateSalesPatch(value: unknown): SalesPatch {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected an update object.');
  const result: SalesPatch = {};
  for (const [key, raw] of Object.entries(value)) {
    if (!fields.includes(key as typeof fields[number])) throw new Error(`Unknown sales field: ${key}`);
    const field = key as typeof fields[number];
    if (field === 'quoted_amount' || field === 'received_amount') {
      if ((raw === '' || raw === null) && field === 'quoted_amount') { result[field] = null; continue; }
      if ((typeof raw !== 'string' && typeof raw !== 'number') || !/^\d{1,10}(\.\d{1,2})?$/.test(String(raw))) throw new Error(`Invalid amount: ${field}`);
      result[field] = Number(raw); continue;
    }
    if (field === 'next_follow_up' || field === 'last_contact_at') {
      if (raw === '' || raw === null) { result[field] = null; continue; }
      if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw) || !Number.isFinite(Date.parse(raw)) || new Date(raw).toISOString().slice(0,10) !== raw) throw new Error(`Invalid date: ${field}`);
      result[field] = raw; continue;
    }
    if (typeof raw !== 'string' || raw.includes('\0')) throw new Error(`Invalid text: ${field}`);
    if (field === 'stage' && !salesStages.includes(raw as typeof salesStages[number])) throw new Error('Invalid stage.');
    if (field === 'payment_status' && !salesPaymentStatuses.includes(raw as typeof salesPaymentStatuses[number])) throw new Error('Invalid payment status.');
    if (field === 'currency' && !/^[A-Z]{3}$/.test(raw)) throw new Error('Use a three-letter currency.');
    if (field === 'published_url' && raw) {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Use an HTTPS publication URL.');
    }
    const max = field === 'notes' ? 10000 : field === 'published_url' ? 2048 : 128;
    if (raw.length > max) throw new Error(`Field too long: ${field}`);
    result[field] = raw;
  }
  if (!Object.keys(result).length) throw new Error('Provide at least one field to update.');
  return result;
}

export function salesCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const cell = (value: unknown) => {
    let text = value == null ? '' : value instanceof Date ? value.toISOString() : String(value);
    // Protect spreadsheets from formula injection in submitted names/messages.
    if (text.startsWith("'") || /^[\s]*[=+@-]/.test(text) || /^[\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  return '\uFEFF' + [columns, ...rows.map(row => columns.map(key => row[key]))].map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
}

/** Strict CSV parser supporting quoted commas, quotes and multiline notes. */
export function parseSalesCsv(input: string): Record<string, string>[] {
  const rows: string[][] = []; let row: string[] = []; let value = ''; let quoted = false; let closed = false;
  const text = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i+1] === '"') { value += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else value += c;
    } else if (c === ',' || c === '\n' || c === '\r') {
      row.push(value); value = ''; closed = false;
      if (c !== ',') {
        if (c === '\r' && text[i+1] === '\n') i++;
        rows.push(row); row = [];
      }
    } else if (c === '"' && !value && !closed) quoted = true;
    else { if (closed || c === '"') throw new Error('Malformed CSV quoting.'); value += c; }
  }
  if (quoted) throw new Error('Unclosed CSV quote.');
  if (row.length || value || closed) { row.push(value); rows.push(row); }
  const headers = rows.shift();
  if (!headers || new Set(headers).size !== headers.length || !headers.includes('id') || !headers.includes('updated_at')) throw new Error('Use the exported sales CSV with id and updated_at columns.');
  return rows.filter(r => r.some(Boolean)).map(r => {
    if (r.length !== headers.length) throw new Error('CSV column count does not match.');
    return Object.fromEntries(headers.map((key, i) => [key, r[i]]));
  });
}

export function salesCsvText(value: string): string {
  // Reverse the export guard, including an escaped leading apostrophe.
  return /^'(?:'|[\s]*[=+@-]|[\t\r])/.test(value) ? value.slice(1) : value;
}
