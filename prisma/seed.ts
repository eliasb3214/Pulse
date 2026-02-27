import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

const BATCH_SIZE = 1000;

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

function mapRow(row: Record<string, string>) {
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

async function main() {
  await prisma.customer.upsert({
    where: { id: 'test-customer-id' },
    create: {
      id: 'test-customer-id',
      email: 'test@example.com',
      password: 'test',
    },
    update: {},
  });
  console.log('Created test customer: test-customer-id (test@example.com)');

  const csvPath = path.join(process.cwd(), 'data', 'games.csv');
  const fileContent = fs.readFileSync(csvPath, 'utf-8');

  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
  }) as Record<string, string>[];

  let inserted = 0;
  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE).map(mapRow);
    const result = await prisma.game.createMany({
      data: batch,
      skipDuplicates: true,
    });
    inserted += result.count;
    console.log(`Seeded batch ${Math.floor(i / BATCH_SIZE) + 1}, total so far: ${inserted}`);
  }

  console.log(`Done. Inserted ${inserted} games.`);

  const firstFiveGames = await prisma.game.findMany({
    take: 5,
    orderBy: { id: 'asc' },
  });
  if (firstFiveGames.length === 0) {
    console.warn('No games in DB — run full seed with games first. Skipping liked games for test customer.');
  } else {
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
    console.log(`Added ${firstFiveGames.length} liked games for test customer (game ids: ${firstFiveGames.map((g) => g.id).join(', ')}).`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
