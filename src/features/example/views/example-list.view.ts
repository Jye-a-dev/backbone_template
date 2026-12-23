import Backbone from 'backbone';
import { Layers, PlusCircle } from 'lucide-static';
import { createButton } from '@/components/ui/button';
import { createIcon } from '@/components/ui/icon';
import type { ExampleCollection, ExampleModel } from '@/features/example/models/example.model';
import { CreateExampleSchema } from '@/features/example/schemas/example.schema';
import type { ExampleService } from '@/features/example/services/example.service';
import type { ExampleFilter } from '@/features/example/types/example.types';
import { ExampleItemView } from '@/features/example/views/example-item.view';
import { cn } from '@/utils/cn';
import { createElement } from '@/utils/dom';

export interface ExampleListViewOptions extends Backbone.ViewOptions<undefined> {
  collection: ExampleCollection;
  service: ExampleService;
  activeFilter?: ExampleFilter;
  onFilterChange?: (filter: ExampleFilter) => void;
}

const FILTERS: { id: ExampleFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
];

/**
 * Feature view coordinating filter tabs, Zod-validated item creation, and child view cleanup.
 */
export class ExampleListView extends Backbone.View<undefined> {
  private readonly exampleCollection: ExampleCollection;
  private readonly service: ExampleService;
  private activeFilter: ExampleFilter;
  private readonly onFilterChange?: (filter: ExampleFilter) => void;
  private childViews: ExampleItemView[] = [];
  private formErrorMessage = '';

  override preinitialize(): void {
    this.events = {
      'submit [data-form="create-example"]': (event) => {
        void this.handleFormSubmit(event);
      },
      'click [data-filter]': (event) => {
        this.handleFilterClick(event);
      },
    };
  }

  constructor(options: ExampleListViewOptions) {
    super(options);
    this.exampleCollection = options.collection;
    this.service = options.service;
    this.activeFilter = options.activeFilter ?? 'all';
    this.onFilterChange = options.onFilterChange;

    this.listenTo(this.exampleCollection, 'reset add remove change', this.render);
  }

  setFilter(filter: ExampleFilter): void {
    this.activeFilter = filter;
    this.render();
  }

  private handleFilterClick(event: JQuery.TriggeredEvent): void {
    const target = event.currentTarget as HTMLElement;
    const filter = (target.dataset.filter ?? 'all') as ExampleFilter;
    this.activeFilter = filter;
    this.onFilterChange?.(filter);
    this.render();
  }

  private async handleFormSubmit(event: JQuery.TriggeredEvent): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const formData = new FormData(form);

    const parsed = CreateExampleSchema.safeParse({
      title: String(formData.get('title') ?? ''),
      description: String(formData.get('description') ?? ''),
    });

    if (!parsed.success) {
      this.formErrorMessage = parsed.error.issues[0]?.message ?? 'Invalid input';
      this.render();
      return;
    }

    this.formErrorMessage = '';
    await this.service.addItem(parsed.data);
  }

  private clearChildViews(): void {
    for (const child of this.childViews) {
      child.remove();
    }
    this.childViews = [];
  }

  override remove(): this {
    this.clearChildViews();
    return super.remove();
  }

  override render(): this {
    this.clearChildViews();

    const heading = createElement('div', {
      className: 'flex flex-wrap items-center justify-between gap-4',
      children: [
        createElement('div', {
          className: 'flex items-center gap-2.5',
          children: [
            createIcon(Layers, 'h-5 w-5 text-indigo-400'),
            createElement('h2', {
              className: 'text-lg font-semibold text-white',
              text: 'Modernization Tasks',
            }),
          ],
        }),
        createElement('span', {
          className: 'text-xs text-slate-400',
          text: `${this.exampleCollection.length} total items`,
        }),
      ],
    });

    const titleInput = createElement('input', {
      className:
        'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none',
      attrs: {
        type: 'text',
        name: 'title',
        placeholder: 'Task title (min 3 characters)...',
        required: 'true',
      },
    });

    const descriptionInput = createElement('input', {
      className:
        'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none',
      attrs: {
        type: 'text',
        name: 'description',
        placeholder: 'Optional technical notes...',
      },
    });

    const submitBtn = createButton({
      label: 'Add Item',
      type: 'submit',
      variant: 'primary',
      icon: createIcon(PlusCircle),
      className: 'shrink-0',
    });

    const formChildren: Node[] = [
      createElement('div', {
        className: 'grid gap-3 sm:grid-cols-[1fr_1fr_auto]',
        children: [titleInput, descriptionInput, submitBtn],
      }),
    ];

    if (this.formErrorMessage) {
      formChildren.push(
        createElement('p', {
          className: 'mt-2 text-xs font-medium text-rose-400',
          text: this.formErrorMessage,
        }),
      );
    }

    const createForm = createElement('form', {
      className: 'mt-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4',
      attrs: { 'data-form': 'create-example', novalidate: 'true' },
      children: formChildren,
    });

    const filterTabs = createElement('div', {
      className: 'mt-5 flex flex-wrap gap-2',
      children: FILTERS.map((filter) =>
        createElement('button', {
          text: filter.label,
          className: cn(
            'cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
            this.activeFilter === filter.id
              ? 'bg-indigo-500 text-white'
              : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800',
          ),
          attrs: {
            type: 'button',
            'data-filter': filter.id,
          },
        }),
      ),
    });

    const filteredModels: ExampleModel[] = this.exampleCollection.filterByStatus(this.activeFilter);
    const listContainer = createElement('ul', {
      className: 'mt-4 space-y-3',
    });

    if (filteredModels.length === 0) {
      listContainer.appendChild(
        createElement('li', {
          className:
            'rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500',
          text: 'No items match the current filter.',
        }),
      );
    } else {
      for (const model of filteredModels) {
        const itemView = new ExampleItemView({
          model,
          onToggleStatus: (target) => this.service.cycleStatus(target),
          onDelete: (target) => this.service.removeItem(target),
        });
        this.childViews.push(itemView);
        listContainer.appendChild(itemView.render().el);
      }
    }

    const wrapper = createElement('section', {
      className: 'space-y-2',
      children: [heading, createForm, filterTabs, listContainer],
    });

    this.el.replaceChildren(wrapper);
    return this;
  }
}
