import { cn } from '@/utils/cn';
import { createElement } from '@/utils/dom';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  icon?: SVGSVGElement;
  attrs?: Record<string, string>;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-indigo-500 text-white hover:bg-indigo-400 focus-visible:ring-indigo-400 shadow-sm shadow-indigo-500/20',
  secondary:
    'bg-slate-800 text-slate-100 border border-slate-700 hover:bg-slate-700 focus-visible:ring-slate-500',
  ghost: 'text-slate-300 hover:bg-slate-800/80 hover:text-white focus-visible:ring-slate-500',
  danger:
    'bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 focus-visible:ring-rose-400',
};

/**
 * Renders an accessible button element with Tailwind v4 styling.
 */
export function createButton({
  label,
  variant = 'primary',
  type = 'button',
  className,
  icon,
  attrs = {},
}: ButtonProps): HTMLButtonElement {
  const children: (Node | string)[] = [];
  if (icon) {
    children.push(icon);
  }
  children.push(createElement('span', { text: label }));

  return createElement('button', {
    className: cn(
      'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
      VARIANT_CLASSES[variant],
      className,
    ),
    attrs: {
      type,
      ...attrs,
    },
    children,
  });
}
