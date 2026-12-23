import {
  createExample,
  deleteExample,
  fetchExamples,
  updateExampleStatus,
} from '@/features/example/api/example.api';
import { type ExampleCollection, ExampleModel } from '@/features/example/models/example.model';
import type { CreateExampleInput } from '@/features/example/types/example.types';

/**
 * Coordinates asynchronous API calls and Backbone Collection/Model state updates.
 */
export class ExampleService {
  private readonly collection: ExampleCollection;

  constructor(collection: ExampleCollection) {
    this.collection = collection;
  }

  async loadAll(signal?: AbortSignal): Promise<void> {
    const items = await fetchExamples(signal);
    const models = items.map((item) => new ExampleModel(item, { parse: true }));
    this.collection.reset(models);
  }

  async addItem(input: CreateExampleInput): Promise<ExampleModel> {
    const created = await createExample(input);
    const model = new ExampleModel(created, { parse: true });
    return this.collection.add(model, { at: 0 });
  }

  async cycleStatus(model: ExampleModel): Promise<void> {
    const id = model.get('id');
    if (!id) {
      return;
    }
    const nextStatus = model.getNextStatus();
    const updated = await updateExampleStatus(id, nextStatus);
    model.set(model.parse(updated));
  }

  async removeItem(model: ExampleModel): Promise<void> {
    const id = model.get('id');
    if (!id) {
      return;
    }
    await deleteExample(id);
    this.collection.remove(model);
    model.trigger('destroy', model, this.collection);
  }
}
