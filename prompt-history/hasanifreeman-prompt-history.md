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

---

## Customer Profile Picture (Azure Blob Storage)

- **Date**: 2026-02-20
- **Prompt**: "Add profilePictureUrl and profilePictureMime to Customer in the Prisma schema and run the migration (or db push if there's drift)."
- **Files Modified**: [prisma/schema.prisma](../prisma/schema.prisma)
- **Summary**: Added optional `profilePictureUrl` and `profilePictureMime` fields to the Customer model. Used `prisma db push` to apply schema changes (migration history had drift).
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Create lib/blob.ts with Azure Blob Storage helpers: uploadBlob, createSasUrl, parseStorageCredentials, getBlobNameFromUrl. Use env vars AZURE_STORAGE_CONNECTION_STRING, AZURE_STORAGE_CONTAINER_NAME, AZURE_STORAGE_SAS_EXP_MINUTES."
- **Files Modified**: [lib/blob.ts](../lib/blob.ts)
- **Summary**: Created blob helper library with upload, SAS URL generation, and credential parsing. Uses @azure/storage-blob.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Create POST /api/customers/[id]/picture route that accepts multipart form data with an 'image' file, uploads to Azure Blob, updates the customer with profilePictureUrl and profilePictureMime, and returns the customer with a signed profilePictureUrl."
- **Files Modified**: [app/api/customers/[id]/picture/route.ts](../app/api/customers/[id]/picture/route.ts)
- **Summary**: Upload API parses FormData, uploads file to blob storage with safe naming, updates Customer record, returns customer with SAS-signed URL.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Create GET /api/customers/[id] route that fetches a customer by ID and returns them with a signed profilePictureUrl if they have one."
- **Files Modified**: [app/api/customers/[id]/route.ts](../app/api/customers/[id]/route.ts)
- **Summary**: GET API fetches customer from Prisma and attaches createSasUrl(profilePictureUrl) when present.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Create a CustomerPictureForm client component that lets users select an image and POST it to /api/customers/[id]/picture. Include loading/error state and call router.refresh() on success."
- **Files Modified**: [app/components/CustomerPictureForm.tsx](../app/components/CustomerPictureForm.tsx)
- **Summary**: Client component with file input, FormData POST, loading/error handling, and router.refresh() after successful upload.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Update the profile page to display the customer's profile picture (using createSasUrl for the blob URL) and wire in the CustomerPictureForm for uploading. Use a placeholder/empty div when no picture exists."
- **Files Modified**: [app/profile/page.tsx](../app/profile/page.tsx)
- **Summary**: Profile page calls createSasUrl when customer has profilePictureUrl, shows img or placeholder, and renders CustomerPictureForm.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Replace the hardcoded CUSTOMER_ID on the profile page with the authenticated customer id when auth (OAuth) is in place."
- **Files Modified**: [app/profile/page.tsx](../app/profile/page.tsx)
- **Summary**: Added TODO comment for replacing CUSTOMER_ID with authenticated user id. Deferred until OAuth is implemented.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Custom Lists & Custom Posts (Customer-Linked)

