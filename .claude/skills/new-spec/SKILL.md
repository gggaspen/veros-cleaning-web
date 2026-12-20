---
name: new-spec
description: Create a new Spec-Driven Development spec in specs/NNN-slug/ from specs/_template, ask the open questions and leave it as draft for approval. Use when a task says "SDD: yes" or the developer asks for a spec.
argument-hint: <slug> [task-id]
---

# New spec: $ARGUMENTS

Talk to the developer in Spanish (rioplatense). The spec itself is written in English, like the code.
Read `specs/README.md` first: it explains when SDD applies and the flow.

## Steps

1. **Number:** list `specs/` and take the next free `NNN` (3 digits; ignore `_template`). If the roadmap or the session prompt already names the folder (e.g. `specs/001-security-baseline/`), use that.
2. **Folder:** create `specs/NNN-<slug>/spec.md` from `specs/_template/spec.md`. Do **not** create `plan.md` or `tasks.md` yet: they come after approval.
3. **Fill the spec** from the task's prompt (`docs/plan/session-prompts.md`), its AC in `docs/plan/roadmap.md` and the plan sections and ADRs it references:
   - header: `Status: draft`, owner (the developer), related task IDs;
   - problem and context, goals and non-goals, user stories;
   - functional requirements (FR-1…) and non-functional (security, privacy, performance, a11y) with numbers from the plan;
   - threat model when there are personal data, integrations or abuse risk: assets, threats, mitigations, how each is verified;
   - acceptance criteria in **Given / When / Then**, each one verifiable by a test or a command;
   - open questions.
4. **Verify facts today** when the spec depends on external APIs, prices or versions (the prompt says which). Cite the source and date in the spec. Never invent business facts.
5. **Ask the open questions** to the developer, grouped and numbered, with your recommendation for each.
6. **Stop.** Ask for approval. Only when the developer approves, set `Status: approved` and continue with `plan.md` (approach, affected files, data flow, test plan, rollout/rollback) and `tasks.md` (checklist; each task fits in one session).

Do not write production code while the spec is `draft`.
