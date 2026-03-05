import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';

import prisma from '@/lib/prisma';

const BATCH_SIZE = 1000;
const MOVIE_BATCH_SIZE = 1000;

function parseBool(value: string): boolean {
  if (value === undefined || value === null || value === '') return false;
  return value.toLowerCase() === 'true' || value === '1';
}

function parseIntSafe(value: string): number {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? 0 : n;
}

function parseFloatSafe(value: string): number {
  const n = parseFloat(value);
  return Number.isNaN(n) ? 0 : n;
}

function mapGameRow(row: Record<string, string>) {
  const discountDlc = (row['DiscountDLC count'] ?? '').split(',').map((s) => s.trim());
  const discount = parseIntSafe(discountDlc[0]);
  const dlcCount = discountDlc.length > 1 ? parseIntSafe(discountDlc[1]) : 0;

  return {
    appId: parseIntSafe(row['AppID']),
    name: row['Name'] ?? '',
    releaseDate: row['Release date'] ?? null,
    estimatedOwners: row['Estimated owners'] ?? null,
    requiredAge: parseIntSafe(row['Required age']),
    price: parseFloatSafe(row['Price']),
    discount,
    dlcCount,
    aboutTheGame: row['About the game'] || null,
    supportedLanguages: row['Supported languages'] || null,
    fullAudioLanguages: row['Full audio languages'] || null,
    headerImage: row['Header image'] || null,
    website: row['Website'] || null,
    supportUrl: row['Support url'] || null,
    supportEmail: row['Support email'] || null,
    windows: parseBool(row['Windows']),
    mac: parseBool(row['Mac']),
    linux: parseBool(row['Linux']),
    metacriticScore: parseIntSafe(row['Metacritic score']),
    metacriticUrl: row['Metacritic url'] || null,
    userScore: parseIntSafe(row['User score']),
    positive: parseIntSafe(row['Positive']),
    negative: parseIntSafe(row['Negative']),
    achievements: parseIntSafe(row['Achievements']),
    recommendations: parseIntSafe(row['Recommendations']),
    reviews: row['Reviews'] || null,
    scoreRank: row['Score rank'] || null,
    notes: row['Notes'] || null,
    developers: row['Developers'] || null,
    publishers: row['Publishers'] || null,
    categories: row['Categories'] || null,
    genres: row['Genres'] || null,
    tags: row['Tags'] || null,
    averagePlaytimeForever: row['Average playtime forever']
      ? parseIntSafe(row['Average playtime forever'])
      : null,
    averagePlaytime2Weeks: row['Average playtime two weeks']
      ? parseIntSafe(row['Average playtime two weeks'])
      : null,
    medianPlaytimeForever: row['Median playtime forever']
      ? parseIntSafe(row['Median playtime forever'])
      : null,
    medianPlaytime2Weeks: row['Median playtime two weeks']
      ? parseIntSafe(row['Median playtime two weeks'])
      : null,
    peakCcu: parseIntSafe(row['Peak CCU']),
  };
}

/** Maps a row from movies_tmdb_popular.csv to the Movie model (title, overview, posterPath, originalLang, relDate, popularity, voteCount, voteAverage). */
function mapMovieRow(row: Record<string, string>) {
  return {
    title: row['title'] ?? '',
    overview: row['overview'] || null,
    posterPath: row['poster_path']?.trim() || null,
    originalLang: row['original_lang'] || null,
    relDate: row['rel_date'] || null,
    popularity: parseFloatSafe(row['popularity']),
    voteCount: parseIntSafe(row['vote_count']),
    voteAverage: parseFloatSafe(row['vote_average']),
  };
}

