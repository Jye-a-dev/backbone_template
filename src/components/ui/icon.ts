import { cn } from '@/utils/cn';

/**
 * Parses a static Lucide SVG string safely using DOMParser (only extracts the root <svg> element).
 */
export function createIcon(svgMarkup: string, className?: string): SVGSVGElement {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const svg = doc.querySelector('svg');

  if (!svg) {
    const fallback = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    fallback.setAttribute('aria-hidden', 'true');
    return fallback;
  }

  const imported = document.importNode(svg, true) as SVGSVGElement;
  imported.setAttribute('aria-hidden', 'true');
  imported.setAttribute('class', cn('h-4 w-4 shrink-0', className));
  return imported;
}
