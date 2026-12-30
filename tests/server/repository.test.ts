// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  createInMemoryProjectRepository,
  createPrismaProjectRepository,
} from '../../server/repository';

const record = {
  id: 'p1',
  name: 'Aurora',
  status: 'active',
  createdAt: new Date('2026-12-29T10:00:00.000Z'),
};

describe('project repositories', () => {
  it('maps Prisma records and delegates list, create, and remove', async () => {
    const delegate = {
      findMany: vi.fn(async () => [record]),
      create: vi.fn(async () => record),
      deleteMany: vi.fn(async ({ where }: { where: { id: string } }) => ({
        count: where.id === 'p1' ? 1 : 0,
      })),
    };
    const repository = createPrismaProjectRepository(delegate);

    expect(await repository.list()).toEqual([
      { id: 'p1', name: 'Aurora', status: 'active', createdAt: '2026-12-29T10:00:00.000Z' },
    ]);
    expect(delegate.findMany).toHaveBeenCalledWith({ orderBy: { createdAt: 'desc' } });

    expect(await repository.create({ name: 'Lumen', status: 'planning' })).toMatchObject({
      id: 'p1',
      name: 'Aurora',
    });
    expect(delegate.create).toHaveBeenCalledWith({ data: { name: 'Lumen', status: 'planning' } });

    expect(await repository.remove('p1')).toBe(true);
    expect(await repository.remove('missing')).toBe(false);
  });

  it('supports an in-memory repository for tests and mocks', async () => {
    const repository = createInMemoryProjectRepository([
      { id: 'seed', name: 'Seed', status: 'active', createdAt: '2026-01-01T00:00:00.000Z' },
    ]);

    expect(await repository.list()).toHaveLength(1);
    const created = await repository.create({ name: 'Lumen', status: 'planning' });
    expect(created).toMatchObject({ id: 'project-2', name: 'Lumen', status: 'planning' });
    expect((await repository.list()).map((project) => project.name)).toEqual(['Seed', 'Lumen']);

    expect(await repository.remove('missing')).toBe(false);
    expect(await repository.remove(created.id)).toBe(true);
    expect(await repository.list()).toHaveLength(1);
  });
});
