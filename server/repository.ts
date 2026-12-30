import type { CreateProjectPayload, Project } from '../src/lib/api/contracts.ts';

export interface ProjectRepository {
  list(): Promise<Project[]>;
  create(input: CreateProjectPayload): Promise<Project>;
  remove(id: string): Promise<boolean>;
}

interface ProjectRecord {
  id: string;
  name: string;
  status: string;
  createdAt: Date;
}

export interface ProjectDelegate {
  findMany(args?: { orderBy?: { createdAt?: 'asc' | 'desc' } }): Promise<ProjectRecord[]>;
  create(args: { data: { name: string; status: string } }): Promise<ProjectRecord>;
  deleteMany(args: { where: { id: string } }): Promise<{ count: number }>;
}

function toProject(record: ProjectRecord): Project {
  return {
    id: record.id,
    name: record.name,
    status: record.status as Project['status'],
    createdAt: record.createdAt.toISOString(),
  };
}

/** Prisma-backed repository; the delegate keeps this testable without a database. */
export function createPrismaProjectRepository(delegate: ProjectDelegate): ProjectRepository {
  return {
    async list() {
      const records = await delegate.findMany({ orderBy: { createdAt: 'desc' } });
      return records.map(toProject);
    },
    async create(input) {
      const record = await delegate.create({ data: { name: input.name, status: input.status } });
      return toProject(record);
    },
    async remove(id) {
      const result = await delegate.deleteMany({ where: { id } });
      return result.count > 0;
    },
  };
}

/** In-memory repository used by tests and mock scenarios. */
export function createInMemoryProjectRepository(
  initial: readonly Project[] = [],
): ProjectRepository {
  const projects = [...initial];
  let nextId = projects.length + 1;
  return {
    async list() {
      return [...projects];
    },
    async create(input) {
      const project: Project = {
        id: `project-${nextId++}`,
        name: input.name,
        status: input.status,
        createdAt: new Date().toISOString(),
      };
      projects.push(project);
      return project;
    },
    async remove(id) {
      const index = projects.findIndex((project) => project.id === id);
      if (index === -1) return false;
      projects.splice(index, 1);
      return true;
    },
  };
}