- **Date**: 2026-02-20
- **Prompt**: "Add CustomerList and CustomerPost models to the schema. Lists and posts are both linked to Customer (not posts to lists). CustomerList: id, customerId, name, createdAt. CustomerPost: id, customerId, title?, description, imageUrl?, imageMime?, createdAt."
- **Files Modified**: [prisma/schema.prisma](../prisma/schema.prisma)
- **Summary**: Added CustomerList and CustomerPost models. Both use customerId and onDelete: Cascade. CustomerPost is linked to Customer, not to CustomerList.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Create API routes for lists: GET /api/lists?customerId= (list all lists for customer), POST /api/lists (create with customerId, name), GET /api/lists/[id] (get one), PATCH /api/lists/[id] (update name), DELETE /api/lists/[id]."
- **Files Modified**: [app/api/lists/route.ts](../app/api/lists/route.ts), [app/api/lists/[id]/route.ts](../app/api/lists/[id]/route.ts)
- **Summary**: CRUD API for CustomerList. GET with query param, POST with JSON body, GET/PATCH/DELETE by id.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Create API routes for posts: GET /api/posts?customerId= (list all posts with signed image URLs), POST /api/posts (FormData: customerId, description, title?, image?), GET /api/posts/[id], PATCH /api/posts/[id] (description, title, image), DELETE /api/posts/[id]. Use blob upload for post images like profile picture."
- **Files Modified**: [app/api/posts/route.ts](../app/api/posts/route.ts), [app/api/posts/[id]/route.ts](../app/api/posts/[id]/route.ts)
- **Summary**: CRUD API for CustomerPost. POST and PATCH support multipart form with image upload. Returns signed image URLs.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Create reusable components: ProfileAvatar (display profile pic or placeholder), CreateListForm (create list by name), ListCard (show list with delete button), CreatePostForm (description + optional title and image upload), PostCard (show post with image, title, description, delete). Use app/components/ so they can be dropped anywhere after merge."
- **Files Modified**: [app/components/ProfileAvatar.tsx](../app/components/ProfileAvatar.tsx), [app/components/CreateListForm.tsx](../app/components/CreateListForm.tsx), [app/components/ListCard.tsx](../app/components/ListCard.tsx), [app/components/CreatePostForm.tsx](../app/components/CreatePostForm.tsx), [app/components/PostCard.tsx](../app/components/PostCard.tsx)
- **Summary**: Reusable components for profile avatar, lists, and posts. ListCard and PostCard include delete with API call and router.refresh().
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-20
- **Prompt**: "Wire custom lists and posts into the profile page. Add My Lists section (CreateListForm + ListCard for each list) and My Posts section (CreatePostForm + PostCard grid). Use ProfileAvatar instead of inline profile pic. Fetch customer with customLists and customPosts included."
- **Files Modified**: [app/profile/page.tsx](../app/profile/page.tsx)
- **Summary**: Profile page includes My Lists and My Posts sections. Uses ProfileAvatar, CreateListForm, ListCard, CreatePostForm, PostCard. Signs post image URLs before display.
- **Rule**: Never overwrite existing entries; always append new entries in order


## AiQuiz feature

- **Date**: 2026-02-18
- **Prompt**: "I need an AI Ask feature in my POC: users type a question, click Ask, and get an answer from Google Gemini 2.5 Flash. Add a POST /api/ask route that takes { question } and calls Gemini, and a separate page at /ask with a textarea and Ask button that shows the answer or error. Add a link to /ask on the homepage. Make it compatible with my project (Next.js, Tailwind, existing structure)."
- **Files Modified**:
    - [app/api/ask/route.ts](../app/api/ask/route.ts)
    - [app/ask/page.tsx](../app/ask/page.tsx)
    - [app/page.tsx](../app/page.tsx)
- **Summary**: Implemented AI Ask feature: POST /api/ask route using @google/genai (gemini-2.5-flash) with GEMINI_API_KEY check and request body validation, returns { answer } or { error }. Added client page at /ask with textarea, Ask button, loading and error states, and Back to Pulse link. Updated homepage with AI Ask link and Tailwind styling.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-18
- **Prompt**: "Use a plain function for the submit handler on the ask page instead of useCallback."
- **Files Modified**:
    - [app/ask/page.tsx](../app/ask/page.tsx)
- **Summary**: Replaced useCallback with a plain async function for the Ask submit handler and removed the useCallback import.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Quiz API tests

- **Date**: 2026-02-21
- **Prompt**: "Add tests for the Quiz API route POST /api/quiz/generate. Use Vitest and put them in __tests__/api/quiz/generate/route.test.ts. Cover: (1) missing/invalid body—no gameId, non-number gameId, gameId 0 or negative returns 400 with error 'gameId is required and must be a positive number'; invalid JSON body returns 400. (2) game not found—valid gameId but no DB record returns 404. (3) missing GEMINI_API_KEY—when unset returns 500. (4) success—valid gameId with mocked Prisma and Gemini returns 200 with { gameName, questions }. Mock Prisma and @google/genai (including constructor for new GoogleGenAI). Don't change any application code."
- **Files Modified**: [__tests__/api/quiz/generate/route.test.ts](../__tests__/api/quiz/generate/route.test.ts)
- **Summary**: Added Vitest tests for quiz generate route. Mocks Prisma game.findUnique and @google/genai (using vi.hoisted and constructor mock). Covers invalid body (including JSON parse errors), game not found (404), missing GEMINI_API_KEY (500), and success (200 with gameName and questions).
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Profile: customers/[id]/picture tests

