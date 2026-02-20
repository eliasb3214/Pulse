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

- **Date**: 2026-02-17
- **Prompt**: "Add a table to the schema to match my games CSV so we can seed the database with the game data."
- **Files Modified**: [prisma/schema.prisma](../prisma/schema.prisma)
- **Summary**: Added a `Game` model to the Prisma schema with fields aligned to the games CSV columns.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-17
- **Prompt**: "Can you add a seed script that reads from data/games.csv and populates the Game table? Use batches so it doesn't run out of memory."
- **Files Modified**: [prisma/seed.ts](../prisma/seed.ts), [package.json](../package.json)
- **Summary**: Implemented Prisma seed script that parses games.csv and upserts in batches of 1000.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-18
- **Prompt**: "Make a seeding file in TypeScript. Skip empty lines and ensure the data is of the correct type when being seeded."
- **Files Modified**: [prisma/seed.ts](../prisma/seed.ts)
- **Summary**: Refined seed script with skip_empty_lines and type-safe parsing helpers.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-19
- **Prompt**: "Create a UserGameLike (or Favorite) model that connects Customer and Game and then note this command in my prompt history log"
- **Files Modified**:
	- [prisma/schema.prisma](../prisma/schema.prisma)
	- [prompt-history/hasanifreeman-prompt-history.md](hasanifreeman-prompt-history.md)
- **Summary**: Added UserGameLike model as an explicit join table connecting Customer and Game for storing liked/favorited games. Includes likedAt timestamp, @@unique on (customerId, gameId) to prevent duplicates, indexes for query performance, and cascade delete. Added likedGames relation to Customer and likedBy relation to Game.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Profile

- **Date**: 2026-02-19
- **Prompt**: "Add `app/profile/page.tsx` with a basic layout: a Profile heading and an empty 'Liked games' section. Keep it minimal so we have a working /profile route."
- **Files Modified**: [app/profile/page.tsx](../app/profile/page.tsx)
- **Summary**: Created profile page shell with heading, account info section (ID, email, member since), and Liked games section.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-19
- **Prompt**: "In the profile page, use Prisma to fetch the Customer by hardcoded customerId and display all account info (id, email, createdAt). Also fetch liked games and render them as a card grid."
- **Files Modified**: [app/profile/page.tsx](../app/profile/page.tsx)
- **Summary**: Profile page fetches Customer and shows id, email, member since. Displays liked games as card grid with headerImage and link to game detail.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-19
- **Prompt**: "Add test customer to seed for profile testing; note Windows seeding bug for later."
- **Files Modified**: [prisma/seed.ts](../prisma/seed.ts), [prompt-history/hasanifreeman-prompt-history.md](hasanifreeman-prompt-history.md)
- **Summary**: Added test customer (id: test-customer-id, test@example.com) to seed for profile page testing. **TODO/Deferred**: Windows/Mac/Linux columns in games.csv—CSV has column misalignment in many rows (Support email value ends up in Windows column), so games show incorrect platform compatibility. Fix parsing/column mapping later.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-19
- **Prompt**: "Add a test customer to the seed so I can see if the profile worked. Give him a few liked games as well—just use the first 5 games."
- **Files Modified**: [prisma/seed.ts](../prisma/seed.ts)
- **Summary**: Seed creates test customer (test-customer-id) and assigns the first 5 games as liked games via UserGameLike; re-running seed resets likes to those 5 for the test user.
- **Rule**: Never overwrite existing entries; always append new entries in order
