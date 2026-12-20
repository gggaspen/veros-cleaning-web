---
name: do-task
description: Execute a roadmap task by its ID (e.g. F1-03). Reads the acceptance criteria and the session prompt, plans, implements with a small diff, verifies the Definition of Done with evidence and finishes with /close-task. Use when the developer asks to do, start or work on a task ID.
argument-hint: <task-id>
---

# Do task $ARGUMENTS

Talk to the developer in Spanish (rioplatense). Code, comments and commits in English.

## 1. Load the task

1. Read `CLAUDE.md` if it is not already in context.
2. Find **$ARGUMENTS** in `docs/plan/roadmap.md`: name, **SDD yes/no** and the acceptance criteria (AC).
3. Find its prompt in `docs/plan/session-prompts.md` (§5–§9) and read the plan sections, specs and ADRs it points to. The prompt is the detailed brief; the roadmap AC are the contract.
4. Check dependencies in the index (§3). If a dependency is not ✅, stop and tell the developer.
5. Check the model profile in `docs/plan/model-guide.md` §5. If the session runs a lower profile than the task needs, warn once.
6. If the task is not in the roadmap, stop and propose a new entry using the template in session-prompts §4.2.

## 2. Branch

`git switch -c task/<ID>-<short-slug>` from an up-to-date `main` (or continue the existing task branch).

## 3. SDD or not

- **SDD: yes** → if `specs/NNN-*` for this task does not exist or is not `Status: approved`, run `/new-spec` and **stop for approval**. With an approved spec: write `plan.md` and `tasks.md`, show them, then implement task by task.
- **SDD: no** → propose a short plan (files, approach, how each AC will be verified). If the prompt says "plan mode", wait for approval before editing.

## 4. Implement

- Small, reviewable diff. Respect the Non-negotiables in `CLAUDE.md` (no invented business facts, no new origins without ADR, budgets, a11y, motion rules, privacy).
- Ask before adding any dependency. Never edit `pnpm-lock.yaml` or `.env*` by hand.
- Tests come with the code (unit for pure logic, e2e for behaviour).
- If a requirement conflicts with performance, accessibility or security, stop and ask.

## 5. Verify

Run the Definition of Done from `CLAUDE.md` and every AC, collecting evidence (summarised command output, screenshots, traces). For UI work consider the read-only reviewers: `security-reviewer`, `a11y-reviewer`, `perf-reviewer`.

## 6. Close

Commit with Conventional Commits, then run `/close-task $ARGUMENTS`. If the task cannot finish in this session, run `/close-task $ARGUMENTS partial`.
