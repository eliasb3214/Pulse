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

- **Date**: 2026-02-19
- **Prompt**: "Create a UserGameLike (or Favorite) model that connects Customer and Game and then note this command in my prompt history log"
- **Files Modified**:
	- [prisma/schema.prisma](../prisma/schema.prisma)
	- [prompt-history/hasanifreeman-prompt-history.md](hasanifreeman-prompt-history.md)
- **Summary**: Added UserGameLike model as an explicit join table connecting Customer and Game for storing liked/favorited games. Includes likedAt timestamp, @@unique on (customerId, gameId) to prevent duplicates, indexes for query performance, and cascade delete. Added likedGames relation to Customer and likedBy relation to Game.
- **Rule**: Never overwrite existing entries; always append new entries in order
