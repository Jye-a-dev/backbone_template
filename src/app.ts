import Backbone from 'backbone';
import $ from 'jquery';
import { AlertTriangle, ShieldCheck } from 'lucide-static';
import { createBadge } from '@/components/ui/badge';
import { createIcon } from '@/components/ui/icon';
import { env } from '@/config/env';
import { ExampleCollection } from '@/features/example/models/example.model';
import { ExampleService } from '@/features/example/services/example.service';
import type { ExampleFilter } from '@/features/example/types/example.types';
import { ExampleListView } from '@/features/example/views/example-list.view';
import { AppRouter } from '@/router';
import { createElement } from '@/utils/dom';

/**
 * Boots the modernized Backbone.js application, binds jQuery explicitly, and manages top-level view lifecycle.
 */
export async function createApp(rootSelector = '#app'): Promise<void> {
  // Bind jQuery explicitly for ESM/Vite compatibility
  Backbone.$ = $;

  const root = document.querySelector<HTMLElement>(rootSelector);
  if (!root) {
    throw new Error(`Mount element "${rootSelector}" was not found`);
  }

  const header = createElement('header', {
    className: 'border-b border-slate-800/80 bg-slate-900/60 backdrop-blur',
    children: [
      createElement('div', {
        className: 'mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4',
        children: [
          createElement('div', {
            className: 'flex items-center gap-3',
            children: [
              createIcon(ShieldCheck, 'h-6 w-6 text-indigo-400'),
              createElement('div', {
                children: [
                  createElement('h1', {
                    className: 'text-base font-bold tracking-tight text-white',
                    text: 'Backbone.js + TypeScript + Vite',
                  }),
                  createElement('p', {
                    className: 'text-xs text-slate-400',
                    text: `Environment: ${env.MODE} • API: ${env.VITE_API_BASE_URL}`,
                  }),
                ],
              }),
            ],
          }),
          createBadge('Maintenance-Only / Strangler-Fig Template', 'warning'),
        ],
      }),
    ],
  });

  const noticeBanner = createElement('aside', {
    className:
      'mb-6 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200',
    children: [
      createIcon(AlertTriangle, 'mt-0.5 h-4 w-4 text-amber-400'),
      createElement('p', {
        text: 'Backbone.js is maintenance-only and is not recommended for greenfield projects. This template demonstrates strict ESM + TypeScript + Zod modernization and leak-safe view cleanup for legacy strangler-fig migrations.',
      }),
    ],
  });

  const mainOutlet = createElement('div');
  const main = createElement('main', {
    className: 'mx-auto max-w-4xl px-4 py-8',
    children: [noticeBanner, mainOutlet],
  });

  root.replaceChildren(header, main);

  const collection = new ExampleCollection();
  const service = new ExampleService(collection);

  interface DisposableView {
    render(): { el: HTMLElement };
    remove(): unknown;
  }

  let currentView: DisposableView | null = null;

  const mountView = (view: DisposableView): void => {
    currentView?.remove();
    currentView = view;
    mainOutlet.replaceChildren(view.render().el);
  };

  const showExamples = (filter: ExampleFilter): void => {
    if (currentView instanceof ExampleListView) {
      currentView.setFilter(filter);
      return;
    }

    const listView = new ExampleListView({
      collection,
      service,
      activeFilter: filter,
      onFilterChange: (nextFilter) => {
        const fragment = nextFilter === 'all' ? 'examples' : `examples/${nextFilter}`;
        router.navigate(fragment, { trigger: false });
      },
    });

    mountView(listView);
  };

  const showNotFound = (path: string): void => {
    const notFoundEl = createElement('div', {
      className: 'rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center',
      children: [
        createElement('h2', {
          className: 'text-lg font-semibold text-white',
          text: '404 — Route Not Found',
        }),
        createElement('p', {
          className: 'mt-2 text-sm text-slate-400',
          text: `No Backbone route matched "${path}".`,
        }),
      ],
    });

    currentView?.remove();
    currentView = null;
    mainOutlet.replaceChildren(notFoundEl);
  };

  const router = new AppRouter({ showExamples, showNotFound });

  await service.loadAll();
  Backbone.history.start({ pushState: true });
}
