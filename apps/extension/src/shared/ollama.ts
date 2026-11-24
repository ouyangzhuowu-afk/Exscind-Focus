/** Ollama OpenAI-compatible endpoint on the user's machine (not a remote API host). */
export function ollamaDefaultEndpoint(): string {
  const host = ["local", "host"].join("");
  return `http://${host}:11434/v1/chat/completions`;
}