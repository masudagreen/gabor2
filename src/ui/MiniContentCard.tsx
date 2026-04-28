import { BookIcon, LightbulbIcon, QuoteIcon } from './icons';
import { isFinalStoryChapter } from '../miniContent/select';
import { STORY_TOTAL_CHAPTERS, type MiniContent } from '../miniContent/master';
import './MiniContentCard.css';

export type MiniContentCardProps = {
  /** The picked content. Any of the 4 categories is allowed. */
  content: MiniContent;
  /**
   * Sprint 11 §6.7: ストーリー第1章 / 第6章 で他のインライン要素より
   * 240ms 遅延フェードインさせる。`prefers-reduced-motion` 時は無効化。
   */
  delayedFadeIn?: boolean;
  /** Skip animations (prefers-reduced-motion). */
  reducedMotion?: boolean;
};

/**
 * Sprint 11 — Completed-side mini content card. Sits in the result-screen
 * vertical stack between BadgeUnlockToast and the action buttons (Sprint
 * 11 screens.md §5.3). dismiss is intentionally absent — the user can
 * scroll past it (§5.5).
 */
export function MiniContentCard({
  content,
  delayedFadeIn = false,
  reducedMotion = false,
}: MiniContentCardProps) {
  const cat = content.category;
  const ariaLabel = buildAriaLabel(content);
  const isStoryFinal =
    cat === 'story' && isFinalStoryChapter(content);

  const className = [
    'gq-mcc',
    `gq-mcc--${cat}`,
    delayedFadeIn && !reducedMotion ? 'gq-mcc--delayed' : '',
    reducedMotion ? 'gq-mcc--no-motion' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={className} role="region" aria-label={ariaLabel}>
      <div className="gq-mcc__head">
        <span className="gq-mcc__pill" aria-hidden="true">
          {pillFor(cat)}
        </span>
        {cat === 'story' && content.chapter !== null ? (
          <span
            className="gq-mcc__chpill"
            aria-label={`全 ${STORY_TOTAL_CHAPTERS} 章中 ${content.chapter} 章目`}
          >
            Ch {content.chapter} / {STORY_TOTAL_CHAPTERS}
          </span>
        ) : null}
      </div>

      {cat === 'story' && content.title !== null ? (
        <div className="gq-mcc__story-title">{content.title}</div>
      ) : null}

      <div
        className={`gq-mcc__body${cat === 'quote' ? ' gq-mcc__body--quote' : ''}`}
      >
        {content.body}
      </div>

      {cat === 'quote' && content.source !== null ? (
        <div className="gq-mcc__source">— {content.source}</div>
      ) : null}

      {isStoryFinal ? <div className="gq-mcc__story-end">（完）</div> : null}
    </section>
  );
}

function pillFor(cat: MiniContent['category']) {
  if (cat === 'quote') {
    return (
      <>
        <QuoteIcon className="gq-mcc__pill-icon" />
        <span>名言</span>
      </>
    );
  }
  if (cat === 'story') {
    return (
      <>
        <BookIcon className="gq-mcc__pill-icon" />
        <span>ストーリー</span>
      </>
    );
  }
  if (cat === 'history') {
    return (
      <>
        <BookIcon className="gq-mcc__pill-icon" />
        <span>ガボール小話</span>
      </>
    );
  }
  return (
    <>
      <LightbulbIcon className="gq-mcc__pill-icon" />
      <span>雑学</span>
    </>
  );
}

function buildAriaLabel(c: MiniContent): string {
  if (c.category === 'quote') {
    if (c.source) return `名言。${c.body}。${c.source}。`;
    return `名言。${c.body}`;
  }
  if (c.category === 'story') {
    const ch = c.chapter ?? 0;
    const title = c.title ?? '';
    return `ストーリー、第 ${ch} 章 / 全 ${STORY_TOTAL_CHAPTERS} 章。${title}。${c.body}`;
  }
  if (c.category === 'history') {
    return `ガボールの小話。${c.body}`;
  }
  return `雑学。${c.body}`;
}
