export const MAX_CHAT_MESSAGES = 20;
export const MAX_MESSAGE_LENGTH = 2_000;
export const MAX_TOTAL_CHARS = 12_000;
export const MAX_COMPLETION_TOKENS = 1_024;

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface GroqMessage {
  role: 'system' | ChatRole;
  content: string;
}

export type ChatValidationResult =
  | { ok: true; messages: ChatMessage[] }
  | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Validates and sanitizes the incoming POST /api/chat request body.
 * Strips unknown properties and enforces role, count, and length limits.
 */
export function validateChatRequestBody(body: unknown): ChatValidationResult {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const rawMessages = body.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { ok: false, error: 'Messages must be a non-empty array' };
  }

  if (rawMessages.length > MAX_CHAT_MESSAGES) {
    return {
      ok: false,
      error: `Too many messages (maximum ${MAX_CHAT_MESSAGES})`,
    };
  }

  const sanitized: ChatMessage[] = [];
  let totalChars = 0;

  for (const item of rawMessages) {
    if (!isPlainObject(item)) {
      return { ok: false, error: 'Each message must be an object' };
    }

    const role = item.role;
    if (role !== 'user' && role !== 'assistant') {
      return {
        ok: false,
        error: 'Each message must have role "user" or "assistant"',
      };
    }

    const content = item.content;
    if (typeof content !== 'string') {
      return { ok: false, error: 'Each message must have string content' };
    }

    const trimmed = content.trim();
    if (trimmed.length === 0) {
      return { ok: false, error: 'Message content must not be empty' };
    }

    if (content.length > MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: `Message content exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters`,
      };
    }

    totalChars += trimmed.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return {
        ok: false,
        error: `Total conversation length exceeds maximum of ${MAX_TOTAL_CHARS} characters`,
      };
    }

    sanitized.push({ role, content: trimmed });
  }

  if (sanitized[sanitized.length - 1].role !== 'user') {
    return { ok: false, error: 'Last message must be from the user' };
  }

  return { ok: true, messages: sanitized };
}