- **Date**: 2026-02-21
- **Prompt**: "Add tests for POST /api/customers/[id]/picture (profile picture upload). Use Vitest at __tests__/api/customers/[id]/picture/route.test.ts. Cover: (1) missing or non-File image → 400 with error 'Missing image file'; (2) unknown customerId → 404 with error 'Customer not found'; (3) valid FormData with File → 201 with customer object including signed profilePictureUrl. Mock Prisma (findUnique, update) and lib/blob (uploadBlob, createSasUrl). Don't change application code. Also update vitest.config to support @/ path alias and use @/ instead of long ../ chains in test imports."
- **Files Modified**: [__tests__/api/customers/[id]/picture/route.test.ts](../__tests__/api/customers/[id]/picture/route.test.ts), [vitest.config.ts](../vitest.config.ts)
- **Summary**: Added Vitest tests for customers picture upload. Mocks Prisma and blob helpers. Covers missing image, invalid image type, customer not found, and success. Vitest config updated with @/ alias; test imports use @/lib/prisma, @/lib/blob, @/app/api/... instead of ../ chains.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Profile: lists (GET, POST) tests

- **Date**: 2026-02-21
- **Prompt**: "Add tests for GET and POST /api/lists. Use Vitest at __tests__/api/lists/route.test.ts. GET: missing/empty customerId query → 400; valid customerId → 200 with array of lists. POST: missing customerId or name, invalid types, empty name → 400; invalid JSON → 400; unknown customerId → 404; valid body → 201 with list object. Mock Prisma (customerList.findMany/create, customer.findUnique). Don't change application code."
- **Files Modified**: [__tests__/api/lists/route.test.ts](../__tests__/api/lists/route.test.ts)
- **Summary**: Added Vitest tests for lists GET and POST. Mocks Prisma. Covers GET missing customerId, GET success; POST invalid body (missing fields, wrong types, invalid JSON), customer not found, and success.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Profile: lists/[id]/games (POST, DELETE) tests

- **Date**: 2026-02-21
- **Prompt**: "Add tests for POST and DELETE /api/lists/[id]/games. Use Vitest at __tests__/api/lists/[id]/games/route.test.ts. POST: invalid gameId (missing, not number, < 1) → 400; invalid JSON → 400; list not found → 404; game not found → 404; game already in list (Unique constraint) → 409; success → 201 with list and games. DELETE: missing/invalid gameId query → 400; game not in list (deleteMany count 0) → 404; success → 200. Mock Prisma (customerList.findUnique, game.findUnique, listGameItem.create/deleteMany). Don't change application code."
- **Files Modified**: [__tests__/api/lists/[id]/games/route.test.ts](../__tests__/api/lists/[id]/games/route.test.ts)
- **Summary**: Added Vitest tests for list games POST and DELETE. Mocks Prisma. Covers POST invalid gameId, list/game not found, duplicate (409), success; DELETE invalid gameId, game not in list, success.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Profile: posts (GET, POST) tests

- **Date**: 2026-02-21
- **Prompt**: "Add tests for GET and POST /api/posts. Use Vitest at __tests__/api/posts/route.test.ts. GET: missing/empty customerId query → 400; valid customerId → 200 with array of posts (signed image URLs via createSasUrl). POST: missing customerId or description, empty description → 400; unknown customerId → 404; valid formData (description required, optional title/image) → 201 with post object. Mock Prisma (customerPost.findMany/create, customer.findUnique) and lib/blob (createSasUrl). Don't change application code."
- **Files Modified**: [__tests__/api/posts/route.test.ts](../__tests__/api/posts/route.test.ts)
- **Summary**: Added Vitest tests for posts GET and POST. Mocks Prisma and createSasUrl. Covers GET missing customerId, GET success with signed URLs; POST missing fields, customer not found, success.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Fix Request/NextRequest type error in route tests

- **Date**: 2026-02-21
- **Prompt**: "In the API route test files (lists/route.test.ts, lists/[id]/route.test.ts, lists/[id]/games/route.test.ts, posts/route.test.ts), the handlers expect NextRequest but the tests pass plain Request, causing TypeScript error 2345. Fix this by importing NextRequest from 'next/server', adding a helper like `const asNextReq = (r: Request) => r as unknown as NextRequest`, and wrapping each req passed to GET/POST/PATCH/DELETE with asNextReq(req)."
- **Files Modified**: [__tests__/api/lists/route.test.ts](../__tests__/api/lists/route.test.ts), [__tests__/api/lists/[id]/route.test.ts](../__tests__/api/lists/[id]/route.test.ts), [__tests__/api/lists/[id]/games/route.test.ts](../__tests__/api/lists/[id]/games/route.test.ts), [__tests__/api/posts/route.test.ts](../__tests__/api/posts/route.test.ts)
- **Summary**: Added NextRequest import and asNextReq helper to all route tests that pass Request to handlers expecting NextRequest. Resolves TS2345 type errors.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Profile: posts/[id] (GET, PATCH, DELETE) tests

