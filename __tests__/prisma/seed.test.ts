/**
 * Tests for seed main(). Mocks @/lib/prisma and fs, calls main(), asserts on mock calls.
 * Same style as API route tests: mock dependency, call unit, expect calls and data.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const gamesCsvExists = vi.hoisted(() => ({ value: true }));

const mockPrisma = vi.hoisted(() => ({
  customer: {
    deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
    upsert: vi.fn().mockResolvedValue({}),
  },
  genre: {
    createMany: vi.fn().mockResolvedValue({ count: 2 }),
    findMany: vi.fn().mockResolvedValue([{ id: 18 }]),
  },
  movie: {
    createMany: vi.fn().mockResolvedValue({ count: 2 }),
    findMany: vi.fn().mockResolvedValue([
      { id: 1, title: 'Movie One', relDate: '2024-01-01' },
      { id: 2, title: 'Movie Two', relDate: '2024-01-02' },
    ]),
  },
  movieGenre: { createMany: vi.fn().mockResolvedValue({ count: 2 }) },
  game: {
    createMany: vi.fn().mockResolvedValue({ count: 1 }),
    findMany: vi.fn().mockResolvedValue([{ id: 1 }, { id: 2 }]),
  },
  userGameLike: { deleteMany: vi.fn().mockResolvedValue({}), createMany: vi.fn().mockResolvedValue({}) },
  $disconnect: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/lib/prisma', () => ({
  default: mockPrisma,
}));

vi.mock('fs', () => ({
  existsSync: vi.fn((path: string) => {
    if (path.includes('games.csv')) return gamesCsvExists.value;
    if (path.includes('genres(1).csv')) return true;
    if (path.includes('movies_tmdb_popular.csv')) return true;
    return false;
  }),
  readFileSync: vi.fn((path: string) => {
    if (path.includes('genres(1).csv')) return ',id,genre\n0,28,Action\n1,12,Adventure\n';
    if (path.includes('movies_tmdb_popular.csv'))
      return 'title,overview,original_lang,rel_date,popularity,vote_count,vote_average\nMovie One,o1,en,2024-01-01,50,100,7\nMovie Two,o2,en,2024-01-02,60,200,8\n';
    if (path.includes('games.csv')) return 'AppID,Name\n10,Test Game\n';
    return '';
  }),
}));

describe('seed main()', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    gamesCsvExists.value = true;
    mockPrisma.genre.createMany.mockResolvedValue({ count: 2 });
    mockPrisma.genre.findMany.mockResolvedValue([{ id: 18 }]);
    mockPrisma.movie.createMany.mockResolvedValue({ count: 2 });
    mockPrisma.movie.findMany.mockResolvedValue([
      { id: 1, title: 'Movie One', relDate: '2024-01-01' },
      { id: 2, title: 'Movie Two', relDate: '2024-01-02' },
    ]);
    mockPrisma.movieGenre.createMany.mockResolvedValue({ count: 2 });
    mockPrisma.game.createMany.mockResolvedValue({ count: 1 });
    mockPrisma.game.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
  });

  it('calls customer.upsert, genre.createMany, movie.createMany with parsed CSV data', async () => {
    const { main } = await import('@/prisma/seed');
    await main();

    expect(mockPrisma.customer.upsert).toHaveBeenCalledTimes(1);
    expect(mockPrisma.genre.createMany).toHaveBeenCalled();
    const genreData = mockPrisma.genre.createMany.mock.calls[0][0].data;
    expect(genreData.length).toBeGreaterThanOrEqual(2);
    expect(genreData[0]).toMatchObject({ id: 28, name: 'Action' });
    expect(genreData[1]).toMatchObject({ id: 12, name: 'Adventure' });

    expect(mockPrisma.movie.createMany).toHaveBeenCalled();
    const movieData = mockPrisma.movie.createMany.mock.calls[0][0].data;
    expect(movieData.length).toBe(2);
    expect(movieData[0].title).toBe('Movie One');
    expect(movieData[0].relDate).toBe('2024-01-01');
    expect(movieData[1].title).toBe('Movie Two');
  });

  it('calls game.createMany when games.csv exists', async () => {
    const { main } = await import('@/prisma/seed');
    await main();

    expect(mockPrisma.game.createMany).toHaveBeenCalled();
    const gameData = mockPrisma.game.createMany.mock.calls[0][0].data;
    expect(gameData.length).toBe(1);
    expect(gameData[0].appId).toBe(10);
    expect(gameData[0].name).toBe('Test Game');
  });

  it('does not call game.createMany when games.csv does not exist', async () => {
    gamesCsvExists.value = false;

    const { main } = await import('@/prisma/seed');
    await main();

    expect(mockPrisma.game.createMany).not.toHaveBeenCalled();
  });
});
