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
- **Files Modified**:
	- [prisma/schema.prisma](../prisma/schema.prisma)
- **Summary**: Added a `Game` model to the Prisma schema with fields aligned to the games CSV columns: appId (unique), name, releaseDate, estimatedOwners, requiredAge, price, discount, dlcCount, aboutTheGame, supportedLanguages, fullAudioLanguages, headerImage, website, supportUrl, supportEmail, windows/mac/linux booleans, metacriticScore, metacriticUrl, userScore, positive, negative, achievements, recommendations, reviews, scoreRank, notes, developers, publishers, categories, genres, tags, average/median playtime fields, peakCcu, and createdAt. Used appropriate types (Int, Float, Boolean, String, @db.Text for long text) and defaults where needed.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-17
- **Prompt**: "Can you add a seed script that reads from data/games.csv and populates the Game table? Use batches so it doesn't run out of memory."
- **Files Modified**:
	- [prisma/seed.ts](../prisma/seed.ts)
	- [package.json](../package.json)
- **Summary**: Implemented Prisma seed script that parses games.csv with csv-parse, maps CSV columns (including "DiscountDLC count" split into discount and dlcCount) to the Game model, and upserts in batches of 1000. Added prisma seed script to package.json.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-18
- **Prompt**: "Make a seeding file in TypeScript. Skip empty lines and ensure the data is of the correct type when being seeded."
- **Files Modified**:
	- [prisma/seed.ts](../prisma/seed.ts)
- **Summary**: Confirmed/refined the seed script uses TypeScript, csv-parse with `skip_empty_lines: true` to skip empty lines, and helper functions (`parseBool`, `parseIntSafe`, `parseFloatSafe`) to ensure data is parsed into the correct types (boolean, integer, float) before insertion into the database.
- **Rule**: Never overwrite existing entries; always append new entries in order
