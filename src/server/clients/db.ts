/**
 * Prisma client stub.
 *
 * In the main FounderOps codebase, this exports the real PrismaClient instance.
 * For standalone development, we provide a typed interface that matches the
 * FounderMemory model so the engine code compiles and all calls are type-checked.
 *
 * When merging: DELETE this file, update imports to point at the real db client.
 */

/* ---------- FounderMemory types (mirrors Prisma schema) ---------- */

export type MemoryType = "Decision" | "Commitment" | "Blocker" | "Metric";

export interface FounderMemoryRecord {
  id: string;
  instanceId: string;
  type: MemoryType;
  title: string;
  content: string;
  occurredAt: Date;
  source: string;
  author: string;
  messageId: string | null;
  linkToSource: string | null;
  rawContent: string | null;
  relatedIds: string[];
  details: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface FounderMemoryCreateInput {
  instanceId: string;
  type: MemoryType;
  title: string;
  content: string;
  occurredAt: Date;
  source: string;
  author: string;
  messageId?: string | null;
  linkToSource?: string | null;
  rawContent?: string | null;
  relatedIds?: string[];
  details?: Record<string, unknown>;
}

export interface FounderMemoryWhereInput {
  instanceId?: string;
  messageId?: string | null;
  type?: MemoryType | { in: MemoryType[] };
  occurredAt?: { gte?: Date; lte?: Date };
  id?: string | { in: string[] };
  source?: string;
}

export interface FounderMemoryUpdateInput {
  relatedIds?: string[];
  details?: Record<string, unknown>;
}

interface FounderMemoryDelegate {
  create(args: { data: FounderMemoryCreateInput }): Promise<FounderMemoryRecord>;
  findFirst(args: { where: FounderMemoryWhereInput }): Promise<FounderMemoryRecord | null>;
  findMany(args: {
    where: FounderMemoryWhereInput;
    orderBy?: Record<string, "asc" | "desc">;
    take?: number;
  }): Promise<FounderMemoryRecord[]>;
  update(args: {
    where: { id: string };
    data: FounderMemoryUpdateInput;
  }): Promise<FounderMemoryRecord>;
  count(args: { where: FounderMemoryWhereInput }): Promise<number>;
}

interface PrismaClientStub {
  founderMemory: FounderMemoryDelegate;
  $queryRaw: (query: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;
}

/* ---------- Stub implementation ---------- */

const stubRecord: FounderMemoryRecord = {
  id: "stub-id",
  instanceId: "",
  type: "Decision",
  title: "",
  content: "",
  occurredAt: new Date(),
  source: "",
  author: "",
  messageId: null,
  linkToSource: null,
  rawContent: null,
  relatedIds: [],
  details: {},
  createdAt: new Date(),
  updatedAt: new Date(),
};

/**
 * Stubbed Prisma client.
 *
 * All methods log their calls and return sensible defaults so the engine
 * can be compiled and its control flow tested without a real database.
 */
export const db: PrismaClientStub = {
  founderMemory: {
    async create(args) {
      console.log("[DB STUB] founderMemory.create →", args.data.type, args.data.title);
      return { ...stubRecord, ...args.data, id: `stub-${Date.now()}` };
    },
    async findFirst(args) {
      console.log("[DB STUB] founderMemory.findFirst →", JSON.stringify(args.where));
      return null; // nothing found — enables dedup logic to always pass through in dev
    },
    async findMany(args) {
      console.log("[DB STUB] founderMemory.findMany →", JSON.stringify(args.where));
      return []; // no records — prompts will generate "no data" briefs in dev
    },
    async update(args) {
      console.log("[DB STUB] founderMemory.update →", args.where.id);
      return { ...stubRecord, id: args.where.id, ...args.data };
    },
    async count(args) {
      console.log("[DB STUB] founderMemory.count →", JSON.stringify(args.where));
      return 0;
    },
  },
  async $queryRaw(_query, ..._values) {
    console.log("[DB STUB] $queryRaw called — returning empty result set");
    return [];
  },
};
