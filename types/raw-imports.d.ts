// Vite `?raw` imports (file contents as a string), used by the unit contract tests.
// vite/client declares this too, but the project does not load vite/client types.
declare module "*?raw" {
  const content: string;
  export default content;
}