- **Date**: 2026-02-21
- **Prompt**: "Add tests for GET, PATCH, and DELETE /api/posts/[id]. Use Vitest at __tests__/api/posts/[id]/route.test.ts. GET: post not found → 404; success → 200 (with signed imageUrl when post has image). PATCH: invalid description (empty or whitespace) → 400; post not found → 404; valid JSON body → 200 with updated post. DELETE: post not found → 404; success → 200. Mock Prisma (customerPost.findUnique/update/delete) and lib/blob (createSasUrl). Use asNextReq for Request/NextRequest. Don't change application code."
- **Files Modified**: [__tests__/api/posts/[id]/route.test.ts](../__tests__/api/posts/[id]/route.test.ts)
- **Summary**: Added Vitest tests for posts/[id] GET, PATCH, DELETE. Mocks Prisma and createSasUrl. Covers GET 404/success with signed URL; PATCH invalid description, 404, success; DELETE 404, success.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Movies and genres (schema + seed)

- **Date**: 2026-02-27
- **Prompt**: "Add Genre, Movie, and MovieGenre to the Prisma schema. Update the seed to load genres from data/genres(1).csv, movies from data/movies_tmdb_popular.csv, and games only if data/games.csv exists. Use skipDuplicates for all. Add short comments above each seed section."
- **Files Modified**: [prisma/schema.prisma](../prisma/schema.prisma), [prisma/seed.ts](../prisma/seed.ts)
- **Summary**: Added Genre, Movie, MovieGenre models and seed that loads genres, movies, and conditional games with skipDuplicates and comments above each section.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-27
- **Prompt**: "Add Genre (id, name), Movie (title, overview, dates, popularity, votes), and MovieGenre (movieId, genreId) to the schema. Use @@unique([title, relDate]) on Movie."
- **Files Modified**: [prisma/schema.prisma](../prisma/schema.prisma)
- **Summary**: Added Genre, Movie, MovieGenre to schema with @@unique([title, relDate]) on Movie.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-02-27
- **Prompt**: "Update the seed: seed Genre from genres(1).csv, Movie from movies_tmdb_popular.csv, and Game only when games.csv exists. Use skipDuplicates. Add a one-line comment above each section."
- **Files Modified**: [prisma/seed.ts](../prisma/seed.ts)
- **Summary**: Seed loads Genre from genres(1).csv, Movie from movies_tmdb_popular.csv, and Game only when games.csv exists; skipDuplicates and section comments.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Seed script tests

- **Date**: 2026-02-27
- **Prompt**: "Add tests for the seed script: mock Prisma and fs, fake the CSV files (genres, movies, games), and assert that customer.upsert, genre.createMany, movie.createMany, and game.createMany are called with the right data. When games.csv is missing, game.createMany should not be called."
- **Files Modified**: [__tests__/prisma/seed.test.ts](../__tests__/prisma/seed.test.ts)
- **Summary**: Added Vitest tests for seed main(): mock Prisma and fs, fake CSVs; assert customer.upsert, genre.createMany, movie.createMany, and game.createMany when games.csv exists; assert game.createMany not called when games.csv missing.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Movie Recommendations API (MR3)

- **Date**: 2026-03-03
- **Prompt**: "Create the Movie Recommendations API at app/api/recommendations/movies/route.ts. I want POST with body { gameId }. Use the game's genres to match movies—map the game's genre string to our Genre table IDs, then get movies that have at least one of those genres. If the game has no genres or none match, fall back to just the most popular movies. Cap the catalog size so we're not sending thousands—like 500 max—and truncate each movie's overview so the prompt isn't huge (e.g. 250 chars). Send that catalog plus the game info (name, developers, genres, tags, description) to Gemini and ask for 8 recommendations with a short reason each. Only accept movieIds that are actually in the catalog we sent. Return the recommendations with title, overview, release date, and reason—no poster URLs in this version. Handle: missing or invalid gameId, game not found, empty catalog (e.g. no movies seeded), missing GEMINI_API_KEY, and when Gemini returns bad JSON."
- **Files Modified**: [app/api/recommendations/movies/route.ts](../app/api/recommendations/movies/route.ts)
- **Summary**: Implemented POST /api/recommendations/movies with getMatchingGenreIds and getMovieCatalogSubset (genre-filtered or top-by-popularity, SUBSET_CAP 500, overview truncated to 250 chars). POST validates gameId, loads game, builds catalog, calls Gemini, validates recommendations against catalog validIds, returns { gameName, strategy: 'subset', catalogSize, recommendations } with movie details and reasons. 400/404/503/500 for invalid body, game not found, empty catalog, and server/Gemini errors.
- **Rule**: Never overwrite existing entries; always append new entries in order

