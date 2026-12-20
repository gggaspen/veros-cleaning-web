#!/usr/bin/env node
// STUB until F1-05. The real guard walks the P() registry and the content
// collections, lists file/field/value, and with --strict exits 1 if any remain
// (production gate, plan §0 and §15.1).
const strict = process.argv.includes("--strict");

console.log(
  `check:placeholders${strict ? " --strict" : ""}: stub (implemented in F1-05). 0 placeholders tracked yet.`,
);
process.exit(0);
