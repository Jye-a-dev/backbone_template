import Backbone from 'backbone';
import { ExampleItemSchema, ExampleListSchema } from '@/features/example/schemas/example.schema';
import type {
  ExampleFilter,
  ExampleItem,
  ExampleStatus,
} from '@/features/example/types/example.types';

const NEXT_STATUS_MAP: Record<ExampleStatus, ExampleStatus> = {
  pending: 'in_progress',
  in_progress: 'done',
  done: 'pending',
};

/**
 * Backbone Model representing a single Example item with fail-fast Zod validation in parse().
 */
export class ExampleModel extends Backbone.Model<ExampleItem> {
  override defaults(): ExampleItem {
    return {
      id: '',
      title: '',
      description: '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
  }

  override parse(response: unknown): ExampleItem {
    return ExampleItemSchema.parse(response);
  }

  getNextStatus(): ExampleStatus {
    const current = this.get('status') ?? 'pending';
    return NEXT_STATUS_MAP[current];
  }
}

/**
 * Backbone Collection managing ExampleModel instances with validated array parsing.
 */
export class ExampleCollection extends Backbone.Collection<ExampleModel> {
  override preinitialize(): void {
    this.model = ExampleModel;
  }

  override parse(response: unknown): ExampleItem[] {
    return ExampleListSchema.parse(response);
  }

  filterByStatus(filter: ExampleFilter): ExampleModel[] {
    if (filter === 'all') {
      return this.models;
    }
    return this.filter((item) => item.get('status') === filter);
  }
}
