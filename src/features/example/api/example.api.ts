import {
  CreateExampleSchema,
  ExampleItemSchema,
  ExampleListSchema,
} from '@/features/example/schemas/example.schema';
import type {
  CreateExampleInput,
  ExampleItem,
  ExampleStatus,
} from '@/features/example/types/example.types';
import { httpClient } from '@/lib/http-client';

const SEED_EXAMPLES: ExampleItem[] = [
  {
    id: 'ex-1',
    title: 'Migrate legacy module via Strangler Fig',
    description:
      'Wrap Backbone Views in ES Modules + TypeScript strict mode before incremental replacement.',
    status: 'in_progress',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'ex-2',
    title: 'Enforce Zod validation at Model.parse()',
    description:
      'Validate every API payload at the Backbone Model and Collection parse() boundary.',
    status: 'done',
    createdAt: '2026-01-11T10:30:00.000Z',
  },
  {
    id: 'ex-3',
    title: 'Eliminate zombie views with listenTo + remove()',
    description:
      'Track child subviews and release all event bindings cleanly on route transitions.',
    status: 'pending',
    createdAt: '2026-01-12T14:15:00.000Z',
  },
];

let inMemoryStore: ExampleItem[] = SEED_EXAMPLES.map((item) => ({ ...item }));

/**
 * Fetches example items from the configured API or falls back to validated local seed data
 * when running standalone without a backend server.
 */
export async function fetchExamples(signal?: AbortSignal): Promise<ExampleItem[]> {
  try {
    return await httpClient.get('/examples', {
      schema: ExampleListSchema,
      signal,
      timeoutMs: 1500,
    });
  } catch {
    return ExampleListSchema.parse(inMemoryStore);
  }
}

export async function createExample(input: CreateExampleInput): Promise<ExampleItem> {
  const validInput = CreateExampleSchema.parse(input);
  try {
    return await httpClient.post('/examples', validInput, {
      schema: ExampleItemSchema,
      timeoutMs: 1500,
    });
  } catch {
    const created: ExampleItem = ExampleItemSchema.parse({
      id: `ex-${Date.now()}`,
      title: validInput.title,
      description: validInput.description,
      status: validInput.status,
      createdAt: new Date().toISOString(),
    });
    inMemoryStore = [created, ...inMemoryStore];
    return created;
  }
}

export async function updateExampleStatus(id: string, status: ExampleStatus): Promise<ExampleItem> {
  try {
    return await httpClient.patch(
      `/examples/${encodeURIComponent(id)}`,
      { status },
      {
        schema: ExampleItemSchema,
        timeoutMs: 1500,
      },
    );
  } catch {
    const target = inMemoryStore.find((item) => item.id === id);
    if (!target) {
      throw new Error(`Example item "${id}" not found`);
    }
    const updated = ExampleItemSchema.parse({ ...target, status });
    inMemoryStore = inMemoryStore.map((item) => (item.id === id ? updated : item));
    return updated;
  }
}

export async function deleteExample(id: string): Promise<void> {
  try {
    await httpClient.delete<void>(`/examples/${encodeURIComponent(id)}`, {
      timeoutMs: 1500,
    });
  } catch {
    inMemoryStore = inMemoryStore.filter((item) => item.id !== id);
  }
}