export async function main() {
  // Ensure a test customer exists for local/login testing (id, email, name; schema has no password).
  // If another row has test@example.com with a different id, remove it so upsert by id doesn't hit unique on email.
  await prisma.customer.deleteMany({
    where: { email: 'test@example.com', id: { not: 'test-customer-id' } },
  });
  await prisma.customer.upsert({
    where: { id: 'test-customer-id' },
    create: {
      id: 'test-customer-id',
      email: 'test@example.com',
      name: 'Test User',
    },
    update: {},
  });
  console.log('Created test customer: test-customer-id (test@example.com)');

  // Seed genres from data/genres(1).csv (id = TMDB genre id, genre = name). Skips rows already in DB.
  const genresPath = path.join(process.cwd(), 'data', 'genres(1).csv');
  if (fs.existsSync(genresPath)) {
    const genresContent = fs.readFileSync(genresPath, 'utf-8');
    const genreRecords = parse(genresContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, string>[];

    const genreData = genreRecords
      .filter((r) => r['id'] != null && r['genre'] != null)
      .map((r) => ({
        id: parseIntSafe(r['id']),
        name: r['genre'] ?? '',
      }));

    if (genreData.length > 0) {
      const result = await prisma.genre.createMany({
        data: genreData,
        skipDuplicates: true,
      });
      console.log(`Seeded ${result.count} genres (${result.count} new, duplicates skipped).`);
    }
  } else {
    console.log('No data/genres(1).csv found, skipping genres.');
  }

  // Seed movies from data/movies_tmdb_popular.csv in batches. Duplicates (same title+relDate) are skipped.
  const moviesPath = path.join(process.cwd(), 'data', 'movies_tmdb_popular.csv');
  if (fs.existsSync(moviesPath)) {
    const moviesContent = fs.readFileSync(moviesPath, 'utf-8');
    const movieRecords = parse(moviesContent, {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
      trim: true,
    }) as Record<string, string>[];

    let moviesInserted = 0;
    for (let i = 0; i < movieRecords.length; i += MOVIE_BATCH_SIZE) {
      const batch = movieRecords
        .slice(i, i + MOVIE_BATCH_SIZE)
        .map(mapMovieRow)
        .filter((r) => r.title !== '');
      const result = await prisma.movie.createMany({
        data: batch,
        skipDuplicates: true,
      });
      moviesInserted += result.count;
      console.log(`Movies batch ${Math.floor(i / MOVIE_BATCH_SIZE) + 1}, new so far: ${moviesInserted}`);
    }
    console.log(`Done. Inserted ${moviesInserted} movies total.`);

    // Link movies to genres: populate MovieGenre so each movie has at least one genre. Uses CSV column genre_ids (comma-separated) or genre_id if present; otherwise assigns default genre (Drama, id 18).
    const genreIdsInDb = new Set((await prisma.genre.findMany({ select: { id: true } })).map((g) => g.id));
    const defaultGenreId = 18;
    const moviesByKey = new Map<string, { id: number }>(
      (await prisma.movie.findMany({ select: { id: true, title: true, relDate: true } })).map((m) => [
        `${m.title}|${m.relDate ?? ''}`,
        { id: m.id },
      ])
    );
    const movieGenreRows: { movieId: number; genreId: number }[] = [];
    for (const row of movieRecords) {
      const title = row['title']?.trim();
      const relDate = row['rel_date']?.trim() ?? '';
      if (!title) continue;
      const movie = moviesByKey.get(`${title}|${relDate}`);
      if (!movie) continue;
      let ids: number[] = [];
      if (row['genre_ids'] != null && row['genre_ids'] !== '') {
        ids = row['genre_ids']
          .split(',')
          .map((s) => parseIntSafe(s.trim()))
          .filter((id) => genreIdsInDb.has(id));
      } else if (row['genre_id'] != null && row['genre_id'] !== '') {
        const id = parseIntSafe(row['genre_id'].trim());
        if (genreIdsInDb.has(id)) ids = [id];
      }
      if (ids.length === 0) ids = [defaultGenreId];
      for (const genreId of ids) {
        movieGenreRows.push({ movieId: movie.id, genreId });
      }
    }
    if (movieGenreRows.length > 0) {
      const inserted = await prisma.movieGenre.createMany({
        data: movieGenreRows,
        skipDuplicates: true,
      });
      console.log(`Linked movies to genres: ${inserted.count} MovieGenre rows.`);
    }

    // Backfill posterPath for existing movies when CSV has poster_path (re-run seed to update)
    const posterPathColumn = movieRecords[0] && 'poster_path' in movieRecords[0];
    if (posterPathColumn) {
      const moviesByKey = new Map<string, { id: number }>(
        (await prisma.movie.findMany({ select: { id: true, title: true, relDate: true } })).map((m) => [
          `${m.title}|${m.relDate ?? ''}`,
          { id: m.id },
        ])
      );
      let posterUpdates = 0;
      for (const row of movieRecords) {
        const posterPath = row['poster_path']?.trim();
        if (!posterPath) continue;
        const title = row['title']?.trim();
        const relDate = row['rel_date']?.trim() ?? '';
        if (!title) continue;
        const movie = moviesByKey.get(`${title}|${relDate}`);
        if (!movie) continue;
        await prisma.movie.update({
          where: { id: movie.id },
          data: { posterPath },
        });
        posterUpdates += 1;
      }
      if (posterUpdates > 0) {
        console.log(`Backfilled posterPath for ${posterUpdates} movies.`);
      }
    }
  } else {
    console.log('No data/movies_tmdb_popular.csv found, skipping movies.');
  }

  // Seed games only if data/games.csv exists. Uses createMany(skipDuplicates: true) so games already in DB are not re-inserted.
  const gamesPath = path.join(process.cwd(), 'data', 'games.csv');
  if (!fs.existsSync(gamesPath)) {
    console.log('No data/games.csv found, skipping games.');
  } else {
    const fileContent = fs.readFileSync(gamesPath, 'utf-8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
      trim: true,
    }) as Record<string, string>[];

    let inserted = 0;
    for (let i = 0; i < records.length; i += BATCH_SIZE) {
      const batch = records.slice(i, i + BATCH_SIZE).map(mapGameRow);
      const result = await prisma.game.createMany({
        data: batch,
        skipDuplicates: true,
      });
      inserted += result.count;
      console.log(`Games batch ${Math.floor(i / BATCH_SIZE) + 1}, total so far: ${inserted}`);
    }
    console.log(`Done. Inserted ${inserted} games.`);

    // Link the first 5 games as liked for the test customer (resets their likes each seed run).
    const firstFiveGames = await prisma.game.findMany({
      take: 5,
      orderBy: { id: 'asc' },
    });
    if (firstFiveGames.length > 0) {
      await prisma.userGameLike.deleteMany({
        where: { customerId: 'test-customer-id' },
      });
      await prisma.userGameLike.createMany({
        data: firstFiveGames.map((g) => ({
          customerId: 'test-customer-id',
          gameId: g.id,
        })),
        skipDuplicates: true,
      });
      console.log(`Added ${firstFiveGames.length} liked games for test customer.`);
    }
  }
}

if (process.env.VITEST !== 'true') {
  main()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
