# AI Usage Policy (Forge: Pulse / Orion)

This document defines how our team uses AI tools during development. The goal is to gain productivity and learning benefits while maintaining code quality, security, and team understanding.

## Principles

1. **Be specific and clear**
	- Prompts must state the goal, constraints, and expected output.
	- Prefer small, well-scoped prompts over “do everything” prompts.

2. **Always validate AI output against our intent**
	- Treat AI output as a draft.
	- Verify correctness, edge cases, security, and performance before merging.

3. **AI does not replace code review**
	- All changes (AI-written or human-written) must be reviewed by a teammate.
	- Do not merge code you cannot explain, debug, and modify.

4. **Treat AI like a junior developer**
	- AI can propose implementation details, but humans remain accountable.
	- We refine and correct outputs, and we keep changes understandable.

5. **Coordinate up front**
	- Before generating substantial code, confirm with the team: scope, approach, acceptance criteria, and testing.

6. **Keep skills sharp**
	- We designate at least one “AI-free day” per week during the sprint.
	- When AI-generated code breaks, we debug it ourselves first (then ask targeted questions if needed).

## Allowed AI Uses

- Explaining code, errors, and framework behavior (Next.js, Prisma, Postgres, Tailwind, Azure).
- Brainstorming solutions, trade-offs, and architecture options.
- Generating small, scoped code changes when requirements are clear.
- Drafting unit/integration/e2e tests **based on human-defined acceptance criteria**.
- Writing/checking documentation (README steps, setup instructions) after validation.
- Refactoring for readability/maintainability when behavior is preserved and tests cover it.

## Disallowed / Restricted AI Uses

- **Secrets**: Never paste API keys, connection strings, tokens, or credentials into prompts.
- **Private data**: Do not paste personal data or production data into AI prompts.
- **Blind merges**: No “vibe-coding” (merging code we don’t understand).
- **Large unreviewed diffs**: Avoid broad rewrites. Keep changes small and reviewable.

## Required Tracking: AGENTS.md + prompt-history

To comply with course requirements, we track AI-assisted work as follows:

- **AGENTS.md**
  - Keep this file accurate for our project (stack, patterns, constraints).
  - Update it when architecture decisions change.

- **prompt-history/**
  - For any AI-assisted change that modifies code or project configuration, we append a prompt entry to the relevant prompt history file (do not overwrite previous entries).
  - Each entry must include:
	 - Date
	 - Prompt
	 - Files Modified
	 - Summary
  - Capture key architecture/design decisions in the summary when relevant.

## Merge Request (MR) Rules for AI-Assisted Work

- **MRs must be small and focused** (one feature or optimization).
- Every MR must include:
  - A short explanation of what changed and why.
  - A checklist of **manual verification steps**.
  - **Acceptance criteria** that explicitly mention test coverage expectations.
- MRs cannot merge if:
  - tests are failing
  - MR is draft
  - MR is not approved by a reviewer

### Suggested MR Checklist (copy/paste)

- [ ] I understand every change in this MR
- [ ] I validated AI output against the intended behavior
- [ ] Added/updated tests for success + edge cases
- [ ] `npm run lint` passes
- [ ] `npm run test` passes and coverage is acceptable
- [ ] No secrets added; `.env` stays local; CI uses GitLab secrets

## Commit Message Convention

When AI is used for a change, the commit message should indicate it.

Examples:
- `feat(auth): add OAuth callback handling (AI-assisted)`
- `test(api): add login route tests (AI-assisted)`

Also keep AI-generated code changes and the corresponding prompt-history update in the **same commit**.

## Testing Expectations (Course Requirement)

We aim to include tests in the same MR for new functionality:

- Unit tests (logic, utilities)
- Integration tests (API route handlers)
- End-to-end tests (core user flows)
- Coverage report produced by CI
- GitLab test reports enabled in CI

## Security & Safety Rules

- Never commit secrets (API keys, DB URLs, OAuth secrets).
- Validate and sanitize input in API routes.
- Avoid logging sensitive fields (passwords, tokens).
- Prefer least-privilege access and principle of minimal exposure.

## When to Use AI vs When Not To

Use AI when:
- You have a clear goal and can write acceptance criteria.
- You want help understanding an error or unfamiliar API.

Avoid AI when:
- You can’t clearly describe the requirement.
- The change is highly sensitive (auth/session/security) and you’re not prepared to review thoroughly.
