---
name: close-task
description: Standard closing of a roadmap task (docs/plan/session-prompts.md §2.1). Verifies the Definition of Done and the task's acceptance criteria with evidence, updates the living plan documents and commits "docs(plan): close <ID>". Use at the end of every task, or for a partial closing when the task did not finish.
argument-hint: <task-id> [partial]
---

# Close task $ARGUMENTS

You are closing task **$ARGUMENTS**. Talk to the developer in Spanish (rioplatense); documents keep their language.
The source of truth for this procedure is `docs/plan/session-prompts.md` §2. If it changed, follow the file, not this summary.

If the argument includes `partial`, or the task clearly did not finish, run the **partial closing** (§2.2) and stop:

1. Commit and push the branch (pushing needs the developer's approval).
2. In the PR description, add or update a "Progreso" section: AC done, AC pending, concrete next steps, decisions taken.
3. Mark the task 🟡 in the index of `docs/plan/session-prompts.md`.
4. If something changed for future tasks, apply step 2.b below.

## Full closing (§2.1)

### 1. Definition of Done

- Read the task's AC in `docs/plan/roadmap.md` and the Definition of Done in `CLAUDE.md`.
- Run the checks yourself (`pnpm check`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm lhci`, plus whatever the AC requires) and show **summarised evidence** for every item: command output, screenshots or trace summary.
- If any AC is not met, say so clearly and **do NOT mark the task as done**. Offer the partial closing instead.

### 2. Update `docs/plan/session-prompts.md`

a. **Index (§3):** status ✅, date (YYYY-MM-DD) and PR or commit.
b. **Pending prompts:** read the prompts of every PENDING task. If anything from this task makes them wrong or incomplete (technical decision, different command or path, new dependency, adjusted AC, leftover work, new risk), edit them so they stay correct and self-contained. Do not touch the ones that do not change.
c. **New work:** if new work appeared, add a task with a new ID (e.g. F1-07b): its prompt, its row in the index, and its profile in the table of `docs/plan/model-guide.md` §5.
d. **Changelog (§10):** add a row: date · ID · what changed and why. If nothing changed, write "sin cambios en prompts".
e. Update "Última actualización" and "Próxima tarea" in the header.

### 3. Plan decisions

If a plan decision changed, update `docs/plan/roadmap.md` (tick the AC that are done), `docs/plan/plan.md` and/or the matching ADR in `docs/adr/` (or create a new one). If the model profile of a task changed permanently, update `docs/plan/model-guide.md` §5 and the prompt header.

### 4. Commit

Commit `docs(plan): close <ID>` in the same branch/PR (Conventional Commits). Never skip git hooks.

### 5. Summary

Close with **at most 6 lines**: what was done, what is pending, what changed in the prompts, and the recommended next task with its profile (from `docs/plan/model-guide.md`).
