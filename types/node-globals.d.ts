// Minimal Node.js globals for config files (playwright.config.ts).
// Temporary shim: delete this file if @types/node is added (F1-05 did not need it).
declare const process: { env: Record<string, string | undefined> };
