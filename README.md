# Pulse — Next.js + Prisma Skeleton

Minimal scaffold for a Next.js app using Prisma with PostgreSQL.

Quick start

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

API endpoints

- `GET /api/users` — list users
- `POST /api/users` — create user { email, name }
# Pulse

## Deployment (Azure)

If the app works locally but the **deployed site cannot access the database**, see **[docs/DEPLOYMENT_DATABASE.md](docs/DEPLOYMENT_DATABASE.md)** for:

- Setting `DATABASE_URL` in Azure App Service Configuration
- Allowing the App Service through the Azure PostgreSQL firewall
- Running Prisma migrations on the production database

## Project Summary
- This project will showcase a Steam-like video game catalogue using a steam dataset : https://www.kaggle.com/datasets/fronkongames/steam-games-dataset and will allow users to browse a large collection of video games. This dataset includes the name, release date, publishers, category, genre, and many more details on the games, which will be used to provide users with a profound recommendation system. This web app will focus on one of Steam's biggest downsides: its game discovery feature. The app will showcase quizzes that users can play to discover and learn more about other games in the catalogue, aside from signing in and purchasing games. This web app will be great for regular video game enthusiasts who are looking to explore more games in relation with their current video game experience. New gamers will also benefit from this app, since they will be guided based on their preferences instead of the current trends.
