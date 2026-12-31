// Sample data that Vero has not confirmed yet (plan §0, Annex A). Wrap every such value in P():
// the site shows the sample, and the registry lets `pnpm check:placeholders --strict` stop a
// production deploy while any is left. Entries of src/content/ use `placeholder: true` instead.

export interface Placeholder {
  key: string;
  sample: unknown;
}

const registry = new Map<string, unknown>();

/** Returns `sample` and records it as unconfirmed. Replace the whole call once Vero confirms. */
export function P<T>(key: string, sample: T): T {
  registry.set(key, sample);
  return sample;
}

/** Every value registered so far, in order of declaration. */
export function placeholders(): Placeholder[] {
  return [...registry].map(([key, sample]) => ({ key, sample }));
}
