# Agent Instructions

## Project Overview
This is a Steam-like video game catalogue and discovery web app (Forge: Pulse / Orion). Users can browse a large collection of games, sign in, and receive personalized recommendations and quiz-based discovery.

## Technology Stack
- **Front-end**: Next.js (React) + TypeScript
- **Back-end**: Next.js App Router + Route Handlers (`app/api/**`) + TypeScript
- **Database**: PostgreSQL (Azure Database for PostgreSQL in cloud) + Prisma ORM
- **Styling**: Tailwind CSS
- **Auth**: OAuth via a 3rd-party provider (e.g., Google)
- **Storage**: Azure Blob Storage
- **AI**: Gemini API

## Code Style Guidelines
- Use ES6+ features and async/await for asynchronous operations
- Follow RESTful routing conventions for API route handlers
- Use semantic HTML and accessible form controls
- Prefer type-safe Prisma queries and validate input in API routes
- Follow functional programming patterns when possible
- Write comprehensive JSDoc comments for all public APIs
- Write unit tests for new functionality

### Required Before Each Commit
- Run `npm run lint` before committing any changes to ensure proper code formatting

### Development Flow
- Test: `npm run test`

## Required Features (Course Specs)
- User authentication and login using OAuth (e.g., Google) or a 3rd party provider
- Deployed on Azure through CI
- CI jobs for automated unit/integration/e2e testing + published test report
- Uses a database (SQL)
- Uses Blob storage

## Local Development Environment
- Local development must not depend on cloud services.
- Use local equivalents/emulators where possible:
	- Database: local Postgres (e.g., Docker) and Prisma migrations
	- Blob storage: Azurite (Azure Storage emulator)
- Project docs (README) must explain local setup (env vars, running DB/emulators, migrations, and tests).

## Key Patterns
- API routes live under `proof-of-concept/app/api/**/route.ts`.
- Prisma client should be centralized (e.g., `proof-of-concept/lib/prisma.ts`) and imported consistently.
- Use proper error handling for Prisma operations in route handlers and return meaningful HTTP status codes.
- Avoid putting secrets in the repo; use `.env` locally and CI secrets in GitLab.

## GitLab Requirements
- Protect `main` branch from direct commits (represents production).
- Protect `staging` branch from direct commits (represents sprint-complete work; merges into `main`).
- Merge requests must not merge if:
	- tests are failing
	- MR is draft
	- MR is not approved by a reviewer
- Use GitLab iterations/sprints to track tasks.

## Deployment Requirements
- Two environments:
	- Production from `main`
	- Development/Staging from `staging`
- Each environment should be independently accessible and reflect its branch state.

## Champion Feature
- Each team member must champion one feature by end of final sprint (advocate + implement).

## AI Usage Policy
- The team must include an AI usage policy document (e.g., `AI_policy.md`) describing allowed AI usage.

## Security Critical Issues
- Never commit secrets, API keys, or credentials
- Look for SQL injection and XSS vulnerabilities
- Verify proper input validation and sanitization
- Review authentication and authorization logic

## Performance Red Flags
- Spot inefficient loops and algorithmic issues
- Check for memory leaks and resource cleanup
- Review caching opportunities for expensive operations

## Code Quality Essentials
- Functions should be focused and appropriately sized (under 50 lines)
- Use clear, descriptive naming conventions
- Log errors with structured logging
- Return meaningful error messages to users
- Remove dead code and unused imports

## Testing
- Test files are in `__tests__/` directory
- Include unit tests and end-to-end tests.
- Produce a code coverage report.
- Ensure automated test results are reported in GitLab test reports.
- Write integration tests for API endpoints where appropriate.
- Tests should cover edge cases and error conditions
- Test names should clearly describe what they test