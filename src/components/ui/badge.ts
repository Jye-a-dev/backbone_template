import { cn } from '@/utils/cn';
import { createElement } from '@/utils/dom';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-slate-700 bg-slate-800/80 text-slate-300',
  info: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
};

/**
 * Renders a small status badge element.
 */
export function createBadge(
  label: string,
  tone: BadgeTone = 'neutral',
  className?: string,
): HTMLSpanElement {
  return createElement('span', {
    text: label,
    className: cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide',
      TONE_CLASSES[tone],
      className,
    ),
  });
}
