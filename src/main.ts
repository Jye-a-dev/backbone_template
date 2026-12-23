import '@/styles/global.css';
import { createApp } from '@/app';

void createApp().catch((error: unknown) => {
  const root = document.querySelector<HTMLElement>('#app');
  if (root) {
    const message = error instanceof Error ? error.message : 'Failed to initialize application';
    const box = document.createElement('pre');
    box.className =
      'm-6 rounded-xl border border-rose-500/40 bg-rose-950/50 p-4 text-sm text-rose-200';
    box.textContent = message;
    root.replaceChildren(box);
  }
});
