# Prompt History

This file records prompts used when the agent proposes code changes. It helps maintain context and traceability for modifications to the codebase.

## Format

Each entry includes:
- **Date**: When the prompt was issued
- **Prompt**: The user's request that led to code changes
- **Files Modified**: List of files affected
- **Summary**: Brief description of the changes
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Entries

- **Date**: 2026-02-13
- **Prompt**: "create a skeleton next js app that implements prisma postgresql (See <attachments> above for file contents. You may not need to search or read the file again.)"
- **Files Modified**:
	- [package.json](../package.json)
	- [next.config.js](../next.config.js)
	- [tsconfig.json](../tsconfig.json)
	- [.gitignore](../.gitignore)
	- [.env.example](../.env.example)
	- [prisma/schema.prisma](../prisma/schema.prisma)
	- [lib/prisma.ts](../lib/prisma.ts)
	- [app/page.tsx](../app/page.tsx)
	- [app/api/users/route.ts](../app/api/users/route.ts)
	- [README.md](../README.md)
- **Summary**: Scaffolded a minimal Next.js app with Prisma (Postgres) schema and example users API.


- **Date**: 2026-02-18
- **Prompt**: "add hover animations to the buttons start discovering, browse catalogue, login and sign up"
- **Files Modified**:
	- [app/page.tsx](../app/page.tsx)
	- [prompt-history/elias-prompt-history.md](./elias-prompt-history.md)
- **Summary**: Added shared hover animation styles for the primary, solid, and ghost buttons.


- **Date**: 2026-02-18
- **Prompt**: "make login button have the same style as sign up"
- **Files Modified**:
	- [app/page.tsx](../app/page.tsx)
	- [prompt-history/elias-prompt-history.md](./elias-prompt-history.md)
- **Summary**: Matched the Login button styling to the Sign up gradient button.


- **Date**: 2026-02-18
- **Prompt**: "Now that we have the db seeded and schema prisma updated, add all the games to the catalogue. Make the buttons like start discovering and browse catalogue work."
- **Files Modified**:
	- [app/page.tsx](../app/page.tsx)
	- [app/api/games/route.ts](../app/api/games/route.ts)
	- [prompt-history/elias-prompt-history.md](./elias-prompt-history.md)
- **Summary**: Loaded all seeded games into the catalogue via a new API route and wired the catalogue buttons to scroll into view.
