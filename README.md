# Pulse — Next.js + Prisma

## Project Summary
- This project will showcase a Steam-like video game catalogue using a steam dataset : https://www.kaggle.com/datasets/fronkongames/steam-games-dataset and will allow users to browse a large collection of video games. This dataset includes the name, release date, publishers, category, genre, and many more details on the games, which will be used to provide users with a profound recommendation system. This web app will focus on one of Steam's biggest downsides: its game discovery feature. The app will showcase quizzes that users can play to discover and learn more about other games in the catalogue, aside from signing in and purchasing games. This web app will be great for regular video game enthusiasts who are looking to explore more games in relation with their current video game experience. New gamers will also benefit from this app, since they will be guided based on their preferences instead of the current trends.

## Quick start

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.

2. Run a local Postgres (example using Docker):

```bash
docker run --name pulse-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15
```

3. Install deps and generate Prisma client:

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

## API endpoints

Users

- `GET /api/users` — list users
- `POST /api/users` — validate payload (create is currently disabled)

Games

- `GET /api/games` — list games with pagination, search, sorting, and filters
	- Query params: `page`, `limit`, `q`, `sort`, `genres`, `categories`, `tags`, `minPrice`, `maxPrice`, `windows`, `mac`, `linux`, `discountOnly`
- `POST /api/games/[id]/like` — like a game (body: `{ customerId: string }`)
- `DELETE /api/games/[id]/like` — unlike a game (query: `?customerId=...`)

Lists

- `GET /api/lists` — list customer lists (query: `?customerId=...`)
- `POST /api/lists` — create list (body: `{ customerId: string, name: string }`)
- `GET /api/lists/[id]` — fetch a single list
- `PATCH /api/lists/[id]` — update list (body: `{ name?: string }`)
- `DELETE /api/lists/[id]` — delete list
- `POST /api/lists/[id]/games` — add game to list (body: `{ gameId: number }`)
- `DELETE /api/lists/[id]/games` — remove game from list (query: `?gameId=...`)

Posts

- `GET /api/posts` — list posts (query: `?customerId=...`)
- `POST /api/posts` — create post (multipart form: `customerId`, `description`, optional `title`, optional `image`)
- `GET /api/posts/[id]` — fetch a post
- `PATCH /api/posts/[id]` — update post (multipart or JSON)
- `DELETE /api/posts/[id]` — delete post

Posts Feed

- `GET /api/posts-feed` — list all posts feed with pagination (query: `?page=...`, default page size is 10)

Comments

- `POST /api/posts/[id]/comments` — add comment to a post (auth required, body: `{ comment: string }`)

Customers

- `GET /api/customers/[id]` — fetch customer with signed avatar if present
- `POST /api/customers/[id]/picture` — upload profile picture (multipart form: `image`)

Quiz

- `POST /api/quiz/generate` — generate quiz (body: `{ gameId: number }`)

Recommendations

- `POST /api/recommendations/movies` — generate movie recommendations from a game (body: `{ gameId: number }`)

Auth

- `GET /api/auth/providers` — list NextAuth providers
- `GET /api/auth/[...nextauth]` — NextAuth handler
- `POST /api/auth/[...nextauth]` — NextAuth handler

## Deployment (Azure)

If the app works locally but the **deployed site cannot access the database**, see **[docs/DEPLOYMENT_DATABASE.md](docs/DEPLOYMENT_DATABASE.md)** for:

- Setting `DATABASE_URL` in Azure App Service Configuration
- Allowing the App Service through the Azure PostgreSQL firewall
- Running Prisma migrations on the production database

DEPLOYMENT URL: https://forge-620-ftdhang7bbekdwdv.eastus-01.azurewebsites.net
