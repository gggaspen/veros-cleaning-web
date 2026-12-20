# Specs (Spec-Driven Development)

Some tasks are designed in a spec before any production code is written. The roadmap (`docs/plan/roadmap.md`) says for each task whether it uses SDD and why.

## When to use SDD

**Yes:** logic with states, external integrations, personal data, or security risk.
Examples: security baseline (F0-04), quote pipeline (F2-01 to F2-03), lead routing (F2-08), most Phase 3 extensions.

**No:** static sections, styles, copy and content pages. For those, the task's acceptance criteria plus the Definition of Done in `CLAUDE.md` are enough.

## Flow

1. **Spec:** `/new-spec <slug> [task-id]` creates `specs/NNN-slug/spec.md` from [`_template/spec.md`](_template/spec.md) with `Status: draft`, and asks the open questions.
2. **Approval:** the developer reviews it. Only then `Status: approved`. **No production code while the spec is `draft`.**
3. **Plan:** `plan.md` from [`_template/plan.md`](_template/plan.md): approach, affected files, data flow, test plan, rollout and rollback.
4. **Tasks:** `tasks.md` from [`_template/tasks.md`](_template/tasks.md): a checklist where each task fits in one session at most.
5. **Implementation:** task by task, with tests, ticking `tasks.md`.
6. **Done:** when every acceptance criterion is verified, `Status: done` and `/close-task <ID>`.

## Conventions

- Folder: `specs/NNN-kebab-slug/` with a 3-digit sequential number. Reserved: `001-security-baseline` (F0-04), `002-quote-pipeline` (F2-01).
- Specs are written in English, like the code. Acceptance criteria use **Given / When / Then** and each one must be verifiable by a test or a command.
- Facts that depend on external APIs, prices or versions are verified on the day and cited with source and date.
- A spec never invents business facts: unknown data stays as an open question or a `P()` placeholder.
