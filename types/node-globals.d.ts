// Minimal Node.js globals for config files (playwright.config.ts).
// Temporary shim: delete this file if @types/node is added (planned for F1-05).
declare const process: { env: Record<string, string | undefined> };
