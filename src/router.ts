import Backbone from 'backbone';
import type { ExampleFilter } from '@/features/example/types/example.types';

export interface RouteHandlers {
  showExamples: (filter: ExampleFilter) => void;
  showNotFound: (path: string) => void;
}

const VALID_FILTERS = new Set<ExampleFilter>(['all', 'pending', 'in_progress', 'done']);

/**
 * Thin Backbone.Router delegating route matching to view controllers without embedding business logic.
 */
export class AppRouter extends Backbone.Router {
  private readonly handlers: RouteHandlers;

  override preinitialize(): void {
    this.routes = {
      '': () => this.handleHome(),
      examples: () => this.handleExamples(),
      'examples/:status': (status: string) => this.handleExamplesByStatus(status),
      '*notFound': (path: string) => this.handleNotFound(path),
    };
  }

  constructor(handlers: RouteHandlers) {
    super();
    this.handlers = handlers;
  }

  private handleHome(): void {
    this.handlers.showExamples('all');
  }

  private handleExamples(): void {
    this.handlers.showExamples('all');
  }

  private handleExamplesByStatus(status: string): void {
    const filter: ExampleFilter = VALID_FILTERS.has(status as ExampleFilter)
      ? (status as ExampleFilter)
      : 'all';
    this.handlers.showExamples(filter);
  }

  private handleNotFound(path: string): void {
    this.handlers.showNotFound(path);
  }
}
