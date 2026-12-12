// v0.5.2: keep what is sent to the on-device AI small. A long prompt (the v0.5.1 worked-example methods were sent
// along with the card) made the iPhone GPU stop the 0.5B model ("device lost"). Token counts are estimated
// conservatively: the real Qwen2.5 tokenizer gives ≥ 2.4 characters per token on every card prompt (French, German,
// English, LaTeX), so chars / 2.2 never under-counts (checked in tests/hotfix052.test.mjs against real counts).
export const CHARS_PER_TOKEN = 2.2;
export const estimateTokens = (text) => Math.ceil(String(text ?? "").length / CHARS_PER_TOKEN);

/** The most the app sends as a prompt (system + history + question). The biggest prompt that worked on ARI's iPhone in 0.5.0 was ~940 tokens. */
export const MAX_PROMPT_TOKENS = 900;
/** Card facts given to the AI for "Explain it differently": the rule and the examples, not every extra section. */
export const MAX_CARD_FACT_TOKENS = 350;
const OVERHEAD = 8; // chat template tokens per message

/** Cut a text to about n tokens, at a line or sentence end when possible. */
export function trimToTokens(text, n) {
  const s = String(text ?? "");
  const max = Math.floor(n * CHARS_PER_TOKEN);
  if (s.length <= max) return s;
  let cut = s.slice(0, max);
  const at = Math.max(cut.lastIndexOf("\n"), cut.lastIndexOf(". "));
  if (at > max * 0.6) cut = cut.slice(0, at + 1);
  return `${cut.trimEnd()} …`;
}

export const promptTokens = (messages) => messages.reduce((n, m) => n + OVERHEAD + estimateTokens(m.content), 0);

/**
 * Make a message list fit maxTokens: drop the oldest history turns first, then shorten the system message.
 * The last message (the question) is kept, shortened only if it alone is too long.
 */
export function fitPrompt(messages, maxTokens = MAX_PROMPT_TOKENS) {
  let out = messages.map((m) => ({ ...m }));
  if (promptTokens(out) <= maxTokens) return out;
  // 1. history (everything between the system message and the last message), oldest first
  while (out.length > 2 && promptTokens(out) > maxTokens) {
    const i = out[0].role === "system" ? 1 : 0;
    if (i >= out.length - 1) break;
    out.splice(i, 1);
  }
  const last = out[out.length - 1];
  if (estimateTokens(last.content) > maxTokens / 3) last.content = trimToTokens(last.content, Math.floor(maxTokens / 3));
  // 2. the system message
  if (out[0].role === "system" && promptTokens(out) > maxTokens) {
    const rest = promptTokens(out) - estimateTokens(out[0].content);
    out[0].content = trimToTokens(out[0].content, Math.max(100, maxTokens - rest - 2)); // -2: the " …" mark
  }
  return out;
}
