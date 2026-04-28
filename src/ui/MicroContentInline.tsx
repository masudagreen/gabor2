import { BookIcon, LightbulbIcon, QuoteIcon } from './icons';
import type { MiniContent } from '../miniContent/master';
import './MicroContentInline.css';

export type MicroContentInlineProps = {
  /** The picked content. Must be category 'knowledge' / 'history' / 'quote'.
   *  Story is intentionally never displayed here (screens.md §3.6). */
  content: MiniContent;
  /** When true, fade animations are skipped (prefers-reduced-motion). */
  reducedMotion?: boolean;
};

/**
 * Sprint 11 — Training-side inline mini content card (80px tall, shares
 * the TargetPreview slot). Shown only during round transitions per
 * screens.md §3. Fade in/out is owned by the parent (TrainingScreen)
 * because it has to stay synchronised with the round-clear hold.
 */
export function MicroContentInline({
  content,
  reducedMotion = false,
}: MicroContentInlineProps) {
  // Story shouldn't reach here, but guard so TypeScript narrowing works.
  const cat: 'knowledge' | 'history' | 'quote' =
    content.category === 'knowledge' ||
    content.category === 'history' ||
    content.category === 'quote'
      ? content.category
      : 'knowledge';

  const { Icon, label } = pillFor(cat);
  const ariaLabel =
    cat === 'quote' && content.source !== null
      ? `名言。${content.body}。${content.source}。`
      : cat === 'quote'
        ? `名言。${content.body}`
        : cat === 'history'
          ? `ガボールの小話。${content.body}`
          : `雑学。${content.body}`;

  return (
    <div
      className={`gq-microc gq-microc--${cat}${reducedMotion ? ' gq-microc--no-motion' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label={ariaLabel}
    >
      <div className="gq-microc__inner">
        <span className="gq-microc__pill" aria-hidden="true">
          <Icon className="gq-microc__pill-icon" />
          <span>{label}</span>
        </span>
        <span className="gq-microc__body">
          {content.body}
          {cat === 'quote' && content.source !== null ? (
            <span className="gq-microc__source"> — {content.source}</span>
          ) : null}
        </span>
      </div>
    </div>
  );
}

function pillFor(cat: 'knowledge' | 'history' | 'quote') {
  if (cat === 'quote') {
    return { Icon: QuoteIcon, label: '名言' };
  }
  if (cat === 'history') {
    return { Icon: BookIcon, label: 'ガボール小話' };
  }
  return { Icon: LightbulbIcon, label: '雑学' };
}