---

## Movie Recommendations API tests

- **Date**: 2026-03-03
- **Prompt**: "Add tests for POST /api/recommendations/movies. Put a file comment at the top: 'Tests for POST /api/recommendations/movies. Mocks Prisma and @google/genai. Follows catalogue (games) test style. Covers: invalid body, gameId validation, game not found, empty catalog, missing GEMINI_API_KEY, invalid Gemini JSON, success.' By 'catalogue (games) test style' I mean: mock Prisma (and any external deps like @google/genai) with vi.mock; use a typed reference to the mock (e.g. mockedPrisma); define sample response objects (game, catalog movie, Gemini response); describe block named after the route (e.g. POST /api/recommendations/movies); beforeEach to clear mocks and set env; it() blocks that set up mocks (mockResolvedValue etc.) and assert on response status and body/calls—no real DB or API calls. Same structure as __tests__/api/games/games.test.ts."
- **Files Modified**: [__tests__/api/recommendations/movies/route.test.ts](../__tests__/api/recommendations/movies/route.test.ts)
- **Summary**: Added Vitest tests for POST /api/recommendations/movies. File comment documents mocks (Prisma, @google/genai), catalogue-style (typed mocks, sample data, describe/beforeEach/it, no real I/O). Covers invalid body, gameId validation, game not found, empty catalog, missing GEMINI_API_KEY, invalid Gemini JSON, success.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-03-05
- **Prompt**: "In app/api/recommendations/movies/route.ts, change the Movie relation to use MovieGenre (not movieGenres) so it matches the Prisma schema and the build passes."
- **Files Modified**: [app/api/recommendations/movies/route.ts](../app/api/recommendations/movies/route.ts)
- **Summary**: Updated route to use MovieGenre relation name; fixes TypeScript/build error.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-03-05
- **Prompt**: "Fix the indenting in app/api/recommendations/movies/route.ts."
- **Files Modified**: [app/api/recommendations/movies/route.ts](../app/api/recommendations/movies/route.ts)
- **Summary**: Fixed indentation in recommendations movies route.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-03-05
- **Prompt**: "In app/api/recommendations/movies/route.ts, add error handling around the Gemini generateContent call: catch errors and return 429 when the message indicates rate limit or quota (429, quota, rate limit, resource exhausted); return 500 with a clear message when the API key is invalid or missing (api key, invalid, 401); for other Gemini errors log and return 500 with the error message. Also log in the outer catch before returning 500."
- **Files Modified**: [app/api/recommendations/movies/route.ts](../app/api/recommendations/movies/route.ts)
- **Summary**: Wrapped Gemini call in try/catch: 429 for rate limit/quota with user-friendly message; 500 for invalid/missing API key with GEMINI_API_KEY hint; other errors logged and returned as 500. Outer catch logs before returning 500.
- **Rule**: Never overwrite existing entries; always append new entries in order

- **Date**: 2026-03-05
- **Prompt**: "Add a recommendations frontend page at app/recommendations/page.tsx where users can pick a game (e.g. sorted by peak CCU) and get AI movie recommendations. Add a link on the homepage to this page (Movie recommendations / Pick a game and get AI movie recommendations that match). In the recommendations API route, set SUBSET_CAP to 300 (catalog size cap sent to Gemini)."
- **Files Modified**: [app/api/recommendations/movies/route.ts](../app/api/recommendations/movies/route.ts), [app/page.tsx](../app/page.tsx), [app/recommendations/page.tsx](../app/recommendations/page.tsx)
- **Summary**: RecFrontend: added recommendations page (pick game, get movie recs), homepage link to Movie recommendations, SUBSET_CAP 300 in API route.
- **Rule**: Never overwrite existing entries; always append new entries in order

