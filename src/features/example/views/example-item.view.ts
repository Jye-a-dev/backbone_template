import Backbone from 'backbone';
import { Check, Clock, RefreshCw, Trash2 } from 'lucide-static';
import { createBadge, type BadgeTone } from '@/components/ui/badge';
import { createButton } from '@/components/ui/button';
import { createIcon } from '@/components/ui/icon';
import type { ExampleModel } from '@/features/example/models/example.model';
import type { ExampleStatus } from '@/features/example/types/example.types';
import { createElement } from '@/utils/dom';

export interface ExampleItemViewOptions extends Backbone.ViewOptions<ExampleModel> {
  model: ExampleModel;
  onToggleStatus: (model: ExampleModel) => Promise<void>;
  onDelete: (model: ExampleModel) => Promise<void>;
}

const STATUS_BADGE_MAP: Record<ExampleStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Pending', tone: 'neutral' },
  in_progress: { label: 'In Progress', tone: 'info' },
  done: { label: 'Done', tone: 'success' },
};

/**
 * Renders a single ExampleModel row using XSS-safe DOM builders and listenTo() lifecycle bindings.
 */
export class ExampleItemView extends Backbone.View<ExampleModel> {
  private readonly onToggleStatus: (model: ExampleModel) => Promise<void>;
  private readonly onDelete: (model: ExampleModel) => Promise<void>;

  override preinitialize(): void {
    this.tagName = 'li';
    this.className =
      'rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition-colors hover:border-slate-700';
    this.events = {
      'click [data-action="toggle-status"]': () => this.handleToggleStatus(),
      'click [data-action="delete-item"]': () => this.handleDelete(),
    };
  }

  constructor(options: ExampleItemViewOptions) {
    super(options);
    this.onToggleStatus = options.onToggleStatus;
    this.onDelete = options.onDelete;

    this.listenTo(this.model, 'change', this.render);
    this.listenTo(this.model, 'destroy', this.remove);
  }

  private handleToggleStatus(): void {
    void this.onToggleStatus(this.model);
  }

  private handleDelete(): void {
    void this.onDelete(this.model);
  }

  override render(): this {
    const title = this.model.get('title') ?? '';
    const description = this.model.get('description') ?? '';
    const status = this.model.get('status') ?? 'pending';
    const createdAt = this.model.get('createdAt') ?? '';
    const badgeConfig = STATUS_BADGE_MAP[status];

    const statusIcon =
      status === 'done' ? createIcon(Check, 'text-emerald-400') : createIcon(Clock, 'text-sky-400');

    const titleEl = createElement('h3', {
      className: 'text-base font-semibold text-slate-100',
      text: title,
    });

    const headerRow = createElement('div', {
      className: 'flex flex-wrap items-center justify-between gap-2',
      children: [
        createElement('div', {
          className: 'flex items-center gap-2',
          children: [statusIcon, titleEl],
        }),
        createBadge(badgeConfig.label, badgeConfig.tone),
      ],
    });

    const descriptionEl = createElement('p', {
      className: 'mt-2 text-sm leading-relaxed text-slate-400',
      text: description || 'No description provided.',
    });

    const timestampEl = createElement('span', {
      className: 'text-xs text-slate-500',
      text: `Created: ${new Date(createdAt).toLocaleDateString()}`,
    });

    const toggleButton = createButton({
      label: 'Cycle Status',
      variant: 'secondary',
      icon: createIcon(RefreshCw),
      className: 'px-2.5 py-1.5 text-xs',
      attrs: { 'data-action': 'toggle-status' },
    });

    const deleteButton = createButton({
      label: 'Delete',
      variant: 'danger',
      icon: createIcon(Trash2),
      className: 'px-2.5 py-1.5 text-xs',
      attrs: { 'data-action': 'delete-item' },
    });

    const footerRow = createElement('div', {
      className:
        'mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3',
      children: [
        timestampEl,
        createElement('div', {
          className: 'flex items-center gap-2',
          children: [toggleButton, deleteButton],
        }),
      ],
    });

    this.el.replaceChildren(headerRow, descriptionEl, footerRow);
    return this;
  }
}
