# Prompt History

This file records prompts used when the agent proposes code changes. It helps maintain context and traceability for modifications to the codebase.

## Format

Each entry includes:

- **Date:** When the prompt was issued
- **Prompt:** The user's request that led to code changes
- **Files Modified:** List of files affected
- **Summary:** Brief description of the changes

## Entries

---

- **Date:** February 6, 2026
	**Prompt:** "for the upcoming prompts, can you add entries to this file and follow the format that is specified, dont override the past entries, just append to them"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	**Summary:** Appended an entry and will append future prompt-history entries for code changes following the specified format.

---

- **Date:** February 6, 2026
	**Prompt:** "what image should i use for my ci if my app is in next.js"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
    - .gitlab-ci.yml
	**Summary:** Suggested a node image compatible with the Next.js app in default.before_script.

---

- **Date:** February 6, 2026
	**Prompt:** "can you generate a deploy job that will configure the azure deployment variables for the dist.zip file and deploy to azure"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
    - .gitlab-ci.yml
	**Summary:** Completed the deploy job for setting up the Azure deployment environment and adjusted the current build job.

---

- **Date:** February 18, 2026
	**Prompt:** "how can i add a condition to only show the signin login only if session is null in the signin route"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	- app/page.tsx
	- app/signin/page.tsx
	**Summary:** Added a condition for displaying the Sign In and Log In links based on the session object.

---

- **Date:** February 18, 2026
	**Prompt:** "how can i add a logout route that would only appear when session is true using the built in logout route in nextauth"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	- app/logout/page.tsx
	- app/page.tsx
	**Summary:** Added a condition for displaying the Sign In and Log In links based on the session object.

- **Date:** February 27, 2026
	**Prompt:** "so far, the image in the profile works, since i hardcoded the previous image into my user in the db and it appeared. This means that the issue is in the way that im creating the blob url and storing it in the blob storage. Can you tell me if there is an issue with the url or how im formatting it"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	- app/lib/blob.ts
	- app/page.tsx
	**Summary:** Corrected the blobUrl formatting and uploading of the blob image in the blob storage.

- **Date:** March 2, 2026
	**Prompt:** "can you add a condition in this nav component so that the nav bar will show all the Link buttons like it does right now, except the curentPage route. also, if the session exists, display all the routes except currentPage and the "/profile" and "logout". If the session does not exist, display all except currentPage and "/signin". also dont deal with css, just deal with the Links and the correct loop logic"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	- app/components/NavBar.tsx
	**Summary:** Updated the NavBar to use a single routes loop and apply the filtering rules (no CSS changes).

- **Date:** March 3, 2026
	**Prompt:** "Question 1 : Which release era do you mostly want to play? ... can you add these question in the 3rd else block in the jsx session condition, and make sure the questions are multiple choice but single select aswell"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	- app/startQuiz/page.tsx
	**Summary:** Added 6 starter quiz questions as single-select radio groups in the signed-in "not doneStartQuiz" JSX branch.

- **Date:** March 3, 2026
	**Prompt:** "can you add a button in the quiz page that is unclickable if all the questions are not answered and make sure the button is clickable only when all questions have been answered"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	- app/startQuiz/page.tsx
	- app/startQuiz/StartQuizClient.tsx
	**Summary:** Moved the “is every question answered?” logic into a Client Component that tracks selected radio values in React state (no DOM access needed).

- **Date:** March 10, 2026
	**Prompt:** "can you add 3 tests to test the start quiz feature, write one test that tests if customer preferences are updated and the user is redirected to the main page, one test for blocking the submit button until all questions are answered, and one test for enabling submit button and checking if answerHandler is called properly. you propably have to mock next-auth and prisma lib for the first test"
	**Files Modified:**
	- prompt-history/Abdel-prompt-history.md
	- __tests__/startQuiz/actions.test.ts
	- __tests__/startQuiz/StartQuizClient.test.tsx
	**Summary:** Add 3 Vitest tests covering the key Start Quiz behaviors: the Submit button stays disabled until all questions are answered, clicking Submit calls the server action with the collected answers, and the server action updates the customer record (mocked Prisma + session).