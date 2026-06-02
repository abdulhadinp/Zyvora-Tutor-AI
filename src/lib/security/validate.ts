const MAX_TEXT_LENGTH = 5000;
const MAX_NAME_LENGTH = 100;

export function sanitizeText(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.slice(0, MAX_TEXT_LENGTH).trim();
}

export function sanitizeName(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.slice(0, MAX_NAME_LENGTH).trim().replace(/[<>]/g, '');
}

export function isValidUUID(input: unknown): boolean {
  if (typeof input !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input);
}

export function isValidEmail(input: unknown): boolean {
  if (typeof input !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input) && input.length <= 254;
}

export function isStrongPassword(password: string): { valid: boolean; message: string } {
  if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters.' };
  if (password.length > 128) return { valid: false, message: 'Password is too long.' };
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Password must contain an uppercase letter.' };
  if (!/[a-z]/.test(password)) return { valid: false, message: 'Password must contain a lowercase letter.' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Password must contain a number.' };
  return { valid: true, message: '' };
}

export function parseBodySafe(maxBytes: number) {
  return async (req: Request): Promise<{ data: unknown; error: string | null }> => {
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > maxBytes) {
      return { data: null, error: 'Request body too large.' };
    }
    try {
      const data = await req.json();
      return { data, error: null };
    } catch {
      return { data: null, error: 'Invalid JSON body.' };
    }
  };
}
